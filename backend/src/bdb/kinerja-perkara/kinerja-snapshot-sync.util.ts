import { DataSource } from 'typeorm';

const DATE_EXPR = 'coalesce(parse_tgl_laporan(lp.tgl_laporan), lp.synced_at::date)';
const ALASAN_RJ_LIKE = '%restorat%';
const ALASAN_RJ_WORD_RE = '\\yrj\\y';

/**
 * Sinkronisasi real-time `bdb_kinerja_perkara_snapshot` untuk 1 atau beberapa LP tertentu
 * segera setelah dokumen dibuat/diubah/dihapus atau bulk-import status selesai.
 * Memakai rumus derivasi yang IDENTIK 100% dengan `KinerjaPerkaraService.refreshSnapshot()`,
 * namun terfokus pada `lp.id = any($3)` sehingga selesai dalam < 10ms tanpa full rebuild.
 */
export async function syncKinerjaSnapshotForLps(
    ds: DataSource,
    lpIdsIn: Array<number | string>
): Promise<{ synced: number; removed: number }> {
    const lpIds = [
        ...new Set(
            (lpIdsIn || [])
                .map((v) => Number(v))
                .filter((n) => Number.isInteger(n) && n > 0)
        )
    ];
    if (!lpIds.length) return { synced: 0, removed: 0 };

    const upserted: Array<{ lp_id: string | number }> = await ds.query(
        `
        with latest_internal_pel as (
            select distinct on (p.lp_id)
                p.lp_id,
                p.tanggal_dokumen::date as pel_dok_tgl,
                p.created_at::date as pel_created_tgl
            from bdb_lp_pelimpahan p
            where p.lp_id = any($3::bigint[])
              and p.satker_tujuan_id is not null
              and p.satker_eksternal_id is null
            order by p.lp_id, coalesce(p.tanggal_dokumen, p.created_at) desc, p.id desc
        ),
        pel_effective as (
            select
                lip.lp_id,
                case
                    when lip.pel_dok_tgl is not null then lip.pel_dok_tgl
                    when sp.spdp_tgl is not null and sp.spdp_tgl < lip.pel_created_tgl then sp.spdp_tgl
                    else lip.pel_created_tgl
                end as effective_pel_tgl
            from latest_internal_pel lip
            left join lateral (
                select d.tanggal_dokumen::date as spdp_tgl
                from bdb_dokumen d
                join bdb_document_type_master dt on dt.id = d.document_type_id
                where d.lp_id = lip.lp_id
                  and dt.code = 'SPDP'
                  and d.tanggal_dokumen is not null
                order by d.tanggal_dokumen desc, d.id desc
                limit 1
            ) sp on true
        ),
        derived as (
            select
                lp.id as lp_id,
                coalesce(lp.unit_satker_id, lp.satker_id) as satker_id,
                eff_start.dt as tanggal_mulai_penanganan,
                case
                    when lp.tanggal_selesai > (now() + make_interval(hours => 9))::date
                    then (now() + make_interval(hours => 9))::date
                    else lp.tanggal_selesai
                end as tanggal_selesai,
                lp.tingkat_kesulitan,
                (lp.tingkat_kesulitan is null) as kesulitan_belum_dipilih,
                case lp.tingkat_kesulitan
                    when 'Mudah' then 30
                    when 'Sedang' then 60
                    when 'Sulit' then 90
                    when 'Sangat Sulit' then 120
                    else 30
                end as batas_hari,
                (eff_start.dt + (
                    case lp.tingkat_kesulitan
                        when 'Mudah' then 30
                        when 'Sedang' then 60
                        when 'Sulit' then 90
                        when 'Sangat Sulit' then 120
                        else 30
                    end || ' days'
                )::interval)::date as tanggal_jatuh_tempo,
                st.code as status_code,
                lp.jenis_kejahatan_id,
                lp.model_lp,
                coalesce(
                    dok.alasan_penghentian ilike $1
                    or dok.alasan_penghentian ~* $2,
                    false
                ) as is_rj
            from bdb_laporan_polisi lp
            left join bdb_status_master st
                on st.id = lp.status_id
            left join pel_effective pe
                on pe.lp_id = lp.id
            cross join lateral (
                select case
                    when pe.effective_pel_tgl is not null
                     and pe.effective_pel_tgl >= ${DATE_EXPR}
                     and pe.effective_pel_tgl <= coalesce(lp.tanggal_selesai, (now() + make_interval(hours => 9))::date)
                    then pe.effective_pel_tgl
                    else ${DATE_EXPR}
                end as dt
            ) eff_start
            left join lateral (
                select d.data->>'alasan_penghentian' as alasan_penghentian
                from bdb_dokumen d
                join bdb_document_type_master dt
                    on dt.id = d.document_type_id
                where d.lp_id = lp.id
                  and dt.code = st.code
                order by d.created_at desc
                limit 1
            ) dok on true
            where lp.id = any($3::bigint[])
              and lp.deleted_at is null
              and coalesce(lp.dilimpahkan_eksternal, false) = false
              and lp.kategori is distinct from 'pelanggaran'
              and not (coalesce(lp.no_laporan, '') ~* '(/GAR/|/GAR-|^GAR/|/GAR$)')
              and exists (
                  select 1
                  from bdb_satker sk_chk
                  left join bdb_satker_taxonomy_r11 tx_chk
                      on tx_chk.source_table = 'BDB_SATKER'
                     and tx_chk.entity_id = sk_chk.id
                  where sk_chk.id = coalesce(lp.unit_satker_id, lp.satker_id)
                    and sk_chk.kinerja_aktif = true
                    and coalesce(tx_chk.function_domain, case when sk_chk.tipe_satker = 'FUNGSI' then 'INTERNAL_RESERSE' else 'STRUCTURAL' end) in ('INTERNAL_RESERSE', 'STRUCTURAL')
                    and coalesce(tx_chk.organization_domain, 'INTERNAL_POLRI') = 'INTERNAL_POLRI'
              )
              and coalesce(lp.jenis_kejahatan_id, -1) not in (148, 153, 163, 204, 348, 349, 350, 516, 640, 641, 645, 711, 712, 713, 741)
              and not exists (
                  select 1
                  from bdb_kinerja_crime_group_mapping cgm_off
                  where cgm_off.version_id = 4
                    and cgm_off.jenis_kejahatan_id = lp.jenis_kejahatan_id
                    and cgm_off.active = false
              )
              and not (
                  coalesce(lp.no_laporan, '') ~* '(SATLANTAS|/LANTAS/|/LL/)'
                  or coalesce(lp.unit_nama, '') ~* '(^LANTAS|SATLANTAS|DITLANTAS)'
                  or (coalesce(lp.penanganan_level, '') <> 'Polsek' and coalesce(lp.unit_nama, '') ~* '(SAMAPTA|SABHARA)')
                  or (
                      exists (
                          select 1
                          from bdb_satker_taxonomy_r11 tx2
                          where tx2.source_table = 'BDB_SATKER'
                            and tx2.entity_id = coalesce(lp.unit_satker_id, lp.satker_id)
                            and tx2.function_domain = 'STRUCTURAL'
                      )
                      and (
                          coalesce(lp.unit_nama, '') ~* '(LANTAS|SAMAPTA|SABHARA|POLAIR|PAMOBVIT|BINMAS|PROPAM|TAHTI|INTEL|DENSUS)'
                          or coalesce(lp.no_laporan, '') ~* '(SATLANTAS|/LANTAS/|/LL/|SAMAPTA|SABHARA|POLAIR|PAMOBVIT|PROPAM)'
                      )
                  )
              )
        )
        insert into bdb_kinerja_perkara_snapshot (
            lp_id,
            satker_id,
            tanggal_mulai_penanganan,
            tanggal_selesai,
            tingkat_kesulitan,
            kesulitan_belum_dipilih,
            batas_hari,
            tanggal_jatuh_tempo,
            status_code,
            jenis_kejahatan_id,
            model_lp,
            is_rj,
            refreshed_at
        )
        select
            lp_id,
            satker_id,
            tanggal_mulai_penanganan,
            tanggal_selesai,
            tingkat_kesulitan,
            kesulitan_belum_dipilih,
            batas_hari,
            tanggal_jatuh_tempo,
            status_code,
            jenis_kejahatan_id,
            model_lp,
            is_rj,
            now()
        from derived
        on conflict (lp_id) do update
        set
            satker_id = excluded.satker_id,
            tanggal_mulai_penanganan = excluded.tanggal_mulai_penanganan,
            tanggal_selesai = excluded.tanggal_selesai,
            tingkat_kesulitan = excluded.tingkat_kesulitan,
            kesulitan_belum_dipilih = excluded.kesulitan_belum_dipilih,
            batas_hari = excluded.batas_hari,
            tanggal_jatuh_tempo = excluded.tanggal_jatuh_tempo,
            status_code = excluded.status_code,
            jenis_kejahatan_id = excluded.jenis_kejahatan_id,
            model_lp = excluded.model_lp,
            is_rj = excluded.is_rj,
            refreshed_at = now()
        returning lp_id
        `,
        [ALASAN_RJ_LIKE, ALASAN_RJ_WORD_RE, lpIds]
    );

    const syncedSet = new Set(upserted.map((r) => Number(r.lp_id)));
    const ineligibleIds = lpIds.filter((id) => !syncedSet.has(id));
    let removed = 0;
    if (ineligibleIds.length) {
        const [delRows] = await ds.query(
            `delete from bdb_kinerja_perkara_snapshot where lp_id = any($1::bigint[]) returning lp_id`,
            [ineligibleIds]
        );
        removed = Array.isArray(delRows) ? delRows.length : 0;
    }

    return { synced: syncedSet.size, removed };
}
