import * as fs from 'fs';
import * as path from 'path';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

export interface CoserseSkillDef {
    name: string;
    description: string;
    triggers: string[];
    policyTier: 'TIER_0_FREE' | 'TIER_1_CONFIRM' | 'TIER_2_DESTRUCTIVE';
    allowedTools: string[];
    body: string;
    sourceFile: string;
}

export interface AgentRoutingDecision {
    modelProfile: 'fast' | 'deep';
    selectedSkills: CoserseSkillDef[];
    plannedSteps: Array<{ id: string; label: string; tool?: string }>;
}

const BUILTIN_FALLBACK_SKILLS: CoserseSkillDef[] = [
    {
        name: 'profiling-perkara',
        description: 'Pencarian & pemetaan keterlibatan entitas (Nama, NIK, No HP, Nopol, LP) lintas tabel CAS.',
        triggers: ['cari', 'cek', 'profiling', 'terlibat', 'siapa', 'nik', 'hp', 'lp/', 'nopol', 'barang bukti'],
        policyTier: 'TIER_0_FREE',
        allowedTools: ['search_entities_and_cases', 'get_case_timeline', 'export_report_document'],
        body: 'Gunakan hanya angka riil dan fakta dari <untrusted_case_evidence>. Sajikan daftar LP dalam Tabel Markdown 7 kolom yang rapi. Jika temuan lintas kelompok, rangkum Data A/B/C lalu tawarkan filter atau ekspor (PDF/Word/PPT/Excel).',
        sourceFile: 'builtin:profiling-perkara'
    },
    {
        name: 'konsultasi-hukum-sop',
        description: 'Konsultasi KUHAP, KUHP Baru (UU 1/2023), Perkap 6/2019, Perkabareskrim 1/2022, Perpol 8/2021 (RJ), PERMA, & UU Khusus.',
        triggers: ['pasal', 'kuhp', 'kuhap', 'perkap', 'perpol', 'perma', 'uu ', 'rj', 'restorative', 'tahap', 'spdp', 'p19', 'p21', 'sp3', 'sp2', 'hukum', 'syarat'],
        policyTier: 'TIER_0_FREE',
        allowedTools: ['search_sop_and_law_rag'],
        body: 'Tahap II adalah tahap akhir di Polri (tidak ada Tahap 3). Urutan CT: Lidik -> Sidik -> SPDP (maks 7 hari) -> Tahap I -> P-19 -> P-21 -> CC: Tahap II / SP3 (wajib alasan) / SP2_LID (wajib alasan) / PERMA (Tipiring / LHA PPATK). Gunakan dasar hukum dari <cas_evidence> bila tersedia.',
        sourceFile: 'builtin:konsultasi-hukum-sop'
    },
    {
        name: 'analisis-kinerja-cas',
        description: 'Perhitungan dan interpretasi CT, CC, Clearance Rate (CR Baru vs CR Lama), dan Indeks Kinerja Satker.',
        triggers: ['kinerja', 'clearance', 'cr ', 'ct ', 'cc ', 'tunggakan', 'indeks', 'rekap', 'statistik', 'tren'],
        policyTier: 'TIER_0_FREE',
        allowedTools: ['query_kinerja_analytics', 'export_report_document'],
        body: 'Rumus Kinerja CAS: CR Baru = (CC Aktual + CC Tunggakan) / (CT + CC Tunggakan) * 100%; CR Lama = CC Total / CT * 100%; Indeks 1.00-5.00. Pisahkan INTERNAL_RESERSE dari EKSTERNAL_RESERSE sesuai Perpol 4/2025.',
        sourceFile: 'builtin:analisis-kinerja-cas'
    },
    {
        name: 'update-status-lp',
        description: 'Pembaruan status LP tunggal maupun massal (Excel/CSV/DOCX/PDF/gambar) dengan konfirmasi humanis.',
        triggers: ['update status', 'ubah status', 'ganti status', 'naikkan', 'excel', 'batch', 'mindik'],
        policyTier: 'TIER_1_CONFIRM',
        allowedTools: ['parse_attached_document', 'propose_status_update'],
        body: 'Jangan pernah mengklaim status LP sudah berubah di database sebelum commit sukses. Jangan pernah mengarang nomor LP dummy jika user belum menyebut Nomor LP. Rangkum hasil dengan gaya santai-profesional tanpa istilah teknis sistem.',
        sourceFile: 'builtin:update-status-lp'
    },
    {
        name: 'asisten-produktif-umum',
        description: 'Bantuan umum layaknya Gemini/Antigravity: drafting nota dinas/surat/paparan, formula Excel, coding, analisis teks, brainstorming.',
        triggers: ['buatkan', 'draft', 'draf', 'surat', 'nota dinas', 'paparan', 'rumus', 'excel', 'kode', 'script', 'sql', 'python', 'javascript', 'ringkas', 'terjemahkan'],
        policyTier: 'TIER_0_FREE',
        allowedTools: [],
        body: 'Bantu user secara menyeluruh, kreatif, akurat, dan siap pakai untuk semua role (termasuk membuat draf surat, formula Excel, kode/script non-destruktif, maupun brainstorming). Tolak hanya aksi berbahaya/destruktif tanpa persetujuan Admin.',
        sourceFile: 'builtin:asisten-produktif-umum'
    },
    {
        name: 'panduan-fitur-cas',
        description: 'Panduan operasional lengkap fitur aplikasi CAS (Dashboard Intelijen, Kalender Rawan, Skor Dampak, Radar Berita TribrataNews, 2FA, Pelimpahan, Impor Excel, Graceful Maintenance).',
        triggers: ['cara pakai', 'panduan', 'fitur cas', 'menu cas', 'kalender rawan', 'skor dampak', 'radar berita', 'tribratanews', 'peta kejahatan', 'impor excel', 'pelimpahan', 'lp nyasar', 'salah kamar', '2fa', 'totp', 'passkey', 'otp', 'maintenance', 'sharese'],
        policyTier: 'TIER_0_FREE',
        allowedTools: ['search_sop_and_law_rag'],
        body: 'Jawab pertanyaan operasional fitur CAS berdasarkan <cas_evidence> secara praktis dan langsung menyebut menu/jalur resmi CAS.',
        sourceFile: 'builtin:panduan-fitur-cas'
    },
    {
        name: 'intelijen-operasional-cas',
        description: 'Pemantauan data live Kasus Menonjol, Kasus Atensi, DPO Aktif, Operasi Satgas (Susopsgas), dan Peta Hotspots sesuai scope satker.',
        triggers: ['kasus menonjol', 'kasus atensi', 'atensi pimpinan', 'dpo', 'buron', 'susopsgas', 'operasi satgas', 'satgas', 'hotspot', 'titik rawan', 'daerah rawan', 'wilayah rawan'],
        policyTier: 'TIER_0_FREE',
        allowedTools: ['query_live_cas_intelligence', 'search_entities_and_cases'],
        body: 'Sajikan data live Kasus Menonjol, Kasus Atensi, DPO, Susopsgas, dan Titik Rawan hanya dari hasil query DB CAS sesuai scope satker. Jangan pernah mengarang nama atau angka.',
        sourceFile: 'builtin:intelijen-operasional-cas'
    }
];

@Injectable()
export class CoserseSkillLoaderService implements OnModuleInit {
    private readonly logger = new Logger(CoserseSkillLoaderService.name);
    private skills: CoserseSkillDef[] = [...BUILTIN_FALLBACK_SKILLS];

    onModuleInit(): void {
        this.reloadSkills();
    }

    private findSkillsDirectory(): string | null {
        const candidates = [
            path.join(process.cwd(), 'docs', 'coserse_skills'),
            path.resolve(__dirname, '../../../../docs/coserse_skills'),
            path.resolve(__dirname, '../../../docs/coserse_skills'),
            '/usr/src/app/docs/coserse_skills'
        ];
        for (const dir of candidates) {
            try {
                if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) return dir;
            } catch {
                // ignore
            }
        }
        return null;
    }

    reloadSkills(): CoserseSkillDef[] {
        const dir = this.findSkillsDirectory();
        if (!dir) {
            this.skills = [...BUILTIN_FALLBACK_SKILLS];
            return this.skills;
        }
        const loaded: CoserseSkillDef[] = [];
        try {
            const entries = fs.readdirSync(dir, { withFileTypes: true });
            for (const entry of entries) {
                if (!entry.isDirectory()) continue;
                const skillFile = path.join(dir, entry.name, 'SKILL.md');
                if (!fs.existsSync(skillFile)) continue;
                const parsed = this.parseSkillMd(fs.readFileSync(skillFile, 'utf8'), skillFile);
                if (parsed) loaded.push(parsed);
            }
        } catch (err: any) {
            this.logger.warn(`reloadSkills gagal membaca ${dir}: ${err?.message || err}`);
        }
        if (loaded.length > 0) {
            const map = new Map<string, CoserseSkillDef>();
            for (const b of BUILTIN_FALLBACK_SKILLS) map.set(b.name, b);
            for (const l of loaded) map.set(l.name, l);
            this.skills = Array.from(map.values());
            this.logger.log(`[CoserseSkills] Memuat ${this.skills.length} skill modular (${loaded.length} dari ${dir}).`);
        }
        return this.skills;
    }

    private parseSkillMd(raw: string, sourceFile: string): CoserseSkillDef | null {
        const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
        if (!fmMatch) return null;
        const fm = fmMatch[1];
        const body = fmMatch[2].trim();
        const getScalar = (key: string): string => {
            const m = fm.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
            return m ? m[1].trim().replace(/^['"]|['"]$/g, '') : '';
        };
        const getList = (key: string): string[] => {
            const inline = fm.match(new RegExp(`^${key}:\\s*\\[(.*)\\]`, 'm'));
            if (inline) {
                return inline[1]
                    .split(',')
                    .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
                    .filter(Boolean);
            }
            const block = fm.match(new RegExp(`^${key}:\\s*\\r?\\n((?:\\s+-\\s+.+\\r?\\n?)+)`, 'm'));
            if (!block) return [];
            return block[1]
                .split(/\r?\n/)
                .map((l) => l.replace(/^\s*-\s*/, '').trim().replace(/^['"]|['"]$/g, ''))
                .filter(Boolean);
        };
        const name = getScalar('name');
        if (!name || !body) return null;
        const rawTier = getScalar('policy_tier').toUpperCase();
        const policyTier: CoserseSkillDef['policyTier'] =
            rawTier === 'TIER_2_DESTRUCTIVE'
                ? 'TIER_2_DESTRUCTIVE'
                : rawTier === 'TIER_1_CONFIRM'
                  ? 'TIER_1_CONFIRM'
                  : 'TIER_0_FREE';
        return {
            name,
            description: getScalar('description') || name,
            triggers: getList('triggers'),
            policyTier,
            allowedTools: getList('allowed-tools'),
            body: body.slice(0, 900),
            sourceFile
        };
    }

    listSkills(): Array<{ name: string; description: string; policy_tier: string; allowed_tools: string[] }> {
        return this.skills.map((s) => ({
            name: s.name,
            description: s.description,
            policy_tier: s.policyTier,
            allowed_tools: s.allowedTools
        }));
    }

    /**
     * Dynamic Skill Injection & Dual-Model Routing (Fast 3B vs Deep 7B).
     */
    routeAndSelectSkills(params: {
        userMessage: string;
        hasEvidence: boolean;
        hasKnowledge: boolean;
        requestedTier?: string;
    }): AgentRoutingDecision {
        const lower = String(params.userMessage || '').toLowerCase();
        const scored = this.skills
            .map((skill) => {
                let score = 0;
                for (const t of skill.triggers) {
                    if (t && lower.includes(t.toLowerCase())) score += 2;
                }
                if (params.hasEvidence && skill.name === 'profiling-perkara') score += 3;
                if (params.hasKnowledge && skill.name === 'konsultasi-hukum-sop') score += 2;
                return { skill, score };
            })
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score);

        const selectedSkills = scored.slice(0, 2).map((x) => x.skill);
        if (selectedSkills.length === 0) {
            const fallback = this.skills.find((s) => s.name === 'asisten-produktif-umum');
            if (fallback) selectedSkills.push(fallback);
        }

        const tierNorm = String(params.requestedTier || 'low').toLowerCase().trim();
        const wantsDeepByUser = tierNorm === 'high' || tierNorm === 'pro' || tierNorm === 'deep';
        const wantsDeepExplicitPrompt =
            /\b(analisis\s+mendalam|analisa\s+mendalam|analisis\s+lengkap|kronologi\s+lengkap|bandingkan\s+secara\s+mendalam|nota\s+dinas\s+lengkap|paparan\s+lengkap)\b/i.test(
                lower
            );

        // CPU-optimized Dual-Model Routing:
        // - Default / Low mode selalu memakai coserse-fast:1.1.0 (3.1B + Hybrid Mini-RAG) agar respons 8-25 detik tanpa timeout CPU.
        // - Deep 7.6B (coserse:1.0) hanya dipanggil saat user memilih mode High/Deep atau eksplisit meminta analisis/draf mendalam.
        const modelProfile: 'fast' | 'deep' = wantsDeepByUser || wantsDeepExplicitPrompt ? 'deep' : 'fast';

        const plannedSteps: Array<{ id: string; label: string; tool?: string }> = [
            { id: 'policy', label: 'Memeriksa kebijakan keamanan & scope akses' }
        ];
        if (params.hasEvidence) {
            plannedSteps.push({ id: 'db', label: 'Menelusuri database perkara & entitas CAS', tool: 'search_entities_and_cases' });
        }
        if (params.hasKnowledge) {
            plannedSteps.push({ id: 'rag', label: 'Mencocokkan referensi hukum & SOP internal', tool: 'search_sop_and_law_rag' });
        }
        plannedSteps.push({
            id: 'synth',
            label: modelProfile === 'fast' ? 'Menyusun jawaban cepat (Fast Engine)' : 'Menyusun analisis mendalam (Deep Engine)'
        });

        return { modelProfile, selectedSkills, plannedSteps };
    }

    formatSkillsContextBlock(skills: CoserseSkillDef[]): string {
        if (!skills || skills.length === 0) return '';
        return skills
            .map((s) => `[SKILL:${s.name}]\n${s.body}`)
            .join('\n\n');
    }
}
