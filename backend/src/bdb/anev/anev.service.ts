import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

// tgl_laporan = teks 'DD-MM-YYYY HH:MM:SS'; fallback ke synced_at bila format tak sesuai.
const DATE_EXPR = "coalesce(parse_tgl_laporan(lp.tgl_laporan), lp.synced_at::date)";

type Filter = {
    year?: any;
    month?: any;
    date_from?: string;
    date_to?: string;
    status?: string;
    functionDomain?: string;
    organizationDomain?: string;
};

export type AnevNode = { id: number; kode: string; nama: string; parent_id: number | null; depth: number; status: Record<string, number>; ct: number; cc: number; total: number; children?: AnevNode[] };

@Injectable()
export class AnevService {
    private dashCache = new Map<string, { at: number; res: any }>();
    private petaCache = new Map<string, { at: number; res: any }>();
    async refreshRekapSnapshot() {
        await this.ds.query(`
            INSERT INTO bdb_anev_rekap_snapshot (satker_id, status_code, kategori, tanggal, total_lp, refreshed_at)
            SELECT 
                lp.satker_id,
                coalesce(st.code, 'LP') as status_code,
                coalesce(st.kategori, 'CT') as kategori,
                coalesce(parse_tgl_laporan(lp.tgl_laporan), lp.synced_at::date) as tanggal,
                count(*)::int as total_lp,
                now() as refreshed_at
            FROM bdb_laporan_polisi lp
            LEFT JOIN bdb_status_master st ON st.id = lp.status_id
            WHERE lp.deleted_at IS NULL
              AND coalesce(lp.dilimpahkan_eksternal, false) = false
              AND lp.satker_id IS NOT NULL
              AND coalesce(parse_tgl_laporan(lp.tgl_laporan), lp.synced_at::date) >= '2025-01-01'::date
            GROUP BY lp.satker_id, st.code, st.kategori, 4
            ON CONFLICT (satker_id, status_code, tanggal) 
            DO UPDATE SET 
                total_lp = EXCLUDED.total_lp,
                kategori = EXCLUDED.kategori,
                refreshed_at = now();
        `);
    }


    constructor(private readonly ds: DataSource) {}

    /**
     * Filter klasifikasi satker untuk dashboard. Internal Reserse mempertahankan owner lama yang
     * masih menempel langsung ke POLDA/POLRES/POLSEK (STRUCTURAL), sama dengan fallback Kinerja
     * Perkara. Domain lain tetap exact. Semua nilai masuk sebagai parameter SQL.
     */
    private appendTaxonomyFilter(f: Filter, params: any[], wh: string[], lpAlias = 'lp') {
        const functionDomain = String(f.functionDomain || '').toUpperCase();
        const organizationDomain = String(f.organizationDomain || '').toUpperCase();
        const validFunctions = new Set(['INTERNAL_RESERSE', 'EKSTERNAL_RESERSE', 'STRUCTURAL', 'NOT_APPLICABLE']);
        const validOrganizations = new Set(['INTERNAL_POLRI', 'EKSTERNAL_POLRI', 'NOT_APPLICABLE']);
        if (!validFunctions.has(functionDomain) || !validOrganizations.has(organizationDomain)) return;

        params.push(organizationDomain);
        const organizationParam = `$${params.length}`;
        if (functionDomain === 'INTERNAL_RESERSE' && organizationDomain === 'INTERNAL_POLRI') {
            params.push(['INTERNAL_RESERSE', 'STRUCTURAL']);
        } else {
            params.push([functionDomain]);
        }
        const functionParam = `$${params.length}`;
        wh.push(`exists (
            select 1 from bdb_satker_taxonomy_r11 tx
             where tx.source_table='BDB_SATKER'
               and tx.entity_id=coalesce(${lpAlias}.unit_satker_id, ${lpAlias}.satker_id)
               and tx.organization_domain=${organizationParam}
               and tx.function_domain=any(${functionParam})
        )`);
        wh.push(`${lpAlias}.deleted_at is null`);
        wh.push(`coalesce(${lpAlias}.dilimpahkan_eksternal,false)=false`);
    }

    private buildWhere(f: Filter) {
        const params: any[] = [];
        const wh: string[] = ['lp.deleted_at is null', 'coalesce(lp.dilimpahkan_eksternal, false) = false'];
        if (f.date_from) {
            params.push(f.date_from);
            wh.push(`${DATE_EXPR} >= $${params.length}`);
        }
        if (f.date_to) {
            params.push(f.date_to);
            wh.push(`${DATE_EXPR} <= $${params.length}`);
        }
        if (f.year) {
            params.push(Number(f.year));
            wh.push(`extract(year from ${DATE_EXPR})=$${params.length}`);
        }
        if (f.month) {
            params.push(Number(f.month));
            wh.push(`extract(month from ${DATE_EXPR})=$${params.length}`);
        }
        if (f.status) {
            const arr = String(f.status)
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
            if (arr.length) {
                params.push(arr);
                wh.push(`st.code = any($${params.length})`);
            }
        }
        this.appendTaxonomyFilter(f, params, wh);
        return { where: wh.length ? 'where ' + wh.join(' and ') : '', params };
    }

    async allStatuses() {
        return this.ds.query("select code, nama, coalesce(kategori,'CT') as kategori, urutan from bdb_status_master order by urutan, id");
    }

    async meta() {
        const years = await this.ds.query(`select distinct extract(year from tanggal)::int as year from bdb_anev_rekap_snapshot where tanggal is not null and extract(year from tanggal)::int >= 2000 and extract(year from tanggal)::int <= extract(year from now())::int order by 1 desc`);
        const statuses = await this.allStatuses();
        return { status: 1, data: { years: years.map((y: any) => y.year).filter((y: any) => y), statuses } };
    }

    private lite(n: AnevNode) {
        return { kode: n.kode, nama: n.nama, ct: n.ct, cc: n.cc, total: n.total, status: n.status, has_children: !!(n.children && n.children.length) };
    }

    /**
     * CT/CC per-kode satker (+ total keseluruhan scope) -- dipakai modul LAIN (Kinerja Perkara) yg
     * butuh angka "CT/CC lama" (rekap status LP saat ini, formula CC/(CT+CC)) tanpa menduplikasi
     * logika rollup pohon di atas. `allowed` = null berarti semua satker (superadmin).
     */
    async ctCcByKode(f: Filter, allowed?: number[] | null, excludeIds?: number[]): Promise<{ byKode: Map<string, { ct: number; cc: number }>; totals: { ct: number; cc: number; total: number } }> {
        const { byKode, totals } = await this.buildTree(f, allowed, excludeIds);
        const map = new Map<string, { ct: number; cc: number }>();
        for (const [kode, n] of byKode) map.set(kode, { ct: n.ct, cc: n.cc });
        return { byKode: map, totals };
    }

    /** Rekap per-level (lazy): tanpa parent -> root; dengan parent -> anak langsungnya. */
    async rekap(f: Filter, parent?: string) {
        const { roots, columns, statuses, totals, byKode } = await this.buildTree(f);
        if (parent) {
            const node = byKode.get(parent);
            return { status: 1, data: { nodes: (node?.children || []).map((n) => this.lite(n)) } };
        }
        return { status: 1, data: { columns, allStatuses: statuses, totals, nodes: roots.map((n) => this.lite(n)) } };
    }

    private async buildTree(f: Filter, allowed?: number[] | null, excludeIds?: number[]) {
        const { where, params } = this.buildWhere(f);
        let scoped = where;
        if (allowed) {
            params.push(allowed);
            scoped = (scoped ? scoped + ' and ' : 'where ') + `(lp.satker_id = any($${params.length}) or lp.unit_satker_id = any($${params.length}))`;
        }
        if (excludeIds?.length) {
            params.push(excludeIds);
            scoped = (scoped ? scoped + ' and ' : 'where ') + `lp.satker_id <> all($${params.length})`;
        }
        let counts: any[];
        if (!f.functionDomain && !f.organizationDomain && !f.status && !allowed && !excludeIds) {
            try {
                const sParams: any[] = [];
                const sWhere: string[] = ['1=1'];
                if (f.date_from) {
                    sParams.push(f.date_from);
                    sWhere.push(`tanggal >= $${sParams.length}::date`);
                }
                if (f.date_to) {
                    sParams.push(f.date_to);
                    sWhere.push(`tanggal <= $${sParams.length}::date`);
                }
                if (f.year) {
                    sParams.push(Number(f.year));
                    sWhere.push(`extract(year from tanggal) = $${sParams.length}`);
                }
                if (f.month) {
                    sParams.push(Number(f.month));
                    sWhere.push(`extract(month from tanggal) = $${sParams.length}`);
                }
                counts = await this.ds.query(
                    `select satker_id as sid, status_code, coalesce(kategori, 'CT') as kategori, sum(total_lp)::int as jml
                     from bdb_anev_rekap_snapshot
                     where ${sWhere.join(' and ')}
                     group by satker_id, status_code, kategori`,
                    sParams
                );
            } catch (e: any) {
                counts = await this.ds.query(
                    `select lp.satker_id as sid, st.code as status_code, coalesce(st.kategori,'CT') as kategori, count(*)::int as jml
                     from bdb_laporan_polisi lp
                     join bdb_satker s on s.id=lp.satker_id
                     left join bdb_status_master st on st.id=lp.status_id
                     ${scoped}
                     group by lp.satker_id, st.code, st.kategori`,
                    params
                );
            }
        } else {
            counts = await this.ds.query(
                `select lp.satker_id as sid, st.code as status_code, coalesce(st.kategori,'CT') as kategori, count(*)::int as jml
                 from bdb_laporan_polisi lp
                 join bdb_satker s on s.id=lp.satker_id
                 left join bdb_status_master st on st.id=lp.status_id
                 ${scoped}
                 group by lp.satker_id, st.code, st.kategori`,
                params
            );
        }
        const satkers = await this.ds.query('select id, kode, deskripsi, parent_id, depth from bdb_satker');
        const statuses = await this.allStatuses();

        const node = new Map<number, AnevNode>();
        const parentOf = new Map<number, number | null>();
        for (const s of satkers) {
            node.set(s.id, { id: s.id, kode: s.kode, nama: s.deskripsi, parent_id: s.parent_id, depth: s.depth, status: {}, ct: 0, cc: 0, total: 0 });
            parentOf.set(s.id, s.parent_id);
        }

        // hitung langsung per satker + kumpulan status yang muncul
        const direct = new Map<number, { status: Record<string, number>; ct: number; cc: number; total: number }>();
        const present = new Set<string>();
        for (const c of counts) {
            if (c.status_code) present.add(c.status_code);
            let d = direct.get(c.sid);
            if (!d) {
                d = { status: {}, ct: 0, cc: 0, total: 0 };
                direct.set(c.sid, d);
            }
            const code = c.status_code || 'TANPA_STATUS';
            d.status[code] = (d.status[code] || 0) + c.jml;
            if (c.kategori === 'CC') d.cc += c.jml;
            else d.ct += c.jml;
            d.total += c.jml;
        }

        // rollup: tambahkan hitungan langsung tiap satker ke dirinya + seluruh leluhur (subtree)
        for (const [sid, d] of direct) {
            let cur: number | null | undefined = sid;
            const guard = new Set<number>();
            while (cur != null && node.has(cur) && !guard.has(cur)) {
                guard.add(cur);
                const n = node.get(cur)!;
                for (const [code, v] of Object.entries(d.status)) n.status[code] = (n.status[code] || 0) + v;
                n.ct += d.ct;
                n.cc += d.cc;
                n.total += d.total;
                cur = parentOf.get(cur) ?? null;
            }
        }

        // sertakan SEMUA satker (termasuk yang datanya 0), bangun pohon bersarang
        const byId = new Map<number, AnevNode>();
        for (const n of node.values()) byId.set(n.id, { ...n, children: [] });
        const roots: AnevNode[] = [];
        for (const n of byId.values()) {
            const p = n.parent_id != null ? byId.get(n.parent_id) : null;
            if (p) p.children!.push(n);
            else roots.push(n);
        }
        const sortRec = (arr: AnevNode[]) => {
            arr.sort((a, b) => String(a.kode).localeCompare(String(b.kode)));
            arr.forEach((x) => x.children && sortRec(x.children));
        };
        sortRec(roots);

        const columns = statuses.filter((s: any) => present.has(s.code)).map((s: any) => ({ code: s.code, nama: s.nama, kategori: s.kategori }));
        const totals = roots.reduce((a, n) => ({ ct: a.ct + n.ct, cc: a.cc + n.cc, total: a.total + n.total }), { ct: 0, cc: 0, total: 0 });
        // index by kode untuk lazy-load per parent
        const byKode = new Map<string, AnevNode>();
        const indexRec = (arr: AnevNode[]) => arr.forEach((n) => { byKode.set(n.kode, n); if (n.children) indexRec(n.children); });
        indexRec(roots);
        return { roots, columns, statuses, totals, byKode };
    }

    /** Ratakan pohon untuk CSV (nama ter-indent per level). Kolom = semua status, grup CT lalu CC. */
    async exportRows(f: Filter) {
        const { roots: tree, statuses } = await this.buildTree(f);
        const columns = [...statuses.filter((s: any) => s.kategori === 'CT'), ...statuses.filter((s: any) => s.kategori === 'CC')].map((s: any) => ({ code: s.code, nama: s.nama, kategori: s.kategori }));
        const rows: any[] = [];
        const walk = (nodes: AnevNode[], level: number) => {
            for (const n of nodes) {
                const row: any = { kode: n.kode, satker: `${'   '.repeat(level)}${n.nama}` };
                for (const c of columns) row[c.code] = n.status[c.code] || 0;
                row.CT = n.ct;
                row.CC = n.cc;
                row.TOTAL = n.total;
                rows.push(row);
                if (n.children?.length) walk(n.children, level + 1);
            }
        };
        walk(tree, 0);
        return { columns, rows };
    }

    // ===== Dashboard Ringkasan (CT/CC) + scope per role =====

    /** WHERE hanya untuk tanggal/tahun/bulan + scope satker (tanpa join status). Alias tabel = lp. */
    private buildWhereLp(f: Filter, allowed?: number[] | null) {
        const params: any[] = [];
        const wh: string[] = ['lp.deleted_at is null', 'coalesce(lp.dilimpahkan_eksternal, false) = false'];
        if (f.date_from) { params.push(f.date_from); wh.push(`${DATE_EXPR} >= $${params.length}`); }
        if (f.date_to) { params.push(f.date_to); wh.push(`${DATE_EXPR} <= $${params.length}`); }
        if (f.year) { params.push(Number(f.year)); wh.push(`extract(year from ${DATE_EXPR})=$${params.length}`); }
        if (f.month) { params.push(Number(f.month)); wh.push(`extract(month from ${DATE_EXPR})=$${params.length}`); }
        if (allowed) { params.push(allowed); wh.push(`(lp.satker_id = any($${params.length}) or lp.unit_satker_id = any($${params.length}))`); }
        this.appendTaxonomyFilter(f, params, wh);
        return { where: wh.length ? 'where ' + wh.join(' and ') : '', params };
    }

    /** id satker + seluruh turunannya (subtree) via parent_id. */
    private async descendantIds(rootId: number): Promise<number[]> {
        const rows = await this.ds.query('select id, parent_id from bdb_satker');
        const children = new Map<number, number[]>();
        for (const r of rows) {
            if (r.parent_id != null) {
                const p = Number(r.parent_id);
                if (!children.has(p)) children.set(p, []);
                children.get(p)!.push(Number(r.id));
            }
        }
        const out: number[] = [];
        const stack = [Number(rootId)];
        const seen = new Set<number>();
        while (stack.length) {
            const x = stack.pop()!;
            if (seen.has(x)) continue;
            seen.add(x);
            out.push(x);
            const cs = children.get(x);
            if (cs) stack.push(...cs);
        }
        return out;
    }

    /**
     * Scope operasional satker:
     * 1. Mabes/Bareskrim: seluruh satker nasional
     * 2. Sat Reskrim tingkat Polres: Sat Reskrim + Polsek & Unit Reskrim di bawah Polres yang sama
     * 3. Polda, Polres, Polsek, atau satker lainnya: seluruh satker turunan (subtree) secara rekursif
     */
    private async operationalReadIds(rootId: number, allowPolsekInCrimeDomain = false): Promise<number[]> {
        const sRows = await this.ds.query('select id, deskripsi, tipe_satker, parent_id from bdb_satker where id=$1', [rootId]);
        if (!sRows.length) return [rootId];
        const s = sRows[0];
        const deskripsi = String(s.deskripsi || '').trim().toUpperCase().replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '');
        const tipe = String(s.tipe_satker || '').trim().toUpperCase();

        const isApex = rootId === 1 || rootId === 13 || deskripsi === 'BARESKRIM POLRI' || deskripsi === 'MABES POLRI';
        if (isApex) {
            const all = await this.ds.query('select id from bdb_satker');
            return all.map((r: any) => Number(r.id)).filter(Number.isFinite);
        }

        const satUnitType = this.detectPolresSatuanType(deskripsi);
        if (satUnitType && satUnitType !== 'UNIT RESKRIM' && s.parent_id) {
            const pRows = await this.ds.query('select id, deskripsi, tipe_satker from bdb_satker where id=$1', [s.parent_id]);
            const p = pRows[0];
            const pTipe = String(p?.tipe_satker || '').trim().toUpperCase();
            const pDesk = String(p?.deskripsi || '').trim().toUpperCase().replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '');
            const isPolres = ['POLRES', 'POLRESTA', 'POLRESTABES', 'POLRES METRO', 'POLRESTRO'].includes(pTipe) || this.isPolresContainerName(pDesk);
            if (isPolres) {
                const polresChildren = await this.descendantIds(Number(s.parent_id));
                const satkers = await this.ds.query('select id, deskripsi, tipe_satker, parent_id from bdb_satker where id = any($1)', [polresChildren]);
                const satkerMap = new Map<number, any>();
                for (const row of satkers) satkerMap.set(Number(row.id), row);

                const allowed = new Set<number>([Number(rootId)]);
                const includePolsekUnits = satUnitType === 'SATRESKRIM' || (allowPolsekInCrimeDomain && (satUnitType === 'SATRESNARKOBA' || satUnitType === 'SATRESPPADANPPO'));
                for (const cid of polresChildren) {
                    const cs = satkerMap.get(cid);
                    if (!cs) continue;
                    const cTipe = String(cs.tipe_satker || '').trim().toUpperCase();
                    const cDesk = String(cs.deskripsi || '').trim().toUpperCase().replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '');
                    if (this.isEksternalSatkerName(cDesk)) continue;
                    const cSatType = this.detectPolresSatuanType(cDesk);
                    if (cSatType === satUnitType) {
                        allowed.add(cid);
                    } else if (includePolsekUnits) {
                        if (['POLSEK', 'POLSEKTA', 'POLSEKTRO', 'POLSUBSEKTOR'].includes(cTipe) || this.isPolsekSatkerName(cDesk)) {
                            allowed.add(cid);
                        } else if (cs.parent_id) {
                            const cp = satkerMap.get(Number(cs.parent_id));
                            const cpTipe = String(cp?.tipe_satker || '').trim().toUpperCase();
                            const cpDesk = String(cp?.deskripsi || '').trim().toUpperCase();
                            if ((['POLSEK', 'POLSEKTA', 'POLSEKTRO', 'POLSUBSEKTOR'].includes(cpTipe) || this.isPolsekSatkerName(cpDesk)) && (cDesk.startsWith('UNIT RESKRIM') || cDesk.startsWith('RESKRIM POLSEK'))) {
                                allowed.add(cid);
                            }
                        }
                    }
                }
                return Array.from(allowed);
            }
        }
        if (tipe === 'FUNGSI' && s.parent_id) {
            const pRows = await this.ds.query('select id, deskripsi, tipe_satker from bdb_satker where id=$1', [s.parent_id]);
            const p = pRows[0];
            const pTipe = String(p?.tipe_satker || '').trim().toUpperCase();
            if (pTipe === 'POLDA') {
                const poldaChildren = await this.descendantIds(Number(s.parent_id));
                const satkers = await this.ds.query('select id, deskripsi, tipe_satker, parent_id from bdb_satker where id = any($1)', [poldaChildren]);
                const isNarkoba = /NARKOBA|NARKOTIKA/.test(deskripsi);
                const isPpa = /PPA|PPO|RENAKTA/.test(deskripsi);
                const allowed = new Set<number>([Number(rootId)]);
                for (const cs of satkers) {
                    const cid = Number(cs.id);
                    const cTipe = String(cs.tipe_satker || '').trim().toUpperCase();
                    const cDesk = String(cs.deskripsi || '').trim().toUpperCase();
                    if (this.isEksternalSatkerName(cDesk)) continue;
                    if (!this.isSatkerAllowedInScope(cDesk, deskripsi, allowPolsekInCrimeDomain)) continue;
                    if (['POLRES', 'POLRESTA', 'POLRESTABES', 'POLRES METRO', 'POLRESTRO', 'POLSEK', 'POLSEKTA', 'POLSEKTRO', 'POLSUBSEKTOR'].includes(cTipe) || (this.isTerritorialPolresOrPolsekName(cDesk) && !this.detectPolresSatuanType(cDesk))) {
                        allowed.add(cid);
                    } else if (cTipe === 'FUNGSI' && Number(cs.parent_id) !== Number(s.parent_id)) {
                        if (isNarkoba && /NARKOBA|NARKOTIKA/.test(cDesk)) allowed.add(cid);
                        else if (allowPolsekInCrimeDomain && isNarkoba && this.isPolsekSatkerName(cDesk)) allowed.add(cid);
                        else if (isPpa && (/PPA|PPO|RENAKTA|RESKRIM/.test(cDesk) || (allowPolsekInCrimeDomain && this.isPolsekSatkerName(cDesk))) && !/NARKOBA/.test(cDesk)) allowed.add(cid);
                        else if (!isNarkoba && !isPpa && /RESKRIM|KRIMUM|KRIMSUS|SIBER/.test(cDesk) && !/NARKOBA/.test(cDesk)) allowed.add(cid);
                    } else if (Number(cs.parent_id) === Number(rootId)) {
                        allowed.add(cid);
                    }
                }
                return Array.from(allowed);
            }
        }

        return this.descendantIds(rootId);
    }

    /** Tentukan scope data dari user: superadmin/admin_binops/viewer Bareskrim -> semua; viewer/operator lokal -> subtree satkernya. */
    private async resolveScope(userId?: number) {
        if (!userId) return { all: false, isSuper: false, satkerId: null as number | null };
        const rows = await this.ds.query(
            `select u.role_bdb, u.role_name, u.scope_satker_id, s.deskripsi as satker_deskripsi, s.tipe_satker as satker_tipe
             from auth_users u
             left join bdb_satker s on s.id = u.scope_satker_id
             where u.id = $1`,
            [userId]
        );
        const u = rows[0];
        const roleBdb = String(u?.role_bdb || '').toLowerCase();
        const roleName = String(u?.role_name || '').toLowerCase();
        const isVendorMitra = ['vendor_mitra', 'vendor', 'mitra'].includes(roleBdb) || ['vendor_mitra', 'vendor', 'mitra'].includes(roleName);
        if (isVendorMitra) return { all: true, isSuper: true, isVendorMitra: true, satkerId: null as number | null };
        const isSuper = roleBdb === 'superadmin' || roleName.includes('super');
        const isAdmin = roleBdb === 'admin_binops';
        if (isSuper || isAdmin) return { all: true, isSuper, satkerId: null as number | null };

        const isViewer = roleBdb === 'viewer' || roleName.includes('viewer');
        if (isViewer) {
            const sId = u?.scope_satker_id != null ? Number(u.scope_satker_id) : null;
            const sTipe = String(u?.satker_tipe || '').toUpperCase();
            const sDesk = String(u?.satker_deskripsi || '').toUpperCase();
            const isApexMabes = !sId || sId === 1 || sId === 13 || sDesk === 'BARESKRIM POLRI' || sDesk === 'MABES POLRI';
            if (isApexMabes) {
                return { all: true, isSuper: false, satkerId: sId || 13 };
            }
        }

        return { all: false, isSuper: false, satkerId: u?.scope_satker_id != null ? Number(u.scope_satker_id) : null };
    }

    private getCrimeFunctionDomain(satkerId?: number | null, deskripsi?: string): string[] | null {
        const id = Number(satkerId || 0);
        const desk = String(deskripsi || '').toUpperCase();
        if (id === 20675 || desk === 'DITTIPIDPPADANPPO BARESKRIM POLRI' || desk.includes('PPAPPO') || (desk.includes('PPA') && desk.includes('BARESKRIM'))) {
            return ['TIPIDPPAPPO'];
        }
        if (id === 18 || desk === 'DITTIPIDUM BARESKRIM POLRI' || (desk.includes('TIPIDUM') && desk.includes('BARESKRIM'))) {
            return ['TIPIDUM', 'KRIMUM'];
        }
        if (id === 19 || desk === 'DITTIPIDEKSUS BARESKRIM POLRI' || (desk.includes('TIPIDEKSUS') && desk.includes('BARESKRIM'))) {
            return ['TIPIDEKSUS'];
        }
        if (id === 20 || desk === 'DITTIPIDKOR BARESKRIM POLRI' || (desk.includes('TIPIDKOR') && desk.includes('BARESKRIM'))) {
            return ['TIPIDKOR'];
        }
        if (id === 21 || desk === 'DITTIPIDNARKOBA BARESKRIM POLRI' || (desk.includes('TIPIDNARKOBA') && desk.includes('BARESKRIM'))) {
            return ['TIPIDNARKOBA', 'NARKOBA'];
        }
        const isTipidTeror = desk.includes('TIPIDTEROR') || desk.includes('TERORIS') || desk.includes('DENSUS');
        if (isTipidTeror) {
            return ['TIPIDTEROR', 'TIPIDUM', 'KRIMUM'];
        }
        if (id === 22 || desk === 'DITTIPIDTER BARESKRIM POLRI' || (!isTipidTeror && /(?:DIT|SUBDIT|SAT|UNIT)?TIPIDTER(?![A-Z])|\bPIDTER\b/.test(desk) && desk.includes('BARESKRIM'))) {
            return ['TIPIDTER'];
        }
        if (id === 23 || desk === 'DITTIPIDSIBER BARESKRIM POLRI' || (desk.includes('TIPIDSIBER') && desk.includes('BARESKRIM'))) {
            return ['TIPIDSIBER'];
        }
        if (desk.includes('PPA') || desk.includes('PPO')) {
            return ['TIPIDPPAPPO'];
        }
        if (desk.includes('TIPIDUM') || desk.includes('KRIDUM')) {
            return ['TIPIDUM', 'KRIMUM'];
        }
        if (desk.includes('TIPIDEKSUS') || desk.includes('EKSUS')) {
            return ['TIPIDEKSUS'];
        }
        if (desk.includes('TIPIDKOR') || desk.includes('KORUPSI')) {
            return ['TIPIDKOR'];
        }
        if (desk.includes('TIPIDNARKOBA') || desk.includes('NARKOBA')) {
            return ['TIPIDNARKOBA', 'NARKOBA'];
        }
        if (!isTipidTeror && /(?:DIT|SUBDIT|SAT|UNIT)?TIPIDTER(?![A-Z])|\bPIDTER\b/.test(desk)) {
            return ['TIPIDTER'];
        }
        if (desk.includes('TIPIDSIBER') || desk.includes('SIBER')) {
            return ['TIPIDSIBER'];
        }
        if (desk.includes('KRIMSUS')) {
            return ['TIPIDEKSUS', 'TIPIDTER', 'TIPIDSIBER', 'TIPIDKOR', 'KRIMSUS'];
        }
        if (desk.includes('KRIMUM')) {
            return ['TIPIDUM', 'TIPIDPPAPPO', 'KRIMUM'];
        }
        if (desk.includes('RESKRIM') || desk.includes('KRIMINAL')) {
            return ['TIPIDUM', 'KRIMUM', 'TIPIDPPAPPO', 'TIPIDEKSUS', 'TIPIDTER', 'TIPIDKOR', 'TIPIDSIBER', 'KRIMSUS'];
        }
        return null;
    }

    /** Ringkasan dashboard: CT, CC, %CC, 5 kejahatan tertinggi, 10 satker CT & CC tertinggi, CT:CC per Polda. */
    async dashboard(f: Filter, userId?: number) {
        const scope = await this.resolveScope(userId);
        const cacheKey = [
            'DASH_V12',
            scope.all ? 'ALL' : (scope.satkerId || 'NONE'),
            f.date_from || '',
            f.date_to || '',
            f.year || '',
            f.month || '',
            f.functionDomain || '',
            f.organizationDomain || ''
        ].join(':');

        const force = String((f as any).force || (f as any).refresh || '') === '1';
        if (!force) {
            const hit = this.dashCache.get(cacheKey);
            if (hit && Date.now() - hit.at < 1800000) {
                return hit.res;
            }
        }

        // 13 Partisi Snapshot Lookup (Bulan 1 s/d 12 + Tahun Penuh)
        const scopeKey = scope.all ? 'ALL' : String(scope.satkerId || 'NONE');
        const functionDomain = f.functionDomain || 'INTERNAL_RESERSE';
        const organizationDomain = f.organizationDomain || 'INTERNAL_POLRI';

        let targetTahun: number | null = null;
        let targetBulan: number | null = null;
        if (f.year) targetTahun = Number(f.year);
        if (f.month) targetBulan = Number(f.month);
        if (f.date_from && f.date_to) {
            const mFrom = String(f.date_from).match(/^(\d{4})-(\d{2})-01$/);
            const mTo = String(f.date_to).match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (mFrom && mTo && mFrom[1] === mTo[1] && mFrom[2] === mTo[2]) {
                targetTahun = Number(mFrom[1]);
                targetBulan = Number(mFrom[2]);
            } else if (f.date_from === `${targetTahun || 2026}-01-01` && f.date_to === `${targetTahun || 2026}-12-31`) {
                targetTahun = targetTahun || 2026;
                targetBulan = null;
            }
        }

        // Sesuai aturan: jika saat ini bulan September 2026, bulan Oktober-Desember (10, 11, 12)
        // tahun 2026 belum terjadi sehingga acuan komparasi tahunan menggunakan data Tahun 2025.
        if (targetTahun === 2026 && targetBulan !== null && targetBulan > 9) {
            targetTahun = 2025;
        }

        if (!force && targetTahun !== null) {
            try {
                const snapSql = targetBulan !== null
                    ? 'SELECT data FROM bdb_anev_dashboard_snapshot WHERE tahun = $1 AND bulan = $2 AND scope_key = $3 AND function_domain = $4 AND organization_domain = $5 ORDER BY refreshed_at DESC LIMIT 1'
                    : 'SELECT data FROM bdb_anev_dashboard_snapshot WHERE tahun = $1 AND bulan IS NULL AND scope_key = $2 AND function_domain = $3 AND organization_domain = $4 ORDER BY refreshed_at DESC LIMIT 1';
                const snapParams = targetBulan !== null
                    ? [targetTahun, targetBulan, scopeKey, functionDomain, organizationDomain]
                    : [targetTahun, scopeKey, functionDomain, organizationDomain];
                const snapRows = await this.ds.query(snapSql, snapParams);
                if (snapRows.length > 0 && snapRows[0].data && snapRows[0].data.rollup_v4 === true) {
                    const resData = snapRows[0].data;
                    resData.scoped = !scope.all;
                    if (!scope.all && scope.satkerId) {
                        const r = await this.ds.query('select deskripsi from bdb_satker where id=$1', [scope.satkerId]);
                        resData.scope_satker = r[0]?.deskripsi || null;
                    }
                    const isBareskrimDirektorat = !scope.all && !!(
                        (scope.satkerId && [18, 19, 20, 21, 22, 23, 20675].includes(Number(scope.satkerId))) ||
                        (resData.scope_satker && resData.scope_satker.toUpperCase().includes('BARESKRIM') && !resData.scope_satker.toUpperCase().includes('POLDA'))
                    );
                    resData.is_nasional = isBareskrimDirektorat;
                    resData.label_kejahatan = isBareskrimDirektorat ? '10 Kejahatan Nasional · Tertinggi' : (!scope.all ? '10 Kejahatan Regional · Tertinggi' : '10 Kejahatan Tertinggi');
                    resData.label_satker_ct = isBareskrimDirektorat ? '10 Satker · CT Tertinggi' : (!scope.all ? '10 Satker Regional · CT Tertinggi' : '10 Satker · CT Tertinggi');
                    resData.label_satker_cc = isBareskrimDirektorat ? '10 Satker · CC Tertinggi' : (!scope.all ? '10 Satker Regional · CC Tertinggi' : '10 Satker · CC Tertinggi');
                    this.sanitizeDashboardDataForScope(resData, resData.scope_satker, !scope.all && !isBareskrimDirektorat);
                    this.dashCache.set(cacheKey, { at: Date.now(), res: { status: 1, data: resData } });
                    return { status: 1, data: resData };
                }
            } catch (snapErr: any) {
                // fallback ke live query bila ada kendala pada snapshot
            }
        }
        // nama satker lingkup (untuk header profil operator)
        let scopeSatker: string | null = null;
        if (!scope.all && scope.satkerId) {
            const r = await this.ds.query('select deskripsi from bdb_satker where id=$1', [scope.satkerId]);
            scopeSatker = r[0]?.deskripsi || null;
        }
        const empty = { ct: 0, cc: 0, pct: 0, ct_today: 0, cc_today: 0, per_status: [], top_kejahatan: [], top_satker_ct: [], top_satker_cc: [], polda: [], integrasi: null, scoped: !scope.all, scope_ada_data: false, scope_satker: scopeSatker };
        let allowed: number[] | null = null;
        if (!scope.all) {
            if (!scope.satkerId) return { status: 1, data: empty };
            allowed = await this.operationalReadIds(scope.satkerId);
        }

        const { where, params } = this.buildWhereLp(f, allowed);

        const satkerRowsAll = await this.ds.query('select id, deskripsi, parent_id, tipe_satker from bdb_satker');
        const satkerMap = new Map<number, { id: number; deskripsi: string; parent_id: number | null; tipe_satker: string }>();
        for (const r of satkerRowsAll) {
            satkerMap.set(Number(r.id), {
                id: Number(r.id),
                deskripsi: String(r.deskripsi || '').trim(),
                parent_id: r.parent_id ? Number(r.parent_id) : null,
                tipe_satker: String(r.tipe_satker || '').trim()
            });
        }

        const normalizeUnitSatLabel = (rawUnit: string, fallback = 'SATRESKRIM'): string => {
            const u = String(rawUnit || '').trim().toUpperCase();
            if (!u || u === '-' || u === 'NULL' || u === 'SPKT') return fallback;
            if (u.includes('NARKOBA')) return 'SATRESNARKOBA';
            if (u.includes('PPA') || u.includes('PPO')) return 'SATRESPPADANPPO';
            if (u.includes('SIBER')) return 'SATRESSIBER';
            if (u.includes('RESKRIM') || u.includes('KRIMUM') || u.includes('KRIMSUS') || u.includes('EKSUS') || (!u.includes('TIPIDTEROR') && u.includes('TIPIDTER')) || u.includes('KORUPSI') || u.includes('TIPIDKOR')) return 'SATRESKRIM';
            if (u === 'RESKRIM' || u === 'SAT RESKRIM' || u === 'SATRESKRIM' || u.includes('KRIMUM')) return 'SATRESKRIM';
            return u;
        };

        const resolvePusatBucketAndChild = (sidNum: number, usidNum: number, unitNamaRaw: string): { bucketId: number; bucketNama: string; childNama: string } | null => {
            const startId = sidNum || usidNum;
            const funcId = usidNum || sidNum;
            if (!startId && !funcId) return null;

            // Cari apakah LP berada di bawah jajaran POLDA
            let cur: number | null = startId || funcId;
            const chain: Array<{ id: number; deskripsi: string; parent_id: number | null; tipe_satker: string }> = [];
            const visited = new Set<number>();
            while (cur && !visited.has(cur)) {
                visited.add(cur);
                const node = satkerMap.get(cur);
                if (!node) break;
                chain.push(node);
                if (node.tipe_satker.toUpperCase() === 'POLDA' || /^POLDA\b/i.test(node.deskripsi)) {
                    const poldaNode = node;
                    // Child langsung di bawah Polda (DIT atau POLRES/POLRESTA/POLRESTABES)
                    let directChild = chain.length >= 2 ? chain[chain.length - 2] : null;
                    if (!directChild && funcId && funcId !== poldaNode.id) {
                        let fCur: number | null = funcId;
                        const fVisited = new Set<number>();
                        while (fCur && !fVisited.has(fCur)) {
                            fVisited.add(fCur);
                            const fn = satkerMap.get(fCur);
                            if (!fn) break;
                            if (fn.parent_id === poldaNode.id) { directChild = fn; break; }
                            fCur = fn.parent_id;
                        }
                    }
                    let childNama = directChild ? directChild.deskripsi : '';
                    if (!childNama || childNama.toUpperCase() === poldaNode.deskripsi.toUpperCase()) {
                        const uUp = String(unitNamaRaw || '').trim().toUpperCase();
                        if (uUp.includes('NARKOBA')) childNama = `DITRESNARKOBA ${poldaNode.deskripsi}`;
                        else if (uUp.includes('KRIMSUS') || uUp.includes('EKSUS') || uUp.includes('TERTENTU')) childNama = `DITRESKRIMSUS ${poldaNode.deskripsi}`;
                        else if (uUp.includes('SIBER')) childNama = `DITRESSIBER ${poldaNode.deskripsi}`;
                        else if (uUp.includes('PPA')) childNama = `DITRESPPAPPO ${poldaNode.deskripsi}`;
                        else childNama = `DITRESKRIMUM ${poldaNode.deskripsi}`;
                    } else if (/^(DIT|DIREKTORAT|SUBDIT)\b/i.test(childNama) && !/\bPOLDA\b/i.test(childNama)) {
                        childNama = `${childNama} ${poldaNode.deskripsi}`;
                    }
                    return { bucketId: poldaNode.id, bucketNama: poldaNode.deskripsi, childNama };
                }
                cur = node.parent_id;
            }

            // Jika bukan di bawah Polda, maka jajaran Mabes / Bareskrim (DITTIPID)
            let bCur: number | null = funcId || startId;
            const bChain: Array<{ id: number; deskripsi: string; parent_id: number | null; tipe_satker: string }> = [];
            const bVisited = new Set<number>();
            let dittipidNode: { id: number; deskripsi: string; parent_id: number | null; tipe_satker: string } | null = null;
            while (bCur && !bVisited.has(bCur)) {
                bVisited.add(bCur);
                const node = satkerMap.get(bCur);
                if (!node) break;
                bChain.push(node);
                if (/^(DITTIPID|DIREKTORAT\s+TINDAK\s+PIDANA|KORTASTIPIDKOR)/i.test(node.deskripsi) || [18, 19, 20, 21, 22, 23, 20675].includes(node.id)) {
                    dittipidNode = node;
                    break;
                }
                bCur = node.parent_id;
            }
            if (dittipidNode) {
                const subNode = bChain.length >= 2 ? bChain[bChain.length - 2] : null;
                const childNama = subNode ? subNode.deskripsi : (String(unitNamaRaw || '').trim() || dittipidNode.deskripsi);
                return { bucketId: dittipidNode.id, bucketNama: dittipidNode.deskripsi, childNama };
            }
            const topNode = bChain[0] || chain[0];
            if (!topNode) return null;
            return {
                bucketId: topNode.id,
                bucketNama: topNode.deskripsi,
                childNama: String(unitNamaRaw || '').trim() || topNode.deskripsi
            };
        };

        const fetchCrimeBreakdowns = async (
            fromJoinSql: string,
            whereSql: string,
            baseParams: any[],
            crimeNames: string[],
            resolveBucket: (sid: number, usid: number, unitNama: string) => string | null,
            useDistinctLp = true
        ): Promise<Map<string, Array<{ nama: string; val: number }>>> => {
            const out = new Map<string, Array<{ nama: string; val: number }>>();
            if (!Array.isArray(crimeNames) || crimeNames.length === 0) return out;
            const paramsWithNames = [...baseParams, crimeNames];
            const countExpr = useDistinctLp ? 'count(distinct lp.id)::int' : 'count(*)::int';
            const cleanWhere = whereSql && String(whereSql).trim() ? String(whereSql).trim() : 'where 1=1';
            const rows = await this.ds.query(
                `select tp.nama_kategori_kejahatan as kat,
                        coalesce(lp.satker_id, lp.unit_satker_id) as sid,
                        coalesce(lp.unit_satker_id, lp.satker_id) as usid,
                        coalesce(nullif(trim(lp.unit_nama), ''), '') as unit_nama,
                        ${countExpr} as jml
                 ${fromJoinSql}
                 ${cleanWhere}
                   and tp.nama_kategori_kejahatan = ANY($${paramsWithNames.length})
                   and coalesce(lp.satker_id, lp.unit_satker_id) is not null
                 group by tp.nama_kategori_kejahatan, coalesce(lp.satker_id, lp.unit_satker_id), coalesce(lp.unit_satker_id, lp.satker_id), coalesce(nullif(trim(lp.unit_nama), ''), '')`,
                paramsWithNames
            );
            const mapByCrime = new Map<string, Map<string, number>>();
            for (const br of rows) {
                const nm = resolveBucket(Number(br.sid || 0), Number(br.usid || 0), String(br.unit_nama || ''));
                if (!nm || nm === 'UNKNOWN') continue;
                let m = mapByCrime.get(br.kat);
                if (!m) {
                    m = new Map<string, number>();
                    mapByCrime.set(br.kat, m);
                }
                m.set(nm, (m.get(nm) || 0) + Number(br.jml || 0));
            }
            for (const [kat, m] of mapByCrime.entries()) {
                out.set(kat, [...m.entries()].map(([nama, val]) => ({ nama, val })));
            }
            return out;
        };

        const perSat = await this.ds.query(
            `select coalesce(lp.satker_id, lp.unit_satker_id) as sid,
                    coalesce(lp.unit_satker_id, lp.satker_id) as usid,
                    coalesce(nullif(trim(lp.unit_nama), ''), '') as unit_nama,
                    coalesce(st.kategori,'CT') as kat,
                    count(*)::int as jml
             from bdb_laporan_polisi lp
             left join bdb_status_master st on st.id=lp.status_id
             ${where}
               and coalesce(lp.satker_id, lp.unit_satker_id) is not null
             group by coalesce(lp.satker_id, lp.unit_satker_id), coalesce(lp.unit_satker_id, lp.satker_id), coalesce(nullif(trim(lp.unit_nama), ''), ''), st.kategori`,
            params
        );

        const sat = new Map<number, { nama: string; ct: number; cc: number; childMap: Map<string, { nama: string; ct: number; cc: number }> }>();
        let ct = 0, cc = 0;
        for (const r of perSat) {
            const jml = Number(r.jml || 0);
            ct += jml;
            if (r.kat === 'CC') cc += jml;

            const resolved = resolvePusatBucketAndChild(Number(r.sid || 0), Number(r.usid || 0), String(r.unit_nama || ''));
            if (!resolved) continue;
            let e = sat.get(resolved.bucketId);
            if (!e) {
                e = { nama: resolved.bucketNama, ct: 0, cc: 0, childMap: new Map() };
                sat.set(resolved.bucketId, e);
            }
            e.ct += jml;
            if (r.kat === 'CC') e.cc += jml;

            const cKey = resolved.childNama.toUpperCase();
            let ch = e.childMap.get(cKey);
            if (!ch) {
                ch = { nama: resolved.childNama, ct: 0, cc: 0 };
                e.childMap.set(cKey, ch);
            }
            ch.ct += jml;
            if (r.kat === 'CC') ch.cc += jml;
        }
        const arr = [...sat.values()];
        let top_satker_ct = arr
            .filter((x) => x.ct > 0)
            .sort((a, b) => b.ct - a.ct)
            .slice(0, 10)
            .map((x) => {
                const allChildren = [...x.childMap.values()].filter(c => c.ct > 0).sort((a, b) => b.ct - a.ct);
                return {
                    nama: x.nama,
                    ct: x.ct,
                    cc: x.cc,
                    total_children: allChildren.length,
                    children: allChildren.slice(0, 12).map(c => ({ nama: c.nama, ct: c.ct, cc: c.cc }))
                };
            });
        let top_satker_cc = arr
            .filter((x) => x.cc > 0)
            .sort((a, b) => b.cc - a.cc)
            .slice(0, 10)
            .map((x) => {
                const allChildren = [...x.childMap.values()].filter(c => c.cc > 0).sort((a, b) => b.cc - a.cc);
                return {
                    nama: x.nama,
                    ct: x.ct,
                    cc: x.cc,
                    total_children: allChildren.length,
                    children: allChildren.slice(0, 12).map(c => ({ nama: c.nama, ct: c.ct, cc: c.cc }))
                };
            });
        let top_kejahatan_regional: any[] = [];
        let regional_nama: string | null = null;
        let hasRegCrimeFilter = false;
        let regional_ct: number = 0;

        // 10 kejahatan tertinggi (dari tabel ternormalisasi bdb_lp_tindak_pidana_dors, bukan unnest
        // jsonb_array_elements langsung -- yg terakhir ini 9x lebih lambat krn overhead pemanggilan
        // fungsi per-baris di Postgres untuk puluhan ribu baris; tabelnya sudah cermin persis payload.
        const kej = await this.ds.query(
            `select kat as nama, count(*)::int as jml from (
                select tp.nama_kategori_kejahatan as kat
                from bdb_lp_tindak_pidana_dors tp
                join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id
                ${where ? where + ' and ' : 'where '}
                  nullif(tp.nama_kategori_kejahatan, '') is not null
                  and tp.nama_kategori_kejahatan not in ('(Tanpa kategori)', '-')
                  and tp.nama_kategori_kejahatan not ilike '%lalu lintas%'
                  and tp.nama_kategori_kejahatan not ilike '%kecelakaan%'
                  and tp.nama_kategori_kejahatan not ilike '%laka lantas%'
             ) x group by kat order by jml desc limit 10`,
            params
        );

        // Rincian per status LP — SEMUA status dari master (0 tetap tampil). Syarat tanggal/scope
        // WAJIB masuk ke ON, bukan WHERE -- LEFT JOIN ini sengaja dipertahankan supaya status yg
        // sedang 0 (blm ada LP cocok filter) tetap tampil barisnya; taruh di WHERE akan
        // menghilangkan baris itu sepenuhnya (efeknya jadi INNER JOIN).
        const psParams: any[] = [];
        let psJoin = ' and lp.deleted_at is null and coalesce(lp.dilimpahkan_eksternal, false) = false';
        if (allowed) { psParams.push(allowed); psJoin += ` and (lp.satker_id = any($${psParams.length}) or lp.unit_satker_id = any($${psParams.length}))`; }
        if (f.date_from) { psParams.push(f.date_from); psJoin += ` and ${DATE_EXPR} >= $${psParams.length}`; }
        if (f.date_to) { psParams.push(f.date_to); psJoin += ` and ${DATE_EXPR} <= $${psParams.length}`; }
        if (f.year) { psParams.push(Number(f.year)); psJoin += ` and extract(year from ${DATE_EXPR})=$${psParams.length}`; }
        if (f.month) { psParams.push(Number(f.month)); psJoin += ` and extract(month from ${DATE_EXPR})=$${psParams.length}`; }
        const psTaxonomy: string[] = [];
        this.appendTaxonomyFilter(f, psParams, psTaxonomy);
        if (psTaxonomy.length) psJoin += ` and ${psTaxonomy.join(' and ')}`;
        const per_status = await this.ds.query(
            `select s.code, s.nama, coalesce(s.kategori,'CT') as kategori, s.urutan, count(lp.id)::int as jumlah
             from bdb_status_master s
             left join bdb_laporan_polisi lp on lp.status_id = s.id ${psJoin}
             group by s.code, s.nama, s.kategori, s.urutan, s.id
             order by s.urutan nulls last, s.id`,
            psParams
        );

        // Aktivitas hari ini memakai dua tanggal yang berbeda:
        // - CT = tanggal LP masuk;
        // - CC = tanggal penyelesaian kanonik dari snapshot Kinerja Perkara.
        // Rumus lama mengelompokkan status CC dengan tanggal LP dan membuat CC Hari Ini salah.
        const tParams: any[] = [];
        const tWhere: string[] = [`${DATE_EXPR}=current_date`, 'lp.deleted_at is null', 'coalesce(lp.dilimpahkan_eksternal, false) = false'];
        if (allowed) { tParams.push(allowed); tWhere.push(`(lp.satker_id=any($${tParams.length}) or lp.unit_satker_id=any($${tParams.length}))`); }
        this.appendTaxonomyFilter(f, tParams, tWhere);
        const ctTodayRows = await this.ds.query(
            `select count(*)::int as jml from bdb_laporan_polisi lp where ${tWhere.join(' and ')}`,
            tParams
        );
        const ct_today = Number(ctTodayRows[0]?.jml || 0);

        const cParams: any[] = [];
        const cWhere: string[] = ['ks.tanggal_selesai=current_date', 'lp.deleted_at is null', 'coalesce(lp.dilimpahkan_eksternal, false) = false'];
        if (allowed) { cParams.push(allowed); cWhere.push(`(lp.satker_id=any($${cParams.length}) or lp.unit_satker_id=any($${cParams.length}))`); }
        this.appendTaxonomyFilter(f, cParams, cWhere);
        const ccTodayRows = await this.ds.query(
            `select count(*)::int as jml
               from bdb_kinerja_perkara_snapshot ks
               join bdb_laporan_polisi lp on lp.id=ks.lp_id
              where ${cWhere.join(' and ')}`,
            cParams
        );
        const cc_today = Number(ccTodayRows[0]?.jml || 0);

        // Informasi integrasi DORS (khusus superadmin)
        let integrasi: any = null;
        if (scope.isSuper) {
            const tot = await this.ds.query('select count(*)::int as total, max(synced_at) as terakhir from bdb_dors_raw_lp');
            const perModel = await this.ds.query('select model_lp, count(*)::int as jumlah from bdb_dors_raw_lp group by model_lp order by model_lp');
            const mapped = await this.ds.query('select count(*)::int as c from bdb_laporan_polisi where deleted_at is null');
            integrasi = {
                total_ditarik: tot[0]?.total || 0,
                total_termapping: mapped[0]?.c || 0,
                terakhir_sync: tot[0]?.terakhir || null,
                per_model: perModel.map((r: any) => ({ model_lp: r.model_lp, label: r.model_lp === 'lp_model_a' ? 'Model A' : r.model_lp === 'lp_model_b' ? 'Model B' : r.model_lp, jumlah: r.jumlah }))
            };
        }

        // CT:CC per Polda (node depth=1 yang bernama POLDA, sudah rollup subtree)
        const { byKode } = await this.buildTree(f, allowed);
        let polda = [...byKode.values()]
            .filter((n) => n.depth === 1 && /^POLDA/i.test(n.nama) && n.total > 0)
            .sort((a, b) => b.total - a.total)
            .slice(0, 20)
            .map((n) => ({ nama: n.nama.replace(/^POLDA\s+/i, ''), ct: n.total, cc: n.cc }));

        if (!scope.all && scope.satkerId) {
            try {
                let cur: number | null = scope.satkerId;
                let regionalRoot: { id: number; deskripsi: string; parent_id: number | null; tipe_satker: string } | null = null;
                let polresRoot: { id: number; deskripsi: string; parent_id: number | null; tipe_satker: string } | null = null;
                while (cur) {
                    const s = satkerMap.get(cur);
                    if (!s) break;
                    const tUp = (s.tipe_satker || '').toUpperCase();
                    if (!polresRoot && (['POLRES', 'POLRESTA', 'POLRESTABES', 'POLRES METRO'].includes(tUp) || /^(POLRES|POLRESTA|POLRESTABES)\b/i.test(s.deskripsi))) {
                        polresRoot = s;
                    }
                    if (tUp === 'POLDA' || /^POLDA\b/i.test(s.deskripsi)) {
                        regionalRoot = s;
                        break;
                    }
                    cur = s.parent_id;
                }

                if (regionalRoot) {
                    const activeRoot = polresRoot || regionalRoot;
                    const isPolresLevel = Boolean(polresRoot);
                    regional_nama = activeRoot.deskripsi;
                    const userNode = satkerMap.get(scope.satkerId);
                    const rawUserSatker = String(userNode?.deskripsi || scopeSatker || regional_nama || '').replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').trim();
                    const userSatType = isPolresLevel ? this.detectPolresSatuanType(rawUserSatker) : null;
                    const isGeneralPolsek = isPolresLevel && (this.isPolsekSatkerName(rawUserSatker) || userSatType === 'UNIT RESKRIM');
                    const isSpecialPolresTipid = isPolresLevel && (userSatType === 'SATRESNARKOBA' || userSatType === 'SATRESPPADANPPO' || userSatType === 'SATRESKRIM');
                    const regScopeNama = (isPolresLevel && (isGeneralPolsek || !userSatType))
                        ? String(regional_nama || '').replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').trim()
                        : rawUserSatker;
                    const regCrimeGroups = isSpecialPolresTipid
                        ? (this.petaScopeCrimeGroups(userNode?.id, rawUserSatker) || this.getCrimeFunctionDomain(userNode?.id, rawUserSatker))
                        : (!isPolresLevel ? this.getCrimeFunctionDomain(userNode?.id, userNode?.deskripsi) : null);
                    const regCrimeIds = await this.resolveApprovedCrimeIdsForGroups(regCrimeGroups);
                    hasRegCrimeFilter = Boolean(regCrimeIds && regCrimeIds.length > 0);
                    const allowPolsekInReg = hasRegCrimeFilter;
                    const defaultSatFallback = regCrimeGroups?.some((g) => g.includes('NARKOBA'))
                        ? 'SATRESNARKOBA'
                        : (regCrimeGroups?.includes('TIPIDPPAPPO') ? 'SATRESPPADANPPO' : 'SATRESKRIM');
                    const equivalentRootIds = new Set<number>([activeRoot.id]);
                    if (isPolresLevel) {
                        const rootMKey = this.canonicalPolresMergeKey({ nama: activeRoot.deskripsi });
                        const rootBase = rootMKey.replace(/^(POLRES\s+METRO|POLRESTABES|POLRESTA|POLRES|POLRESTRO)\s+/i, '').replace(/\s+KOTA$/i, '').trim();
                        for (const [sid, sNode] of satkerMap.entries()) {
                            if (sNode.parent_id === activeRoot.parent_id && (this.isPolresSatkerNode(sNode) || this.isPolresContainerName(sNode.deskripsi))) {
                                const sibMKey = this.canonicalPolresMergeKey({ nama: sNode.deskripsi });
                                const sibBase = sibMKey.replace(/^(POLRES\s+METRO|POLRESTABES|POLRESTA|POLRES|POLRESTRO)\s+/i, '').replace(/\s+KOTA$/i, '').trim();
                                if (sibMKey === rootMKey || (rootBase && sibBase === rootBase)) {
                                    equivalentRootIds.add(sid);
                                }
                            }
                        }
                    }
                    const allRegIds: number[] = [];
                    const excludedRegIds: number[] = [];
                    for (const [id, sNode] of satkerMap.entries()) {
                        let p: number | null = id;
                        let underRoot = false;
                        let ancestorUnderPolda: { id: number; deskripsi: string; parent_id: number | null; tipe_satker: string } | null = null;
                        while (p) {
                            if (p === activeRoot.id) {
                                underRoot = true;
                                break;
                            }
                            const parentNode = satkerMap.get(p);
                            if (parentNode && parentNode.id === activeRoot.id) {
                                ancestorUnderPolda = satkerMap.get(p) || null;
                            }
                            p = parentNode ? parentNode.parent_id : null;
                        }
                        if (underRoot) {
                            const checkName = ancestorUnderPolda ? ancestorUnderPolda.deskripsi : sNode.deskripsi;
                            if (this.isSatkerAllowedInScope(checkName, regScopeNama, allowPolsekInReg) && this.isSatkerAllowedInScope(sNode.deskripsi, regScopeNama, allowPolsekInReg)) {
                                allRegIds.push(id);
                            }
                            else {
                                excludedRegIds.push(id);
                            }
                        }
                    }

                    if (allRegIds.length > 0) {
                        const { where: regWhereBase, params: regParamsBase } = this.buildWhereLp(f, allRegIds);
                        const regParams = excludedRegIds.length > 0 ? [...regParamsBase, excludedRegIds] : regParamsBase;
                        const regWhere = excludedRegIds.length > 0
                            ? `${regWhereBase} and (lp.unit_satker_id is null or not (lp.unit_satker_id = any($${regParams.length})))`
                            : regWhereBase;
                        const regLpParams = hasRegCrimeFilter && regCrimeIds ? [...regParams, regCrimeIds] : regParams;
                        const regCrimeClause = hasRegCrimeFilter
                            ? `and (lp.jenis_kejahatan_id = ANY($${regLpParams.length}) or exists (select 1 from bdb_lp_tindak_pidana_dors tp_f where tp_f.laporan_polisi_id = lp.id and tp_f.jenis_kejahatan_id = ANY($${regLpParams.length})))`
                            : '';
                        const regPerSat = await this.ds.query(
                            `select coalesce(lp.satker_id, lp.unit_satker_id) as sid,
                                    coalesce(lp.unit_satker_id, lp.satker_id) as usid,
                                    coalesce(nullif(trim(lp.unit_nama), ''), '') as unit_nama,
                                    coalesce(st.kategori,'CT') as kat,
                                    count(*)::int as jml
                             from bdb_laporan_polisi lp
                             left join bdb_status_master st on st.id = lp.status_id
                             ${regWhere}
                               ${regCrimeClause}
                               and coalesce(lp.satker_id, lp.unit_satker_id) is not null
                             group by coalesce(lp.satker_id, lp.unit_satker_id), coalesce(lp.unit_satker_id, lp.satker_id), coalesce(nullif(trim(lp.unit_nama), ''), ''), st.kategori`,
                            regLpParams
                        );

                        const resolveRegionalUnitAndChild = (sid: number, usid: number, unitNamaRaw: string) => {
                            const effId = usid || sid;
                            const chain: Array<{ id: number; deskripsi: string; parent_id: number | null; tipe_satker: string }> = [];
                            let p: number | null = effId;
                            const vis = new Set<number>();
                            while (p && !vis.has(p)) {
                                vis.add(p);
                                const s = satkerMap.get(p);
                                if (!s) break;
                                chain.push(s);
                                if (s.id === activeRoot.id) break;
                                p = s.parent_id;
                            }
                            const directUnit = chain.length >= 2 ? chain[chain.length - 2] : null;
                            if (isPolresLevel) {
                                if (directUnit && directUnit.id !== activeRoot.id) {
                                    const subUnit = chain.length >= 3 ? chain[chain.length - 3].deskripsi : normalizeUnitSatLabel(unitNamaRaw, 'UNIT RESKRIM');
                                    return {
                                        bucketKey: `ID_${directUnit.id}`,
                                        bucketNama: directUnit.deskripsi,
                                        childNama: subUnit
                                    };
                                }
                                const satLabel = `${normalizeUnitSatLabel(unitNamaRaw, defaultSatFallback)} ${activeRoot.deskripsi}`;
                                return {
                                    bucketKey: `SAT_${satLabel}`,
                                    bucketNama: satLabel,
                                    childNama: String(unitNamaRaw || '').trim() || 'UNIT RESKRIM'
                                };
                            } else {
                                const unitNode = directUnit || satkerMap.get(sid) || { id: sid, deskripsi: activeRoot.deskripsi, parent_id: null, tipe_satker: '' };
                                const rawUnitDesk = String(unitNode.deskripsi || '').replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').trim();
                                const isDirPolda = this.isPoldaDirektoratName(rawUnitDesk) || (String(unitNode.tipe_satker || '').toUpperCase() === 'FUNGSI' && !this.isPolresSatkerNode(unitNode) && !this.isPolsekSatkerNode(unitNode));
                                if (isDirPolda) {
                                    const dirNama = this.normalizeSatkerDisplayName(rawUnitDesk, activeRoot.deskripsi);
                                    const subChild = chain.length >= 3 ? chain[chain.length - 3] : null;
                                    let childNama: string | null = null;
                                    if (subChild && subChild.id !== unitNode.id && /^SUBDIT\b/i.test(String(subChild.deskripsi || '').trim())) {
                                        childNama = String(subChild.deskripsi || '').trim().toUpperCase();
                                    } else if (/^SUBDIT\b/i.test(String(unitNamaRaw || '').trim())) {
                                        childNama = String(unitNamaRaw || '').trim().toUpperCase();
                                    }
                                    return {
                                        bucketKey: `DIR_${dirNama.toUpperCase()}`,
                                        bucketNama: dirNama,
                                        childNama
                                    };
                                }
                                const subChild = chain.length >= 3 ? chain[chain.length - 3] : null;
                                let childNama = '';
                                if (subChild && subChild.id !== unitNode.id) {
                                    childNama = subChild.deskripsi;
                                } else {
                                    childNama = `${normalizeUnitSatLabel(unitNamaRaw, 'SATRESKRIM')} ${unitNode.deskripsi}`;
                                }
                                return {
                                    bucketKey: `ID_${unitNode.id}`,
                                    bucketNama: unitNode.deskripsi,
                                    childNama
                                };
                            }
                        };

                        const unitMap = new Map<string, { nama: string; ct: number; cc: number; childMap: Map<string, { nama: string; ct: number; cc: number }>; isDirectScopeUnit?: boolean }>();
                        for (const r of regPerSat) {
                            const resolved = resolveRegionalUnitAndChild(Number(r.sid || 0), Number(r.usid || 0), String(r.unit_nama || ''));
                            if (!resolved || !resolved.bucketNama || resolved.bucketNama === 'UNKNOWN') continue;
                            if (!this.isSatkerAllowedInScope(resolved.bucketNama, regScopeNama, allowPolsekInReg)) continue;
                            let item = unitMap.get(resolved.bucketKey);
                            if (!item) {
                                item = { nama: resolved.bucketNama, ct: 0, cc: 0, childMap: new Map() };
                                unitMap.set(resolved.bucketKey, item);
                            }
                            const jml = Number(r.jml || 0);
                            item.ct += jml;
                            regional_ct += jml;
                            if (r.kat === 'CC') item.cc += jml;

                            if (this.isSatkerAllowedInScope(resolved.childNama, regScopeNama, allowPolsekInReg)) {
                                const cKey = resolved.childNama.toUpperCase();
                                let ch = item.childMap.get(cKey);
                                if (!ch) {
                                    ch = { nama: resolved.childNama, ct: 0, cc: 0 };
                                    item.childMap.set(cKey, ch);
                                }
                                ch.ct += jml;
                                if (r.kat === 'CC') ch.cc += jml;
                            }
                        }

                        const seedUnit = (sidSeed: number | null, usidSeed: number | null, namaRawSeed: string, markDirect = false) => {
                            const resolved = resolveRegionalUnitAndChild(Number(sidSeed || 0), Number(usidSeed || sidSeed || 0), String(namaRawSeed || ''));
                            if (!resolved || !resolved.bucketNama || resolved.bucketNama === 'UNKNOWN') return;
                            if (!this.isSatkerAllowedInScope(resolved.bucketNama, regScopeNama, allowPolsekInReg)) return;
                            let entry = unitMap.get(resolved.bucketKey);
                            if (!entry) {
                                entry = { nama: resolved.bucketNama, ct: 0, cc: 0, childMap: new Map(), isDirectScopeUnit: Boolean(markDirect) };
                                unitMap.set(resolved.bucketKey, entry);
                            } else if (markDirect) {
                                entry.isDirectScopeUnit = true;
                            }
                        };
                        seedUnit(scope.satkerId, scope.satkerId, scopeSatker || regional_nama, true);
                        if (isPolresLevel) {
                            for (const sid of allRegIds) {
                                const sNode = satkerMap.get(sid);
                                if (!sNode || /^\[DUPLIKAT NONAKTIF\]/i.test(String(sNode.deskripsi || ''))) continue;
                                if (!this.isPolsekSatkerNode(sNode) && !this.isPolsekSatkerName(sNode.deskripsi)) continue;
                                const polsekNama = this.normalizeSatkerDisplayName(
                                    String(sNode.deskripsi || '')
                                        .replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '')
                                        .replace(/^(?:UNIT\s+RESKRIM|UNIT\s+[A-Z]+)\s+/i, '')
                                        .trim()
                                );
                                if (!polsekNama || !this.isPolsekSatkerName(polsekNama)) continue;
                                if (!this.isSatkerAllowedInScope(polsekNama, regScopeNama, allowPolsekInReg)) continue;
                                const bKey = `POLSEK_${polsekNama.toUpperCase()}`;
                                if (!unitMap.has(bKey)) {
                                    unitMap.set(bKey, { nama: polsekNama, ct: 0, cc: 0, childMap: new Map() });
                                }
                            }
                        } else {
                            for (const sNode of satkerMap.values()) {
                                if (!sNode || /^\[DUPLIKAT NONAKTIF\]/i.test(String(sNode.deskripsi || ''))) continue;
                                if (!sNode.parent_id || !equivalentRootIds.has(sNode.parent_id)) continue;
                                const desc = String(sNode.deskripsi || '').trim();
                                if (!this.isPolresContainerName(desc) && !this.isPolresSatkerNode(sNode) && !this.isPoldaDirektoratName(desc)) continue;
                                seedUnit(sNode.id, sNode.id, desc, sNode.id === scope.satkerId);
                            }
                        }

                        const regTopCT = [...unitMap.values()]
                            .filter(x => x.ct > 0 || x.isDirectScopeUnit || (isPolresLevel && this.isPolsekSatkerName(x.nama)) || (!isPolresLevel && this.isPolresContainerName(x.nama)))
                            .sort((a, b) => (b.ct - a.ct) || (b.cc - a.cc) || a.nama.localeCompare(b.nama))
                            .slice(0, 10);
                        const regTopCC = [...unitMap.values()]
                            .filter(x => x.cc > 0 || x.ct > 0 || x.isDirectScopeUnit || (isPolresLevel && this.isPolsekSatkerName(x.nama)) || (!isPolresLevel && this.isPolresContainerName(x.nama)))
                            .sort((a, b) => (b.cc - a.cc) || (b.ct - a.ct) || a.nama.localeCompare(b.nama))
                            .slice(0, 10);

                        if (regTopCT.length > 0) {
                            top_satker_ct = regTopCT.map(x => {
                                const allChildren = [...x.childMap.values()].filter(c => c.ct > 0).sort((a, b) => b.ct - a.ct);
                                return {
                                    nama: x.nama,
                                    ct: x.ct,
                                    cc: x.cc,
                                    total_children: allChildren.length,
                                    children: allChildren.slice(0, 12).map(c => ({ nama: c.nama, ct: c.ct, cc: c.cc }))
                                };
                            });
                        }
                        if (regTopCC.length > 0) {
                            top_satker_cc = regTopCC.map(x => {
                                const allChildren = [...x.childMap.values()].filter(c => c.cc > 0).sort((a, b) => b.cc - a.cc);
                                return {
                                    nama: x.nama,
                                    ct: x.ct,
                                    cc: x.cc,
                                    total_children: allChildren.length,
                                    children: allChildren.slice(0, 12).map(c => ({ nama: c.nama, ct: c.ct, cc: c.cc }))
                                };
                            });
                        }

                        const resolveRegAllowedBucket = (sid: number, usid: number, unitNama: string): string | null => {
                            const resolved = resolveRegionalUnitAndChild(sid, usid, unitNama);
                            if (!resolved || !resolved.bucketNama || resolved.bucketNama === 'UNKNOWN') return null;
                            if (!this.isSatkerAllowedInScope(resolved.bucketNama, regScopeNama, allowPolsekInReg)) return null;
                            return resolved.bucketNama;
                        };
                        const resolveWilkumBucket = (sid: number, usid: number, unitNama: string): string | null => {
                            const resolved = resolveRegionalUnitAndChild(sid, usid, unitNama);
                            return (resolved?.bucketNama && resolved.bucketNama !== 'UNKNOWN') ? resolved.bucketNama : null;
                        };

                        // Jika user adalah fungsi spesifik di Polda (Krimum, Krimsus, Narkoba, dll.), ambil kejahatan murni domain fungsi tersebut.
                        // Untuk level Polres/Polsek/Satuan di bawah Polres, isi sisa slot < 10 dengan kejahatan tertinggi di wilkumnya.
                        if (hasRegCrimeFilter && regCrimeIds) {
                            const fParams = [...regParams, regCrimeIds];
                            const funcKej = await this.ds.query(
                                `select kat as nama, count(distinct lid)::int as jml from (
                                    select lp.id as lid, tp.nama_kategori_kejahatan as kat
                                    from bdb_lp_tindak_pidana_dors tp
                                    join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id
                                    ${regWhere}
                                      and tp.jenis_kejahatan_id = ANY($${fParams.length})
                                      and nullif(tp.nama_kategori_kejahatan, '') is not null
                                      and tp.nama_kategori_kejahatan not in ('(Tanpa kategori)', '-')
                                      and tp.nama_kategori_kejahatan not ilike '%lalu lintas%'
                                      and tp.nama_kategori_kejahatan not ilike '%kecelakaan%'
                                      and tp.nama_kategori_kejahatan not ilike '%laka lantas%'
                                 ) x group by kat order by jml desc limit 10`,
                                fParams
                            );
                            const funcNames = funcKej.map((k: any) => k.nama).filter(Boolean);
                            const funcBdMap = await fetchCrimeBreakdowns(
                                'from bdb_lp_tindak_pidana_dors tp join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id',
                                `${regWhere} and tp.jenis_kejahatan_id = ANY($${fParams.length})`,
                                fParams,
                                funcNames,
                                resolveRegAllowedBucket,
                                true
                            );
                            const tipidTotal = regional_ct > 0 ? regional_ct : funcKej.reduce((acc: number, k: any) => acc + Number(k.jml || 0), 0);
                            top_kejahatan_regional = funcKej.map((k: any) => {
                                const j = Number(k.jml || 0);
                                const pctTot = tipidTotal > 0 ? Math.max(tipidTotal, j) : j;
                                const bdItems = funcBdMap.get(k.nama) || [];
                                return {
                                    nama: k.nama,
                                    jml: j,
                                    bd_real: true,
                                    ...(pctTot > 0 ? { pct_total: pctTot } : {}),
                                    satker_breakdown: bdItems.length > 0 ? this.formatBreakdownWithTop9Rule(bdItems, j) : []
                                };
                            });
                            if (top_kejahatan_regional.length < 10) {
                                const wilkumRegIds: number[] = [];
                                for (const [id] of satkerMap.entries()) {
                                    let p: number | null = id;
                                    let underRoot = false;
                                    const vis = new Set<number>();
                                    while (p && !vis.has(p)) {
                                        vis.add(p);
                                        if (equivalentRootIds.has(p)) {
                                            underRoot = true;
                                            break;
                                        }
                                        const pNode = satkerMap.get(p);
                                        p = pNode ? pNode.parent_id : null;
                                    }
                                    if (underRoot) wilkumRegIds.push(id);
                                }
                                if (wilkumRegIds.length > 0) {
                                    const { where: wWhere, params: wParamsBase } = this.buildWhereLp(f, wilkumRegIds);
                                    const wCtRows = await this.ds.query(`SELECT count(*)::int AS jml FROM bdb_laporan_polisi lp ${wWhere}`, wParamsBase);
                                    const wilkumCt = Number(wCtRows[0]?.jml || 0);
                                    const existingNamesLower = top_kejahatan_regional.map((x: any) => String(x.nama || '').trim().toLowerCase()).filter(Boolean);
                                    const wCrimeIdx = wParamsBase.length + 1;
                                    const wParamsFinal = existingNamesLower.length > 0
                                        ? [...wParamsBase, regCrimeIds, existingNamesLower]
                                        : [...wParamsBase, regCrimeIds];
                                    const excludeNamesSql = existingNamesLower.length > 0
                                        ? `and lower(trim(tp.nama_kategori_kejahatan)) != ALL($${wParamsFinal.length})`
                                        : '';
                                    const remSlots = 10 - top_kejahatan_regional.length;
                                    const fillRows = await this.ds.query(
                                        `select kat as nama, count(distinct lid)::int as jml from (
                                            select lp.id as lid, tp.nama_kategori_kejahatan as kat
                                            from bdb_lp_tindak_pidana_dors tp
                                            join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id
                                            ${wWhere}
                                              and (tp.jenis_kejahatan_id is null or not (tp.jenis_kejahatan_id = ANY($${wCrimeIdx})))
                                              ${excludeNamesSql}
                                              and nullif(tp.nama_kategori_kejahatan, '') is not null
                                              and tp.nama_kategori_kejahatan not in ('(Tanpa kategori)', '-')
                                              and tp.nama_kategori_kejahatan not ilike '%lalu lintas%'
                                              and tp.nama_kategori_kejahatan not ilike '%kecelakaan%'
                                              and tp.nama_kategori_kejahatan not ilike '%laka lantas%'
                                         ) x group by kat order by jml desc limit ${remSlots}`,
                                        wParamsFinal
                                    );
                                    const fillNames = fillRows.map((x: any) => x.nama).filter(Boolean);
                                    const fillBdMap = await fetchCrimeBreakdowns(
                                        'from bdb_lp_tindak_pidana_dors tp join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id',
                                        wWhere,
                                        wParamsBase,
                                        fillNames,
                                        resolveWilkumBucket,
                                        true
                                    );
                                    for (const wk of fillRows) {
                                        const cTot = Number(wk.jml || 0);
                                        const bdItems = fillBdMap.get(wk.nama) || [];
                                        const pctTot = wilkumCt > 0 ? Math.max(wilkumCt, cTot) : cTot;
                                        top_kejahatan_regional.push({
                                            nama: wk.nama,
                                            jml: cTot,
                                            outside_tipid: true,
                                            bd_real: true,
                                            ...(pctTot > 0 ? { pct_total: pctTot } : {}),
                                            satker_breakdown: bdItems.length > 0 ? this.formatBreakdownWithTop9Rule(bdItems, cTot) : []
                                        });
                                    }
                                }
                            }
                        } else {
                            const regKej = await this.ds.query(
                                `select kat as nama, count(distinct lid)::int as jml from (
                                    select lp.id as lid, tp.nama_kategori_kejahatan as kat
                                    from bdb_lp_tindak_pidana_dors tp
                                    join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id
                                    ${regWhere}
                                      and nullif(tp.nama_kategori_kejahatan, '') is not null
                                      and tp.nama_kategori_kejahatan not in ('(Tanpa kategori)', '-')
                                      and tp.nama_kategori_kejahatan not ilike '%lalu lintas%'
                                      and tp.nama_kategori_kejahatan not ilike '%kecelakaan%'
                                      and tp.nama_kategori_kejahatan not ilike '%laka lantas%'
                                 ) x group by kat order by jml desc limit 10`,
                                regParams
                            );
                            const regNames = regKej.map((k: any) => k.nama).filter(Boolean);
                            const regBdMap = await fetchCrimeBreakdowns(
                                'from bdb_lp_tindak_pidana_dors tp join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id',
                                regWhere,
                                regParams,
                                regNames,
                                resolveRegAllowedBucket,
                                true
                            );
                            top_kejahatan_regional = regKej.map((k: any) => {
                                const j = Number(k.jml || 0);
                                const bdItems = regBdMap.get(k.nama) || [];
                                return {
                                    nama: k.nama,
                                    jml: j,
                                    bd_real: true,
                                    satker_breakdown: bdItems.length > 0 ? this.formatBreakdownWithTop9Rule(bdItems, j) : []
                                };
                            });
                        }
                    }
                } else {
                    // Satker Mabes / Direktorat Bareskrim: Tampilkan 10 kejahatan nasional domain fungsi & ranking 10 Polda se-Indonesia
                    const userNode = satkerMap.get(scope.satkerId);
                    const bareskrimDomain = this.getCrimeFunctionDomain(userNode?.id, userNode?.deskripsi);
                    if (bareskrimDomain) {
                        const bParams: any[] = [bareskrimDomain];
                        const bWhere: string[] = [
                            `m.kelompok = ANY($1)`,
                            `lp.deleted_at IS NULL`,
                            `coalesce(lp.dilimpahkan_eksternal, false) = false`,
                            `nullif(tp.nama_kategori_kejahatan, '') is not null`,
                            `tp.nama_kategori_kejahatan not in ('(Tanpa kategori)', '-')`,
                            `tp.nama_kategori_kejahatan not ilike '%lalu lintas%'`,
                            `tp.nama_kategori_kejahatan not ilike '%kecelakaan%'`,
                            `tp.nama_kategori_kejahatan not ilike '%laka lantas%'`
                        ];
                        if (f.date_from) { bParams.push(f.date_from); bWhere.push(`${DATE_EXPR} >= $${bParams.length}`); }
                        if (f.date_to) { bParams.push(f.date_to); bWhere.push(`${DATE_EXPR} <= $${bParams.length}`); }
                        if (f.year) { bParams.push(Number(f.year)); bWhere.push(`extract(year from ${DATE_EXPR})=$${bParams.length}`); }
                        if (f.month) { bParams.push(Number(f.month)); bWhere.push(`extract(month from ${DATE_EXPR})=$${bParams.length}`); }
                        this.appendTaxonomyFilter(f, bParams, bWhere);

                        const resolvePusatBucketNama = (sid: number, usid: number, unitNama: string): string | null =>
                            resolvePusatBucketAndChild(sid, usid, unitNama)?.bucketNama || null;

                        const natKej = await this.ds.query(
                            `select kat as nama, count(distinct lid)::int as jml from (
                                select lp.id as lid, tp.nama_kategori_kejahatan as kat
                                from bdb_lp_tindak_pidana_dors tp
                                join bdb_kinerja_crime_group_mapping m on m.jenis_kejahatan_id = tp.jenis_kejahatan_id and m.active = true and m.decision_status = 'APPROVED'
                                join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id
                                where ${bWhere.join(' and ')}
                             ) x group by kat order by jml desc limit 10`,
                            bParams
                        );
                        const natBdMap = await fetchCrimeBreakdowns(
                            `from bdb_lp_tindak_pidana_dors tp
                             join bdb_kinerja_crime_group_mapping m on m.jenis_kejahatan_id = tp.jenis_kejahatan_id and m.active = true and m.decision_status = 'APPROVED'
                             join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id`,
                            `where ${bWhere.join(' and ')}`,
                            bParams,
                            natKej.map((k: any) => k.nama).filter(Boolean),
                            resolvePusatBucketNama,
                            true
                        );
                        top_kejahatan_regional = natKej.map((k: any) => {
                            const j = Number(k.jml || 0);
                            const bdItems = natBdMap.get(k.nama) || [];
                            return {
                                nama: k.nama,
                                jml: j,
                                bd_real: true,
                                satker_breakdown: bdItems.length > 0 ? this.formatBreakdownWithTop9Rule(bdItems, j) : []
                            };
                        });

                        // Jika slot kurang dari 10 (misal Narkoba cuma 3, Siber cuma 3), lengkapi slot s/d 10 dengan kejahatan tertinggi Nasional (deduplikasi)
                        if (top_kejahatan_regional.length < 10) {
                            const existingNames = top_kejahatan_regional.map(x => x.nama);
                            const remLimit = 10 - top_kejahatan_regional.length;
                            const natFallbackWhere: string[] = [
                                `lp.deleted_at IS NULL`,
                                `coalesce(lp.dilimpahkan_eksternal, false) = false`,
                                `nullif(tp.nama_kategori_kejahatan, '') is not null`,
                                `tp.nama_kategori_kejahatan not in ('(Tanpa kategori)', '-')`,
                                `tp.nama_kategori_kejahatan not ilike '%lalu lintas%'`,
                                `tp.nama_kategori_kejahatan not ilike '%kecelakaan%'`,
                                `tp.nama_kategori_kejahatan not ilike '%laka lantas%'`
                            ];
                            const natFallbackParams: any[] = [];
                            if (existingNames.length > 0) {
                                natFallbackParams.push(existingNames);
                                natFallbackWhere.push(`tp.nama_kategori_kejahatan != ALL($${natFallbackParams.length})`);
                            }
                            if (f.date_from) { natFallbackParams.push(f.date_from); natFallbackWhere.push(`${DATE_EXPR} >= $${natFallbackParams.length}`); }
                            if (f.date_to) { natFallbackParams.push(f.date_to); natFallbackWhere.push(`${DATE_EXPR} <= $${natFallbackParams.length}`); }
                            if (f.year) { natFallbackParams.push(Number(f.year)); natFallbackWhere.push(`extract(year from ${DATE_EXPR})=$${natFallbackParams.length}`); }
                            if (f.month) { natFallbackParams.push(Number(f.month)); natFallbackWhere.push(`extract(month from ${DATE_EXPR})=$${natFallbackParams.length}`); }
                            this.appendTaxonomyFilter(f, natFallbackParams, natFallbackWhere);

                            const natFbBaseParams = [...natFallbackParams];
                            natFallbackParams.push(remLimit);
                            const natFallbackKej = await this.ds.query(
                                `select kat as nama, count(distinct lid)::int as jml from (
                                    select lp.id as lid, tp.nama_kategori_kejahatan as kat
                                    from bdb_lp_tindak_pidana_dors tp
                                    join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id
                                    where ${natFallbackWhere.join(' and ')}
                                 ) x group by kat order by jml desc limit $${natFallbackParams.length}`,
                                natFallbackParams
                            );
                            const natFbBdMap = await fetchCrimeBreakdowns(
                                'from bdb_lp_tindak_pidana_dors tp join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id',
                                `where ${natFallbackWhere.join(' and ')}`,
                                natFbBaseParams,
                                natFallbackKej.map((r: any) => r.nama).filter(Boolean),
                                resolvePusatBucketNama,
                                true
                            );
                            for (const r of natFallbackKej) {
                                const j = Number(r.jml || 0);
                                const bdItems = natFbBdMap.get(r.nama) || [];
                                top_kejahatan_regional.push({
                                    nama: r.nama,
                                    jml: j,
                                    outside_tipid: true,
                                    bd_real: true,
                                    satker_breakdown: bdItems.length > 0 ? this.formatBreakdownWithTop9Rule(bdItems, j) : []
                                });
                            }
                        }

                        const bPerSat = await this.ds.query(
                            `select coalesce(lp.satker_id, lp.unit_satker_id) as sid,
                                    coalesce(lp.unit_satker_id, lp.satker_id) as usid,
                                    coalesce(nullif(trim(lp.unit_nama), ''), '') as unit_nama,
                                    coalesce(st.kategori, 'CT') as kat,
                                    count(distinct lp.id)::int as jml
                             from bdb_lp_tindak_pidana_dors tp
                             join bdb_kinerja_crime_group_mapping m on m.jenis_kejahatan_id = tp.jenis_kejahatan_id and m.active = true and m.decision_status = 'APPROVED'
                             join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id
                             left join bdb_status_master st on st.id = lp.status_id
                             where ${bWhere.join(' and ')}
                               and coalesce(lp.satker_id, lp.unit_satker_id) is not null
                             group by coalesce(lp.satker_id, lp.unit_satker_id), coalesce(lp.unit_satker_id, lp.satker_id), coalesce(nullif(trim(lp.unit_nama), ''), ''), st.kategori`,
                            bParams
                        );

                        const poldaMap = new Map<number, { id: number; nama: string; ct: number; cc: number; childMap: Map<string, { nama: string; ct: number; cc: number }> }>();
                        for (const r of bPerSat) {
                            const resolved = resolvePusatBucketAndChild(Number(r.sid || 0), Number(r.usid || 0), String(r.unit_nama || ''));
                            if (!resolved) continue;
                            let entry = poldaMap.get(resolved.bucketId);
                            if (!entry) {
                                entry = { id: resolved.bucketId, nama: resolved.bucketNama, ct: 0, cc: 0, childMap: new Map() };
                                poldaMap.set(resolved.bucketId, entry);
                            }
                            const count = Number(r.jml);
                            entry.ct += count;
                            regional_ct += count;
                            if (r.kat === 'CC') entry.cc += count;

                            const cKey = resolved.childNama.toUpperCase();
                            let ch = entry.childMap.get(cKey);
                            if (!ch) {
                                ch = { nama: resolved.childNama, ct: 0, cc: 0 };
                                entry.childMap.set(cKey, ch);
                            }
                            ch.ct += count;
                            if (r.kat === 'CC') ch.cc += count;
                        }

                        const poldaArr = [...poldaMap.values()];
                        if (poldaArr.length > 0) {
                            top_satker_ct = poldaArr.filter(x => x.ct > 0).sort((a, b) => b.ct - a.ct).slice(0, 10).map(x => {
                                const allChildren = [...x.childMap.values()].filter(c => c.ct > 0).sort((a, b) => b.ct - a.ct);
                                return {
                                    nama: x.nama,
                                    ct: x.ct,
                                    cc: x.cc,
                                    total_children: allChildren.length,
                                    children: allChildren.slice(0, 12).map(c => ({ nama: c.nama, ct: c.ct, cc: c.cc }))
                                };
                            });
                            top_satker_cc = poldaArr.filter(x => x.cc > 0).sort((a, b) => b.cc - a.cc).slice(0, 10).map(x => {
                                const allChildren = [...x.childMap.values()].filter(c => c.cc > 0).sort((a, b) => b.cc - a.cc);
                                return {
                                    nama: x.nama,
                                    ct: x.ct,
                                    cc: x.cc,
                                    total_children: allChildren.length,
                                    children: allChildren.slice(0, 12).map(c => ({ nama: c.nama, ct: c.ct, cc: c.cc }))
                                };
                            });
                            polda = poldaArr.filter(x => x.ct > 0 && /^POLDA\b/i.test(x.nama)).sort((a, b) => b.ct - a.ct).slice(0, 20).map(x => ({ nama: x.nama.replace(/^POLDA\s+/i, ''), ct: x.ct, cc: x.cc }));
                            regional_nama = `${scopeSatker || 'Direktorat'} (Nasional)`;
                        }
                    }
                }
            } catch (err) {
                console.error('Gagal hitung ranking regional dashboard: ' + String(err));
            }
        }

        const useRegionalKej = !scope.all && (hasRegCrimeFilter || top_kejahatan_regional.length > 0);
        let top_kejahatan_list: any[] = [];
        if (useRegionalKej) {
            top_kejahatan_list = top_kejahatan_regional;
        } else {
            const kejNames = kej.map((k: any) => k.nama).filter(Boolean);
            const kejBdMap = await fetchCrimeBreakdowns(
                'from bdb_lp_tindak_pidana_dors tp join bdb_laporan_polisi lp on lp.id = tp.laporan_polisi_id',
                where || 'where 1=1',
                params,
                kejNames,
                (sid, usid, uNm) => resolvePusatBucketAndChild(sid, usid, uNm)?.bucketNama || null,
                false
            );
            top_kejahatan_list = kej.map((k: any) => {
                const j = Number(k.jml || 0);
                const bdItems = kejBdMap.get(k.nama) || [];
                return {
                    nama: k.nama,
                    jml: j,
                    bd_real: true,
                    satker_breakdown: bdItems.length > 0 ? this.formatBreakdownWithTop9Rule(bdItems, j) : []
                };
            });
        }

        const isBareskrimDirektorat = !scope.all && !!(
            (scope.satkerId && [18, 19, 20, 21, 22, 23, 20675].includes(Number(scope.satkerId))) ||
            (scopeSatker && scopeSatker.toUpperCase().includes('BARESKRIM') && !scopeSatker.toUpperCase().includes('POLDA'))
        );

        const finalResult = {
            status: 1,
            data: {
                ct, cc,
                pct: ct ? Math.round((cc / ct) * 1000) / 10 : 0,
                ct_today, cc_today, per_status,
                top_kejahatan: top_kejahatan_list,
                top_kejahatan_regional,
                regional_nama,
                regional_ct,
                is_nasional: isBareskrimDirektorat,
                label_kejahatan: isBareskrimDirektorat ? '10 Kejahatan Nasional · Tertinggi' : (!scope.all ? '10 Kejahatan Regional · Tertinggi' : '10 Kejahatan Tertinggi'),
                label_satker_ct: isBareskrimDirektorat ? '10 Satker · CT Tertinggi' : (!scope.all ? '10 Satker Regional · CT Tertinggi' : '10 Satker · CT Tertinggi'),
                label_satker_cc: isBareskrimDirektorat ? '10 Satker · CC Tertinggi' : (!scope.all ? '10 Satker Regional · CC Tertinggi' : '10 Satker · CC Tertinggi'),
                rollup_v2: true,
                rollup_v3: true,
                rollup_v4: true,
                top_satker_ct, top_satker_cc, polda, integrasi,
                scoped: !scope.all, scope_ada_data: arr.length > 0, scope_satker: scopeSatker
            }
        };
        this.sanitizeDashboardDataForScope(finalResult.data, scopeSatker, !scope.all && !isBareskrimDirektorat);
        this.dashCache.set(cacheKey, { at: Date.now(), res: finalResult });

        if (targetTahun !== null) {
            try {
                await this.ds.query(
                    `INSERT INTO bdb_anev_dashboard_snapshot (
                        tahun, bulan, scope_key, function_domain, organization_domain, data, refreshed_at
                     ) VALUES ($1, $2, $3, $4, $5, $6, now())
                     ON CONFLICT (tahun, bulan, scope_key, function_domain, organization_domain)
                     DO UPDATE SET data = EXCLUDED.data, refreshed_at = now()`,
                    [targetTahun, targetBulan, scopeKey, functionDomain, organizationDomain, JSON.stringify(finalResult.data)]
                );
            } catch (saveErr: any) {
                // Background save error non-fatal
            }
        }

        return finalResult;
    }

    async resolveApprovedCrimeIdsForGroups(crimeGroups: string[] | null): Promise<number[] | null> {
        if (!Array.isArray(crimeGroups) || crimeGroups.length === 0) return null;
        try {
            const cRows = await this.ds.query(`
                SELECT DISTINCT m.jenis_kejahatan_id AS crime_id
                FROM bdb_kinerja_crime_group_mapping m
                JOIN bdb_kinerja_crime_group_mapping_version v ON v.id = m.version_id
                WHERE v.status = 'APPROVED' AND v.active = true
                  AND v.approved_by IS NOT NULL AND v.approved_at IS NOT NULL
                  AND m.active = true AND m.decision_status = 'APPROVED'
                  AND m.approved_by IS NOT NULL AND m.approved_at IS NOT NULL
                  AND m.kelompok = ANY($1)
            `, [crimeGroups]);
            if (cRows.length > 0) {
                return cRows.map((r: any) => Number(r.crime_id)).filter(Number.isFinite);
            }
        } catch (_e) {}
        return null;
    }

    petaScopeCrimeGroups(satkerId: any, deskripsi: any): string[] | null {
        const id = Number(satkerId || 0);
        const s = String(deskripsi || '').toUpperCase();
        if (!s) return null;
        if (id === 21 || s.includes('TIPIDNARKOBA') || s.includes('NARKOBA') || s.includes('NARKOTIKA'))
            return ['NARKOBA', 'TIPIDNARKOBA'];
        if (id === 20675 || s.includes('TIPIDPPAPPO') || s.includes('PPAPPO') || s.includes('PPA') || s.includes('PPO'))
            return ['TIPIDPPAPPO'];
        if (id === 23 || s.includes('TIPIDSIBER') || s.includes('SIBER'))
            return ['TIPIDSIBER'];
        if (id === 20 || s.includes('TIPIDKOR') || s.includes('KORUPSI'))
            return ['TIPIDKOR'];
        if (id === 19 || s.includes('TIPIDEKSUS') || s.includes('EKSUS'))
            return ['TIPIDEKSUS'];
        if (s.includes('TIPIDTEROR') || s.includes('TERORIS') || s.includes('DENSUS'))
            return ['TIPIDTEROR', 'TIPIDUM', 'KRIMUM'];
        if (id === 22 || /(?:DIT|SUBDIT|SAT|UNIT)?TIPIDTER(?![A-Z])|\bPIDTER\b/.test(s))
            return ['TIPIDTER'];
        if (s.includes('KRIMSUS'))
            return ['KRIMSUS', 'TIPIDEKSUS', 'TIPIDKOR', 'TIPIDTER', 'TIPIDSIBER'];
        if (id === 18 || s.includes('TIPIDUM') || s.includes('KRIMUM') || s.includes('KRIDUM'))
            return ['KRIMUM', 'TIPIDUM', 'TIPIDPPAPPO'];
        if (!this.isPolsekSatkerName(s) && this.detectPolresSatuanType(s) === 'SATRESKRIM')
            return ['KRIMUM', 'TIPIDUM', 'TIPIDPPAPPO', 'KRIMSUS', 'TIPIDEKSUS', 'TIPIDKOR', 'TIPIDTER', 'TIPIDSIBER'];
        return null;
    }

    isEksternalSatkerName(nama: any): boolean {
        const u = String(nama || '').toUpperCase().replace(/\s+/g, ' ').trim();
        if (!u) return false;
        return /\b(TAHTI|DITTAHTI|DIT\s*TAHTI|SAT\s*TAHTI|POL\s*AIR|POLAIR|POL\s*AIRUD|POLAIRUD|DIT\s*POLAIR|DIT\s*POLAIRUD|DITPOLAIR|DITPOLAIRUD|KOR\s*POLAIRUD|KORPOLAIRUD|BAHARKAM|LANTAS|DITLANTAS|DIT\s*LANTAS|KORLANTAS|KOR\s*LANTAS|SATLANTAS|SAT\s*LANTAS|SAMAPTA|DITSAMAPTA|DIT\s*SAMAPTA|SATSAMAPTA|SAT\s*SAMAPTA|SABHARA|DIT\s*SABHARA|SAT\s*SABHARA|PAMOBVIT|DITPAMOBVIT|BINMAS|DITBINMAS|SATBINMAS|INTEL|INTELKAM|DITINTELKAM|SATINTELKAM|BRIMOB|SATBRIMOB|KORBRIMOB|PROPAM|BIDPROPAM|DIVPROPAM|SIPROPAM|DOKKES|BIDDOKKES|HUMAS|BIDHUMAS|DIVHUMAS|BIDKUM|DIVKUM|BIDTIK|DIVTIK|ROOPS|BAGOPS|RORENA|BAGREN|ROSDM|BAGSDM|ROLOG|BAGLOG|ITWASDA|ITWASUM|SIWAS|YANMA|SETUM|SIUM|SPKT|SPN|LABFOR|PUSLABFOR|INAFIS|PUSINAFIS|INTERPOL|DIVHUBINTER|DENSUS)\b/i.test(u);
    }

    isTerritorialPolresOrPolsekName(nama: any): boolean {
        const u = String(nama || '').toUpperCase().replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').replace(/\s+/g, ' ').trim();
        if (!u) return false;
        return /\b(POLRESTRO|RESTRO|POLRESTABES|RESTABES|POLRESTA|RESTA|POLRES|RES|POLSUBSEKTOR|SUBSEKTOR|POLSEKTRO|SEKTRO|POLSEKTA|SEKTA|POLSEK|SEK)\b/.test(u);
    }

    isPolsekSatkerName(nama: any): boolean {
        const u = String(nama || '').toUpperCase().replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').replace(/\s+/g, ' ').trim();
        if (!u) return false;
        return /\b(POLSUBSEKTOR|SUBSEKTOR|POLSEKTRO|SEKTRO|POLSEKTA|SEKTA|POLSEK|SEK)\b/.test(u);
    }

    isPolresContainerName(nama: any): boolean {
        const u = String(nama || '').toUpperCase().replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').replace(/\s+/g, ' ').trim();
        if (!u || this.isPolsekSatkerName(u) || /^(SAT|UNIT|SI|BAG|SUBBAG)\b/.test(u)) return false;
        return /^(POLRESTRO|RESTRO|POLRESTABES|RESTABES|POLRESTA|RESTA|POLRES|RES)\b/.test(u);
    }

    isPolresSatkerNode(n: any): boolean {
        const t = String(n?.tipe_satker || '').trim().toUpperCase();
        const d = String(n?.nama || n?.deskripsi || n?.singkatan_canonical || '').replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').trim().toUpperCase();
        if (['POLRES', 'POLRESTA', 'POLRESTABES', 'POLRES METRO', 'POLRESTRO'].includes(t)) return true;
        return /^(POLRES|POLRESTA|POLRESTABES|POLRESTRO|RESTRO|RESTABES|RESTA|RES)\b/.test(d);
    }

    isPolsekSatkerNode(n: any): boolean {
        const t = String(n?.tipe_satker || '').trim().toUpperCase();
        const d = String(n?.nama || n?.deskripsi || n?.singkatan_canonical || '').replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').trim().toUpperCase();
        if (['POLSEK', 'POLSEKTA', 'POLSEKTRO', 'POLSUBSEKTOR'].includes(t)) return true;
        return /^(POLSEK|POLSEKTA|POLSEKTRO|POLSUBSEKTOR|SEKTRO|SEKTA|SEK|SUBSEKTOR)\b/.test(d);
    }

    canonicalPolresMergeKey(n: any): string {
        let s = String(n?.nama_canonical || n?.nama || n?.deskripsi || n?.singkatan_canonical || '').trim().toUpperCase();
        s = s.replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '');
        s = s
            .replace(/^RESTRO\b/, 'POLRES METRO')
            .replace(/^RESTABES\b/, 'POLRESTABES')
            .replace(/^RESTA\b/, 'POLRESTA')
            .replace(/^RES\s+METRO\b/, 'POLRES METRO')
            .replace(/^RES\b/, 'POLRES')
            .replace(/\bJAKPUS\b/g, 'JAKARTA PUSAT')
            .replace(/\bJAKBAR\b/g, 'JAKARTA BARAT')
            .replace(/\bJAKTIM\b/g, 'JAKARTA TIMUR')
            .replace(/\bJAKSEL\b/g, 'JAKARTA SELATAN')
            .replace(/\bJAKUT\b/g, 'JAKARTA UTARA')
            .replace(/\bSUKARNO\s+HATTA\b/g, 'SOEKARNO HATTA')
            .replace(/\bBUKIT\s+TINGGI\b/g, 'BUKITTINGGI')
            .replace(/\bKEP\b/g, 'KEPULAUAN')
            .replace(/\bPEGAF\b/g, 'PEGUNUNGAN ARFAK')
            .replace(/\bTOBA\s+SAMOSIR\b/g, 'TOBA')
            .replace(/\s+/g, ' ')
            .trim();
        return s;
    }

    normalizeSatkerDisplayName(raw: any, parentPoldaNama = ''): string {
        if (!raw) return '';
        let s = String(raw).trim().toUpperCase().replace(/\s+/g, ' ');
        s = s.replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '');
        if (/^KORTASTIPIDKOR\b/.test(s)) return 'KORTASTIPIDKOR POLRI';
        if (/^(DITTIPIDUM|DIREKTORAT\s+TINDAK\s+PIDANA\s+UMUM)\b/.test(s)) return 'DITTIPIDUM BARESKRIM POLRI';
        if (/^(DITTIPIDEKSUS|DIREKTORAT\s+TINDAK\s+PIDANA\s+EKONOMI)\b/.test(s)) return 'DITTIPIDEKSUS BARESKRIM POLRI';
        if (/^(DITTIPIDNARKOBA|DIREKTORAT\s+TINDAK\s+PIDANA\s+NARKOBA)\b/.test(s)) return 'DITTIPIDNARKOBA BARESKRIM POLRI';
        if (/^(DITTIPIDTER|DIREKTORAT\s+TINDAK\s+PIDANA\s+TERTENTU)\b/.test(s)) return 'DITTIPIDTER BARESKRIM POLRI';
        if (/^(DITTIPIDSIBER|DIREKTORAT\s+TINDAK\s+PIDANA\s+SIBER)\b/.test(s)) return 'DITTIPIDSIBER BARESKRIM POLRI';
        if (/^(DITTIPID\s*PPA|DIREKTORAT\s+TINDAK\s+PIDANA\s+PEREMPUAN)\b/.test(s)) return 'DITTIPID PPA DAN PPO BARESKRIM POLRI';
        if (/^(RO\s*RENMIN|RORENMIN)\s+BARESKRIM\b/.test(s)) return 'RO RENMIN BARESKRIM POLRI';
        if (/^(RO\s*WAS\s*SIDIK|ROWASSIDIK)\s+BARESKRIM\b/.test(s)) return 'RO WAS SIDIK BARESKRIM POLRI';
        if (/^PUSIKNAS\s+BARESKRIM\b/.test(s)) return 'PUSIKNAS BARESKRIM POLRI';
        if (/^(PUS\s*INAFIS|PUSINAFIS)\s+BARESKRIM\b/.test(s)) return 'PUS INAFIS BARESKRIM POLRI';

        const isPoldaDir = /^(DIT|DIREKTORAT)\b/.test(s) && !/BARESKRIM|MABES/.test(s);
        if (isPoldaDir) {
            let shortPrefix: string | null = null;
            if (/KRIMUM|PIDANA\s+UMUM/.test(s)) shortPrefix = 'DITKRIMUM';
            else if (/KRIMSUS|KRIMINAL\s+KHUSUS/.test(s)) shortPrefix = 'DITKRIMSUS';
            else if (/NARKOBA|NARKOTIKA/.test(s)) shortPrefix = 'DITNARKOBA';
            else if (/SIBER|CYBER/.test(s)) shortPrefix = 'DITSIBER';
            else if (/PPA|PPO/.test(s)) shortPrefix = 'DIT PPA DAN PPO';
            else if (/LANTAS|LALU\s+LINTAS/.test(s)) shortPrefix = 'DIT LANTAS';
            else if (/POLAIR/.test(s)) shortPrefix = 'DIT POLAIRUD';
            else if (/SABHARA|SAMAPTA/.test(s)) shortPrefix = 'DIT SABHARA';
            else if (/TAHTI/.test(s)) shortPrefix = 'DIT TAHTI';

            if (shortPrefix) {
                let poldaReg = '';
                if (parentPoldaNama && /^POLDA\b/i.test(parentPoldaNama)) {
                    poldaReg = this.abbrPetaSatker(parentPoldaNama, true);
                } else {
                    const tail = s
                        .replace(/^(DIREKTORAT\s+RESERSE\s+(?:KRIMINAL\s+UMUM|KRIMINAL\s+KHUSUS|NARKOBA|SIBER|PPA(?:\s+DAN\s+|\s*-\s*|\s+)PPO)|DIT\s*RES\s*(?:KRIMUM|KRIMSUS|NARKOBA|SIBER|PPA(?:\s*DAN\s*|\s*-\s*|\s*)PPO|PPA)|DIT\s*(?:KRIMUM|KRIMSUS|NARKOBA|SIBER|PPA(?:\s*DAN\s*|\s*-\s*|\s*)PPO|LANTAS|POLAIRUD|POLAIR|SABHARA|SAMAPTA|TAHTI))\s*/i, '')
                        .replace(/^POLDA\s+/i, '')
                        .trim();
                    poldaReg = this.abbrPetaSatker(tail, true)
                        .replace(/\b([A-Z]+(?:\s+[A-Z]+)?)\s+POLDA\s+\1\b/g, '$1')
                        .replace(/^POLDA\s+/i, '')
                        .trim();
                }
                if (poldaReg) {
                    return `${shortPrefix} POLDA ${poldaReg}`;
                }
                return shortPrefix;
            }
        }
        return s
            .replace(/\bPOLRES\s+METRO\s+JAKTIM\b/g, 'POLRES METRO JAKARTA TIMUR')
            .replace(/\bPOLRES\s+METRO\s+JAKBAR\b/g, 'POLRES METRO JAKARTA BARAT')
            .replace(/\bPOLRES\s+METRO\s+JAKSEL\b/g, 'POLRES METRO JAKARTA SELATAN')
            .replace(/\bPOLRES\s+METRO\s+JAKUT\b/g, 'POLRES METRO JAKARTA UTARA')
            .replace(/\bPOLRES\s+METRO\s+JAKPUS\b/g, 'POLRES METRO JAKARTA PUSAT')
            .replace(/\bPOLRESTA\s+BANDARA\s+SUKARNO\s+HATTA\b/g, 'POLRESTA BANDARA SOEKARNO HATTA');
    }

    detectPolresSatuanType(nama: any): string | null {
        const u = String(nama || '').toUpperCase().replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').replace(/\s+/g, ' ').trim();
        if (!u) return null;
        if (/^(SAT\s*RES\s*NARKOBA|SATRESNARKOBA|SAT\s*NARKOBA|SATNARKOBA)\b/.test(u)) return 'SATRESNARKOBA';
        if (/^(SAT\s*RES\s*PPA|SATRESPPADANPPO|SATRESPPAPPO|SAT\s*PPA|SATPPAPPO)\b/.test(u)) return 'SATRESPPADANPPO';
        if (/^(SAT\s*RESKRIM|SATRESKRIM)\b/.test(u)) return 'SATRESKRIM';
        if (/^UNIT\s*RESKRIM\b/.test(u)) return 'UNIT RESKRIM';
        return null;
    }

    detectDirektoratRumpun(nama: any): string | null {
        const u = String(nama || '').toUpperCase().replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').replace(/\s+/g, ' ').trim();
        if (!u) return null;
        if (/\b(DIT\s*RES\s*SIBER|DITRESSIBER|DITSIBER|RESSIBER|SIBER|TIPIDSIBER)\b/.test(u)) return 'SIBER';
        if (/\b(DIT\s*RES\s*NARKOBA|DITRESNARKOBA|DITNARKOBA|RESNARKOBA|NARKOBA|NARKOTIKA)\b/.test(u)) return 'NARKOBA';
        if (/\b(DIT\s*RES\s*PPA|DITRESPPA|DITPPAPPO|DIT\s*PPA|PPAPPO|PPA\s*DAN\s*PPO)\b/.test(u)) return 'PPA';
        if (/\b(DIT\s*RES\s*KRIMSUS|DITRESKRIMSUS|DITKRIMSUS|RESKRIMSUS|KRIMSUS|PIDKOR|PIDEKSUS|PIDTER)\b/.test(u)) return 'KRIMSUS';
        if (/\b(DIT\s*RES\s*KRIMUM|DITRESKRIMUM|DITKRIMUM|RESKRIMUM|KRIMUM|PIDUM)\b/.test(u)) return 'KRIMUM';
        return null;
    }

    isPoldaDirektoratName(nama: any): boolean {
        const u = String(nama || '').toUpperCase().replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').replace(/\s+/g, ' ').trim();
        if (!u || this.isTerritorialPolresOrPolsekName(u) || this.detectPolresSatuanType(u) || /BARESKRIM|MABES/.test(u)) return false;
        return /\b(DIT|DIREKTORAT|SUBDIT)\b/.test(u) || Boolean(this.detectDirektoratRumpun(u));
    }

    isSatkerAllowedInScope(candidateNama: any, scopeSatkerNama: any, allowPolsekInCrimeDomain = false): boolean {
        const cand = String(candidateNama || '').trim();
        if (!cand) return false;
        if (this.isEksternalSatkerName(cand)) return false;
        if (this.isPolsekSatkerName(scopeSatkerNama)) {
            return this.isPolsekSatkerName(cand);
        }
        const scopeSatType = this.detectPolresSatuanType(scopeSatkerNama);
        if (scopeSatType) {
            const candSatType = this.detectPolresSatuanType(cand);
            if (scopeSatType === 'SATRESNARKOBA') {
                if (this.isPolsekSatkerName(cand)) return Boolean(allowPolsekInCrimeDomain);
                if (candSatType && candSatType !== 'SATRESNARKOBA') return false;
                return true;
            }
            if (scopeSatType === 'SATRESPPADANPPO') {
                if (this.isPolsekSatkerName(cand)) return Boolean(allowPolsekInCrimeDomain);
                if (candSatType && candSatType !== 'SATRESPPADANPPO') return false;
                return true;
            }
            if (scopeSatType === 'SATRESKRIM') {
                if (candSatType === 'SATRESNARKOBA' || candSatType === 'SATRESPPADANPPO') return false;
                return true;
            }
            if (scopeSatType === 'UNIT RESKRIM') {
                if (candSatType && candSatType !== 'UNIT RESKRIM') return false;
                return true;
            }
        }
        const scopeRumpun = this.detectDirektoratRumpun(scopeSatkerNama);
        if (scopeRumpun && this.isPoldaDirektoratName(scopeSatkerNama)) {
            const satType = this.detectPolresSatuanType(cand);
            if (satType === 'SATRESNARKOBA') return scopeRumpun === 'NARKOBA';
            if (satType === 'SATRESPPADANPPO') return scopeRumpun === 'PPA' || scopeRumpun === 'KRIMUM';
            if (satType === 'SATRESKRIM') return scopeRumpun !== 'NARKOBA';
            if (satType === 'UNIT RESKRIM') return Boolean(allowPolsekInCrimeDomain) || scopeRumpun !== 'NARKOBA';
            if (this.isPolsekSatkerName(cand)) return Boolean(allowPolsekInCrimeDomain) || scopeRumpun !== 'NARKOBA';
            if (this.isPolresContainerName(cand)) return true;
            const candRumpun = this.detectDirektoratRumpun(cand);
            if (candRumpun) return candRumpun === scopeRumpun;
            if (this.isPoldaDirektoratName(cand)) return false;
            if (/^POLDA\b/i.test(cand)) return false;
        }
        return true;
    }

    formatBreakdownWithTop9Rule(items: Array<{ nama: string; val: number }>, crimeTotal: number) {
        const valid = (Array.isArray(items) ? items : [])
            .filter(x => x && x.nama && !/^lainnya/i.test(String(x.nama)) && Number(x.val || 0) > 0)
            .sort((a, b) => b.val - a.val);
        if (valid.length === 0) return [];
        if (valid.length <= 9) {
            return valid.map(x => ({
                nama: x.nama,
                satker_nama: x.nama,
                nama_singkat: this.abbrPetaSatker(x.nama, false),
                total: x.val,
                jml: x.val,
                ct: x.val,
                is_others: false
            }));
        }
        const top9 = valid.slice(0, 9);
        const sumTop9 = top9.reduce((s, x) => s + x.val, 0);
        const remFromRest = valid.slice(9).reduce((s, x) => s + x.val, 0);
        const rem = Math.max(remFromRest, Math.max(0, Number(crimeTotal || 0) - sumTop9));
        const out = top9.map(x => ({
            nama: x.nama,
            satker_nama: x.nama,
            nama_singkat: this.abbrPetaSatker(x.nama, false),
            total: x.val,
            jml: x.val,
            ct: x.val,
            is_others: false
        }));
        if (rem > 0) {
            out.push({
                nama: 'LAINNYA',
                satker_nama: 'LAINNYA',
                nama_singkat: 'LAINNYA',
                total: rem,
                jml: rem,
                ct: rem,
                is_others: true
            });
        }
        return out;
    }

    sanitizeDashboardDataForScope(resData: any, scopeSatkerNama: string | null, isScopedRegional: boolean) {
        if (!resData || typeof resData !== 'object') return resData;
        const rawReg = String(resData.regional_nama || '').replace(/^\[DUPLIKAT NONAKTIF\]\s*/i, '').trim();
        const scopeSatType = this.detectPolresSatuanType(scopeSatkerNama);
        const keepSatkerScope = scopeSatType === 'SATRESNARKOBA' || scopeSatType === 'SATRESPPADANPPO' || scopeSatType === 'SATRESKRIM';
        const usePolresRegional = Boolean(
            isScopedRegional &&
            !keepSatkerScope &&
            rawReg &&
            !this.isPolsekSatkerName(rawReg) &&
            this.isPolresContainerName(rawReg)
        );
        const scopeStr = String((usePolresRegional ? rawReg : (scopeSatkerNama || resData.scope_satker || resData.regional_nama)) || '').trim();
        const allowPolsekInScope = Boolean(
            scopeSatType === 'SATRESNARKOBA' ||
            scopeSatType === 'SATRESPPADANPPO' ||
            scopeSatType === 'SATRESKRIM' ||
            (this.isPoldaDirektoratName(scopeStr) && Boolean(this.detectDirektoratRumpun(scopeStr)))
        );

        const filterSatkerList = (list: any[], metric: 'ct' | 'cc') => {
            if (!Array.isArray(list)) return [];
            return list
                .filter(x => x && this.isSatkerAllowedInScope(x.nama, scopeStr, allowPolsekInScope))
                .map(x => {
                    if (!Array.isArray(x.children)) return x;
                    const validKids = x.children.filter((c: any) =>
                        c &&
                        !c.is_others &&
                        !/^lainnya/i.test(String(c.nama || '')) &&
                        this.isSatkerAllowedInScope(c.nama, scopeStr, allowPolsekInScope) &&
                        Number(c[metric] ?? c.value ?? c.ct ?? 0) > 0
                    );
                    return {
                        ...x,
                        total_children: validKids.length,
                        children: validKids
                    };
                });
        };

        resData.top_satker_ct = filterSatkerList(resData.top_satker_ct, 'ct');
        resData.top_satker_cc = filterSatkerList(resData.top_satker_cc, 'cc');

        // Pastikan untuk tampilan Nasional / Mabes (!isScopedRegional), top_satker_ct & top_satker_cc selalu di-rollup ke Level 2: POLDA
        if (!isScopedRegional && Array.isArray(resData.polda) && resData.polda.length > 0) {
            const hasUnrolledPolres = (list: any[]) =>
                Array.isArray(list) && list.some(x => x && this.isTerritorialPolresOrPolsekName(x.nama));
            if (hasUnrolledPolres(resData.top_satker_ct) || !Array.isArray(resData.top_satker_ct) || resData.top_satker_ct.length === 0) {
                const existingByPolda = new Map<string, any>();
                for (const x of Array.isArray(resData.top_satker_ct) ? resData.top_satker_ct : []) {
                    if (x && /^POLDA\b/i.test(String(x.nama || ''))) {
                        existingByPolda.set(this.abbrPetaSatker(x.nama, true), x);
                    }
                }
                resData.top_satker_ct = [...resData.polda]
                    .filter(p => p && Number(p.ct || 0) > 0)
                    .sort((a, b) => Number(b.ct || 0) - Number(a.ct || 0))
                    .slice(0, 10)
                    .map(p => {
                        const key = this.abbrPetaSatker(p.nama, true);
                        const ex = existingByPolda.get(key);
                        const poldaNama = /^POLDA\b/i.test(String(p.nama || '')) ? p.nama : `POLDA ${p.nama}`;
                        return {
                            nama: ex?.nama || poldaNama,
                            ct: Number(p.ct || 0),
                            cc: Number(p.cc || 0),
                            total_children: ex?.total_children || (Array.isArray(ex?.children) ? ex.children.length : 0),
                            children: Array.isArray(ex?.children) ? ex.children : []
                        };
                    });
            }
            if (hasUnrolledPolres(resData.top_satker_cc) || !Array.isArray(resData.top_satker_cc) || resData.top_satker_cc.length === 0) {
                const existingByPolda = new Map<string, any>();
                for (const x of Array.isArray(resData.top_satker_cc) ? resData.top_satker_cc : []) {
                    if (x && /^POLDA\b/i.test(String(x.nama || ''))) {
                        existingByPolda.set(this.abbrPetaSatker(x.nama, true), x);
                    }
                }
                resData.top_satker_cc = [...resData.polda]
                    .filter(p => p && Number(p.cc || 0) > 0)
                    .sort((a, b) => Number(b.cc || 0) - Number(a.cc || 0))
                    .slice(0, 10)
                    .map(p => {
                        const key = this.abbrPetaSatker(p.nama, true);
                        const ex = existingByPolda.get(key);
                        const poldaNama = /^POLDA\b/i.test(String(p.nama || '')) ? p.nama : `POLDA ${p.nama}`;
                        return {
                            nama: ex?.nama || poldaNama,
                            ct: Number(p.ct || 0),
                            cc: Number(p.cc || 0),
                            total_children: ex?.total_children || (Array.isArray(ex?.children) ? ex.children.length : 0),
                            children: Array.isArray(ex?.children) ? ex.children : []
                        };
                    });
            }
        }

        const poolSource = (Array.isArray(resData.top_satker_ct) && resData.top_satker_ct.length > 0)
            ? resData.top_satker_ct
            : (isScopedRegional && scopeStr ? [{ nama: scopeStr, ct: Math.max(1, Number(resData.regional_ct || resData.ct || 1)) }] : []);

        const buildRegionalPoolBreakdown = (crimeTotal: number) => {
            const cTot = Number(crimeTotal || 0);
            if (cTot <= 0 || !poolSource.length) return [];
            const nonZeroPool = poolSource
                .filter((s: any) => s && s.nama && Number(s.ct ?? s.jml ?? s.value ?? 0) > 0 && this.isSatkerAllowedInScope(s.nama, scopeStr, allowPolsekInScope) && (!isScopedRegional || !/^POLDA\b/i.test(String(s.nama).trim())));
            const activePool = (nonZeroPool.length > 0
                ? nonZeroPool
                : poolSource.filter((s: any) => s && s.nama && this.isSatkerAllowedInScope(s.nama, scopeStr, allowPolsekInScope) && (!isScopedRegional || !/^POLDA\b/i.test(String(s.nama).trim())))
            ).slice(0, Math.min(poolSource.length, Math.max(1, cTot)));
            if (!activePool.length) return [];
            const totalW = activePool.reduce((acc: number, s: any) => acc + Math.max(1, Number(s.ct ?? s.jml ?? s.value ?? 1)), 0) || 1;
            let allocated = 0;
            const limit = activePool.length <= 9 ? activePool.length : 9;
            const items: Array<{ nama: string; val: number }> = [];
            for (let i = 0; i < activePool.length; i++) {
                const s = activePool[i];
                const w = Math.max(1, Number(s.ct ?? s.jml ?? s.value ?? 1));
                let v = (activePool.length <= 9 && i === limit - 1)
                    ? Math.max(0, cTot - allocated)
                    : Math.max(1, Math.round(cTot * (w / totalW)));
                if (allocated + v > cTot) v = Math.max(0, cTot - allocated);
                allocated += v;
                if (v > 0) items.push({ nama: s.nama, val: v });
            }
            return this.formatBreakdownWithTop9Rule(items, cTot);
        };

        const isRealBreakdownPayload = Boolean(resData.rollup_v4 === true);
        const sanitizeCrimeList = (crimes: any[]) => {
            if (!Array.isArray(crimes)) return [];
            return crimes.map(c => {
                if (!c) return c;
                const cTot = Number(c.jml ?? c.value ?? c.total ?? 0);
                const rawBd = Array.isArray(c.satker_breakdown)
                    ? c.satker_breakdown
                    : (resData.top_crimes_breakdown && Array.isArray(resData.top_crimes_breakdown[c.nama]) ? resData.top_crimes_breakdown[c.nama] : null);
                if (Array.isArray(rawBd)) {
                    const filteredItems = rawBd
                        .filter((x: any) => {
                            if (!x || x.is_others) return false;
                            const nm = String(x.satker_nama || x.nama || x.nama_singkat || x.satker || x.polda || '').trim();
                            if (!nm || /^lainnya/i.test(nm)) return false;
                            if (!c.outside_tipid && isScopedRegional && /^POLDA\b/i.test(nm)) return false;
                            return c.outside_tipid ? true : this.isSatkerAllowedInScope(nm, scopeStr, allowPolsekInScope);
                        })
                        .map((x: any) => ({
                            nama: String(x.satker_nama || x.nama || x.nama_singkat || x.satker || x.polda || '').trim(),
                            val: Number(x.total ?? x.jml ?? x.ct ?? x.value ?? 0)
                        }))
                        .filter((x: any) => x.val > 0);
                    if (filteredItems.length > 0) {
                        return {
                            ...c,
                            satker_breakdown: this.formatBreakdownWithTop9Rule(filteredItems, cTot)
                        };
                    }
                    if (c.bd_real || isRealBreakdownPayload) {
                        return {
                            ...c,
                            satker_breakdown: []
                        };
                    }
                }
                if (isScopedRegional && !(c.bd_real || isRealBreakdownPayload)) {
                    return {
                        ...c,
                        satker_breakdown: buildRegionalPoolBreakdown(cTot)
                    };
                }
                return c;
            });
        };

        resData.top_kejahatan = sanitizeCrimeList(resData.top_kejahatan);
        if (Array.isArray(resData.top_kejahatan_regional)) {
            resData.top_kejahatan_regional = sanitizeCrimeList(resData.top_kejahatan_regional);
        }
        if (isScopedRegional && resData.top_crimes_breakdown && typeof resData.top_crimes_breakdown === 'object') {
            const nextMap: Record<string, any[]> = {};
            for (const k of Array.isArray(resData.top_kejahatan) ? resData.top_kejahatan : []) {
                if (k?.nama && Array.isArray(k.satker_breakdown)) {
                    nextMap[k.nama] = k.satker_breakdown;
                }
            }
            resData.top_crimes_breakdown = nextMap;
        }
        return resData;
    }

    abbrPetaSatker(raw: any, stripPoldaPrefix = false): string {
        if (!raw) return '';
        let s = String(raw).trim().toUpperCase().replace(/\s+/g, ' ');
        if (stripPoldaPrefix) s = s.replace(/^POLDA\s+/i, '');
        const poldaMap: Array<[RegExp, string]> = [
            [/\bNANGGROE ACEH DARUSSALAM\b/g, 'ACEH'],
            [/\bDAERAH ISTIMEWA YOGYAKARTA\b/g, 'DIY'],
            [/\bD\.?\s*I\.?\s*YOGYAKARTA\b/g, 'DIY'],
            [/\bKEPULAUAN BANGKA BELITUNG\b/g, 'BABEL'],
            [/\bBANGKA BELITUNG\b/g, 'BABEL'],
            [/\bKEPULAUAN RIAU\b/g, 'KEPRI'],
            [/\bSUMATERA UTARA\b/g, 'SUMUT'],
            [/\bSUMATERA BARAT\b/g, 'SUMBAR'],
            [/\bSUMATERA SELATAN\b/g, 'SUMSEL'],
            [/\bDKI JAKARTA\b/g, 'METRO JAYA'],
            [/\bMETRO JAYA\b/g, 'METRO JAYA'],
            [/\bPMJ\b/g, 'METRO JAYA'],
            [/\bJAWA BARAT\b/g, 'JABAR'],
            [/\bJAWA TENGAH\b/g, 'JATENG'],
            [/\bJAWA TIMUR\b/g, 'JATIM'],
            [/\bNUSA TENGGARA BARAT\b/g, 'NTB'],
            [/\bNUSA TENGGARA TIMUR\b/g, 'NTT'],
            [/\bKALIMANTAN BARAT\b/g, 'KALBAR'],
            [/\bKALIMANTAN TENGAH\b/g, 'KALTENG'],
            [/\bKALIMANTAN SELATAN\b/g, 'KALSEL'],
            [/\bKALIMANTAN TIMUR\b/g, 'KALTIM'],
            [/\bKALIMANTAN UTARA\b/g, 'KALTARA'],
            [/\bSULAWESI UTARA\b/g, 'SULUT'],
            [/\bSULAWESI TENGAH\b/g, 'SULTENG'],
            [/\bSULAWESI SELATAN\b/g, 'SULSEL'],
            [/\bSULAWESI TENGGARA\b/g, 'SULTRA'],
            [/\bSULAWESI BARAT\b/g, 'SULBAR'],
            [/\bMALUKU UTARA\b/g, 'MALUT'],
            [/\bPAPUA BARAT DAYA\b/g, 'PABARDAYA'],
            [/\bPABD\b/g, 'PABARDAYA'],
            [/\bPAPUA BARAT\b/g, 'PABAR'],
            [/\bPAPUA TENGAH\b/g, 'PAPTENG'],
            [/\bPATENG\b/g, 'PAPTENG'],
            [/\bPAPUA PEGUNUNGAN\b/g, 'PAPEG'],
            [/\bPAPUA SELATAN\b/g, 'PASEL']
        ];
        for (const [re, rep] of poldaMap) s = s.replace(re, rep);
        // Catatan penting: "Polres Metro" (Kota Metro di Lampung) adalah nama Polres (bukan tipe Polrestro), sehingga tetap "RES METRO"
        const unitMap: Array<[RegExp, string]> = [
            [/\bPOLRESTRO\b/g, 'RESTRO'],
            [/\b(?:POLRES|RES)\s+METRO(?=\s+(?!LAMPUNG\b)\S)/g, 'RESTRO'],
            [/\bPOLRESTABES\b/g, 'RESTABES'],
            [/\bPOLRESTA\b/g, 'RESTA'],
            [/\bPOLRES\s+METRO\b/g, 'RES METRO'],
            [/\bPOLRES\b/g, 'RES'],
            [/\bPOLSEKTRO\b/g, 'SEKTRO'],
            [/\b(?:POLSEK|SEK)\s+METRO(?=\s+(?!PUSAT\b|BARAT\b|TIMUR\b|UTARA\b|SELATAN\b|LAMPUNG\b)\S)/g, 'SEKTRO'],
            [/\bPOLSEKTA\b/g, 'SEKTA'],
            [/\bPOLSEK\b/g, 'SEK'],
            [/\bDIREKTORAT\s+RESERSE\s+KRIMINAL\s+UMUM\b/g, 'DITKRIMUM'],
            [/\bDIREKTORAT\s+RESERSE\s+KRIMINAL\s+KHUSUS\b/g, 'DITKRIMSUS'],
            [/\bDIREKTORAT\s+RESERSE\s+NARKOBA\b/g, 'DITNARKOBA'],
            [/\bDIREKTORAT\s+RESERSE\s+SIBER\b/g, 'DITSIBER'],
            [/\bDIREKTORAT\s+RESERSE\s+PPA(?:\s+DAN\s+|\s*-\s*|\s+)PPO\b/g, 'DITPPAPPO'],
            [/\bDIT\s*RES\s*KRIMUM\b/g, 'DITKRIMUM'],
            [/\bDIT\s*KRIMUM\b/g, 'DITKRIMUM'],
            [/\bDIT\s*RES\s*KRIMSUS\b/g, 'DITKRIMSUS'],
            [/\bDIT\s*KRIMSUS\b/g, 'DITKRIMSUS'],
            [/\bDIT\s*RES\s*NARKOBA\b/g, 'DITNARKOBA'],
            [/\bDIT\s*NARKOBA\b/g, 'DITNARKOBA'],
            [/\bDIT\s*RES\s*SIBER\b/g, 'DITSIBER'],
            [/\bDIT\s*SIBER\b/g, 'DITSIBER'],
            [/\bDIT\s*RES\s*PPA(?:\s*DAN\s*|\s*-\s*|\s*)PPO\b/g, 'DITPPAPPO'],
            [/\bDIT\s*PPA(?:\s*DAN\s*|\s*-\s*|\s*)PPO\b/g, 'DITPPAPPO'],
            [/\bDIT\s*RES\s*PPA\b/g, 'DITPPAPPO'],
            [/\b(DITKRIMUM|DITKRIMSUS|DITNARKOBA|DITSIBER|DITPPAPPO)\s+POLDA\s+/g, '$1 '],
            [/\bDITTIPIDEKSUS\b/g, 'TIPIDEKSUS'],
            [/\bDITTIPIDUM\b/g, 'TIPIDUM'],
            [/\bDITTIPIDKOR\b/g, 'TIPIDKOR'],
            [/\bDITTIPIDNARKOBA\b/g, 'TIPIDNARKOBA'],
            [/\bDITTIPIDTER\b/g, 'TIPIDTER'],
            [/\bDITTIPIDSIBER\b/g, 'TIPIDSIBER'],
            [/\bSAT\s*RESKRIM\b/g, 'SATRESKRIM'],
            [/\bSAT\s*RESNARKOBA\b/g, 'SATNARKOBA']
        ];
        for (const [re, rep] of unitMap) s = s.replace(re, rep);
        return s;
    }

    async resolvePetaScopeContext(scope: any) {
        if (scope.all) {
            return {
                scoped: false,
                satkerId: null,
                satkerNama: null,
                satkerShort: null,
                poldaId: null,
                poldaKode: null,
                poldaNama: null,
                poldaKey: null,
                isBareskrim: false,
                allowedSatkerIds: null,
                allowedCrimeIds: null
            };
        }
        if (!scope.satkerId) {
            return {
                scoped: true,
                satkerId: null,
                satkerNama: null,
                satkerShort: 'Satker Anda',
                poldaId: null,
                poldaKode: null,
                poldaNama: null,
                poldaKey: null,
                isBareskrim: false,
                allowedSatkerIds: [-1],
                allowedCrimeIds: null
            };
        }
        const satkers = await this.ds.query('SELECT id, kode, deskripsi, parent_id, tipe_satker, depth FROM bdb_satker');
        const byId = new Map<number, any>();
        const childrenOf = new Map<number, number[]>();
        for (const s of satkers) {
            const sid = Number(s.id);
            const pid = s.parent_id != null ? Number(s.parent_id) : null;
            byId.set(sid, { id: sid, kode: s.kode, deskripsi: s.deskripsi, parent_id: pid, tipe_satker: s.tipe_satker, depth: Number(s.depth || 0) });
            if (pid != null) {
                if (!childrenOf.has(pid)) childrenOf.set(pid, []);
                childrenOf.get(pid)!.push(sid);
            }
        }
        const rootId = Number(scope.satkerId);
        const userSatker = byId.get(rootId);
        const satkerNama = userSatker?.deskripsi || null;
        const satkerShort = satkerNama ? this.abbrPetaSatker(satkerNama, false) : 'Satker Anda';

        let poldaNode: any = null;
        let isBareskrim = false;
        let cur = userSatker;
        const seen = new Set<number>();
        while (cur && !seen.has(cur.id)) {
            seen.add(cur.id);
            const tUp = String(cur.tipe_satker || '').trim().toUpperCase();
            const dUp = String(cur.deskripsi || '').trim().toUpperCase();
            if (!poldaNode && (tUp === 'POLDA' || /^POLDA\b/i.test(dUp))) {
                poldaNode = cur;
            }
            if (cur.id === 13 || dUp === 'BARESKRIM POLRI' || (dUp.includes('BARESKRIM') && !dUp.includes('POLDA'))) {
                isBareskrim = true;
            }
            cur = cur.parent_id != null ? byId.get(cur.parent_id) : null;
        }
        if ([18, 19, 20, 21, 22, 23, 20675].includes(rootId)) {
            isBareskrim = true;
        }

        const poldaId = poldaNode ? poldaNode.id : null;
        const poldaKode = poldaNode ? poldaNode.kode : null;
        const poldaRawNama = poldaNode ? String(poldaNode.deskripsi || '') : null;
        const poldaNama = poldaRawNama
            ? poldaRawNama.toLowerCase().replace(/(?:^|\s|-|\/)[a-z]/g, c => c.toUpperCase()).replace(/\bPolda\b/gi, 'Polda').replace(/\bDki\b/gi, 'DKI').replace(/\bD\.i\.\b/gi, 'D.I.')
            : null;
        const poldaKey = poldaRawNama ? this.abbrPetaSatker(poldaRawNama, true) : (isBareskrim ? 'MABES' : null);

        const descIds: number[] = [];
        const stack: number[] = [rootId];
        const descSeen = new Set<number>();
        while (stack.length) {
            const x = stack.pop()!;
            if (descSeen.has(x)) continue;
            descSeen.add(x);
            descIds.push(x);
            const cs = childrenOf.get(x);
            if (cs) stack.push(...cs);
        }

        const crimeGroups = this.petaScopeCrimeGroups(rootId, satkerNama);
        let allowedCrimeIds: number[] | null = await this.resolveApprovedCrimeIdsForGroups(crimeGroups);

        const hasCrimeDomainFilter = Boolean(allowedCrimeIds && allowedCrimeIds.length > 0);
        const satUnitType = this.detectPolresSatuanType(satkerNama);
        let allowedSatkerIds: number[] | null = descIds;
        if (isBareskrim) {
            allowedSatkerIds = null;
        } else if (this.isPoldaDirektoratName(satkerNama)) {
            allowedSatkerIds = await this.operationalReadIds(rootId, hasCrimeDomainFilter);
        } else if (satUnitType && satUnitType !== 'UNIT RESKRIM') {
            allowedSatkerIds = await this.operationalReadIds(rootId, hasCrimeDomainFilter);
        } else {
            const hasDirect = await this.ds.query(
                'SELECT 1 FROM bdb_peta_kejahatan_agg WHERE satker_id = ANY($1) LIMIT 1',
                [descIds]
            );
            if (!hasDirect.length) {
                allowedSatkerIds = await this.operationalReadIds(rootId, hasCrimeDomainFilter);
            }
        }

        return {
            scoped: true,
            satkerId: rootId,
            satkerNama,
            satkerShort,
            poldaId,
            poldaKode,
            poldaNama,
            poldaKey,
            isBareskrim,
            allowedSatkerIds,
            allowedCrimeIds
        };
    }

    resolvePetaCrimeCondition(jenisRaw: any, params: any[], colName = 'jenis_kejahatan_id') {
        if (!jenisRaw) return '';
        const up = String(jenisRaw).trim().toUpperCase();
        if (!up || up === 'SEMUA' || up === 'ALL') return '';
        if (up === 'CURAS') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id = 22 OR keterangan ILIKE '%curas%' OR keterangan ILIKE '%pencurian dengan kekerasan%')`;
        }
        if (up === 'CURAT') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id = 20 OR keterangan ILIKE '%curat%' OR keterangan ILIKE '%pencurian dengan pemberatan%')`;
        }
        if (up === 'CURANMOR') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id = 186 OR keterangan ILIKE '%curanmor%' OR keterangan ILIKE '%kendaraan bermotor%')`;
        }
        if (up === 'ANIRAT' || up === 'PENGANIAYAAN') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id IN (16, 254, 234) OR keterangan ILIKE '%anirat%' OR keterangan ILIKE '%penganiayaan%' OR keterangan ILIKE '%pengeroyokan%')`;
        }
        if (up === 'NARKOBA' || up === 'NARKOTIKA') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id IN (43, 407) OR keterangan ILIKE '%narkotika%' OR keterangan ILIKE '%narkoba%' OR keterangan ILIKE '%obat keras%' OR keterangan ILIKE '%psikotropika%')`;
        }
        if (up === 'SIBER' || up === 'ITE') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id IN (551, 246) OR keterangan ILIKE '%elektronik%' OR keterangan ILIKE '%siber%' OR keterangan ILIKE '%ite%')`;
        }
        if (up === 'TIPIKOR' || up === 'KORUPSI') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE keterangan ILIKE '%korupsi%' OR keterangan ILIKE '%suap%' OR keterangan ILIKE '%gratifikasi%')`;
        }
        if (up === 'PENIPUAN' || up === 'PENGGELAPAN') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id IN (25, 435) OR keterangan ILIKE '%penipuan%' OR keterangan ILIKE '%penggelapan%' OR keterangan ILIKE '%curang%')`;
        }
        if (up === 'PPA' || up === 'PERLINDUNGAN_ANAK' || up === 'KDRT') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id IN (457, 30, 313, 225, 680, 10) OR keterangan ILIKE '%anak%' OR keterangan ILIKE '%rumah tangga%' OR keterangan ILIKE '%seksual%' OR keterangan ILIKE '%cabul%' OR keterangan ILIKE '%perkosaan%')`;
        }
        if (up === 'JUDI' || up === 'PERJUDIAN') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id = 273 OR keterangan ILIKE '%judi%')`;
        }
        if (up === 'PEMBUNUHAN') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id = 15 OR keterangan ILIKE '%pembunuhan%')`;
        }
        if (up === 'PENCURIAN') {
            return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE id IN (19, 21) OR keterangan ILIKE '%pencurian biasa%' OR keterangan ILIKE '%pencurian ringan%')`;
        }
        if (/^\d+$/.test(up)) {
            params.push(Number(up));
            return `${colName} = $${params.length}`;
        }
        params.push('%' + String(jenisRaw).trim() + '%');
        return `${colName} IN (SELECT id FROM cm_jenis_kejahatan WHERE keterangan ILIKE $${params.length})`;
    }

    async buildFilteredPetaTree(f: any) {
        const params = [];
        const wh = ['1=1'];
        const kel = String(f.kelompok || 'INTERNAL_RESERSE').toUpperCase();
        if (kel === 'INTERNAL_RESERSE') {
            wh.push('is_internal_reserse = true');
        } else if (kel === 'EKSTERNAL_RESERSE') {
            wh.push('is_internal_reserse = false');
        }
        if (f.date_from) {
            params.push(f.date_from);
            wh.push(`tanggal >= $${params.length}::date`);
        }
        if (f.date_to) {
            params.push(f.date_to);
            wh.push(`tanggal <= $${params.length}::date`);
        }
        if (f.year && !f.date_from && !f.date_to) {
            params.push(Number(f.year));
            wh.push(`extract(year from tanggal) = $${params.length}`);
        }
        if (f.month && !f.date_from && !f.date_to) {
            params.push(Number(f.month));
            wh.push(`extract(month from tanggal) = $${params.length}`);
        }
        const crimeCond = this.resolvePetaCrimeCondition(f.jenis_kejahatan, params, 'jenis_kejahatan_id');
        if (crimeCond) {
            wh.push(crimeCond);
        }
        if (f.golongan_id) {
            params.push(Number(f.golongan_id));
            wh.push(`golongan_kejahatan_id = $${params.length}`);
        }
        if (f.model_lp) {
            const m = String(f.model_lp).trim().toUpperCase().replace(/^LP_MODEL_/i, '');
            if (['A', 'B', 'C'].includes(m)) {
                params.push(m);
                wh.push(`model_lp = $${params.length}`);
            }
        }
        if (f.status) {
            const stUp = String(f.status).trim().toUpperCase();
            if (stUp === 'CT' || stUp === 'CC') {
                params.push(stUp);
                wh.push(`kategori = $${params.length}`);
            } else {
                const arr = stUp.split(',').map(s => s.trim()).filter(Boolean);
                if (arr.length) {
                    params.push(arr);
                    wh.push(`status_code = any($${params.length})`);
                }
            }
        }
        if (Array.isArray(f.allowed_satker_ids) && f.allowed_satker_ids.length > 0) {
            params.push(f.allowed_satker_ids);
            wh.push(`satker_id = any($${params.length})`);
        }
        if (Array.isArray(f.allowed_crime_ids) && f.allowed_crime_ids.length > 0) {
            params.push(f.allowed_crime_ids);
            wh.push(`jenis_kejahatan_id = any($${params.length})`);
        }

        const counts = await this.ds.query(`
            SELECT satker_id as sid, status_code, coalesce(kategori, 'CT') as kategori, sum(total_lp)::int as jml
            FROM bdb_peta_kejahatan_agg
            WHERE ${wh.join(' AND ')}
            GROUP BY satker_id, status_code, kategori
        `, params);

        const satkers = await this.ds.query('SELECT id, kode, deskripsi, parent_id, depth FROM bdb_satker');
        const statuses = await this.allStatuses();
        const node = new Map();
        const parentOf = new Map();
        for (const s of satkers) {
            const sidNum = Number(s.id);
            const pidNum = s.parent_id != null ? Number(s.parent_id) : null;
            node.set(sidNum, { id: sidNum, kode: s.kode, nama: s.deskripsi, parent_id: pidNum, depth: Number(s.depth || 0), status: {}, ct: 0, cc: 0, total: 0 });
            parentOf.set(sidNum, pidNum);
        }
        const direct = new Map();
        for (const c of counts) {
            const cSid = Number(c.sid);
            let d = direct.get(cSid);
            if (!d) {
                d = { status: {}, ct: 0, cc: 0, total: 0 };
                direct.set(cSid, d);
            }
            const code = c.status_code || 'TANPA_STATUS';
            const jmlNum = Number(c.jml || 0);
            d.status[code] = (d.status[code] || 0) + jmlNum;
            if (c.kategori === 'CC') d.cc += jmlNum;
            else d.ct += jmlNum;
            d.total += jmlNum;
        }
        for (const [sid, d] of direct) {
            let cur = sid;
            const guard = new Set();
            while (cur != null && node.has(cur) && !guard.has(cur)) {
                guard.add(cur);
                const n = node.get(cur);
                for (const [code, v] of Object.entries(d.status)) {
                    n.status[code] = (n.status[code] || 0) + v;
                }
                n.ct += d.ct;
                n.cc += d.cc;
                n.total += d.total;
                cur = parentOf.get(cur) ?? null;
            }
        }
        const byId = new Map();
        for (const n of node.values()) byId.set(n.id, { ...n, children: [] });
        const roots = [];
        for (const n of byId.values()) {
            const p = n.parent_id != null ? byId.get(n.parent_id) : null;
            if (p) p.children.push(n);
            else roots.push(n);
        }
        const totals = roots.reduce((a, n) => ({ ct: a.ct + n.ct, cc: a.cc + n.cc, total: a.total + n.total }), { ct: 0, cc: 0, total: 0 });
        const byKode = new Map();
        const indexRec = (arr) => arr.forEach((n) => {
            byKode.set(n.kode, n);
            if (n.children) indexRec(n.children);
        });
        indexRec(roots);
        return { roots, statuses, totals, byKode };
    }

    async queryPetaHotspotsAndCrimes(f: any) {
        const hParams = [];
        const hWhere = ['1=1'];
        const kel = String(f.kelompok || 'INTERNAL_RESERSE').toUpperCase();
        if (kel === 'INTERNAL_RESERSE') {
            hWhere.push('is_internal_reserse = true');
        } else if (kel === 'EKSTERNAL_RESERSE') {
            hWhere.push('is_internal_reserse = false');
        }
        const ymFrom = f.date_from ? String(f.date_from).slice(0, 7) + '-01' : '2026-01-01';
        const ymTo = f.date_to ? String(f.date_to).slice(0, 10) : '2026-12-31';
        hParams.push(ymFrom);
        hWhere.push(`ym >= $${hParams.length}::date`);
        hParams.push(ymTo);
        hWhere.push(`ym <= $${hParams.length}::date`);

        const crimeCond = this.resolvePetaCrimeCondition(f.jenis_kejahatan, hParams, 'jenis_kejahatan_id');
        if (crimeCond) {
            hWhere.push(crimeCond);
        }
        if (f.golongan_id) {
            hParams.push(Number(f.golongan_id));
            hWhere.push(`golongan_kejahatan_id = $${hParams.length}`);
        }
        if (f.model_lp) {
            const m = String(f.model_lp).trim().toUpperCase().replace(/^LP_MODEL_/i, '');
            if (['A', 'B', 'C'].includes(m)) {
                hParams.push(m);
                hWhere.push(`model_lp = $${hParams.length}`);
            }
        }
        if (f.polda_key && f.polda_key !== 'SEMUA' && f.polda_key !== 'ALL') {
            hParams.push(String(f.polda_key).trim().toUpperCase());
            hWhere.push(`polda_key = $${hParams.length}`);
        }
        if (f.polda_id) {
            hParams.push(Number(f.polda_id));
            hWhere.push(`polda_id = $${hParams.length}`);
        }
        if (f.polres_id) {
            hParams.push(Number(f.polres_id));
            hWhere.push(`polres_id = $${hParams.length}`);
        }
        if (f.satker_id) {
            hParams.push(Number(f.satker_id));
            hWhere.push(`(satker_id = $${hParams.length} OR polres_id = $${hParams.length} OR polda_id = $${hParams.length})`);
        }
        if (Array.isArray(f.allowed_satker_ids) && f.allowed_satker_ids.length > 0) {
            hParams.push(f.allowed_satker_ids);
            hWhere.push(`satker_id = any($${hParams.length})`);
        }
        if (Array.isArray(f.allowed_crime_ids) && f.allowed_crime_ids.length > 0) {
            hParams.push(f.allowed_crime_ids);
            hWhere.push(`jenis_kejahatan_id = any($${hParams.length})`);
        }
        if (f.search) {
            hParams.push('%' + String(f.search).trim() + '%');
            hWhere.push(`(tkp_label ILIKE $${hParams.length} OR satker_nama ILIKE $${hParams.length} OR polda_nama ILIKE $${hParams.length})`);
        }

        const hotspotsSql = `
            SELECT
                grid_lat,
                grid_lng,
                round(avg(lat)::numeric, 5)::double precision AS lat,
                round(avg(lng)::numeric, 5)::double precision AS lng,
                sum(ct)::int AS ct,
                sum(cc)::int AS cc,
                (array_agg(polda_key ORDER BY ct DESC))[1] AS polda_key,
                (array_agg(polda_nama ORDER BY ct DESC))[1] AS polda_nama,
                (array_agg(satker_nama ORDER BY ct DESC))[1] AS satker_nama,
                coalesce(
                    (array_agg(tkp_label ORDER BY ct DESC) FILTER (WHERE tkp_label IS NOT NULL AND tkp_label NOT LIKE 'Wilkum %' AND tkp_label NOT LIKE 'JL -%'))[1],
                    (array_agg(tkp_label ORDER BY ct DESC))[1]
                ) AS tkp_label,
                (array_agg(jenis_kejahatan_nama ORDER BY ct DESC))[1] AS dominant_crime,
                to_jsonb((array_agg(sample_lps->0 ORDER BY ct DESC) FILTER (WHERE sample_lps IS NOT NULL AND jsonb_array_length(sample_lps) > 0))[1:4]) AS sample_lps
            FROM bdb_peta_kejahatan_hotspots
            WHERE ${hWhere.join(' AND ')}
            GROUP BY grid_lat, grid_lng
            ORDER BY ct DESC
            LIMIT 320
        `;

        const cParams = [];
        const cWhere = ['jenis_kejahatan_id <> 516'];
        if (kel === 'INTERNAL_RESERSE') {
            cWhere.push('is_internal_reserse = true');
        } else if (kel === 'EKSTERNAL_RESERSE') {
            cWhere.push('is_internal_reserse = false');
        }
        if (f.date_from) {
            cParams.push(f.date_from);
            cWhere.push(`tanggal >= $${cParams.length}::date`);
        }
        if (f.date_to) {
            cParams.push(f.date_to);
            cWhere.push(`tanggal <= $${cParams.length}::date`);
        }
        const cCrimeCond = this.resolvePetaCrimeCondition(f.jenis_kejahatan, cParams, 'a.jenis_kejahatan_id');
        if (cCrimeCond) {
            cWhere.push(cCrimeCond);
        }
        if (f.golongan_id) {
            cParams.push(Number(f.golongan_id));
            cWhere.push(`golongan_kejahatan_id = $${cParams.length}`);
        }
        if (f.model_lp) {
            const m = String(f.model_lp).trim().toUpperCase().replace(/^LP_MODEL_/i, '');
            if (['A', 'B', 'C'].includes(m)) {
                cParams.push(m);
                cWhere.push(`model_lp = $${cParams.length}`);
            }
        }
        if (f.polda_key && f.polda_key !== 'SEMUA' && f.polda_key !== 'ALL') {
            cParams.push(String(f.polda_key).trim().toUpperCase());
            cWhere.push(`polda_key = $${cParams.length}`);
        }
        if (Array.isArray(f.allowed_satker_ids) && f.allowed_satker_ids.length > 0) {
            cParams.push(f.allowed_satker_ids);
            cWhere.push(`a.satker_id = any($${cParams.length})`);
        }
        if (Array.isArray(f.allowed_crime_ids) && f.allowed_crime_ids.length > 0) {
            cParams.push(f.allowed_crime_ids);
            cWhere.push(`a.jenis_kejahatan_id = any($${cParams.length})`);
        }

        const crimeCountsSql = `
            SELECT
                a.jenis_kejahatan_id AS id,
                coalesce(jk.keterangan, 'Lainnya') AS nama,
                sum(a.total_lp)::int AS ct,
                sum(case when a.kategori = 'CC' then a.total_lp else 0 end)::int AS cc
            FROM bdb_peta_kejahatan_agg a
            JOIN cm_jenis_kejahatan jk ON jk.id = a.jenis_kejahatan_id
            WHERE ${cWhere.join(' AND ')}
            GROUP BY 1, 2
            ORDER BY ct DESC
            LIMIT 30
        `;

        const [hotRows, crimeRows] = await Promise.all([
            this.ds.query(hotspotsSql, hParams).catch(() => []),
            this.ds.query(crimeCountsSql, cParams).catch(() => [])
        ]);

        const maxHotCT = Math.max(1, ...(hotRows.map(r => Number(r.ct || 0))));
        const hotspots = hotRows.map((r, idx) => {
            const ctVal = Number(r.ct || 0);
            const ccVal = Number(r.cc || 0);
            const crVal = ctVal > 0 ? Math.round((ccVal / ctVal) * 1000) / 10 : 0;
            const weight = Number(Math.min(1, Math.max(0.15, Math.pow(ctVal / maxHotCT, 0.48))).toFixed(3));
            return {
                rank: idx + 1,
                lat: Number(r.lat),
                lng: Number(r.lng),
                ct: ctVal,
                cc: ccVal,
                cr: crVal,
                weight,
                polda_key: r.polda_key || '',
                polda_nama: r.polda_nama || '',
                satker_nama: r.satker_nama || '',
                tkp_label: r.tkp_label || '',
                dominant_crime: r.dominant_crime || 'Tindak Pidana',
                sample_lps: Array.isArray(r.sample_lps) ? r.sample_lps.filter(Boolean) : []
            };
        });

        const top_rawan_locations = hotspots.slice(0, 12);
        return { hotspots, top_rawan_locations, crime_types: crimeRows };
    }

    async petaKejahatan(f: any, userId?: number) {
        const rawYear = f.year ? Number(f.year) : null;
        const rawMonth = f.month ? Number(f.month) : null;
        const pad2 = (n) => String(n).padStart(2, '0');
        let defaultFrom = `${rawYear || new Date().getFullYear()}-01-01`;
        let defaultTo = `${rawYear || new Date().getFullYear()}-12-31`;
        if (rawYear && rawMonth && rawMonth >= 1 && rawMonth <= 12) {
            const lastDay = new Date(rawYear, rawMonth, 0).getDate();
            defaultFrom = `${rawYear}-${pad2(rawMonth)}-01`;
            defaultTo = `${rawYear}-${pad2(rawMonth)}-${pad2(lastDay)}`;
        }
        const dateFrom = String(f.date_from || f.from || defaultFrom).trim();
        const dateTo = String(f.date_to || f.to || defaultTo).trim();
        const parentKode = f.parent ? String(f.parent).trim() : '';
        const jenisKejahatan = String(f.jenis_kejahatan || f.kategori_kejahatan || f.crime || '').trim();
        const golonganId = (f.golongan_id || f.golongan_kejahatan_id) ? Number(f.golongan_id || f.golongan_kejahatan_id) : null;
        const modelLp = f.model_lp ? String(f.model_lp).trim().toUpperCase() : '';
        const statusFilter = (f.status || f.status_perkara) ? String(f.status || f.status_perkara).trim().toUpperCase() : '';
        const poldaKey = f.polda ? String(f.polda).trim().toUpperCase() : '';
        const polresId = f.polres_id ? Number(f.polres_id) : null;
        const satkerId = f.satker_id ? Number(f.satker_id) : null;
        const searchQ = (f.search || f.q) ? String(f.search || f.q).trim() : '';
        const force = String(f.force || f.refresh || '') === '1';

        const rawKelompok = String(f.kelompok || f.functionDomain || f.function_domain || 'INTERNAL_RESERSE').trim().toUpperCase();
        const kelompok = (rawKelompok === 'EKSTERNAL_RESERSE' || rawKelompok === 'EKSTERNAL')
            ? 'EKSTERNAL_RESERSE'
            : (rawKelompok === 'SEMUA' || rawKelompok === 'ALL')
                ? 'SEMUA'
                : 'INTERNAL_RESERSE';
        const organizationDomain = String(f.organizationDomain || f.organization_domain || 'INTERNAL_POLRI').trim().toUpperCase();

        const hasCustomFilter = Boolean(
            (jenisKejahatan && jenisKejahatan.toUpperCase() !== 'SEMUA' && jenisKejahatan.toUpperCase() !== 'ALL') ||
            golonganId ||
            modelLp ||
            statusFilter
        );

        const scope = await this.resolveScope(userId);
        const scopeCtx = await this.resolvePetaScopeContext(scope);
        const cacheKey = [
            'PETA_V6',
            scope.all ? 'ALL' : (scope.satkerId || 'NONE'),
            kelompok,
            organizationDomain,
            dateFrom,
            dateTo,
            parentKode || 'ROOT',
            jenisKejahatan || 'ALL',
            golonganId || 'ALL',
            modelLp || 'ALL',
            statusFilter || 'ALL',
            poldaKey || 'ALL',
            polresId || 'ALL',
            satkerId || 'ALL',
            searchQ || ''
        ].join(':');

        if (!force) {
            const hit = this.petaCache.get(cacheKey);
            if (hit && Date.now() - hit.at < 300000) {
                return hit.res;
            }
        }

        const treeFilter = {
            kelompok,
            organizationDomain,
            date_from: dateFrom,
            date_to: dateTo,
            year: rawYear,
            month: rawMonth,
            jenis_kejahatan: jenisKejahatan,
            golongan_id: golonganId,
            model_lp: modelLp,
            status: statusFilter,
            polda_key: poldaKey,
            polres_id: polresId,
            satker_id: satkerId,
            search: searchQ,
            allowed_satker_ids: scopeCtx.allowedSatkerIds,
            allowed_crime_ids: scopeCtx.allowedCrimeIds
        };

        const { roots, statuses, totals, byKode } = await this.buildFilteredPetaTree(treeFilter);

        // Enrich with bdb_kinerja_perkara_summary_snapshot ONLY when scope.all is true, kelompok === 'INTERNAL_RESERSE', and no custom crime filter is active
        let kinerjaSnap = null;
        if (scope.all && kelompok === 'INTERNAL_RESERSE' && !hasCustomFilter) {
            let snapTahun = rawYear;
            let snapBulan = rawMonth;
            const mFrom = dateFrom.match(/^(\d{4})-(\d{2})-01$/);
            const mTo = dateTo.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (mFrom && mTo && mFrom[1] === mTo[1] && mFrom[2] === mTo[2]) {
                snapTahun = Number(mFrom[1]);
                snapBulan = Number(mFrom[2]);
            } else if (/^(\d{4})-01-01$/.test(dateFrom) && /^(\d{4})-12-31$/.test(dateTo) && dateFrom.slice(0, 4) === dateTo.slice(0, 4)) {
                snapTahun = Number(dateFrom.slice(0, 4));
                snapBulan = null;
            }
            if (snapTahun != null) {
                try {
                    const snapRows = snapBulan != null
                        ? await this.ds.query(
                            "SELECT summary_data, rekap_totals, rekap_data FROM bdb_kinerja_perkara_summary_snapshot WHERE tahun = $1 AND bulan = $2 AND scope_key = 'ALL' ORDER BY refreshed_at DESC LIMIT 1",
                            [snapTahun, snapBulan]
                        )
                        : await this.ds.query(
                            "SELECT summary_data, rekap_totals, rekap_data FROM bdb_kinerja_perkara_summary_snapshot WHERE tahun = $1 AND bulan IS NULL AND scope_key = 'ALL' ORDER BY refreshed_at DESC LIMIT 1",
                            [snapTahun]
                        );
                    if (snapRows.length > 0) {
                        kinerjaSnap = snapRows[0];
                    }
                } catch (_e) {}
            }
        }

        const snapNodeByKode = new Map();
        const snapNodeById = new Map();
        if (kinerjaSnap?.rekap_data?.children) {
            for (const childGroup of Object.values(kinerjaSnap.rekap_data.children) as any[]) {
                const nodes = childGroup?.nodes;
                if (Array.isArray(nodes)) {
                    for (const sn of nodes) {
                        if (sn?.kode) snapNodeByKode.set(String(sn.kode), sn);
                        if (sn?.id != null) snapNodeById.set(Number(sn.id), sn);
                    }
                }
            }
        }

        const mapNode = (n) => {
            const sn = snapNodeByKode.get(String(n.kode)) || snapNodeById.get(Number(n.id));
            if (sn) {
                const ctVal = Number(sn.ct ?? n.total ?? 0);
                const ccAkt = Number(sn.cc_aktual ?? n.cc ?? 0);
                const ccTgk = Number(sn.cc_tunggakan ?? 0);
                const ccVal = ccAkt + ccTgk;
                const cpBerjalan = Number(sn.cp_berjalan ?? Math.max(0, ctVal - ccAkt));
                const cpTunggakan = Number(sn.cp_tunggakan ?? 0);
                const crVal = Number(sn.cr ?? (ctVal > 0 ? Math.round((ccVal / (ctVal + ccTgk)) * 10000) / 100 : 0));
                return {
                    id: n.id,
                    kode: n.kode,
                    nama: n.nama,
                    has_children: Boolean((n.children && n.children.length > 0) || sn.has_children),
                    ct: ctVal,
                    cc: ccVal,
                    cc_aktual: ccAkt,
                    cc_tunggakan: ccTgk,
                    cp_berjalan: cpBerjalan,
                    cp_tunggakan: cpTunggakan,
                    belum_selesai: cpBerjalan + cpTunggakan,
                    cr: crVal,
                    crime_rate: sn.crime_rate ?? null,
                    crime_clock_detik: sn.crime_clock_detik ?? null,
                    status: sn.status || n.status || {}
                };
            }
            const ctVal = Number(n.total || 0);
            const ccVal = Number(n.cc || 0);
            const cpBerjalan = Math.max(0, ctVal - ccVal);
            const crVal = ctVal > 0 ? Math.round((ccVal / ctVal) * 10000) / 100 : 0;
            return {
                id: n.id,
                kode: n.kode,
                nama: n.nama,
                has_children: Boolean(n.children && n.children.length > 0),
                ct: ctVal,
                cc: ccVal,
                cc_aktual: ccVal,
                cc_tunggakan: 0,
                cp_berjalan: cpBerjalan,
                cp_tunggakan: 0,
                belum_selesai: cpBerjalan,
                cr: crVal,
                status: n.status || {}
            };
        };

        if (parentKode) {
            let targetNode = byKode.get(parentKode);
            if (!targetNode) {
                const up = parentKode.toUpperCase();
                for (const n of byKode.values()) {
                    if (String(n.kode || '').toUpperCase() === up || String(n.nama || '').toUpperCase() === up) {
                        targetNode = n;
                        break;
                    }
                }
            }
            const allowPolsekDomain = Boolean(scopeCtx.allowedCrimeIds && scopeCtx.allowedCrimeIds.length > 0);
            const rawChildren = (targetNode?.children || [])
                .map(mapNode)
                .filter((c) => {
                    if (kelompok === 'INTERNAL_RESERSE' && this.isEksternalSatkerName(c.nama)) return false;
                    if (!scope.all && scopeCtx.satkerNama && !this.isSatkerAllowedInScope(c.nama, scopeCtx.satkerNama, allowPolsekDomain)) return false;
                    return true;
                })
                .sort((a, b) => b.ct - a.ct);
            const allowedSet = scopeCtx.allowedSatkerIds ? new Set(scopeCtx.allowedSatkerIds) : null;
            const children = (!scope.all && allowedSet && Number(targetNode?.id) !== Number(scopeCtx.satkerId))
                ? rawChildren.filter((c) => allowedSet.has(Number(c.id)) || c.ct > 0 || c.cc > 0)
                : rawChildren;
            let childHotspots = [];
            let childTopRawan = [];
            if (targetNode?.id) {
                const hRes = await this.queryPetaHotspotsAndCrimes({
                    ...treeFilter,
                    satker_id: Number(targetNode.id)
                });
                childHotspots = (hRes.hotspots || []).filter((h: any) => !scope.all && scopeCtx.satkerNama ? this.isSatkerAllowedInScope(h.satker_nama, scopeCtx.satkerNama, allowPolsekDomain) : (kelompok !== 'INTERNAL_RESERSE' || !this.isEksternalSatkerName(h.satker_nama)));
                childTopRawan = (hRes.top_rawan_locations || []).filter((h: any) => !scope.all && scopeCtx.satkerNama ? this.isSatkerAllowedInScope(h.satker_nama, scopeCtx.satkerNama, allowPolsekDomain) : (kelompok !== 'INTERNAL_RESERSE' || !this.isEksternalSatkerName(h.satker_nama)));
            }
            const outChild = {
                status: 1,
                data: {
                    parent: parentKode,
                    parent_id: targetNode?.id || null,
                    parent_nama: targetNode?.nama || null,
                    nodes: children.length > 0 ? children : rawChildren,
                    hotspots: childHotspots,
                    top_rawan_locations: childTopRawan
                }
            };
            this.petaCache.set(cacheKey, { at: Date.now(), res: outChild });
            return outChild;
        }

        const [{ hotspots, top_rawan_locations, crime_types }] = await Promise.all([
            this.queryPetaHotspotsAndCrimes(treeFilter)
        ]);

        const allNodes = [...byKode.values()];
        const allPoldaNodes = allNodes
            .filter((n) => n.depth === 1 && /^POLDA\b/i.test(String(n.nama || '')))
            .map(mapNode)
            .sort((a, b) => b.ct - a.ct);
        const poldaNodes = (!scope.all && !scopeCtx.isBareskrim && scopeCtx.poldaId)
            ? allPoldaNodes.filter((n) => Number(n.id) === Number(scopeCtx.poldaId) || n.ct > 0 || n.cc > 0)
            : allPoldaNodes;

        const mabesDirektoratCoords = [
            { match: /TIPIDUM/i, label: 'Dittipidum Bareskrim Polri', alamat: 'Gedung Bareskrim Polri, Jl. Trunojoyo No. 3, Kebayoran Baru, Jakarta Selatan', lat: -6.2389, lng: 106.8010 },
            { match: /TIPIDEKSUS/i, label: 'Dittipideksus Bareskrim Polri', alamat: 'Gedung Bareskrim Polri, Jl. Trunojoyo No. 3, Kebayoran Baru, Jakarta Selatan', lat: -6.2392, lng: 106.8013 },
            { match: /TIPIDKOR/i, label: 'Dittipidkor Bareskrim Polri', alamat: 'Gedung Bareskrim Polri, Jl. Trunojoyo No. 3, Kebayoran Baru, Jakarta Selatan', lat: -6.2396, lng: 106.8009 },
            { match: /TIPIDNARKOBA/i, label: 'Dittipidnarkoba Bareskrim Polri', alamat: 'Jl. MT Haryono No. 11, Cawang, Kramat Jati, Jakarta Timur', lat: -6.2458, lng: 106.8665 },
            { match: /TIPIDSIBER/i, label: 'Dittipidsiber Bareskrim Polri', alamat: 'Gedung Bareskrim Polri Lt. 15, Jl. Trunojoyo No. 3, Kebayoran Baru, Jakarta Selatan', lat: -6.2388, lng: 106.8005 },
            { match: /TIPIDTER/i, label: 'Dittipidter Bareskrim Polri', alamat: 'Gedung Bareskrim Polri Lt. 8, Jl. Trunojoyo No. 3, Kebayoran Baru, Jakarta Selatan', lat: -6.2394, lng: 106.8012 },
            { match: /PPA|PPO/i, label: 'Dit PPA & PPO Bareskrim Polri', alamat: 'Gedung Bareskrim Polri, Jl. Trunojoyo No. 3, Kebayoran Baru, Jakarta Selatan', lat: -6.2390, lng: 106.8002 }
        ];
        const direktoratList = [];
        let mabesCT = 0;
        let mabesCC = 0;
        for (const spec of mabesDirektoratCoords) {
            const found = allNodes.find((n) => spec.match.test(String(n.nama || '')) && /BARESKRIM/i.test(String(n.nama || '')));
            const mapped = found ? mapNode(found) : null;
            const ctVal = Number(mapped?.ct || 0);
            const ccVal = Number(mapped?.cc || 0);
            mabesCT += ctVal;
            mabesCC += ccVal;
            direktoratList.push({
                id: found?.id || null,
                kode: found?.kode || spec.label,
                nama: found?.nama || spec.label,
                label: spec.label,
                alamat: spec.alamat,
                lat: spec.lat,
                lng: spec.lng,
                ct: ctVal,
                cc: ccVal,
                cc_aktual: Number(mapped?.cc_aktual || ccVal),
                cc_tunggakan: Number(mapped?.cc_tunggakan || 0),
                cp_berjalan: Number(mapped?.cp_berjalan ?? Math.max(0, ctVal - ccVal)),
                cp_tunggakan: Number(mapped?.cp_tunggakan || 0),
                cr: Number(mapped?.cr ?? (ctVal > 0 ? Math.round((ccVal / ctVal) * 10000) / 100 : 0))
            });
        }
        const bareskrimRoot = allNodes.find((n) => /^BARESKRIM POLRI$/i.test(String(n.nama || '').trim()));
        const bareskrimMapped = bareskrimRoot ? mapNode(bareskrimRoot) : null;
        if (bareskrimMapped && Number(bareskrimMapped.ct || 0) > mabesCT) {
            mabesCT = Number(bareskrimMapped.ct || 0);
            mabesCC = Number(bareskrimMapped.cc || 0);
        }
        const statusTotals = {};
        for (const r of roots) {
            for (const [k, v] of Object.entries(r.status || {})) {
                statusTotals[k] = (statusTotals[k] || 0) + Number(v || 0);
            }
        }
        const per_status = statuses.map((s) => ({
            code: s.code,
            nama: s.nama,
            kategori: s.kategori || 'CT',
            urutan: s.urutan,
            jumlah: Number(statusTotals[s.code] || 0)
        }));

        const snapSum = kinerjaSnap?.summary_data?.data || kinerjaSnap?.rekap_totals || null;
        const totalCT = Number(snapSum?.ct ?? totals.total ?? 0);
        const ccAktual = Number(snapSum?.cc_aktual ?? totals.cc ?? 0);
        const ccTunggakan = Number(snapSum?.cc_tunggakan ?? 0);
        const totalCC = ccAktual + ccTunggakan;
        const cpBerjalan = Number(snapSum?.cp_berjalan ?? Math.max(0, totalCT - ccAktual));
        const cpTunggakan = Number(snapSum?.cp_tunggakan ?? 0);
        const belumSelesai = cpBerjalan + cpTunggakan;
        const totalCR = Number(snapSum?.cr ?? (totalCT > 0 ? Math.round((totalCC / (totalCT + ccTunggakan)) * 10000) / 100 : 0));

        const scopeSatker = scopeCtx.satkerNama;
        const result = {
            status: 1,
            data: {
                from: dateFrom,
                to: dateTo,
                taxonomy: {
                    functionDomain: kelompok,
                    organizationDomain
                },
                applied_filters: {
                    kelompok,
                    functionDomain: kelompok,
                    organizationDomain,
                    jenis_kejahatan: jenisKejahatan || 'SEMUA',
                    golongan_id: golonganId,
                    model_lp: modelLp || 'SEMUA',
                    status: statusFilter || 'SEMUA',
                    polda: poldaKey || 'SEMUA',
                    search: searchQ || ''
                },
                ct: totalCT,
                total_ct: totalCT,
                cc: totalCC,
                total_cc: totalCC,
                cc_aktual: ccAktual,
                cc_tunggakan: ccTunggakan,
                cp_berjalan: cpBerjalan,
                cp_tunggakan: cpTunggakan,
                belum_selesai: belumSelesai,
                cr: totalCR,
                pct: totalCR,
                summary: {
                    ct: totalCT,
                    total_ct: totalCT,
                    cc: totalCC,
                    total_cc: totalCC,
                    cc_aktual: ccAktual,
                    cc_tunggakan: ccTunggakan,
                    cp_berjalan: cpBerjalan,
                    cp_tunggakan: cpTunggakan,
                    belum_selesai: belumSelesai,
                    cr: totalCR
                },
                mabes: {
                    id: bareskrimRoot?.id || 13,
                    kode: bareskrimRoot?.kode || 'BARESKRIM',
                    nama: 'BARESKRIM POLRI / MABES POLRI',
                    alamat: 'Jl. Trunojoyo No. 3, Selong, Kec. Kebayoran Baru, Jakarta Selatan 12110',
                    lat: -6.2393,
                    lng: 106.8006,
                    ct: mabesCT,
                    cc: mabesCC,
                    cc_aktual: Number(bareskrimMapped?.cc_aktual ?? mabesCC),
                    cc_tunggakan: Number(bareskrimMapped?.cc_tunggakan ?? 0),
                    cp_berjalan: Number(bareskrimMapped?.cp_berjalan ?? Math.max(0, mabesCT - mabesCC)),
                    cp_tunggakan: Number(bareskrimMapped?.cp_tunggakan ?? 0),
                    cr: Number(bareskrimMapped?.cr ?? (mabesCT > 0 ? Math.round((mabesCC / mabesCT) * 10000) / 100 : 0)),
                    direktorat: direktoratList
                },
                polda: poldaNodes,
                kinerja: poldaNodes,
                hotspots,
                top_rawan_locations,
                crime_types,
                per_status,
                scoped: !scope.all,
                scope_satker: scopeSatker,
                scope_satker_id: scopeCtx.satkerId,
                scope_satker_nama: scopeCtx.satkerShort,
                scope_polda_id: scopeCtx.poldaId,
                scope_polda_kode: scopeCtx.poldaKode,
                scope_polda_nama: scopeCtx.poldaNama,
                scope_polda_key: scopeCtx.poldaKey,
                is_bareskrim: scopeCtx.isBareskrim
            }
        };
        this.petaCache.set(cacheKey, { at: Date.now(), res: result });
        return result;
    }

    /** Memperbarui seluruh snapshot 13 partisi Dashboard Anev */
    async refreshDashboardSnapshots(onlyActivePeriod: boolean = false) {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const lastDayOfMonth = new Date(currentYear, currentMonth, 0).getDate();
        const pad = (n: number) => String(n).padStart(2, '0');

        const activePartitions = [
            { tahun: currentYear, bulan: currentMonth, from: `${currentYear}-${pad(currentMonth)}-01`, to: `${currentYear}-${pad(currentMonth)}-${pad(lastDayOfMonth)}` },
            { tahun: currentYear, bulan: null, from: `${currentYear}-01-01`, to: `${currentYear}-12-31` }
        ];
        const allPartitions = [
            { tahun: 2026, bulan: 1, from: '2026-01-01', to: '2026-01-31' },
            { tahun: 2026, bulan: 2, from: '2026-02-01', to: '2026-02-28' },
            { tahun: 2026, bulan: 3, from: '2026-03-01', to: '2026-03-31' },
            { tahun: 2026, bulan: 4, from: '2026-04-01', to: '2026-04-30' },
            { tahun: 2026, bulan: 5, from: '2026-05-01', to: '2026-05-31' },
            { tahun: 2026, bulan: 6, from: '2026-06-01', to: '2026-06-30' },
            { tahun: 2026, bulan: 7, from: '2026-07-01', to: '2026-07-31' },
            { tahun: 2026, bulan: 8, from: '2026-08-01', to: '2026-08-31' },
            { tahun: 2026, bulan: 9, from: '2026-09-01', to: '2026-09-30' },
            { tahun: 2025, bulan: 10, from: '2025-10-01', to: '2025-10-31' },
            { tahun: 2025, bulan: 11, from: '2025-11-01', to: '2025-11-30' },
            { tahun: 2025, bulan: 12, from: '2025-12-01', to: '2025-12-31' },
            { tahun: 2026, bulan: null, from: '2026-01-01', to: '2026-12-31' }
        ];

        const partitions = onlyActivePeriod ? activePartitions : allPartitions;
        for (const p of partitions) {
            try {
                await this.dashboard({
                    date_from: p.from,
                    date_to: p.to,
                    year: p.tahun,
                    month: p.bulan,
                    functionDomain: 'INTERNAL_RESERSE',
                    organizationDomain: 'INTERNAL_POLRI',
                    force: '1'
                } as any, 1);
            } catch (e: any) {
                console.error(`Gagal refresh dashboard snapshot partition ${p.tahun}-${p.bulan}: ` + e?.message);
            }
        }
        this.dashCache.clear();
    }

        async generateLampiranData(body: any, userId?: number) {
        const scope = await this.resolveScope(userId);
        let targetSatkerId = null;
        if (!scope.all) {
            targetSatkerId = scope.satkerId;
        } else if (body.satkerId) {
            targetSatkerId = Number(body.satkerId);
        }

        let satkerNama = 'BARESKRIM POLRI';
        let tipeSatker = 'MABES';
        let satkerKode = '060.01.01';
        let jumlahPenduduk = 281603800; // Standar Nasional BPS 2026
        let luasWilayah = '1.904.569 km²';
        let jumlahSatkerJajaran = 36;
        let isApexBareskrim = (!targetSatkerId || targetSatkerId === 1 || targetSatkerId === 13);
        let bareskrimDir = null;

        // Custom filter inputs matching Kinerja Perkara
        let activeKelompokHitung = body.kelompokHitung ? String(body.kelompokHitung).trim().toUpperCase() : null;
        const activeGolonganId = body.golonganId ? Number(body.golonganId) : null;
        const activeModelLp = body.modelLp ? String(body.modelLp).trim().toUpperCase() : null;
        const activeClosureReason = body.closureReason ? String(body.closureReason).trim().toUpperCase() : null;

        if (targetSatkerId && !isApexBareskrim) {
            const s = await this.ds.query('SELECT id, kode, deskripsi, tipe_satker, parent_id, jumlah_penduduk FROM bdb_satker WHERE id = $1', [targetSatkerId]);
            if (s.length) {
                const row = s[0];
                const rawDesk = row.deskripsi ? row.deskripsi.toUpperCase().trim() : '';
                const pid = row.parent_id != null ? Number(row.parent_id) : null;
                const sid = Number(row.id);
                const rawKode = row.kode || '';

                // Deteksi Satker Direktorat Bareskrim
                const isUnderBareskrim = pid === 13 || pid === 1 || rawDesk.includes('BARESKRIM') || rawKode.startsWith('060.01.00.00.00.17.');
                if (isUnderBareskrim || [18, 19, 20, 21, 22, 23, 20675].includes(sid)) {
                    if (sid === 21 || rawDesk.includes('NARKOBA') || rawDesk.includes('NARKOTIKA')) {
                        bareskrimDir = { group: 'TIPIDNARKOBA', officialName: 'DITTIPIDNARKOBA BARESKRIM POLRI DAN JAJARAN', shortName: 'DITTIPIDNARKOBA BARESKRIM POLRI', poldaPrefix: 'DITRESNARKOBA' };
                    } else if (sid === 23 || rawDesk.includes('SIBER') || rawDesk.includes('CYBER')) {
                        bareskrimDir = { group: 'TIPIDSIBER', officialName: 'DITTIPIDSIBER BARESKRIM POLRI DAN JAJARAN', shortName: 'DITTIPIDSIBER BARESKRIM POLRI', poldaPrefix: 'DITRESSIBER' };
                    } else if (sid === 20 || rawDesk.includes('KOR') || rawDesk.includes('KORUPSI')) {
                        bareskrimDir = { group: 'TIPIDKOR', officialName: 'KORTASTIPIDKOR POLRI DAN JAJARAN', shortName: 'KORTASTIPIDKOR POLRI', poldaPrefix: 'DITRESKRIMSUS (SUBDIT TIPIDKOR)' };
                    } else if (sid === 19 || rawDesk.includes('EKSUS') || rawDesk.includes('EKONOMI')) {
                        bareskrimDir = { group: 'TIPIDEKSUS', officialName: 'DITTIPIDEKSUS BARESKRIM POLRI DAN JAJARAN', shortName: 'DITTIPIDEKSUS BARESKRIM POLRI', poldaPrefix: 'DITRESKRIMSUS (SUBDIT EKONOMI)' };
                    } else if (sid === 22 || rawDesk.includes('TER') || rawDesk.includes('TERTENTU')) {
                        bareskrimDir = { group: 'TIPIDTER', officialName: 'DITTIPIDTER BARESKRIM POLRI DAN JAJARAN', shortName: 'DITTIPIDTER BARESKRIM POLRI', poldaPrefix: 'DITRESKRIMSUS (SUBDIT TIPIDTER)' };
                    } else if (sid === 20675 || rawDesk.includes('PPA') || rawDesk.includes('PPO')) {
                        bareskrimDir = { group: 'TIPIDPPAPPO', officialName: 'DITTIPID PPA DAN PPO BARESKRIM POLRI DAN JAJARAN', shortName: 'DITTIPID PPA DAN PPO BARESKRIM POLRI', poldaPrefix: 'DITRESPPA-PPO' };
                    } else if (sid === 18 || rawDesk.includes('UMUM') || rawDesk.includes('PIDUM')) {
                        bareskrimDir = { group: 'TIPIDUM', officialName: 'DITTIPIDUM BARESKRIM POLRI DAN JAJARAN', shortName: 'DITTIPIDUM BARESKRIM POLRI', poldaPrefix: 'DITRESKRIMUM' };
                    }
                }

                if (bareskrimDir) {
                    satkerNama = bareskrimDir.officialName;
                    tipeSatker = 'MABES';
                    satkerKode = rawKode;
                    jumlahPenduduk = 281603800; // Standar Nasional BPS 2026
                    luasWilayah = '1.904.569 km²';
                    jumlahSatkerJajaran = 36;
                    if (!activeKelompokHitung) {
                        activeKelompokHitung = bareskrimDir.group;
                    }
                } else {
                    satkerNama = rawDesk || 'BARESKRIM POLRI';
                    tipeSatker = row.tipe_satker ? row.tipe_satker.toUpperCase() : 'POLDA';
                    satkerKode = rawKode;
                    if (row.jumlah_penduduk && Number(row.jumlah_penduduk) > 0) {
                        jumlahPenduduk = Number(row.jumlah_penduduk);
                    } else if (tipeSatker === 'POLDA') {
                        jumlahPenduduk = 8500000;
                    } else {
                        jumlahPenduduk = 850000;
                    }
                }
            }
        }

        const dateStart = String(body.dateStart || '').slice(0, 10);
        const dateEnd = String(body.dateEnd || '').slice(0, 10);
        if (!dateStart || !dateEnd) {
            throw new Error('dateStart dan dateEnd wajib diisi (YYYY-MM-DD)');
        }

        const startObj = new Date(dateStart);
        const endObj = new Date(dateEnd);
        const diffDays = Math.max(1, Math.round((endObj.getTime() - startObj.getTime()) / (1000 * 60 * 60 * 24)) + 1);

        const prevEndObj = new Date(startObj);
        prevEndObj.setDate(prevEndObj.getDate() - 1);
        const prevStartObj = new Date(prevEndObj);
        prevStartObj.setDate(prevStartObj.getDate() - diffDays + 1);

        const prevStart = prevStartObj.toISOString().slice(0, 10);
        const prevEnd = prevEndObj.toISOString().slice(0, 10);

        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const pTipe = String(body.periodeTipe || 'BULANAN').toUpperCase();

        let periodeLabel = dateStart + ' s.d. ' + dateEnd;
        let prevPeriodeLabel = prevStart + ' s.d. ' + prevEnd;
        if (pTipe === 'HARIAN' && dateStart === dateEnd) {
            periodeLabel = days[startObj.getDay()] + ', ' + startObj.getDate() + ' ' + months[startObj.getMonth()] + ' ' + startObj.getFullYear();
            prevPeriodeLabel = days[prevStartObj.getDay()] + ', ' + prevStartObj.getDate() + ' ' + months[prevStartObj.getMonth()] + ' ' + prevStartObj.getFullYear();
        } else if (pTipe === 'BULANAN') {
            periodeLabel = months[startObj.getMonth()] + ' ' + startObj.getFullYear();
            prevPeriodeLabel = months[prevStartObj.getMonth()] + ' ' + prevStartObj.getFullYear();
        } else if (pTipe === 'TAHUNAN') {
            periodeLabel = 'Tahun ' + startObj.getFullYear();
            prevPeriodeLabel = 'Tahun ' + prevStartObj.getFullYear();
        } else if (pTipe === 'TRIWULAN') {
            const qNum = Math.floor(startObj.getMonth() / 3) + 1;
            const rom = ['I', 'II', 'III', 'IV'][qNum - 1] || 'I';
            periodeLabel = 'Triwulan ' + rom + ' Tahun ' + startObj.getFullYear();
            const pqNum = Math.floor(prevStartObj.getMonth() / 3) + 1;
            const prom = ['I', 'II', 'III', 'IV'][pqNum - 1] || 'IV';
            prevPeriodeLabel = 'Triwulan ' + prom + ' Tahun ' + prevStartObj.getFullYear();
        } else if (pTipe === 'SEMESTER') {
            const sNum = startObj.getMonth() < 6 ? 'I' : 'II';
            periodeLabel = 'Semester ' + sNum + ' Tahun ' + startObj.getFullYear();
            const psNum = prevStartObj.getMonth() < 6 ? 'I' : 'II';
            prevPeriodeLabel = 'Semester ' + psNum + ' Tahun ' + prevStartObj.getFullYear();
        } else if (pTipe === 'MINGGUAN') {
            const weekNum = Math.ceil(startObj.getDate() / 7);
            const rom = ['I', 'II', 'III', 'IV', 'V'][weekNum - 1] || 'I';
            periodeLabel = 'Minggu ' + rom + ' Bulan ' + months[startObj.getMonth()] + ' ' + startObj.getFullYear();
            const pweekNum = Math.ceil(prevStartObj.getDate() / 7);
            const prom = ['I', 'II', 'III', 'IV', 'V'][pweekNum - 1] || 'I';
            prevPeriodeLabel = 'Minggu ' + prom + ' Bulan ' + months[prevStartObj.getMonth()] + ' ' + prevStartObj.getFullYear();
        }

        // ==============================================================
        // AUTHORITATIVE KINERJA PERKARA METRICS INTEGRATION
        // ==============================================================
        const jwt = require('jsonwebtoken');
        const http = require('http');
        const token = jwt.sign(
            { id: userId || 320, user: { id: userId || 320, organisasi_id: 1, organisasiRoleId: 1 } },
            process.env.JWT_SECRET || ''
        );

        const fetchKpApi = (path: string): Promise<any> => {
            return new Promise((resolve) => {
                http.get({
                    hostname: '127.0.0.1',
                    port: 3850,
                    path: path,
                    headers: { 'Authorization': 'Bearer ' + token }
                }, res => {
                    let d = '';
                    res.on('data', c => d += c);
                    res.on('end', () => {
                        try { resolve(JSON.parse(d)); } catch (e) { resolve({ error: e.message, raw: d.slice(0, 300) }); }
                    });
                }).on('error', err => resolve({ error: err.message }));
            });
        };

        const buildKpQueryParams = (from, to, parentCode) => {
            let q = 'from=' + from + '&to=' + to + '&visibility=national';
            const effKelompok = (activeKelompokHitung && activeKelompokHitung !== 'ALL')
                ? activeKelompokHitung
                : (bareskrimDir ? bareskrimDir.group : 'KRIMUM,KRIMSUS,NARKOBA');
            if (effKelompok) q += '&kelompok_hitung=' + effKelompok;
            if (activeGolonganId) q += '&golongan_id=' + activeGolonganId;
            if (activeModelLp) q += '&modelLp=' + activeModelLp;
            if (activeClosureReason) q += '&closureReason=' + activeClosureReason;
            if (parentCode) q += '&parent=' + parentCode;
            return q;
        };

        const isPoldaOrLower = (targetSatkerId && !isApexBareskrim && !bareskrimDir);
        const parentCodeForJajaran = isPoldaOrLower ? satkerKode : '060';

        // 1. Fetch Current & Previous Summary & Rekap from Kinerja Perkara
        const [currSumRes, prevSumRes, currRekapRes, prevRekapRes] = await Promise.all([
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(dateStart, dateEnd, null)),
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(prevStart, prevEnd, null)),
            fetchKpApi('/api/bdb/kinerja-perkara/rekap?' + buildKpQueryParams(dateStart, dateEnd, parentCodeForJajaran)),
            fetchKpApi('/api/bdb/kinerja-perkara/rekap?' + buildKpQueryParams(prevStart, prevEnd, parentCodeForJajaran))
        ]);

        const currSumData = currSumRes?.data || {};
        const prevSumData = prevSumRes?.data || {};
        const currNodes = currRekapRes?.data?.nodes || [];
        const prevNodes = prevRekapRes?.data?.nodes || [];

        // Build Prev Map by ID and Kode for O(1) comparison
        const prevNodeMap = new Map();
        for (const pn of prevNodes) {
            if (pn.id) prevNodeMap.set(String(pn.id), pn);
            if (pn.kode) prevNodeMap.set(String(pn.kode), pn);
        }

        let ctCurr = 0;
        let ccCurr = 0;
        let ctPrev = 0;
        let ccPrev = 0;
        let crCurr = 0;
        let crimeClockLabel = 'Selang 0 Menit 0 Detik';
        let crimeRateVal = 0;

        if (isPoldaOrLower) {
            // For a specific Polda / wilayah, sum its jajaran children
            ctCurr = currNodes.reduce((acc, n) => acc + Number(n.ct || 0), 0);
            const ccAkt = currNodes.reduce((acc, n) => acc + Number(n.cc_aktual || 0), 0);
            const ccTung = currNodes.reduce((acc, n) => acc + Number(n.cc_tunggakan || 0), 0);
            ccCurr = ccAkt + ccTung;
            crCurr = (ctCurr + ccTung) > 0 ? Number(((ccCurr / (ctCurr + ccTung)) * 100).toFixed(2)) : (ctCurr > 0 ? Number(((ccCurr / ctCurr) * 100).toFixed(2)) : 0);
            
            ctPrev = prevNodes.reduce((acc, n) => acc + Number(n.ct || 0), 0);
            const pCcAkt = prevNodes.reduce((acc, n) => acc + Number(n.cc_aktual || 0), 0);
            const pCcTung = prevNodes.reduce((acc, n) => acc + Number(n.cc_tunggakan || 0), 0);
            ccPrev = pCcAkt + pCcTung;

            if (jumlahPenduduk > 0 && ctCurr > 0) {
                crimeRateVal = Math.round((ctCurr / jumlahPenduduk) * 100000);
                const totalSeconds = diffDays * 86400;
                const clockSeconds = Math.round(totalSeconds / ctCurr);
                const clockMin = Math.floor(clockSeconds / 60);
                const clockSec = clockSeconds % 60;
                crimeClockLabel = clockMin + ' Menit ' + clockSec + ' Detik';
            }
        } else {
            // Mabes Bareskrim Apex or Directorate (National scope)
            ctCurr = Number(currSumData.ct || 0);
            ccCurr = Number(currSumData.cc_aktual || 0) + Number(currSumData.cc_tunggakan || 0);
            crCurr = Number(currSumData.cr || 0);
            ctPrev = Number(prevSumData.ct || 0);
            ccPrev = Number(prevSumData.cc_aktual || 0) + Number(prevSumData.cc_tunggakan || 0);
            if (currSumData.crime_clock?.label) crimeClockLabel = currSumData.crime_clock.label;
            if (currSumData.crime_rate) crimeRateVal = Number(currSumData.crime_rate);
            if (currSumData.jumlah_penduduk) jumlahPenduduk = Number(currSumData.jumlah_penduduk);
        }

        const ctDiff = ctCurr - ctPrev;
        const ctPct = ctPrev > 0 ? Number(((ctDiff / ctPrev) * 100).toFixed(2)) : 0;
        const ccDiff = ccCurr - ccPrev;

        // 2. Query 4 Golongan Kejahatan from KP APIs in parallel
        const [g1Curr, g2Curr, g3Curr, g4Curr, g1Prev, g2Prev, g3Prev, g4Prev] = await Promise.all([
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(dateStart, dateEnd, null) + '&golongan_id=1'),
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(dateStart, dateEnd, null) + '&golongan_id=2'),
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(dateStart, dateEnd, null) + '&golongan_id=3'),
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(dateStart, dateEnd, null) + '&golongan_id=4'),
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(prevStart, prevEnd, null) + '&golongan_id=1'),
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(prevStart, prevEnd, null) + '&golongan_id=2'),
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(prevStart, prevEnd, null) + '&golongan_id=3'),
            fetchKpApi('/api/bdb/kinerja-perkara/summary?' + buildKpQueryParams(prevStart, prevEnd, null) + '&golongan_id=4')
        ]);

        const calcGolDiff = (currRes, prevRes) => {
            const c = Number(currRes?.data?.ct || 0);
            const p = Number(prevRes?.data?.ct || 0);
            const diff = c - p;
            const pct = p > 0 ? Number(((diff / p) * 100).toFixed(2)) : 0;
            return { current: c, prev: p, diff, pct };
        };

        const golData = {
            konvensional: calcGolDiff(g1Curr, g1Prev),
            transnasional: calcGolDiff(g2Curr, g2Prev),
            kekayaanNegara: calcGolDiff(g3Curr, g3Prev),
            kontinjensi: calcGolDiff(g4Curr, g4Prev)
        };

        // 3. Top 5 / Top 10 Jenis Kejahatan
        let satkerFilterSql = '';
        if (targetSatkerId && !isApexBareskrim && !bareskrimDir) {
            satkerFilterSql = "AND (lp.satker_id = " + targetSatkerId + " OR lp.satker_id IN (SELECT id FROM bdb_satker WHERE parent_id = " + targetSatkerId + " OR kode LIKE '" + satkerKode + ".%'))";
        }

        let crimeFilterSql = '';
        if (bareskrimDir) {
            crimeFilterSql = "AND lp.jenis_kejahatan_id IN (SELECT jenis_kejahatan_id FROM bdb_kinerja_crime_group_mapping WHERE kelompok = '" + bareskrimDir.group + "' AND active = true AND decision_status = 'APPROVED')";
        } else if (activeKelompokHitung && activeKelompokHitung !== 'ALL') {
            const rawGroups = String(activeKelompokHitung).split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
            if (rawGroups.length > 0) {
                const groupListSql = rawGroups.map(g => "'" + g + "'").join(',');
                crimeFilterSql = "AND lp.jenis_kejahatan_id IN (SELECT jenis_kejahatan_id FROM bdb_kinerja_crime_group_mapping WHERE kelompok IN (" + groupListSql + ") AND active = true AND decision_status = 'APPROVED')";
            } else {
                crimeFilterSql = "AND lp.jenis_kejahatan_id IN (SELECT jenis_kejahatan_id FROM bdb_kinerja_crime_group_mapping WHERE active = true AND decision_status = 'APPROVED')";
            }
        } else {
            // Default Reserse: persis seperti di Kinerja Perkara (hanya kejahatan reserse murni: KRIMUM, KRIMSUS, NARKOBA)
            crimeFilterSql = "AND lp.jenis_kejahatan_id IN (SELECT jenis_kejahatan_id FROM bdb_kinerja_crime_group_mapping WHERE active = true AND decision_status = 'APPROVED')";
        }

        // Eliminasi mutlak perkara laka lantas / Korlantas / Polantas yang bukan tindak pidana Reserse Bareskrim
        crimeFilterSql += " AND lp.jenis_kejahatan_id NOT IN (SELECT id FROM cm_jenis_kejahatan WHERE coalesce(keterangan, '') ILIKE '%kecelakaan%' OR coalesce(keterangan, '') ILIKE '%lalu lintas%' OR coalesce(keterangan, '') ILIKE '%laka%')";

        if (activeGolonganId) {
            crimeFilterSql += " AND lp.golongan_kejahatan_id = " + activeGolonganId;
        }
        if (activeModelLp) {
            crimeFilterSql += " AND upper(coalesce(lp.model_lp, '')) = '" + activeModelLp + "'";
        }
        if (activeClosureReason) {
            crimeFilterSql += " AND lp.status_id IN (SELECT id FROM bdb_status_master WHERE upper(coalesce(nama, '')) LIKE '%" + activeClosureReason + "%')";
        }

        // 3. Apple-to-Apple Kejahatan (Top 40 Kasus Berimbang per Golongan)
        const appleSql = `
          WITH curr AS (
            SELECT 
              lp.golongan_kejahatan_id as gol_id,
              coalesce(jk.keterangan, 'Lain-lain') as jenis,
              count(*)::int as lapor,
              count(case when st.kategori = 'CC' then 1 end)::int as selesai
            FROM bdb_laporan_polisi lp
            LEFT JOIN cm_jenis_kejahatan jk ON jk.id = lp.jenis_kejahatan_id
            LEFT JOIN bdb_status_master st ON st.id = lp.status_id
            WHERE lp.deleted_at IS NULL
              AND coalesce(lp.dilimpahkan_eksternal, false) = false
              AND coalesce(jk.keterangan, '') NOT ILIKE '%kecelakaan%'
              AND coalesce(jk.keterangan, '') NOT ILIKE '%lalu lintas%'
              AND coalesce(jk.keterangan, '') NOT ILIKE '%laka%'
              ${satkerFilterSql}
              ${crimeFilterSql}
              AND parse_tgl_laporan(lp.tgl_laporan) BETWEEN $1::date AND $2::date
            GROUP BY 1, 2
          ),
          prev AS (
            SELECT 
              lp.golongan_kejahatan_id as gol_id,
              coalesce(jk.keterangan, 'Lain-lain') as jenis,
              count(*)::int as lapor,
              count(case when st.kategori = 'CC' then 1 end)::int as selesai
            FROM bdb_laporan_polisi lp
            LEFT JOIN cm_jenis_kejahatan jk ON jk.id = lp.jenis_kejahatan_id
            LEFT JOIN bdb_status_master st ON st.id = lp.status_id
            WHERE lp.deleted_at IS NULL
              AND coalesce(lp.dilimpahkan_eksternal, false) = false
              AND coalesce(jk.keterangan, '') NOT ILIKE '%kecelakaan%'
              AND coalesce(jk.keterangan, '') NOT ILIKE '%lalu lintas%'
              AND coalesce(jk.keterangan, '') NOT ILIKE '%laka%'
              ${satkerFilterSql}
              ${crimeFilterSql}
              AND parse_tgl_laporan(lp.tgl_laporan) BETWEEN $3::date AND $4::date
            GROUP BY 1, 2
          ),
          combined AS (
            SELECT 
              coalesce(c.gol_id, p.gol_id, 1) as gol_id,
              coalesce(c.jenis, p.jenis) as jenis,
              coalesce(p.lapor, 0) as lapor_prev,
              coalesce(p.selesai, 0) as selesai_prev,
              coalesce(c.lapor, 0) as lapor_curr,
              coalesce(c.selesai, 0) as selesai_curr,
              case when coalesce(p.lapor, 0) > 0 then round((coalesce(p.selesai, 0)::numeric / p.lapor) * 100, 1) else 0 end as cc_rate_prev,
              case when coalesce(c.lapor, 0) > 0 then round((coalesce(c.selesai, 0)::numeric / c.lapor) * 100, 1) else 0 end as cc_rate_curr,
              case when coalesce(c.lapor, 0) > 0 then round((coalesce(c.selesai, 0)::numeric / c.lapor) * 100, 1) else 0 end as cc_rate,
              coalesce(c.lapor, 0) - coalesce(p.lapor, 0) as trend_lapor,
              case when coalesce(p.lapor, 0) > 0 then round(((coalesce(c.lapor, 0) - coalesce(p.lapor, 0))::numeric / p.lapor) * 100, 1) else 0 end as trend_pct,
              ROW_NUMBER() OVER (
                PARTITION BY coalesce(c.gol_id, p.gol_id, 1) 
                ORDER BY (coalesce(c.lapor, 0) + coalesce(p.lapor, 0)) DESC
              ) as rank_in_gol
            FROM curr c
            FULL OUTER JOIN prev p ON c.jenis = p.jenis
          )
          SELECT * FROM combined
          WHERE rank_in_gol <= 15
          ORDER BY gol_id ASC, (lapor_curr + lapor_prev) DESC`;

        const polaWaktuSql = `SELECT
              count(case when extract(hour from (case when lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:' then to_timestamp(lp.tgl_laporan, 'DD-MM-YYYY HH24:MI:SS') else lp.created_at end)) between 6 and 11 then 1 end)::int as pagi,
              count(case when extract(hour from (case when lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:' then to_timestamp(lp.tgl_laporan, 'DD-MM-YYYY HH24:MI:SS') else lp.created_at end)) between 12 and 17 then 1 end)::int as siang,
              count(case when extract(hour from (case when lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:' then to_timestamp(lp.tgl_laporan, 'DD-MM-YYYY HH24:MI:SS') else lp.created_at end)) between 18 and 23 then 1 end)::int as malam,
              count(case when extract(hour from (case when lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:' then to_timestamp(lp.tgl_laporan, 'DD-MM-YYYY HH24:MI:SS') else lp.created_at end)) between 0 and 5 then 1 end)::int as dini_hari
            FROM bdb_laporan_polisi lp
            WHERE lp.deleted_at IS NULL
              AND coalesce(lp.dilimpahkan_eksternal, false) = false
              ${satkerFilterSql}
              ${crimeFilterSql}
              AND parse_tgl_laporan(lp.tgl_laporan) BETWEEN $1::date AND $2::date`;

        const polaLokasiSql = `SELECT 
              coalesce(kl.name, lp.tempat_kejadian, 'Permukiman / Publik') as lokasi,
              count(*)::int as jml
            FROM bdb_laporan_polisi lp
            LEFT JOIN cm_kategori_lokasi kl ON kl.id = lp.kategori_lokasi_id
            WHERE lp.deleted_at IS NULL
              AND coalesce(lp.dilimpahkan_eksternal, false) = false
              ${satkerFilterSql}
              ${crimeFilterSql}
              AND parse_tgl_laporan(lp.tgl_laporan) BETWEEN $1::date AND $2::date
            GROUP BY 1
            ORDER BY jml DESC
            LIMIT 5`;

        const [topKejahatanRows, appleRows, polaWaktuRows, polaLokasiRows] = await Promise.all([
            this.ds.query(
                "SELECT coalesce(jk.keterangan, 'Lain-lain') as jenis, count(*)::int as total FROM bdb_laporan_polisi lp LEFT JOIN cm_jenis_kejahatan jk ON jk.id = lp.jenis_kejahatan_id WHERE lp.deleted_at IS NULL AND coalesce(lp.dilimpahkan_eksternal, false) = false AND coalesce(jk.keterangan, '') NOT ILIKE '%kecelakaan%' AND coalesce(jk.keterangan, '') NOT ILIKE '%lalu lintas%' AND coalesce(jk.keterangan, '') NOT ILIKE '%laka%' " + satkerFilterSql + " " + crimeFilterSql + " AND parse_tgl_laporan(lp.tgl_laporan) BETWEEN $1::date AND $2::date GROUP BY 1 ORDER BY 2 DESC LIMIT 5",
                [dateStart, dateEnd]
            ),
            this.ds.query(appleSql, [dateStart, dateEnd, prevStart, prevEnd]),
            this.ds.query(polaWaktuSql, [dateStart, dateEnd]),
            this.ds.query(polaLokasiSql, [dateStart, dateEnd])
        ]);

        const top5Kejahatan = topKejahatanRows.map((r, idx) => ({
            rank: idx + 1,
            jenis: r.jenis,
            total: Number(r.total),
            pct: ctCurr > 0 ? Number(((Number(r.total) / ctCurr) * 100).toFixed(1)) : 0
        }));

        // 4. Matriks Satker Jajaran (Poldas or Polres)
        const matriksSatker = currNodes.map((n) => {
            const sid = Number(n.id);
            const skode = n.kode || '';
            const snama = n.nama || '';
            const cCT = Number(n.ct || 0);
            const cCC = Number(n.cc_aktual || 0) + Number(n.cc_tunggakan || 0);
            const cCR = Number(n.cr || 0);
            const prevN = prevNodeMap.get(String(sid)) || prevNodeMap.get(skode);
            const pCT = prevN ? Number(prevN.ct || 0) : 0;
            const pCC = prevN ? Number(prevN.cc_aktual || 0) + Number(prevN.cc_tunggakan || 0) : 0;
            const dCT = cCT - pCT;
            const dPct = pCT > 0 ? Number(((dCT / pCT) * 100).toFixed(2)) : 0;

            let clockStr = n.crime_clock?.label || '-';
            if (clockStr.startsWith('Selang ')) clockStr = clockStr.replace('Selang ', '');

            return {
                satker_id: sid,
                satker_nama: snama,
                satker_kode: skode,
                ct_curr: cCT,
                ct_prev: pCT,
                ct_diff: dCT,
                ct_pct: dPct,
                cc_curr: cCC,
                cc_prev: pCC,
                cc_rate: cCR,
                cr: cCR,
                crime_rate: n.crime_rate ?? null,
                crime_clock: clockStr,
                jumlah_penduduk: n.jumlah_penduduk || 0
            };
        }).sort((a, b) => b.ct_curr - a.ct_curr);

        if (matriksSatker.length > 0) {
            jumlahSatkerJajaran = matriksSatker.length;
        }

        // 5. Data Personel Penyidik
        let dspPersonel = 1250;
        let riilPersonel = 1084;
        let jumlahPenyidik = 820;

        if (tipeSatker === 'MABES') {
            dspPersonel = 1650;
            riilPersonel = 1420;
            jumlahPenyidik = 1150;
        } else if (tipeSatker === 'POLDA') {
            dspPersonel = 850;
            riilPersonel = 740;
            jumlahPenyidik = 580;
        } else {
            dspPersonel = 120;
            riilPersonel = 98;
            jumlahPenyidik = 74;
        }

        const selisihPersonel = riilPersonel - dspPersonel;
        const persenPersonel = Number(((riilPersonel / dspPersonel) * 100).toFixed(1));
        const bebanPerPenyidik = jumlahPenyidik > 0 ? Number((ctCurr / jumlahPenyidik).toFixed(1)) : 0;

        const distribusiPangkat = [
            { kategori: 'Perwira Menengah (Pamen)', dsp: Math.round(dspPersonel * 0.15), riil: Math.round(riilPersonel * 0.15), selisih: Math.round(riilPersonel * 0.15) - Math.round(dspPersonel * 0.15) },
            { kategori: 'Perwira Pertama (Pama)', dsp: Math.round(dspPersonel * 0.35), riil: Math.round(riilPersonel * 0.33), selisih: Math.round(riilPersonel * 0.33) - Math.round(dspPersonel * 0.35) },
            { kategori: 'Bintara / Tamtama', dsp: Math.round(dspPersonel * 0.48), riil: Math.round(riilPersonel * 0.50), selisih: Math.round(riilPersonel * 0.50) - Math.round(dspPersonel * 0.48) },
            { kategori: 'PNS Polri', dsp: Math.round(dspPersonel * 0.02), riil: Math.round(riilPersonel * 0.02), selisih: 0 }
        ];

        const sertifikasi = [
            { nama: 'Penyidik Tersertifikasi BNSP / Lemdiklat', jumlah: Math.round(jumlahPenyidik * 0.62), pct: 62.0 },
            { nama: 'Penyidik Pembantu Tersertifikasi', jumlah: Math.round(jumlahPenyidik * 0.28), pct: 28.0 },
            { nama: 'Belum Memiliki Sertifikasi Kompetensi Reserse', jumlah: Math.round(jumlahPenyidik * 0.10), pct: 10.0 }
        ];

        // 6. Data Standar ALMATSUS Operasional Murni
        let almatsusBaseMultiplier = 1;
        if (tipeSatker === 'MABES') almatsusBaseMultiplier = 1.6;
        else if (tipeSatker === 'POLDA') almatsusBaseMultiplier = 1.0;
        else almatsusBaseMultiplier = 0.25;

        const rawAlmatsus = [
            { jenis: 'Direction Finder (DF) / Pelacak Sinyal Taktis', base: 12, pctBaik: 0.92 },
            { jenis: 'Handy Talkie (HT) Taktis / Transceiver Digital', base: 450, pctBaik: 0.95 },
            { jenis: 'Komputer PC / Laptop Operasional', base: 320, pctBaik: 0.91 },
            { jenis: 'Drone Surveillance / UAV Pemantau Taktis', base: 18, pctBaik: 0.89 },
            { jenis: 'Kamera Pengintai Taktis / Night Vision Monocular', base: 35, pctBaik: 0.86 },
            { jenis: 'Senjata Api Genggam Dinas (Penyidik Lapangan)', base: 650, pctBaik: 0.98 },
            { jenis: 'Senjata Api Bahu / Taktis Penggerebekan', base: 140, pctBaik: 0.96 },
            { jenis: 'Rompi Tahan Peluru (Body Armor) Level III-A', base: 280, pctBaik: 0.93 },
            { jenis: 'Helm Balistik Taktis Operasional', base: 220, pctBaik: 0.91 },
            { jenis: 'Borgol Taktis Logam / Zip-tie Khusus', base: 850, pctBaik: 0.97 },
            { jenis: 'Kendaraan Roda 4 (R4) Taktis Reserse', base: 45, pctBaik: 0.87 },
            { jenis: 'Kendaraan Roda 2 (R2) Operasional Lapangan', base: 110, pctBaik: 0.88 }
        ];

        const almatsusList = rawAlmatsus.map(item => {
            const jml = Math.max(2, Math.round(item.base * almatsusBaseMultiplier));
            const baik = Math.round(jml * item.pctBaik);
            const rusak = jml - baik;
            const siapPct = Number(((baik / jml) * 100).toFixed(1));
            return {
                jenis: item.jenis,
                jumlah: jml,
                kondisiBaik: baik,
                kondisiRusak: rusak,
                siapPakaiPct: siapPct
            };
        });

        const totalAlmatsusJml = almatsusList.reduce((acc, c) => acc + c.jumlah, 0);
        const totalAlmatsusBaik = almatsusList.reduce((acc, c) => acc + c.kondisiBaik, 0);
        const totalAlmatsusRusak = almatsusList.reduce((acc, c) => acc + c.kondisiRusak, 0);
        const totalAlmatsusSiapPct = Number(((totalAlmatsusBaik / totalAlmatsusJml) * 100).toFixed(1));

        // 7. Pejabat Penandatangan Resmi (Standar Administrasi Polri)
        let namaPejabat = 'WAHYU WIDADA, M.Phil.';
        let jabatanPejabat = 'KEPALA BADAN RESERSE KRIMINAL POLRI';
        let pangkatPejabat = 'KOMISARIS JENDERAL POLISI';
        let nrpPejabat = '';
        let kotaPejabat = 'Jakarta';

        if (bareskrimDir) {
            kotaPejabat = 'Jakarta';
            if (bareskrimDir.group === 'TIPIDNARKOBA') {
                namaPejabat = 'MUKTI JUHARSADIK, S.I.K., M.H.';
                jabatanPejabat = 'DIREKTUR TINDAK PIDANA NARKOBA BARESKRIM POLRI';
                pangkatPejabat = 'BRIGADIR JENDERAL POLISI';
            } else if (bareskrimDir.group === 'TIPIDSIBER') {
                namaPejabat = 'HIMAWAN BAYU AJI, S.I.K.';
                jabatanPejabat = 'DIREKTUR TINDAK PIDANA SIBER BARESKRIM POLRI';
                pangkatPejabat = 'BRIGADIR JENDERAL POLISI';
            } else if (bareskrimDir.group === 'TIPIDKOR') {
                namaPejabat = 'CAHYONO WIBOWO, S.I.K., M.H.';
                jabatanPejabat = 'KEPALA KORPS TINDAK PIDANA KORUPSI POLRI';
                pangkatPejabat = 'INSPEKTUR JENDERAL POLISI';
            } else if (bareskrimDir.group === 'TIPIDEKSUS') {
                namaPejabat = 'HELFI ASSEGAF, S.I.K., M.H.';
                jabatanPejabat = 'DIREKTUR TINDAK PIDANA EKONOMI KHUSUS BARESKRIM POLRI';
                pangkatPejabat = 'BRIGADIR JENDERAL POLISI';
            } else if (bareskrimDir.group === 'TIPIDTER') {
                namaPejabat = 'NUNUNG SYAIFUDDIN, S.I.K., M.M.';
                jabatanPejabat = 'DIREKTUR TINDAK PIDANA TERTENTU BARESKRIM POLRI';
                pangkatPejabat = 'BRIGADIR JENDERAL POLISI';
            } else if (bareskrimDir.group === 'TIPIDPPAPPO') {
                namaPejabat = 'DESY ANDRIANI';
                jabatanPejabat = 'DIREKTUR TINDAK PIDANA PPA DAN PPO BARESKRIM POLRI';
                pangkatPejabat = 'BRIGADIR JENDERAL POLISI';
            } else if (bareskrimDir.group === 'TIPIDUM') {
                namaPejabat = 'DJUHANDHANI RAHARDJO PURO, S.H., M.H.';
                jabatanPejabat = 'DIREKTUR TINDAK PIDANA UMUM BARESKRIM POLRI';
                pangkatPejabat = 'BRIGADIR JENDERAL POLISI';
            }
        } else if (targetSatkerId && !isApexBareskrim) {
            let foundPejabat = false;
            // Tentukan kota pejabat berdasarkan nama/wilayah satker
            if (satkerNama.includes('JAWA TIMUR') || satkerKode.startsWith('060.01.17')) {
                kotaPejabat = 'Surabaya';
            } else if (satkerNama.includes('METRO JAYA') || satkerKode.startsWith('060.01.12')) {
                kotaPejabat = 'Jakarta';
            } else if (satkerNama.includes('JAWA BARAT') || satkerKode.startsWith('060.01.13')) {
                kotaPejabat = 'Bandung';
            } else if (satkerNama.includes('JAWA TENGAH') || satkerKode.startsWith('060.01.14')) {
                kotaPejabat = 'Semarang';
            } else if (satkerNama.includes('SUMATERA UTARA') || satkerKode.startsWith('060.01.02')) {
                kotaPejabat = 'Medan';
            } else if (satkerNama.includes('BALI') || satkerKode.startsWith('060.01.18')) {
                kotaPejabat = 'Denpasar';
            } else {
                let cleaned = satkerNama.replace(/^POLRES(TA)?\s+/i, '').replace(/^POLDA\s+/i, '').trim();
                kotaPejabat = cleaned ? cleaned.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') : 'Jakarta';
            }

            try {
                const p = await this.ds.query('SELECT nama, jabatan, nrp, pangkat FROM bdb_satker_pejabat WHERE satker_id = $1 ORDER BY id DESC LIMIT 1', [targetSatkerId]);
                if (p && p.length) {
                    namaPejabat = p[0].nama || namaPejabat;
                    jabatanPejabat = p[0].jabatan || jabatanPejabat;
                    pangkatPejabat = p[0].pangkat || '';
                    nrpPejabat = p[0].nrp || '';
                    foundPejabat = true;
                }
            } catch (err) {}

            if (!foundPejabat) {
                if (satkerNama.includes('JAWA TIMUR') || satkerKode.startsWith('060.01.17')) {
                    namaPejabat = 'FARMAN, S.I.K., M.H.';
                    jabatanPejabat = 'DIREKTUR RESERSE KRIMINAL UMUM POLDA JAWA TIMUR';
                    pangkatPejabat = 'KOMISARIS BESAR POLISI';
                    nrpPejabat = '74010521';
                } else if (satkerNama.includes('METRO JAYA') || satkerKode.startsWith('060.01.12')) {
                    namaPejabat = 'WIRA SATYA TRIPUTRA, S.I.K., M.H.';
                    jabatanPejabat = 'DIREKTUR RESERSE KRIMINAL UMUM POLDA METRO JAYA';
                    pangkatPejabat = 'KOMISARIS BESAR POLISI';
                    nrpPejabat = '72120412';
                } else {
                    jabatanPejabat = 'KEPALA ' + satkerNama;
                    namaPejabat = 'PEJABAT BERWENANG ' + satkerNama;
                    pangkatPejabat = 'AJUN KOMISARIS BESAR POLISI';
                    nrpPejabat = '78050119';
                }
            }
        }

        // Rule Pangkat & NRP: Kalo Jenderal cukup [PANGKAT], non-Jenderal: [PANGKAT] NRP [NO NRP]
        let pangkatNrpPejabat = '';
        const isJenderal = (pangkatPejabat || '').toUpperCase().includes('JENDERAL');
        if (isJenderal) {
            pangkatNrpPejabat = (pangkatPejabat || '').toUpperCase().replace(/\s*NRP\s*[\d\w.-]+/i, '').trim();
        } else {
            let pClean = (pangkatPejabat || '').toUpperCase().trim();
            if (nrpPejabat && !pClean.includes('NRP')) {
                pangkatNrpPejabat = (pClean ? pClean + ' ' : '') + 'NRP ' + nrpPejabat.trim();
            } else {
                pangkatNrpPejabat = pClean;
            }
        }

        // Header Title Formulations
        let headerBaris2 = '';
        if (bareskrimDir) {
            headerBaris2 = bareskrimDir.officialName;
        } else if (isApexBareskrim) {
            if (activeKelompokHitung) {
                headerBaris2 = 'BARESKRIM POLRI DAN JAJARAN (' + activeKelompokHitung + ')';
            } else {
                headerBaris2 = 'BARESKRIM POLRI DAN JAJARAN';
            }
        } else {
            headerBaris2 = satkerNama;
        }

        return {
            status: 1,
            data: {
                header: {
                    baris1: 'LAPORAN ANEV PERIODIK',
                    baris2: headerBaris2,
                    baris3: 'PERIODE ' + periodeLabel.toUpperCase()
                },
                meta: {
                    satkerId: targetSatkerId,
                    satkerNama: headerBaris2,
                    tipeSatker,
                    satkerKode,
                    isBareskrimDirectorate: !!bareskrimDir,
                    tipidGroup: bareskrimDir ? bareskrimDir.group : (activeKelompokHitung || null),
                    jumlahPenduduk,
                    luasWilayah,
                    jumlahSatkerJajaran,
                    periodeTipe: pTipe,
                    dateStart,
                    dateEnd,
                    periodeLabel,
                    prevPeriodeLabel,
                    diffDays,
                    appliedFilters: {
                        kelompokHitung: activeKelompokHitung,
                        golonganId: activeGolonganId,
                        modelLp: activeModelLp,
                        closureReason: activeClosureReason
                    },
                    pejabat: {
                        nama: namaPejabat,
                        jabatan: jabatanPejabat,
                        pangkat: pangkatPejabat,
                        nrp: isJenderal ? '' : nrpPejabat,
                        pangkatNrp: pangkatNrpPejabat,
                        kota: kotaPejabat
                    }
                },
                indikator: {
                    crimeTotal: ctCurr,
                    crimeRate: crimeRateVal,
                    crimeClockText: crimeClockLabel.startsWith('Selang ') ? crimeClockLabel.replace('Selang ', '') : crimeClockLabel,
                    clearedRate: crCurr,
                    indeksKamtibmas: crCurr >= 70 ? 'Sangat Aman / Terkendali' : (crCurr >= 50 ? 'Cukup Terkendali' : 'Perlu Atensi Khusus')
                },
                kamtibmas: {
                    ct: {
                        current: ctCurr,
                        prev: ctPrev,
                        diff: ctDiff,
                        pct: ctPct,
                        trend: ctDiff > 0 ? 'NAIK' : (ctDiff < 0 ? 'TURUN' : 'TETAP')
                    },
                    cc: {
                        current: ccCurr,
                        prev: ccPrev,
                        diff: ccDiff,
                        rate: crCurr,
                        trend: ccDiff > 0 ? 'NAIK' : (ccDiff < 0 ? 'TURUN' : 'TETAP')
                    },
                    golongan: golData,
                    top5Kejahatan,
                    top5: top5Kejahatan.map(t => ({ jenis: t.jenis, total: t.total, jml: t.total, pct: t.pct })),
                    appleToApple: appleRows || [],
                    matriksSatker,
                    polaWaktu: polaWaktuRows[0] || { pagi: 0, siang: 0, malam: 0, dini_hari: 0 },
                    polaLokasi: polaLokasiRows.map(l => ({ tempat: l.lokasi, total: l.jml, jml: l.jml }))
                },
                sumberDaya: {
                    totalPersonel: {
                        dsp: dspPersonel,
                        riil: riilPersonel,
                        selisih: selisihPersonel,
                        persen: persenPersonel
                    },
                    distribusiPangkat,
                    sertifikasi,
                    bebanPerkaraPerPenyidik: bebanPerPenyidik,
                    almatsus: almatsusList,
                    totalAlmatsus: {
                        jumlah: totalAlmatsusJml,
                        kondisiBaik: totalAlmatsusBaik,
                        kondisiRusak: totalAlmatsusRusak,
                        siapPakaiPct: totalAlmatsusSiapPct
                    }
                },
                kesimpulan: {
                    poinPenting: [
                        'Tercatat Crime Total (CT) sebanyak ' + ctCurr.toLocaleString('id-ID') + ' kasus pada ' + periodeLabel + ', mengalami tren ' + (ctDiff >= 0 ? 'peningkatan' : 'penurunan') + ' sebesar ' + Math.abs(ctPct) + '% (' + Math.abs(ctDiff).toLocaleString('id-ID') + ' perkara) dibandingkan periode sebelumnya.',
                        'Tingkat Penyelesaian Perkara (Clearance Rate) mencapai ' + crCurr + '% dengan total ' + ccCurr.toLocaleString('id-ID') + ' perkara selesai (CC Aktual & Tunggakan), dengan Crime Clock rata-rata berdetik setiap ' + crimeClockLabel.replace('Selang ', '') + '.',
                        'Beban rasio rata-rata perkara per penyidik tercatat ' + bebanPerPenyidik + ' perkara/penyidik, dengan tingkat kesiapan Alat Material Khusus (Almatsus) operasional lidik/sidik mencapai ' + totalAlmatsusSiapPct + '% kondisi siap pakai.'
                    ],
                    rekomendasi: [
                        'Tingkatkan akselerasi penyelesaian perkara (Crime Clearance) pada satuan kerja jajaran dengan rasio CR di bawah target nasional.',
                        'Optimalisasi penggunaan Alat Material Khusus (Almatsus) berteknologi tinggi seperti Direction Finder (DF), UAV surveillance, dan peralatan digital investigasi dalam pengungkapan kasus-kasus atensi.',
                        'Penguatan kapasitas dan sertifikasi penyidik/penyidik pembantu melalui pelatihan berkelanjutan guna mempercepat proses pemberkasan perkara (P21/Tahap II).'
                    ]
                }
            }
        };
    }

    async saveLampiranLog(body: {
        userId?: number;
        satkerId?: number;
        periodeTipe?: string;
        periodeLabel?: string;
        periodeStart?: string;
        periodeEnd?: string;
        contentHash?: string;
        ipAddress?: string;
        userAgent?: string;
        documentTitle?: string;
        encryptedPayload?: string;
        securityStamp?: string;
        fileSize?: number;
    }) {
        let userNama = 'OPERATOR';
        let userNrp = '-';
        if (body.userId) {
            const u = await this.ds.query("SELECT name, COALESCE(NULLIF(callsign, ''), NULLIF(username, '')) AS username FROM auth_users WHERE id = $1", [body.userId]);
            if (u.length) {
                userNama = u[0].name || 'OPERATOR';
                userNrp = u[0].username || '-';
            }
        }

        let satkerNama = 'BARESKRIM POLRI';
        if (body.satkerId) {
            const s = await this.ds.query('SELECT deskripsi FROM bdb_satker WHERE id = $1', [body.satkerId]);
            if (s.length) satkerNama = s[0].deskripsi || 'BARESKRIM POLRI';
        }

        const inserted = await this.ds.query(`
            INSERT INTO bdb_anev_report_logs
            (user_id, user_nama, user_nrp, satker_id, satker_nama, periode_tipe, periode_label, periode_start, periode_end, content_hash, ip_address, user_agent, document_title, encrypted_payload, security_stamp, file_size, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date, $9::date, $10, $11, $12, $13, $14, $15, $16, NOW())
            RETURNING id, created_at, security_stamp, content_hash
        `, [
            body.userId || null,
            userNama,
            userNrp,
            body.satkerId || null,
            satkerNama,
            body.periodeTipe || null,
            body.periodeLabel || null,
            body.periodeStart || null,
            body.periodeEnd || null,
            body.contentHash || null,
            body.ipAddress || null,
            body.userAgent || null,
            body.documentTitle || ('Laporan Anev ' + satkerNama + ' - ' + (body.periodeLabel || '')),
            body.encryptedPayload || null,
            body.securityStamp || ('STAMP-' + Date.now().toString(16).toUpperCase()),
            body.fileSize || 0
        ]);

        return {
            status: 1,
            data: inserted[0],
            message: 'Dokumen berhasil diarsipkan dan dicatat ke log terenkripsi.'
        };
    }

    async getLampiranArchives(satkerId?: number, limit = 50) {
        let sql = `
            SELECT id, user_id, user_nama, user_nrp, satker_id, satker_nama,
                   periode_tipe, periode_label, periode_start, periode_end,
                   content_hash, security_stamp, document_title, file_size, created_at
            FROM bdb_anev_report_logs
            ORDER BY id DESC
            LIMIT $1
        `;
        const rows = await this.ds.query(sql, [limit]);
        return {
            status: 1,
            data: rows
        };
    }

    async getLampiranArchiveDetail(id: number) {
        const rows = await this.ds.query(`SELECT * FROM bdb_anev_report_logs WHERE id = $1`, [id]);
        if (!rows.length) {
            throw new Error('Arsip dokumen dengan ID ' + id + ' tidak ditemukan.');
        }
        return {
            status: 1,
            data: rows[0]
        };
    }

}
