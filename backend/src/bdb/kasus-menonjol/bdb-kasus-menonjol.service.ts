import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { resolveScope } from '../common/scope.util';
import { MinioService, UploadedFileLike } from '../kerma/minio.service';

type Payload = Record<string, any>;
const SKALA_OPTS = ['nasional', 'regional', 'tidak viral'];

@Injectable()
export class BdbKasusMenonjolService {
    private ensureTablesPromise: Promise<void> | null = null;

    constructor(
        private readonly dataSource: DataSource,
        private readonly minio: MinioService
    ) {}

    private async ensureTables() {
        if (!this.ensureTablesPromise) {
            this.ensureTablesPromise = this.dataSource.query(`
            create table if not exists bdb_kasus_menonjol (
                id bigserial primary key,
                judul text not null,
                skala_viral text,
                tanggal_rilis date,
                rilis boolean not null default false,
                keterangan text,
                satker_id bigint,
                created_by bigint,
                updated_by bigint,
                created_at timestamptz not null default now(),
                updated_at timestamptz not null default now(),
                deleted_at timestamptz
            );
            create table if not exists bdb_kasus_menonjol_lp (
                id bigserial primary key,
                kasus_menonjol_id bigint not null,
                lp_id bigint not null,
                created_at timestamptz not null default now(),
                unique (kasus_menonjol_id, lp_id)
            );
            create table if not exists bdb_kasus_menonjol_attachments (
                id bigserial primary key,
                kasus_menonjol_id bigint not null,
                file_name text not null,
                object_key text not null,
                content_type text,
                size bigint,
                created_at timestamptz not null default now()
            );
            alter table bdb_kasus_menonjol
                add column if not exists is_pinned boolean not null default false,
                add column if not exists pinned_at timestamptz,
                add column if not exists delete_status text,
                add column if not exists deleted_by bigint,
                add column if not exists delete_reason text,
                add column if not exists delete_requested_at timestamptz;
            update bdb_kasus_menonjol set delete_status = 'ARCHIVED' where deleted_at is not null and delete_status is null;
        `)
                .then(() => undefined)
                .catch((error) => {
                    this.ensureTablesPromise = null;
                    throw error;
                });
        }
        return this.ensureTablesPromise;
    }

    private toText(v: any): string | null {
        if (v === undefined || v === null) return null;
        const t = String(v).trim();
        return t ? t : null;
    }
    private toDate(v: any): string | null {
        if (!v) return null;
        if (v instanceof Date && !isNaN(v.getTime())) {
            const jkt = new Date(v.getTime() + 7 * 3600 * 1000);
            return jkt.toISOString().slice(0, 10);
        }
        const todayWib = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
        const t = String(v).trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(t)) {
            if (t > todayWib) throw new BadRequestException('Tanggal rilis tidak boleh di masa depan (melebihi hari ini).');
            return t;
        }
        const dmy = t.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
        if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
        if (/^\d{4}-\d{2}-\d{2}T/.test(t)) {
            const parsed = new Date(t);
            if (!isNaN(parsed.getTime())) {
                const jkt = new Date(parsed.getTime() + 7 * 3600 * 1000);
                return jkt.toISOString().slice(0, 10);
            }
            return t.slice(0, 10);
        }
        return null;
    }
    private toBoolean(v: any): boolean {
        if (typeof v === 'boolean') return v;
        return ['true', '1', 'ya', 'yes'].includes(String(v ?? '').trim().toLowerCase());
    }
    private toSkala(v: any): string | null {
        const s = String(v ?? '').trim().toLowerCase();
        return SKALA_OPTS.includes(s) ? s : null;
    }
    private toLpIds(v: any): number[] {
        const arr = Array.isArray(v) ? v : v === undefined || v === null || v === '' ? [] : [v];
        return [...new Set(arr.map((x) => Number(x)).filter((n) => Number.isFinite(n) && n > 0))];
    }

    /** Pastikan LP yg mau ditautkan benar ada & (kalau bukan admin) semuanya di satker pemanggil. */
    private async validateLpIds(lpIds: number[], scope: { all: boolean; satkerId: number | null }): Promise<{ id: number; satker_id: number | null }[]> {
        if (!lpIds.length) return [];
        const rows = await this.dataSource.query(`select id, satker_id from bdb_laporan_polisi where id = any($1) and deleted_at is null`, [lpIds]);
        if (rows.length !== lpIds.length) throw new BadRequestException('Ada LP yang dipilih tidak ditemukan.');
        if (!scope.all) {
            const outside = rows.filter((r: any) => Number(r.satker_id) !== scope.satkerId);
            if (outside.length) throw new ForbiddenException('Semua LP yang ditautkan harus dari satker Anda sendiri.');
        }
        return rows;
    }
    private async enrichGenericTitle(judul: string, lpIds: number[]): Promise<string> {
        const isGeneric = /^(pihak\s+)?terlibat\s+(wna|anggota\s+polri|polri)$/i.test(judul.trim()) ||
                          /^(perhatian\s+publik)$/i.test(judul.trim());
        if (!isGeneric || !lpIds.length) return judul;

        const rows = await this.dataSource.query(
            `select tempat_kejadian, unit_nama, satker_nama, payload_json from bdb_laporan_polisi where id = $1 limit 1`,
            [lpIds[0]]
        );
        if (!rows.length) return judul;
        const r = rows[0];
        const rawTkp = (r.tempat_kejadian || r.payload_json?.tempat_kejadian || '').replace(/^JL\.?\s*/i, '').split(',')[0].trim();
        const tag = rawTkp ? rawTkp.slice(0, 45) : (r.unit_nama || r.satker_nama || '').trim();
        return tag ? `${judul.trim().toUpperCase()} - ${tag.toUpperCase()}` : judul;
    }

    private satkerDepthExpr() {
        return `coalesce((
            select case
                when s.id in (1,2,3,4,13) or s.parent_id = 13
                  or upper(coalesce(s.deskripsi,'')) like '%BARESKRIM%'
                  or upper(coalesce(s.deskripsi,'')) like '%MABES%'
                  or upper(coalesce(s.deskripsi,'')) like '%DITTIPID%'
                  or upper(coalesce(s.deskripsi,'')) like '%DENSUS%'
                  or upper(coalesce(s.deskripsi,'')) like '%BAHARKAM%'
                  or upper(coalesce(s.nama_singkat,'')) like '%BARESKRIM%' then 1
                when upper(coalesce(s.deskripsi,'')) like '%POLSEK%' then 4
                when upper(coalesce(s.deskripsi,'')) like '%POLRES%'
                  or upper(coalesce(s.deskripsi,'')) like '%POLRESTA%'
                  or upper(coalesce(s.deskripsi,'')) like 'RES %'
                  or upper(coalesce(s.deskripsi,'')) like '% RES %' then 3
                when upper(coalesce(s.deskripsi,'')) like '%POLDA%' or s.depth <= 2 then 2
                else greatest(2, least(4, coalesce(s.depth::int, 4)))
            end
            from bdb_satker s
            where s.id = coalesce(
                k.satker_id,
                (select coalesce(lp0.unit_satker_id, lp0.satker_id) from bdb_kasus_menonjol_lp l0 join bdb_laporan_polisi lp0 on lp0.id = l0.lp_id where l0.kasus_menonjol_id = k.id order by l0.id limit 1)
            )
            limit 1
        ), 99)`;
    }

    private effectiveDateExpr() {
        return `coalesce(
            k.tanggal_rilis,
            (
                select case
                    when lp0.tgl_laporan ~ '^\\d{2}[-/]\\d{2}[-/]\\d{4}' then to_date(replace(left(lp0.tgl_laporan, 10), '/', '-'), 'DD-MM-YYYY')
                    when lp0.tgl_laporan ~ '^\\d{4}[-/]\\d{2}[-/]\\d{2}' then replace(left(lp0.tgl_laporan, 10), '/', '-')::date
                    else null
                end
                from bdb_kasus_menonjol_lp l0
                join bdb_laporan_polisi lp0 on lp0.id = l0.lp_id
                where l0.kasus_menonjol_id = k.id
                order by l0.id
                limit 1
            ),
            (k.created_at at time zone 'Asia/Jakarta')::date
        )`;
    }

    private buildBaseSelect() {
        return `
            select
                k.id, k.judul, k.skala_viral, k.tanggal_rilis::text as tanggal_rilis, k.rilis, k.keterangan, k.satker_id,
                coalesce(k.is_pinned, false) as is_pinned,
                k.pinned_at,
                (${this.effectiveDateExpr()})::text as effective_date,
                ${this.satkerDepthExpr()} as satker_depth,
                coalesce(
                    (select coalesce(nullif(s.nama_singkat,''), s.deskripsi) from bdb_satker s where s.id = k.satker_id limit 1),
                    (select lp0.satker_nama from bdb_kasus_menonjol_lp l0 join bdb_laporan_polisi lp0 on lp0.id = l0.lp_id where l0.kasus_menonjol_id = k.id order by l0.id limit 1)
                ) as satker_nama,
                k.created_by, k.updated_by, k.created_at, k.updated_at,
                k.deleted_at, k.delete_status, k.deleted_by, k.delete_reason, k.delete_requested_at,
                (select u.username from auth_users u where u.id = k.created_by limit 1) as created_by_username,
                (select u.name from auth_users u where u.id = k.created_by limit 1) as created_by_name,
                (select u.username from auth_users u where u.id = k.deleted_by limit 1) as deleted_by_username,
                (select u.name from auth_users u where u.id = k.deleted_by limit 1) as deleted_by_name,
                (select count(*)::int from bdb_kasus_menonjol_lp l where l.kasus_menonjol_id = k.id) as jumlah_lp,
                (select count(*)::int from bdb_kasus_menonjol_attachments a where a.kasus_menonjol_id = k.id) as jumlah_lampiran,
                (select string_agg(distinct s.satker_nama, ', ') from bdb_kasus_menonjol_lp l
                    join bdb_laporan_polisi s on s.id = l.lp_id where l.kasus_menonjol_id = k.id) as satker_terkait,
                (select lp0.no_laporan from bdb_kasus_menonjol_lp l0 join bdb_laporan_polisi lp0 on lp0.id = l0.lp_id
                    where l0.kasus_menonjol_id = k.id order by l0.id limit 1) as first_no_laporan,
                (select lp0.tgl_laporan from bdb_kasus_menonjol_lp l0 join bdb_laporan_polisi lp0 on lp0.id = l0.lp_id
                    where l0.kasus_menonjol_id = k.id order by l0.id limit 1) as first_tgl_laporan
            from bdb_kasus_menonjol k
        `;
    }

    private async resolveActor(userId: number | undefined) {
        if (!userId || !Number.isFinite(Number(userId)) || Number(userId) <= 0) {
            return {
                id: null,
                username: null,
                name: null,
                roleBdb: 'viewer',
                isSuperAdmin: false,
                isReadOnly: true,
                satkerId: null,
                satkerName: null
            };
        }
        try {
            let u: any = null;
            try {
                const uRows = await this.dataSource.query(
                    `select u.id, u.username, u.name, u.email, coalesce(u.role_bdb, 'operator') as role_bdb, u.organisasi_id
                     from auth_users u
                     where u.id = $1
                     limit 1`,
                    [Number(userId)]
                );
                u = uRows?.[0] || null;
            } catch {
                u = null;
            }
            let scope: any = { all: false, isSuper: false, satkerId: null };
            try {
                scope = await resolveScope(this.dataSource, userId);
            } catch {
                scope = { all: false, isSuper: false, satkerId: null };
            }
            if (!u) {
                return {
                    id: Number(userId),
                    username: null,
                    name: null,
                    roleBdb: scope.isSuper ? 'superadmin' : 'operator',
                    isSuperAdmin: Boolean(scope.isSuper && !scope.isVendorMitra),
                    isReadOnly: Boolean(scope.isVendorMitra),
                    satkerId: scope.satkerId || null,
                    satkerName: null
                };
            }
            const roleBdb = String(u.role_bdb || '').trim().toLowerCase();
            const username = String(u.username || '').trim().toLowerCase();
            const isTestingOrVendor =
                Boolean(scope.isVendorMitra) ||
                roleBdb === 'testing' ||
                roleBdb === 'vendor_mitra' ||
                username === 'testing' ||
                username.startsWith('testing_') ||
                username.startsWith('vendor_');
            const isSuperAdmin =
                !isTestingOrVendor &&
                (roleBdb === 'superadmin' || (!roleBdb && Boolean(scope.isSuper)));
            const isReadOnly =
                isTestingOrVendor ||
                roleBdb === 'viewer' ||
                roleBdb === 'sharese';
            const satkerId = scope.satkerId || null;
            return {
                id: Number(u.id),
                username: u.username ? String(u.username).trim() : null,
                name: u.name ? String(u.name).trim() : null,
                roleBdb: roleBdb || 'operator',
                isSuperAdmin,
                isReadOnly,
                satkerId,
                satkerName: null
            };
        } catch {
            return {
                id: Number(userId),
                username: null,
                name: null,
                roleBdb: 'operator',
                isSuperAdmin: false,
                isReadOnly: false,
                satkerId: null,
                satkerName: null
            };
        }
    }

    private canActorManageRow(row: any, actor: any): boolean {
        if (!row || !actor || !actor.id || actor.isReadOnly) return false;
        if (actor.isSuperAdmin) return true;
        if (row.created_by != null && Number(row.created_by) > 0 && Number(row.created_by) === Number(actor.id)) {
            return true;
        }
        if (
            row.created_by_username &&
            actor.username &&
            String(row.created_by_username).trim().toLowerCase() === String(actor.username).trim().toLowerCase()
        ) {
            return true;
        }
        if (
            row.satker_id != null &&
            Number(row.satker_id) > 0 &&
            actor.satkerId != null &&
            Number(actor.satkerId) > 0 &&
            Number(row.satker_id) === Number(actor.satkerId)
        ) {
            return true;
        }
        return false;
    }

    private async assertCanManageRow(row: any, userId: number | undefined, actionLabel = 'mengelola') {
        const actor = await this.resolveActor(userId);
        if (!this.canActorManageRow(row, actor)) {
            throw new ForbiddenException(`Hanya Superadmin dan Pengupload yang memiliki akses ${actionLabel} data kasus ini.`);
        }
        return actor;
    }

    async list(userId: number | undefined, query: any = {}) {
        await this.ensureTables();
        const [scope, actor] = await Promise.all([
            resolveScope(this.dataSource, userId),
            this.resolveActor(userId)
        ]);

        const page = Math.max(1, Number(query.page || 1));
        const limit = Math.max(1, Math.min(Number(query.row || query.limit || 20), 200));
        const offset = (page - 1) * limit;

        const params: any[] = [];
        const deletedMode = String(query.deleted_mode || '').trim().toUpperCase();
        const isDeletedQuery = ['PENDING_DELETE', 'ARCHIVED', 'ALL_DELETED'].includes(deletedMode);
        const where: string[] = [];

        if (isDeletedQuery) {
            if (!scope.all) {
                if (actor.isReadOnly) {
                    return {
                        data: [],
                        meta: {
                            total: 0,
                            page,
                            limit,
                            totalPages: 1,
                            summary: { total_all: 0, disematkan: 0, nasional: 0, regional: 0, tidak_viral: 0, sudah_rilis: 0, belum_rilis: 0, total_lp_terkait: 0 }
                        }
                    };
                }
                // Non-admin (operator): HANYA boleh melihat arsip/permohonan hapus milik satkernya atau yang dibuat/diajukan sendiri
                const ownerConds: string[] = [];
                if (scope.satkerId) {
                    params.push(scope.satkerId);
                    ownerConds.push(`k.satker_id = $${params.length}`);
                }
                if (actor.id) {
                    params.push(actor.id);
                    const pActor = params.length;
                    ownerConds.push(`k.created_by = $${pActor} or k.deleted_by = $${pActor}`);
                }
                if (!ownerConds.length) {
                    return {
                        data: [],
                        meta: {
                            total: 0,
                            page,
                            limit,
                            totalPages: 1,
                            summary: { total_all: 0, disematkan: 0, nasional: 0, regional: 0, tidak_viral: 0, sudah_rilis: 0, belum_rilis: 0, total_lp_terkait: 0 }
                        }
                    };
                }
                where.push(`(${ownerConds.join(' or ')})`);
            }

            if (deletedMode === 'PENDING_DELETE') {
                where.push(`k.deleted_at is not null and coalesce(k.delete_status, 'ARCHIVED') = 'PENDING_DELETE'`);
            } else if (deletedMode === 'ARCHIVED') {
                where.push(`k.deleted_at is not null and coalesce(k.delete_status, 'ARCHIVED') = 'ARCHIVED'`);
            } else {
                where.push(`k.deleted_at is not null`);
            }
        } else {
            where.push('k.deleted_at is null');
        }
        if (query.scope === 'scoped' && !scope.all) {
            if (!scope.satkerId) {
                return {
                    data: [],
                    meta: {
                        total: 0,
                        page,
                        limit,
                        totalPages: 1,
                        summary: { total_all: 0, nasional: 0, regional: 0, tidak_viral: 0, sudah_rilis: 0, belum_rilis: 0, total_lp_terkait: 0 }
                    }
                };
            }
            params.push(scope.satkerId);
            where.push(`k.satker_id = $${params.length}`);
        }

        const search = this.toText(query.search);
        if (search) {
            params.push(`%${search.toLowerCase()}%`);
            const p = params.length;
            where.push(`(
                lower(coalesce(k.judul,'')) like $${p}
                or lower(coalesce(k.keterangan,'')) like $${p}
                or exists (
                    select 1 from bdb_kasus_menonjol_lp l_s
                    join bdb_laporan_polisi lp_s on lp_s.id = l_s.lp_id
                    where l_s.kasus_menonjol_id = k.id
                      and (lower(coalesce(lp_s.no_laporan,'')) like $${p} or lower(coalesce(lp_s.satker_nama,'')) like $${p})
                )
            )`);
        }

        const summaryWhereSql = where.join(' and ');
        const summaryParams = [...params];

        const skala = this.toText(query.skala_viral)?.toLowerCase() || null;
        if (skala && !['all', 'semua'].includes(skala)) {
            params.push(skala);
            where.push(`lower(coalesce(k.skala_viral,'')) = $${params.length}`);
        }

        const rawRilis = this.toText(query.rilis);
        if (rawRilis && !['all', 'semua'].includes(rawRilis.toLowerCase())) {
            const isRilis = ['true', '1', 'ya', 'yes', 'sudah'].includes(rawRilis.toLowerCase());
            params.push(isRilis);
            where.push(`coalesce(k.rilis, false) = $${params.length}`);
        }

        const rawPinned = this.toText(query.pinned);
        if (rawPinned && !['all', 'semua'].includes(rawPinned.toLowerCase())) {
            const isPinned = ['true', '1', 'ya', 'yes', 'pinned', 'disematkan'].includes(rawPinned.toLowerCase());
            params.push(isPinned);
            where.push(`coalesce(k.is_pinned, false) = $${params.length}`);
        }

        const whereSql = where.join(' and ');

        const orderBy = `order by
            coalesce(k.is_pinned, false) desc,
            k.pinned_at desc nulls last,
            ${this.effectiveDateExpr()} desc nulls last,
            (select count(*)::int from bdb_kasus_menonjol_lp l where l.kasus_menonjol_id = k.id) desc,
            ${this.satkerDepthExpr()} asc,
            case when lower(coalesce(k.skala_viral,'')) = 'nasional' then 1
                 when lower(coalesce(k.skala_viral,'')) = 'regional' then 2
                 else 3 end asc,
            case when coalesce(k.rilis, false) = true then 0 else 1 end asc,
            k.created_at desc,
            k.id desc`;

        const [totalRow, summaryRow, rows] = await Promise.all([
            this.dataSource.query(`select count(*)::int as total from bdb_kasus_menonjol k where ${whereSql}`, params),
            this.dataSource.query(
                `select
                    count(*)::int as total_all,
                    count(*) filter (where coalesce(k.is_pinned, false) = true)::int as disematkan,
                    count(*) filter (where lower(coalesce(k.skala_viral,'')) = 'nasional')::int as nasional,
                    count(*) filter (where lower(coalesce(k.skala_viral,'')) = 'regional')::int as regional,
                    count(*) filter (where lower(coalesce(k.skala_viral,'')) = 'tidak viral' or coalesce(k.skala_viral,'') = '')::int as tidak_viral,
                    count(*) filter (where k.rilis = true)::int as sudah_rilis,
                    count(*) filter (where coalesce(k.rilis, false) = false)::int as belum_rilis,
                    coalesce((
                        select count(*)::int
                        from bdb_kasus_menonjol_lp l_cnt
                        join bdb_kasus_menonjol k on k.id = l_cnt.kasus_menonjol_id
                        where ${summaryWhereSql}
                    ), 0) as total_lp_terkait
                 from bdb_kasus_menonjol k
                 where ${summaryWhereSql}`,
                summaryParams
            ),
            this.dataSource.query(
                `${this.buildBaseSelect()} where ${whereSql} ${orderBy} limit $${params.length + 1} offset $${params.length + 2}`,
                [...params, limit, offset]
            )
        ]);
        const total = Number(totalRow?.[0]?.total || 0);
        const s = summaryRow?.[0] || {};
        const summary = {
            total_all: Number(s.total_all || 0),
            disematkan: Number(s.disematkan || 0),
            nasional: Number(s.nasional || 0),
            regional: Number(s.regional || 0),
            tidak_viral: Number(s.tidak_viral || 0),
            sudah_rilis: Number(s.sudah_rilis || 0),
            belum_rilis: Number(s.belum_rilis || 0),
            total_lp_terkait: Number(s.total_lp_terkait || 0)
        };

        const mappedRows = (rows || []).map((r: any) => ({
            ...r,
            can_manage: this.canActorManageRow(r, actor)
        }));

        return { data: mappedRows, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)), summary } };
    }

    async findOne(id: number, userId: number | undefined) {
        await this.ensureTables();
        const [, actor, rows] = await Promise.all([
            resolveScope(this.dataSource, userId),
            this.resolveActor(userId),
            this.dataSource.query(`${this.buildBaseSelect()} where k.id = $1 and k.deleted_at is null`, [id])
        ]);
        const row = rows[0];
        if (!row) throw new NotFoundException('Kasus menonjol tidak ditemukan.');
        row.can_manage = this.canActorManageRow(row, actor);
        return row;
    }

    async listLp(kasusId: number, userId: number | undefined) {
        await this.findOne(kasusId, userId); // scope-check
        return this.dataSource.query(
            `select lp.id as lp_id, lp.no_laporan, lp.satker_nama, lp.unit_nama, lp.tgl_laporan,
                    coalesce(sm.code,'LP') as status_code, coalesce(sm.nama,'Laporan Polisi') as status_nama
             from bdb_kasus_menonjol_lp l
             join bdb_laporan_polisi lp on lp.id = l.lp_id
             left join bdb_status_master sm on sm.id = lp.status_id
             where l.kasus_menonjol_id = $1
             order by l.id`,
            [kasusId]
        );
    }

    private async replaceLpLinks(kasusId: number, lpIds: number[]) {
        await this.dataSource.query(`delete from bdb_kasus_menonjol_lp where kasus_menonjol_id = $1`, [kasusId]);
        for (const lpId of lpIds) {
            await this.dataSource.query(`insert into bdb_kasus_menonjol_lp (kasus_menonjol_id, lp_id) values ($1,$2) on conflict do nothing`, [kasusId, lpId]);
        }
    }

    async create(userId: number | undefined, dto: Payload) {
        await this.ensureTables();
        const [scope, actor] = await Promise.all([
            resolveScope(this.dataSource, userId),
            this.resolveActor(userId)
        ]);
        if (!actor.id || actor.isReadOnly) {
            throw new ForbiddenException('Akun Anda hanya memiliki akses baca dan tidak dapat menambahkan data kasus.');
        }

        let judul = this.toText(dto.judul);
        if (!judul) throw new BadRequestException('Judul wajib diisi.');

        const lpIds = this.toLpIds(dto.lp_ids);
        const lpRows = await this.validateLpIds(lpIds, scope);
        judul = await this.enrichGenericTitle(judul, lpIds);

        let satkerId: number | null = null;
        if (lpRows.length) satkerId = Number(lpRows[0].satker_id) || null;
        if (!satkerId && actor.satkerId) satkerId = Number(actor.satkerId) || null;
        if (!satkerId && !scope.all) satkerId = scope.satkerId;

        const rilis = this.toBoolean(dto.rilis);
        const tanggalRilis = this.toDate(dto.tanggal_rilis);
        if (rilis && !tanggalRilis) throw new BadRequestException('Tanggal rilis wajib diisi jika sudah dirilis.');

        const isPinned = this.toBoolean(dto.is_pinned);
        const payload = {
            judul,
            skala_viral: this.toSkala(dto.skala_viral),
            tanggal_rilis: tanggalRilis,
            rilis,
            keterangan: this.toText(dto.keterangan),
            is_pinned: isPinned,
            pinned_at: isPinned ? new Date() : null,
            satker_id: satkerId,
            created_by: actor.id ?? userId ?? null,
            updated_by: actor.id ?? userId ?? null
        };
        const keys = Object.keys(payload);
        const rows = await this.dataSource.query(
            `insert into bdb_kasus_menonjol (${keys.join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')}) returning id`,
            keys.map((k) => (payload as any)[k])
        );
        const id = Number(rows[0].id);
        if (lpIds.length) await this.replaceLpLinks(id, lpIds);
        return this.findOne(id, userId);
    }

    async restore(id: number, userId: number | undefined) {
        await this.ensureTables();
        const [actor, rows] = await Promise.all([
            this.resolveActor(userId),
            this.dataSource.query(`${this.buildBaseSelect()} where k.id = $1`, [id])
        ]);
        const existing = rows?.[0];
        if (!existing) throw new NotFoundException('Kasus menonjol tidak ditemukan.');
        if (!actor.isSuperAdmin && !this.canActorManageRow(existing, actor) && Number(existing.deleted_by || 0) !== Number(actor.id || 0)) {
            throw new ForbiddenException('Hanya Superadmin atau pengaju yang dapat memulihkan data ini.');
        }
        await this.dataSource.query(
            `update bdb_kasus_menonjol
             set deleted_at = null,
                 delete_status = null,
                 deleted_by = null,
                 delete_reason = null,
                 delete_requested_at = null,
                 updated_by = $2,
                 updated_at = now()
             where id = $1`,
            [id, actor.id ?? userId ?? null]
        );
        return { status: 1, message: 'Data kasus menonjol berhasil dipulihkan ke daftar aktif.' };
    }

    async approveDelete(id: number, userId: number | undefined) {
        await this.ensureTables();
        const actor = await this.resolveActor(userId);
        if (!actor.isSuperAdmin) {
            throw new ForbiddenException('Hanya Superadmin yang dapat menyetujui permohonan hapus ke arsip.');
        }
        await this.dataSource.query(
            `update bdb_kasus_menonjol
             set delete_status = 'ARCHIVED',
                 updated_by = $2,
                 updated_at = now()
             where id = $1 and deleted_at is not null`,
            [id, actor.id ?? userId ?? null]
        );
        return { status: 1, message: 'Permohonan hapus disetujui dan dipindahkan ke Arsip Terhapus.' };
    }

    async permanentDelete(id: number, userId: number | undefined) {
        await this.ensureTables();
        const actor = await this.resolveActor(userId);
        if (!actor.isSuperAdmin) {
            throw new ForbiddenException('Hanya Superadmin yang dapat menghapus data secara permanen dari arsip.');
        }
        await this.dataSource.query(`delete from bdb_kasus_menonjol_lp where kasus_menonjol_id = $1`, [id]);
        await this.dataSource.query(`delete from bdb_kasus_menonjol_attachments where kasus_menonjol_id = $1`, [id]);
        await this.dataSource.query(`delete from bdb_kasus_menonjol where id = $1`, [id]);
        return { status: 1, message: 'Data kasus menonjol dihapus permanen dari arsip.' };
    }

    async update(id: number, userId: number | undefined, dto: Payload) {
        await this.ensureTables();
        if (dto && dto._action === 'RESTORE') return this.restore(id, userId);
        if (dto && dto._action === 'APPROVE_DELETE') return this.approveDelete(id, userId);
        if (dto && dto._action === 'PERMANENT_DELETE') return this.permanentDelete(id, userId);
        const scope = await resolveScope(this.dataSource, userId);
        const existing = await this.findOne(id, userId); // scope-checked
        await this.assertCanManageRow(existing, userId, 'mengubah');

        const lpIds = dto.lp_ids !== undefined ? this.toLpIds(dto.lp_ids) : null;
        const lpRows = lpIds !== null ? await this.validateLpIds(lpIds, scope) : null;

        let satkerId = existing.satker_id;
        if (lpRows !== null) {
            if (lpRows.length) satkerId = Number(lpRows[0].satker_id) || existing.satker_id || null;
            else if (!scope.all) satkerId = scope.satkerId;
        }

        const payload: Payload = { updated_by: userId ?? null, satker_id: satkerId };
        if (dto.judul !== undefined) {
            let judul = this.toText(dto.judul);
            if (!judul) throw new BadRequestException('Judul wajib diisi.');
            const targetLpIds = lpIds !== null ? lpIds : (await this.dataSource.query('select lp_id from bdb_kasus_menonjol_lp where kasus_menonjol_id = $1 limit 1', [id])).map((r: any) => r.lp_id);
            judul = await this.enrichGenericTitle(judul, targetLpIds);
            payload.judul = judul;
        }
        if (dto.skala_viral !== undefined) payload.skala_viral = this.toSkala(dto.skala_viral);
        if (dto.tanggal_rilis !== undefined) payload.tanggal_rilis = this.toDate(dto.tanggal_rilis);
        if (dto.rilis !== undefined) payload.rilis = this.toBoolean(dto.rilis);
        if (dto.keterangan !== undefined) payload.keterangan = this.toText(dto.keterangan);
        if (dto.is_pinned !== undefined) {
            const nextPin = this.toBoolean(dto.is_pinned);
            payload.is_pinned = nextPin;
            payload.pinned_at = nextPin ? (existing.pinned_at || new Date()) : null;
        }

        const rilisFinal = dto.rilis !== undefined ? payload.rilis : existing.rilis;
        const tanggalRilisFinal = dto.tanggal_rilis !== undefined ? payload.tanggal_rilis : existing.tanggal_rilis;
        if (rilisFinal && !tanggalRilisFinal) throw new BadRequestException('Tanggal rilis wajib diisi jika sudah dirilis.');

        const keys = Object.keys(payload);
        const sets = keys.map((k, i) => `${k} = $${i + 1}`);
        sets.push('updated_at = now()');
        const params = keys.map((k) => payload[k]);
        params.push(id);
        await this.dataSource.query(`update bdb_kasus_menonjol set ${sets.join(', ')} where id = $${params.length} and deleted_at is null`, params);

        if (lpIds !== null) await this.replaceLpLinks(id, lpIds);
        return this.findOne(id, userId);
    }

    async setPin(id: number, userId: number | undefined, pinned?: any) {
        await this.ensureTables();
        const existing = await this.findOne(id, userId);
        await this.assertCanManageRow(existing, userId, 'menyematkan');
        const nextPin = pinned !== undefined && pinned !== null ? this.toBoolean(pinned) : !Boolean(existing.is_pinned);
        await this.dataSource.query(
            `update bdb_kasus_menonjol
             set is_pinned = $2,
                 pinned_at = case when $2 then now() else null end,
                 updated_by = $3,
                 updated_at = now()
             where id = $1 and deleted_at is null`,
            [id, nextPin, userId ?? null]
        );
        return this.findOne(id, userId);
    }

    async remove(id: number, userId: number | undefined, alasan?: string) {
        await this.ensureTables();
        const existing = await this.findOne(id, userId); // scope-checked
        const actor = await this.assertCanManageRow(existing, userId, 'menghapus');
        const reason = this.toText(alasan) || (actor.isSuperAdmin ? 'Dihapus ke arsip oleh Superadmin' : 'Permohonan hapus oleh pengelola data');
        const nextStatus = actor.isSuperAdmin ? 'ARCHIVED' : 'PENDING_DELETE';
        await this.dataSource.query(
            `update bdb_kasus_menonjol
             set deleted_at = now(),
                 delete_status = $2,
                 deleted_by = $3,
                 delete_reason = $4,
                 delete_requested_at = now(),
                 updated_by = $3,
                 updated_at = now()
             where id = $1`,
            [id, nextStatus, actor.id ?? userId ?? null, reason]
        );
        return {
            status: 1,
            delete_status: nextStatus,
            message: actor.isSuperAdmin
                ? 'Kasus menonjol dipindahkan ke Arsip Terhapus.'
                : 'Permohonan hapus berhasil dikirim dan ditampung di tab Permohonan Hapus & Arsip.'
        };
    }

    // ===== Lampiran (MinIO) =====
    async addAttachments(kasusId: number, userId: number | undefined, files: UploadedFileLike[], _body?: any) {
        const existing = await this.findOne(kasusId, userId); // scope-check
        await this.assertCanManageRow(existing, userId, 'menambahkan lampiran pada');
        if (!files?.length) return this.listAttachments(kasusId, userId);
        for (const f of files) {
            const key = await this.minio.upload(f, 'kasus-menonjol');
            await this.dataSource.query(
                `insert into bdb_kasus_menonjol_attachments (kasus_menonjol_id, file_name, object_key, content_type, size) values ($1,$2,$3,$4,$5)`,
                [kasusId, f.originalname, key, f.mimetype || null, f.size || null]
            );
        }
        return this.listAttachments(kasusId, userId);
    }

    async listAttachments(kasusId: number, userId: number | undefined) {
        await this.findOne(kasusId, userId); // scope-check
        const rows = await this.dataSource.query(
            `select id, file_name, object_key, content_type, size, created_at from bdb_kasus_menonjol_attachments where kasus_menonjol_id = $1 order by id desc`,
            [kasusId]
        );
        const data = [];
        for (const r of rows) {
            let url: string | null = null;
            try {
                url = await this.minio.presignedUrl(r.object_key, 3600);
            } catch {
                url = null;
            }
            data.push({ id: r.id, file_name: r.file_name, content_type: r.content_type, size: r.size, created_at: r.created_at, url });
        }
        return { status: 1, data };
    }

    async removeAttachment(attId: number, userId: number | undefined) {
        const rows = await this.dataSource.query(`select kasus_menonjol_id, object_key from bdb_kasus_menonjol_attachments where id = $1`, [attId]);
        if (!rows.length) throw new NotFoundException('Lampiran tidak ditemukan.');
        const existing = await this.findOne(Number(rows[0].kasus_menonjol_id), userId); // scope-check
        await this.assertCanManageRow(existing, userId, 'menghapus lampiran pada');
        try {
            await this.minio.remove(rows[0].object_key);
        } catch {
            /* biarkan hapus metadata walau objek gagal dihapus */
        }
        await this.dataSource.query(`delete from bdb_kasus_menonjol_attachments where id = $1`, [attId]);
        return { status: 1, message: 'Lampiran dihapus.' };
    }
}
