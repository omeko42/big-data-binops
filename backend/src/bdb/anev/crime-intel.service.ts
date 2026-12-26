import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { resolveScope } from '../common/scope.util';

const DATE_EXPR = 'coalesce(parse_tgl_laporan(lp.tgl_laporan), lp.synced_at::date)';

// Resolve real crime ID/name from master link first, falling back to DORS payload_json when freshly synced LP is not yet master-linked (never lp.kategori, which holds model code like lp_model_a)
const RESOLVED_CRIME_ID_EXPR = `
    coalesce(
        lp.jenis_kejahatan_id,
        CASE WHEN (lp.payload_json->'kategori_gk'->>'id') ~ '^[0-9]+$' THEN (lp.payload_json->'kategori_gk'->>'id')::int END,
        CASE WHEN (lp.payload_json->'tindak_pidana'->0->>'id_kategori_kejahatan') ~ '^[0-9]+$' THEN (lp.payload_json->'tindak_pidana'->0->>'id_kategori_kejahatan')::int END
    )
`;

const RESOLVED_CRIME_NAME_EXPR = `
    coalesce(
        nullif(trim(jk.keterangan), ''),
        nullif(trim(lp.payload_json->'kategori_gk'->>'keterangan'), ''),
        nullif(trim(lp.payload_json->'tindak_pidana'->0->>'nama_kategori_kejahatan'), ''),
        nullif(trim(lp.payload_json->>'apa_terjadi'), ''),
        'Belum Terklasifikasi'
    )
`;

const EXCLUDE_NON_CRIME_SQL = `
    coalesce(id, 0) <> 516
    AND nama NOT ILIKE '%kecelakaan%'
    AND nama NOT ILIKE '%lalu lintas%'
    AND nama NOT ILIKE '%laka%'
    AND nama NOT ILIKE 'lp_model_%'
    AND nama NOT IN ('-', '(Tanpa kategori)')
`;

const DOW_LABELS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DOW_SHORT_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function shiftIsoDate(iso: string, deltaDays: number): string {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, (d || 1) + deltaDays));
    return dt.toISOString().slice(0, 10);
}

function isoDow(iso: string): number {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1)).getUTCDay();
}
const SLOT_LABELS = [
    '00.00–02.59',
    '03.00–05.59',
    '06.00–08.59',
    '09.00–11.59',
    '12.00–14.59',
    '15.00–17.59',
    '18.00–20.59',
    '21.00–23.59'
];

const CRIME_WEIGHT_RULES: Array<{ re: RegExp; pts: number; tag: string }> = [
    { re: /\b(pembunuhan|mutilasi|tewas|meninggal|penembakan|teroris|terorisme|bom)\b/i, pts: 42, tag: 'Nyawa / Kekerasan Berat' },
    { re: /\b(tppo|perdagangan orang|pmi ilegal|penyelundupan manusia|eksploitasi|pencabulan|persetubuhan|pemerkosaan|kekerasan anak|pppa|anak di bawah umur|kdrt berat)\b/i, pts: 38, tag: 'TPPO / Rentan / PPA' },
    { re: /\b(narkotika|narkoba|sabu|ekstasi|ganja|etomidate|kokain|bandar|sindikat|jaringan trans|kartel)\b/i, pts: 35, tag: 'Narkotika / Sindikat' },
    { re: /\b(korupsi|tipikor|pencucian uang|tppu|mafia tanah|bbm subsidi|penyelewengan|pungli|suap|gratifikasi)\b/i, pts: 32, tag: 'Korupsi / Keuangan Negara' },
    { re: /\b(curas|perampokan|begal|senjata api|senpi|sajam|golok|pengeroyokan|tawuran|penyekapan|pemerasan)\b/i, pts: 30, tag: 'Kekerasan / Curas / Sajam' },
    { re: /\b(siber|cyber|judi online|judol|pinjol|scam|phishing|peretasan|penipuan online|investasi bodong|illegal access)\b/i, pts: 26, tag: 'Kejahatan Siber / Ekonomi' },
    { re: /\b(curat|curanmor|pencurian|penipuan|penggelapan|pemalsuan|penganiayaan|penadahan|judi)\b/i, pts: 20, tag: 'Pidana Konvensional (3C/Umum)' },
    { re: /\b(bom ikan|illegal fishing|illegal logging|karhutla|tambang ilegal|migas|lingkungan)\b/i, pts: 27, tag: 'Tipidter / SDA / Lingkungan' }
];

const SCALE_CUES: Array<{ re: RegExp; pts: number; label: string }> = [
    { re: /\b(dpo|interpol|pdrm|malaysia|singapura|wna|trans-?nasional|internasional|lintas negara)\b/i, pts: 14, label: 'Lintas Negara / DPO' },
    { re: /\b(bareskrim|nasional|lintas provinsi|oknum|viral|heboh|geger)\b/i, pts: 11, label: 'Skala Nasional / Atensi Publik' },
    { re: /\b(sindikat|jaringan|komplotan|puluhan|ratusan|miliar|ribu liter|kilogram|kg\b|\d{2,}\s*(tersangka|korban|kasus|orang|pmi))/i, pts: 10, label: 'Korban / Pelaku / Kerugian Besar' }
];

const CRIME_RELEVANCE_RE = /\b(tangkap|ringkus|bongkar|ungkap|tetapkan|tersangka|pelaku|korban|dpo|pidana|kriminal|kejahatan|narkoba|narkotika|sabu|korupsi|tipikor|curas|curat|curanmor|perampok|pembunuhan|penipuan|penggelapan|pungli|pemalakan|pemerasan|penyelundupan|tppo|pmi ilegal|judi|siber|bom ikan|bbm subsidi|penindakan|razia|penggerebekan|pencabulan|kekerasan|aniaya|begal|sajam|senpi|mafia|ilegal|kasus|polres|polresta|polrestabes|polda|bareskrim|reskrim)\b/i;

function decodeHtmlEntities(input: string): string {
    return String(input || '')
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#0?39;|&apos;/gi, "'")
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
        .replace(/\s+/g, ' ')
        .trim();
}

function classifyImpactLevel(score: number): 'KRITIS' | 'TINGGI' | 'SEDANG' | 'RENDAH' {
    if (score >= 78) return 'KRITIS';
    if (score >= 58) return 'TINGGI';
    if (score >= 38) return 'SEDANG';
    return 'RENDAH';
}

function extractUnitMention(text: string): string | null {
    const m = String(text || '').match(/\b(Bareskrim(?:\s+Polri)?|Polda\s+[A-Z][a-zA-Z]+(?:\s+(?:Utara|Selatan|Barat|Timur|Tengah|Jaya|Raya))?|Polrestabes\s+[A-Z][a-zA-Z]+|Polresta\s+[A-Z][a-zA-Z]+|Polres\s+[A-Z][a-zA-Z]+(?:\s+(?:Utara|Selatan|Barat|Timur|Tengah|Kota))?|Polsek\s+[A-Z][a-zA-Z]+)\b/);
    return m ? m[1].trim() : null;
}

function parseTribrataDate(dateText: string): string | null {
    // Example: "12 Dec 2026, 18:22"
    const m = String(dateText || '').trim().match(/^(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})(?:,\s*(\d{2}):(\d{2}))?/);
    if (!m) return null;
    const months: Record<string, string> = {
        jan: '01', feb: '02', mar: '03', apr: '04', mei: '05', may: '05',
        jun: '06', jul: '07', agu: '08', ags: '08', aug: '08', sep: '09',
        okt: '10', oct: '10', nov: '11', des: '12', dec: '12'
    };
    const mm = months[m[2].slice(0, 3).toLowerCase()];
    if (!mm) return null;
    const dd = m[1].padStart(2, '0');
    const hh = m[4] || '00';
    const mi = m[5] || '00';
    return `${m[3]}-${mm}-${dd}T${hh}:${mi}:00+07:00`;
}

export function scoreCrimeHeadline(item: {
    title: string;
    category: string;
    views: number;
    publishedAt: string | null;
    matchedCasCount: number;
}): {
    score: number;
    level: 'KRITIS' | 'TINGGI' | 'SEDANG' | 'RENDAH';
    breakdown: { pidana: number; eskalasi: number; cas_gap: number };
    tags: string[];
    reasons: string[];
} {
    const text = `${item.title || ''} ${item.category || ''}`;
    let pidanaPts = 14;
    const tags: string[] = [];
    const reasons: string[] = [];

    for (const rule of CRIME_WEIGHT_RULES) {
        if (rule.re.test(text)) {
            if (rule.pts > pidanaPts) pidanaPts = rule.pts;
            if (tags.length < 3) tags.push(rule.tag);
        }
    }
    if (String(item.category || '').toUpperCase() === 'PPPA' && pidanaPts < 34) {
        pidanaPts = 34;
        if (!tags.includes('TPPO / Rentan / PPA')) tags.push('TPPO / Rentan / PPA');
    }
    pidanaPts = Math.min(45, pidanaPts);
    reasons.push(`Bobot pidana ${pidanaPts}/45 (${tags[0] || 'Kamtibmas Umum'})`);

    let eskalasiPts = 6;
    const views = Math.max(0, Number(item.views || 0));
    if (views >= 500) eskalasiPts += 12;
    else if (views >= 200) eskalasiPts += 9;
    else if (views >= 80) eskalasiPts += 6;
    else if (views >= 25) eskalasiPts += 3;

    if (item.publishedAt) {
        const ageHours = Math.max(0.5, (Date.now() - new Date(item.publishedAt).getTime()) / 3600000);
        if (ageHours <= 24) eskalasiPts += 5;
        else if (ageHours <= 72) eskalasiPts += 3;
    }

    for (const cue of SCALE_CUES) {
        if (cue.re.test(text)) {
            eskalasiPts += cue.pts;
            if (!tags.includes(cue.label) && tags.length < 4) tags.push(cue.label);
        }
    }
    eskalasiPts = Math.min(30, eskalasiPts);
    reasons.push(`Atensi & skala ${eskalasiPts}/30 (${views.toLocaleString('id-ID')} views)`);

    // CAS correlation / early-warning gap (0..25)
    let casGapPts = 10;
    if (item.matchedCasCount > 0) {
        casGapPts = 14;
        reasons.push(`Terhubung dengan ${item.matchedCasCount} catatan Menonjol/Atensi CAS`);
    } else if (pidanaPts >= 30 || eskalasiPts >= 18) {
        casGapPts = 22;
        reasons.push('Belum tercatat di Kasus Menonjol/Atensi CAS — perlu verifikasi satker');
    } else {
        casGapPts = 10;
        reasons.push('Pantauan rutin media resmi Polri');
    }

    const total = Math.max(5, Math.min(100, Math.round(pidanaPts + eskalasiPts + casGapPts)));
    return {
        score: total,
        level: classifyImpactLevel(total),
        breakdown: { pidana: pidanaPts, eskalasi: eskalasiPts, cas_gap: casGapPts },
        tags: tags.length ? tags : ['Kamtibmas'],
        reasons
    };
}

export function scoreInternalCase(row: {
    source: 'MENONJOL' | 'ATENSI';
    judul: string;
    tindak_pidana?: string | null;
    pasal?: string | null;
    skala_viral?: string | null;
    level_atensi?: string | null;
    sumber_atensi?: string | null;
    status_atensi?: string | null;
    rilis?: boolean | null;
    daftar_tersangka?: string | null;
    daftar_bb?: string | null;
    tanggal_ref?: string | null;
}): {
    score: number;
    level: 'KRITIS' | 'TINGGI' | 'SEDANG' | 'RENDAH';
    breakdown: { pidana: number; viral_atensi: number; urgensi: number };
    reasons: string[];
} {
    const text = `${row.judul || ''} ${row.tindak_pidana || ''} ${row.pasal || ''}`;
    let pidanaPts = 18;
    let matchedTag = 'Perkara Khusus';
    for (const rule of CRIME_WEIGHT_RULES) {
        if (rule.re.test(text)) {
            if (rule.pts > pidanaPts) {
                pidanaPts = rule.pts;
                matchedTag = rule.tag;
            }
        }
    }
    pidanaPts = Math.min(40, Math.round((pidanaPts / 45) * 40));

    let viralPts = 12;
    const reasons: string[] = [`Pidana: ${matchedTag} (${pidanaPts}/40)`];
    if (row.source === 'MENONJOL') {
        const sv = String(row.skala_viral || '').toLowerCase();
        if (sv.includes('nasional')) {
            viralPts = 35;
            reasons.push('Skala viral Nasional (35/35)');
        } else if (sv.includes('regional')) {
            viralPts = 24;
            reasons.push('Skala viral Regional (24/35)');
        } else {
            viralPts = 12;
            reasons.push('Skala non-viral / lokal (12/35)');
        }
    } else {
        const lv = String(row.level_atensi || '').toLowerCase();
        const sb = String(row.sumber_atensi || '').toLowerCase();
        if (lv.includes('tinggi') || lv.includes('kritis')) viralPts = 32;
        else if (lv.includes('sedang')) viralPts = 22;
        else viralPts = 12;
        if (sb.includes('pimpinan') || sb.includes('presiden') || sb.includes('kapolri') || sb.includes('masyarakat')) {
            viralPts = Math.min(35, viralPts + 3);
        }
        reasons.push(`Atensi ${row.level_atensi || 'standar'} · sumber ${row.sumber_atensi || 'internal'} (${viralPts}/35)`);
    }

    let urgensiPts = 10;
    if (row.source === 'MENONJOL' && !row.rilis) urgensiPts += 6;
    if (row.source === 'ATENSI' && String(row.status_atensi || 'aktif').toLowerCase() === 'aktif') urgensiPts += 7;
    if (row.daftar_tersangka && String(row.daftar_tersangka).trim().length > 3) urgensiPts += 4;
    if (row.daftar_bb && String(row.daftar_bb).trim().length > 3) urgensiPts += 3;
    if (/\b(oknum|wna|lintas|sindikat|jaringan|dpo)\b/i.test(text)) urgensiPts += 5;
    urgensiPts = Math.min(25, urgensiPts);
    reasons.push(`Urgensi & atensi tindak lanjut (${urgensiPts}/25)`);

    const total = Math.max(10, Math.min(100, pidanaPts + viralPts + urgensiPts));
    return {
        score: total,
        level: classifyImpactLevel(total),
        breakdown: { pidana: pidanaPts, viral_atensi: viralPts, urgensi: urgensiPts },
        reasons
    };
}

@Injectable()
export class CrimeIntelService {
    private readonly logger = new Logger(CrimeIntelService.name);
    private calendarCache = new Map<string, { at: number; data: any }>();
    private calendarInFlight = new Map<string, Promise<any>>();
    private newsCache: { at: number; items: any[]; fetchedAt: string; sources: any[] } | null = null;
    private newsInFlight: Promise<any> | null = null;

    constructor(private readonly ds: DataSource) {}

    /**
     * TAHAP 1: Kalender Rawan Kejadian (Heatmap Tanggal + Matriks 7x8 Hari x Jam + Overlay Operasi Satgas).
     * 100% berbasis data internal bdb_laporan_polisi + bdb_operasi_satgas, di-scope otomatis sesuai satker user.
     */
    async getKalenderRawan(q: Record<string, any>, userId?: number) {
        const nowJkt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
        const curYear = Number(nowJkt.slice(0, 4));
        const year = Number(q?.year || curYear) || curYear;
        const month = q?.month ? Number(q.month) : null;
        const pad2 = (n: number) => String(n).padStart(2, '0');

        let dateFrom = `${year}-01-01`;
        let dateTo = `${year}-12-31`;
        if (month && month >= 1 && month <= 12) {
            const lastDay = new Date(year, month, 0).getDate();
            dateFrom = `${year}-${pad2(month)}-01`;
            dateTo = `${year}-${pad2(month)}-${pad2(lastDay)}`;
        }
        if (q?.date_from || q?.from) dateFrom = String(q.date_from || q.from).slice(0, 10);
        if (q?.date_to || q?.to) dateTo = String(q.date_to || q.to).slice(0, 10);
        if (dateTo > nowJkt && year === curYear && !q?.allow_future) {
            dateTo = nowJkt;
        }

        const jenisId = q?.jenis_kejahatan_id ? Number(q.jenis_kejahatan_id) : null;
        const rawWin = Number(q?.window_days ?? q?.days ?? 7);
        const windowDays = Number.isFinite(rawWin) ? Math.min(30, Math.max(3, Math.round(rawWin))) : 7;
        const force = String(q?.refresh || q?.force || '') === '1';
        const scope = await resolveScope(this.ds, userId);

        const cacheKey = [
            'KALENDER_V3',
            scope.all ? 'ALL' : (scope.satkerId || 'NONE'),
            dateFrom,
            dateTo,
            jenisId || 'ALL',
            windowDays
        ].join(':');

        if (!force) {
            const hit = this.calendarCache.get(cacheKey);
            if (hit && Date.now() - hit.at < 10 * 60 * 1000) {
                return { status: 1, data: hit.data, cached: true };
            }
        }

        const existing = this.calendarInFlight.get(cacheKey);
        if (existing) {
            const data = await existing;
            return { status: 1, data, cached: true };
        }

        const task = this.computeKalenderRawan(scope, dateFrom, dateTo, jenisId, windowDays, nowJkt, Boolean(month))
            .then((data) => {
                this.calendarCache.set(cacheKey, { at: Date.now(), data });
                if (this.calendarCache.size > 100) {
                    const firstKey = this.calendarCache.keys().next().value;
                    if (firstKey) this.calendarCache.delete(firstKey);
                }
                return data;
            })
            .finally(() => {
                this.calendarInFlight.delete(cacheKey);
            });

        this.calendarInFlight.set(cacheKey, task);
        const data = await task;
        return { status: 1, data, cached: false };
    }

    private async computeKalenderRawan(
        scope: { all: boolean; satkerId: number | null },
        dateFrom: string,
        dateTo: string,
        jenisId: number | null,
        windowDays = 7,
        nowJkt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date()),
        isMonthScope = true
    ) {
        const anchorDate = dateTo;
        const windowFrom = shiftIsoDate(anchorDate, -(windowDays - 1));
        const prevTo = shiftIsoDate(windowFrom, -1);
        const prevFrom = shiftIsoDate(prevTo, -(windowDays - 1));
        const dailyTopFrom = isMonthScope ? dateFrom : windowFrom;
        const crimeQueryFrom = dailyTopFrom < prevFrom ? dailyTopFrom : prevFrom;

        const windowDates: Array<{ iso: string; day_num: number; dow: number; dow_short: string; dow_label: string; is_today: boolean; total_lp: number }> = [];
        const windowDateIndex = new Map<string, number>();
        for (let i = 0; i < windowDays; i++) {
            const iso = shiftIsoDate(windowFrom, i);
            const dow = isoDow(iso);
            windowDateIndex.set(iso, i);
            windowDates.push({
                iso,
                day_num: Number(iso.slice(8, 10)),
                dow,
                dow_short: DOW_SHORT_LABELS[dow] || '-',
                dow_label: DOW_LABELS[dow] || '-',
                is_today: iso === nowJkt,
                total_lp: 0
            });
        }

        const params: any[] = [dateFrom, dateTo];
        const wh: string[] = [
            'lp.deleted_at IS NULL',
            'coalesce(lp.dilimpahkan_eksternal, false) = false',
            `${DATE_EXPR} >= $1::date`,
            `${DATE_EXPR} <= $2::date`
        ];

        const crimeParams: any[] = [crimeQueryFrom, anchorDate];
        const crimeWh: string[] = [
            'lp.deleted_at IS NULL',
            'coalesce(lp.dilimpahkan_eksternal, false) = false',
            `${DATE_EXPR} >= $1::date`,
            `${DATE_EXPR} <= $2::date`
        ];

        let scopeCte = '';
        let crimeScopeCte = '';
        if (!scope.all) {
            if (!scope.satkerId) {
                return {
                    from: dateFrom,
                    to: dateTo,
                    today_iso: nowJkt,
                    scoped: true,
                    selected_crime: null,
                    total_lp: 0,
                    daily: [],
                    daily_top_crimes: {},
                    matrix: [],
                    dow_totals: DOW_LABELS.map((label, dow) => ({ dow, label, count: 0 })),
                    slot_totals: SLOT_LABELS.map((label, slot) => ({ slot, label, count: 0 })),
                    peak: null,
                    top_crimes: [],
                    crime_window: {
                        window_days: windowDays,
                        from: windowFrom,
                        to: anchorDate,
                        prev_from: prevFrom,
                        prev_to: prevTo,
                        total_lp: 0,
                        prev_total_lp: 0,
                        max_cell_lp: 0,
                        peak_cell: null,
                        dates: windowDates,
                        rows: []
                    },
                    operations: []
                };
            }
            params.push(scope.satkerId);
            const sp = `$${params.length}`;
            scopeCte = `
                WITH RECURSIVE sat_tree AS (
                    SELECT id FROM bdb_satker WHERE id = ${sp}
                    UNION ALL
                    SELECT s.id FROM bdb_satker s JOIN sat_tree st ON s.parent_id = st.id
                )
            `;
            wh.push('(lp.satker_id IN (SELECT id FROM sat_tree) OR lp.unit_satker_id IN (SELECT id FROM sat_tree))');

            crimeParams.push(scope.satkerId);
            const csp = `$${crimeParams.length}`;
            crimeScopeCte = `
                WITH RECURSIVE sat_tree AS (
                    SELECT id FROM bdb_satker WHERE id = ${csp}
                    UNION ALL
                    SELECT s.id FROM bdb_satker s JOIN sat_tree st ON s.parent_id = st.id
                )
            `;
            crimeWh.push('(lp.satker_id IN (SELECT id FROM sat_tree) OR lp.unit_satker_id IN (SELECT id FROM sat_tree))');
        }

        if (jenisId && Number.isFinite(jenisId)) {
            params.push(jenisId);
            const jp = `$${params.length}`;
            wh.push(`(lp.jenis_kejahatan_id = ${jp} OR (lp.jenis_kejahatan_id IS NULL AND ((lp.payload_json->'kategori_gk'->>'id') = (${jp})::text OR (lp.payload_json->'tindak_pidana'->0->>'id_kategori_kejahatan') = (${jp})::text)))`);
        }

        const whereSql = wh.join(' AND ');
        const crimeWhereSql = crimeWh.join(' AND ');

        // Extract occurrence hour safely from payload_json->>'waktu_kejadian' ("YYYY-MM-DD HH:MM:SS") fallback tgl_laporan ("DD-MM-YYYY HH:MM:SS")
        const hourExpr = `
            CASE
                WHEN lp.payload_json->>'waktu_kejadian' ~ '^\\d{4}-\\d{2}-\\d{2}\\s+\\d{2}:\\d{2}'
                    THEN LEAST(23, GREATEST(0, SUBSTRING(lp.payload_json->>'waktu_kejadian' FROM 12 FOR 2)::int))
                WHEN lp.tgl_laporan ~ '\\d{2}:\\d{2}'
                    THEN LEAST(23, GREATEST(0, SUBSTRING(lp.tgl_laporan FROM '(\\d{2}):\\d{2}')::int))
                ELSE NULL
            END
        `;

        const [dailyRows, matrixRows, topCrimeRows, opsRows, crimeDailyRows] = await Promise.all([
            this.ds.query(
                `
                ${scopeCte}
                SELECT
                    to_char(${DATE_EXPR}, 'YYYY-MM-DD') as tanggal,
                    extract(dow from ${DATE_EXPR})::int as dow,
                    count(*)::int as total_lp,
                    count(*) FILTER (WHERE coalesce(st.kategori, '') = 'CC')::int as cc
                FROM bdb_laporan_polisi lp
                LEFT JOIN bdb_status_master st ON st.id = lp.status_id
                WHERE ${whereSql}
                GROUP BY 1, 2
                ORDER BY 1 ASC
                `,
                params
            ),
            this.ds.query(
                `
                ${scopeCte}
                SELECT
                    extract(dow from ${DATE_EXPR})::int as dow,
                    FLOOR((${hourExpr}) / 3.0)::int as slot,
                    count(*)::int as cnt
                FROM bdb_laporan_polisi lp
                WHERE ${whereSql}
                GROUP BY 1, 2
                `,
                params
            ),
            this.ds.query(
                `
                ${scopeCte}
                SELECT id, nama, count(*)::int as total_lp
                FROM (
                    SELECT
                        ${RESOLVED_CRIME_ID_EXPR} as id,
                        ${RESOLVED_CRIME_NAME_EXPR} as nama
                    FROM bdb_laporan_polisi lp
                    LEFT JOIN cm_jenis_kejahatan jk ON jk.id = lp.jenis_kejahatan_id
                    WHERE ${whereSql}
                ) sub
                WHERE ${EXCLUDE_NON_CRIME_SQL}
                GROUP BY 1, 2
                ORDER BY total_lp DESC
                LIMIT 8
                `,
                params
            ),
            this.ds.query(
                `
                SELECT id, nama, jenis, jenis_kategori,
                       to_char(tanggal_mulai, 'YYYY-MM-DD') as tanggal_mulai,
                       to_char(tanggal_selesai, 'YYYY-MM-DD') as tanggal_selesai,
                       satker_penyelenggara, is_aktif
                FROM bdb_operasi_satgas
                WHERE deleted_at IS NULL
                  AND (
                    is_aktif = true
                    OR (tanggal_mulai IS NOT NULL AND tanggal_mulai <= $2::date AND coalesce(tanggal_selesai, $2::date) >= $1::date)
                  )
                ORDER BY is_aktif DESC, tanggal_mulai DESC NULLS LAST
                LIMIT 15
                `,
                [dateFrom, dateTo]
            ),
            // Single query powering rolling N-day crime concentration matrix + previous-window trend + per-day top crimes
            this.ds.query(
                `
                ${crimeScopeCte}
                SELECT tanggal, id, nama, count(*)::int as cnt
                FROM (
                    SELECT
                        to_char(${DATE_EXPR}, 'YYYY-MM-DD') as tanggal,
                        ${RESOLVED_CRIME_ID_EXPR} as id,
                        ${RESOLVED_CRIME_NAME_EXPR} as nama
                    FROM bdb_laporan_polisi lp
                    LEFT JOIN cm_jenis_kejahatan jk ON jk.id = lp.jenis_kejahatan_id
                    WHERE ${crimeWhereSql}
                ) sub
                WHERE ${EXCLUDE_NON_CRIME_SQL}
                GROUP BY 1, 2, 3
                `,
                crimeParams
            )
        ]);

        // Aggregate rolling crime-by-day concentration + per-date top crimes
        type CrimeAgg = {
            key: string;
            nama: string;
            idCounts: Map<number, number>;
            daily: number[];
            total: number;
            prevTotal: number;
        };
        const crimeMap = new Map<string, CrimeAgg>();
        const perDateCrimeMap = new Map<string, Map<string, { id: number | null; nama: string; count: number }>>();
        let windowTotalLp = 0;
        let prevWindowTotalLp = 0;
        let selectedCrimeName: string | null = null;

        for (const r of crimeDailyRows) {
            const tgl = String(r.tanggal || '');
            const cnt = Number(r.cnt || 0);
            if (!tgl || cnt <= 0) continue;
            const idNum = r.id ? Number(r.id) : null;
            const nama = String(r.nama || 'Lainnya').trim() || 'Lainnya';
            const key = nama.toLowerCase();

            if (jenisId && idNum === jenisId && !selectedCrimeName) {
                selectedCrimeName = nama;
            }

            if (tgl >= dateFrom && tgl <= dateTo) {
                let dm = perDateCrimeMap.get(tgl);
                if (!dm) {
                    dm = new Map();
                    perDateCrimeMap.set(tgl, dm);
                }
                const ex = dm.get(key);
                if (ex) {
                    ex.count += cnt;
                    if (!ex.id && idNum) ex.id = idNum;
                } else {
                    dm.set(key, { id: idNum, nama, count: cnt });
                }
            }

            const wIdx = windowDateIndex.get(tgl);
            const inPrev = tgl >= prevFrom && tgl <= prevTo;
            if (wIdx === undefined && !inPrev) continue;

            let agg = crimeMap.get(key);
            if (!agg) {
                agg = {
                    key,
                    nama,
                    idCounts: new Map(),
                    daily: new Array(windowDays).fill(0),
                    total: 0,
                    prevTotal: 0
                };
                crimeMap.set(key, agg);
            }
            if (idNum) agg.idCounts.set(idNum, (agg.idCounts.get(idNum) || 0) + cnt);

            if (wIdx !== undefined) {
                agg.daily[wIdx] += cnt;
                agg.total += cnt;
                windowDates[wIdx].total_lp += cnt;
                windowTotalLp += cnt;
            } else if (inPrev) {
                agg.prevTotal += cnt;
                prevWindowTotalLp += cnt;
            }
        }

        const rankedCrimes = [...crimeMap.values()]
            .filter((c) => c.total > 0)
            .sort((a, b) => b.total - a.total || a.nama.localeCompare(b.nama))
            .slice(0, 10);

        let maxCellLp = 0;
        let peakWindowCell: { id: number | null; nama: string; tanggal: string; count: number } | null = null;

        const crimeWindowRows = rankedCrimes.map((c) => {
            let primaryId: number | null = null;
            let bestIdCnt = -1;
            for (const [cid, ccnt] of c.idCounts.entries()) {
                if (ccnt > bestIdCnt) {
                    bestIdCnt = ccnt;
                    primaryId = cid;
                }
            }
            let rowMax = 0;
            let rowPeakDate: string | null = null;
            for (let i = 0; i < c.daily.length; i++) {
                const v = c.daily[i];
                if (v > rowMax) {
                    rowMax = v;
                    rowPeakDate = windowDates[i]?.iso || null;
                }
                if (v > maxCellLp) {
                    maxCellLp = v;
                    peakWindowCell = {
                        id: primaryId,
                        nama: c.nama,
                        tanggal: windowDates[i]?.iso || anchorDate,
                        count: v
                    };
                }
            }
            const deltaPct =
                c.prevTotal > 0 ? Math.round(((c.total - c.prevTotal) / c.prevTotal) * 100) : null;
            return {
                id: primaryId,
                nama: c.nama,
                total_lp: c.total,
                prev_total_lp: c.prevTotal,
                delta_pct: deltaPct,
                avg_per_day: Math.round((c.total / windowDays) * 10) / 10,
                max_day_lp: rowMax,
                peak_date: rowPeakDate,
                share_pct: windowTotalLp > 0 ? Math.round((c.total / windowTotalLp) * 1000) / 10 : 0,
                daily: c.daily
            };
        });

        const dailyTopCrimes: Record<string, Array<{ id: number | null; nama: string; count: number }>> = {};
        for (const [tgl, dm] of perDateCrimeMap.entries()) {
            dailyTopCrimes[tgl] = [...dm.values()]
                .sort((a, b) => b.count - a.count)
                .slice(0, 3);
        }

        if (jenisId && !selectedCrimeName && topCrimeRows[0]?.nama) {
            selectedCrimeName = String(topCrimeRows[0].nama);
        }

        let totalLp = 0;
        let maxDayCount = 0;
        let peakDate: { tanggal: string; total_lp: number; dow_label: string } | null = null;
        let weekendSum = 0;
        let weekendDays = 0;
        let weekdaySum = 0;
        let weekdayDays = 0;
        const dowMap = new Array(7).fill(0);

        const daily = dailyRows.map((r: any) => {
            const cnt = Number(r.total_lp || 0);
            const dow = Number(r.dow ?? 0);
            totalLp += cnt;
            dowMap[dow] = (dowMap[dow] || 0) + cnt;
            if (dow === 0 || dow === 6) {
                weekendSum += cnt;
                weekendDays += 1;
            } else {
                weekdaySum += cnt;
                weekdayDays += 1;
            }
            if (cnt > maxDayCount) {
                maxDayCount = cnt;
                peakDate = { tanggal: r.tanggal, total_lp: cnt, dow_label: DOW_LABELS[dow] || '-' };
            }
            return {
                tanggal: r.tanggal,
                dow,
                total_lp: cnt,
                cc: Number(r.cc || 0)
            };
        });

        // Build 7 x 8 matrix (dow 0..6 x 3-hour slot 0..7)
        const grid: number[][] = Array.from({ length: 7 }, () => new Array(8).fill(0));
        const slotTotals = new Array(8).fill(0);
        let timedTotal = 0;
        for (const r of matrixRows) {
            const d = Number(r.dow);
            const s = r.slot === null || r.slot === undefined ? -1 : Number(r.slot);
            const c = Number(r.cnt || 0);
            if (d >= 0 && d <= 6 && s >= 0 && s <= 7) {
                grid[d][s] += c;
                slotTotals[s] += c;
                timedTotal += c;
            }
        }

        let peakCell = { dow: 0, slot: 0, count: 0 };
        const matrix: Array<{ dow: number; dow_label: string; slot: number; slot_label: string; count: number }> = [];
        for (let d = 0; d < 7; d++) {
            for (let s = 0; s < 8; s++) {
                const count = grid[d][s];
                if (count > peakCell.count) peakCell = { dow: d, slot: s, count };
                matrix.push({
                    dow: d,
                    dow_label: DOW_LABELS[d],
                    slot: s,
                    slot_label: SLOT_LABELS[s],
                    count
                });
            }
        }

        let peakDowIdx = 0;
        for (let d = 1; d < 7; d++) {
            if (dowMap[d] > dowMap[peakDowIdx]) peakDowIdx = d;
        }
        let peakSlotIdx = 0;
        for (let s = 1; s < 8; s++) {
            if (slotTotals[s] > slotTotals[peakSlotIdx]) peakSlotIdx = s;
        }

        const dailyAvg = daily.length ? Math.round((totalLp / daily.length) * 10) / 10 : 0;
        const weekendAvg = weekendDays ? Math.round((weekendSum / weekendDays) * 10) / 10 : 0;
        const weekdayAvg = weekdayDays ? Math.round((weekdaySum / weekdayDays) * 10) / 10 : 0;

        return {
            from: dateFrom,
            to: dateTo,
            today_iso: nowJkt,
            scoped: !scope.all,
            selected_crime: jenisId ? { id: jenisId, nama: selectedCrimeName || `ID #${jenisId}` } : null,
            total_lp: totalLp,
            timed_lp: timedTotal,
            active_days: daily.length,
            daily_avg: dailyAvg,
            max_day_lp: maxDayCount,
            weekend_avg: weekendAvg,
            weekday_avg: weekdayAvg,
            peak: {
                day_label: DOW_LABELS[peakDowIdx],
                day_count: dowMap[peakDowIdx],
                slot_label: SLOT_LABELS[peakSlotIdx],
                slot_count: slotTotals[peakSlotIdx],
                cell_label: `${DOW_LABELS[peakCell.dow]} · ${SLOT_LABELS[peakCell.slot]}`,
                cell_count: peakCell.count,
                date: peakDate
            },
            dow_totals: DOW_LABELS.map((label, dow) => ({ dow, label, count: dowMap[dow] })),
            slot_totals: SLOT_LABELS.map((label, slot) => ({ slot, label, count: slotTotals[slot] })),
            daily,
            daily_top_crimes: dailyTopCrimes,
            matrix,
            top_crimes: topCrimeRows.map((r: any) => ({
                id: r.id ? Number(r.id) : null,
                nama: r.nama,
                total_lp: Number(r.total_lp || 0)
            })),
            crime_window: {
                window_days: windowDays,
                from: windowFrom,
                to: anchorDate,
                prev_from: prevFrom,
                prev_to: prevTo,
                total_lp: windowTotalLp,
                prev_total_lp: prevWindowTotalLp,
                max_cell_lp: maxCellLp,
                peak_cell: peakWindowCell,
                dates: windowDates,
                rows: crimeWindowRows
            },
            operations: opsRows.map((o: any) => ({
                id: Number(o.id),
                nama: o.nama,
                jenis: o.jenis,
                jenis_kategori: o.jenis_kategori,
                tanggal_mulai: o.tanggal_mulai,
                tanggal_selesai: o.tanggal_selesai,
                satker_penyelenggara: o.satker_penyelenggara,
                is_aktif: Boolean(o.is_aktif)
            }))
        };
    }

    /**
     * TAHAP 2: Skor Dampak Perkara Internal (0-100) untuk Kasus Menonjol & Kasus Atensi di CAS.
     */
    async getSkorDampakKasus(q: Record<string, any>, userId?: number) {
        const limit = Math.min(40, Math.max(5, Number(q?.limit || 20)));
        const scope = await resolveScope(this.ds, userId);

        let satkerWhere = '';
        const params: any[] = [];
        if (!scope.all) {
            if (!scope.satkerId) {
                return { status: 1, data: { items: [], summary: { total: 0, kritis: 0, tinggi: 0, sedang: 0, rendah: 0, avg_score: 0 } } };
            }
            params.push(scope.satkerId);
            satkerWhere = `AND satker_id IN (
                WITH RECURSIVE st AS (
                    SELECT id FROM bdb_satker WHERE id = $1
                    UNION ALL
                    SELECT s.id FROM bdb_satker s JOIN st ON s.parent_id = st.id
                ) SELECT id FROM st
            )`;
        }

        const [menonjolRows, atensiRows] = await Promise.all([
            this.ds.query(
                `
                SELECT km.id, km.judul, km.skala_viral, km.kategori, km.tindak_pidana, km.pasal,
                       km.rilis, km.daftar_tersangka, km.daftar_bb, km.nomor_lp,
                       to_char(coalesce(km.tgl_lp, km.tanggal_rilis, km.created_at::date), 'YYYY-MM-DD') as tanggal_ref,
                       coalesce(nullif(trim(s.nama_singkat), ''), nullif(trim(s.deskripsi), ''), 'Bareskrim / Polri') as satker_nama
                FROM bdb_kasus_menonjol km
                LEFT JOIN bdb_satker s ON s.id = km.satker_id
                WHERE km.deleted_at IS NULL ${satkerWhere.replace(/satker_id/g, 'km.satker_id')}
                ORDER BY km.id DESC
                LIMIT 60
                `,
                params
            ),
            this.ds.query(
                `
                SELECT ka.id, ka.judul, ka.sumber_atensi, ka.level_atensi, ka.status_atensi,
                       to_char(coalesce(ka.tanggal_atensi, ka.created_at::date), 'YYYY-MM-DD') as tanggal_ref,
                       coalesce(nullif(trim(s.nama_singkat), ''), nullif(trim(s.deskripsi), ''), 'Bareskrim / Polri') as satker_nama
                FROM bdb_kasus_atensi ka
                LEFT JOIN bdb_satker s ON s.id = ka.satker_id
                WHERE ka.deleted_at IS NULL ${satkerWhere.replace(/satker_id/g, 'ka.satker_id')}
                ORDER BY ka.id DESC
                LIMIT 60
                `,
                params
            )
        ]);

        const scored: any[] = [];
        for (const r of menonjolRows) {
            const sc = scoreInternalCase({ source: 'MENONJOL', ...r });
            scored.push({
                id: `M-${r.id}`,
                raw_id: Number(r.id),
                source: 'MENONJOL',
                judul: r.judul,
                satker_nama: r.satker_nama || 'Bareskrim / Polri',
                tanggal: r.tanggal_ref,
                nomor_lp: r.nomor_lp || null,
                meta_badge: r.skala_viral ? `Viral ${r.skala_viral}` : 'Kasus Menonjol',
                link: '/cms/kasus-menonjol',
                ...sc
            });
        }
        for (const r of atensiRows) {
            const sc = scoreInternalCase({ source: 'ATENSI', ...r });
            scored.push({
                id: `A-${r.id}`,
                raw_id: Number(r.id),
                source: 'ATENSI',
                judul: r.judul,
                satker_nama: r.satker_nama || 'Bareskrim / Polri',
                tanggal: r.tanggal_ref,
                nomor_lp: null,
                meta_badge: `Atensi ${r.level_atensi || 'Aktif'}`,
                link: '/cms/kasus-atensi',
                ...sc
            });
        }

        scored.sort((a, b) => b.score - a.score || String(b.tanggal || '').localeCompare(String(a.tanggal || '')));
        const top = scored.slice(0, limit);
        const summary = {
            total: scored.length,
            kritis: scored.filter((x) => x.level === 'KRITIS').length,
            tinggi: scored.filter((x) => x.level === 'TINGGI').length,
            sedang: scored.filter((x) => x.level === 'SEDANG').length,
            rendah: scored.filter((x) => x.level === 'RENDAH').length,
            avg_score: scored.length ? Math.round(scored.reduce((acc, x) => acc + x.score, 0) / scored.length) : 0
        };

        return { status: 1, data: { items: top, summary } };
    }

    /**
     * TAHAP 3: Radar Berita Kejahatan Resmi Polri (TribrataNews Polri: Hukum · Keamanan · PPPA)
     * + Skor Dampak Kejahatan (0-100) & cross-check otomatis ke Kasus Menonjol/Atensi CAS.
     */
    async getRadarBerita(q: Record<string, any>) {
        const force = String(q?.refresh || q?.force || '') === '1';
        const catFilter = String(q?.category || 'all').trim().toLowerCase();
        const searchQ = String(q?.q || q?.search || '').trim().toLowerCase();

        let pack = this.newsCache;
        const fresh = pack && Date.now() - pack.at < 15 * 60 * 1000;

        if (!fresh || force) {
            if (!this.newsInFlight) {
                this.newsInFlight = this.fetchTribrataRadar()
                    .then((res) => {
                        this.newsCache = res;
                        return res;
                    })
                    .catch((err) => {
                        this.logger.warn(`TribrataNews fetch gagal: ${err?.message || err}`);
                        return this.newsCache || { at: Date.now(), items: [], fetchedAt: new Date().toISOString(), sources: [] };
                    })
                    .finally(() => {
                        this.newsInFlight = null;
                    });
            }
            pack = await this.newsInFlight;
        }

        let items = Array.isArray(pack?.items) ? pack.items : [];
        if (catFilter && catFilter !== 'all' && catFilter !== 'semua') {
            items = items.filter((it) => String(it.category || '').toLowerCase() === catFilter);
        }
        if (searchQ) {
            items = items.filter((it) =>
                `${it.title} ${it.unit_terdeteksi || ''} ${(it.tags || []).join(' ')} ${it.category}`.toLowerCase().includes(searchQ)
            );
        }

        return {
            status: 1,
            data: {
                fetched_at: pack?.fetchedAt || new Date().toISOString(),
                sources: pack?.sources || [],
                total: items.length,
                summary: {
                    kritis: items.filter((x) => x.level === 'KRITIS').length,
                    tinggi: items.filter((x) => x.level === 'TINGGI').length,
                    sedang: items.filter((x) => x.level === 'SEDANG').length,
                    rendah: items.filter((x) => x.level === 'RENDAH').length
                },
                items
            }
        };
    }

    private parseTribrataCategoryHtml(html: string, category: string): Array<{
        title: string;
        url: string;
        image: string | null;
        author: string | null;
        date_text: string | null;
        published_at: string | null;
        views: number;
        category: string;
    }> {
        const out: any[] = [];
        const seen = new Set<string>();
        const titleRe = /<h3[^>]*class="[^"]*article-title-premium[^"]*"[^>]*>\s*<a[^>]+href="(https:\/\/tribratanews\.polri\.go\.id\/article\/[^"]+)"[^>]*>([\s\S]*?)<\/a>\s*<\/h3>/gi;
        let m: RegExpExecArray | null;
        while ((m = titleRe.exec(html)) !== null) {
            const url = m[1].trim();
            if (seen.has(url)) continue;
            seen.add(url);
            const title = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ''));
            if (title.length < 12) continue;

            // Look behind for cover image, ahead for meta (author, date, views)
            const before = html.slice(Math.max(0, m.index - 750), m.index);
            const after = html.slice(m.index, Math.min(html.length, m.index + 1200));

            const imgMatches = [...before.matchAll(/<img[^>]+class="[^"]*article-cover-img[^"]*"[^>]+src="(https:\/\/tribratanews\.polri\.go\.id\/storage\/[^"]+)"/gi)];
            const image = imgMatches.length ? imgMatches[imgMatches.length - 1][1] : null;

            const authorMatch = after.match(/title="By\s+([^"]+)"/i);
            const author = authorMatch ? decodeHtmlEntities(authorMatch[1]) : null;

            const dateMatch = after.match(/title="(\d{1,2}\s+[A-Za-z]{3,}\s+\d{4}(?:,\s*\d{2}:\d{2})?)"/i);
            const dateText = dateMatch ? dateMatch[1].trim() : null;
            const publishedAt = dateText ? parseTribrataDate(dateText) : null;

            const viewsMatch = after.match(/(\d[\d.,]*)\s*views/i);
            const views = viewsMatch ? Number(viewsMatch[1].replace(/[.,]/g, '')) || 0 : 0;

            out.push({
                title,
                url,
                image,
                author,
                date_text: dateText,
                published_at: publishedAt,
                views,
                category
            });
            if (out.length >= 16) break;
        }
        return out;
    }

    private async fetchTribrataRadar() {
        const feeds = [
            { key: 'hukum', label: 'Hukum', url: 'https://tribratanews.polri.go.id/category/hukum' },
            { key: 'keamanan', label: 'Keamanan', url: 'https://tribratanews.polri.go.id/category/keamanan' },
            { key: 'pppa', label: 'PPPA', url: 'https://tribratanews.polri.go.id/category/pppa' }
        ];

        const [feedResults, recentCasRows] = await Promise.all([
            Promise.allSettled(
                feeds.map(async (fd) => {
                    const ctrl = new AbortController();
                    const timer = setTimeout(() => ctrl.abort(), 8000);
                    try {
                        const res = await fetch(fd.url, {
                            signal: ctrl.signal,
                            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CAS-Bareskrim-Polri/1.1)' }
                        });
                        if (!res.ok) throw new Error(`HTTP ${res.status}`);
                        const html = await res.text();
                        return { feed: fd, ok: true, articles: this.parseTribrataCategoryHtml(html, fd.label) };
                    } finally {
                        clearTimeout(timer);
                    }
                })
            ),
            this.ds
                .query(
                    `
                    SELECT judul FROM bdb_kasus_menonjol WHERE deleted_at IS NULL AND created_at > NOW() - INTERVAL '90 days'
                    UNION ALL
                    SELECT judul FROM bdb_kasus_atensi WHERE deleted_at IS NULL AND created_at > NOW() - INTERVAL '90 days'
                    LIMIT 200
                    `
                )
                .catch(() => [])
        ]);

        const casTitles = (recentCasRows || []).map((r: any) => String(r.judul || '').toLowerCase());
        const byUrl = new Map<string, any>();
        const sources: Array<{ name: string; category: string; ok: boolean; count: number }> = [];

        for (let i = 0; i < feeds.length; i++) {
            const r = feedResults[i];
            if (r.status === 'fulfilled' && r.value.ok) {
                sources.push({ name: 'TribrataNews Polri', category: feeds[i].label, ok: true, count: r.value.articles.length });
                for (const art of r.value.articles) {
                    if (!byUrl.has(art.url)) {
                        byUrl.set(art.url, art);
                    }
                }
            } else {
                sources.push({ name: 'TribrataNews Polri', category: feeds[i].label, ok: false, count: 0 });
            }
        }

        const items: any[] = [];
        for (const art of byUrl.values()) {
            // Focus on crime/law enforcement/security articles (keep all Hukum & PPPA, filter general PR in Keamanan)
            const keep = art.category !== 'Keamanan' || CRIME_RELEVANCE_RE.test(art.title);
            if (!keep) continue;

            const keywords = art.title
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g, ' ')
                .split(/\s+/)
                .filter((w) => w.length >= 5 && !['polri', 'polda', 'polres', 'polisi', 'kasus', 'pelaku', 'korban', 'dalam', 'untuk', 'dengan', 'warga', 'tahun'].includes(w));

            let matchedCasCount = 0;
            if (keywords.length >= 2) {
                for (const ct of casTitles) {
                    let hits = 0;
                    for (const kw of keywords.slice(0, 6)) {
                        if (ct.includes(kw)) hits += 1;
                    }
                    if (hits >= 2) matchedCasCount += 1;
                }
            }

            const scored = scoreCrimeHeadline({
                title: art.title,
                category: art.category,
                views: art.views,
                publishedAt: art.published_at,
                matchedCasCount
            });

            items.push({
                ...art,
                source: 'TribrataNews Polri',
                unit_terdeteksi: extractUnitMention(art.title),
                matched_cas_count: matchedCasCount,
                ...scored
            });
        }

        items.sort((a, b) => b.score - a.score || (b.views || 0) - (a.views || 0));

        return {
            at: Date.now(),
            fetchedAt: new Date().toISOString(),
            sources,
            items: items.slice(0, 30)
        };
    }
}
