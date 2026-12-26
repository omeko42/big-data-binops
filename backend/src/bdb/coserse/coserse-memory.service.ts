import * as crypto from 'crypto';
import { ForbiddenException, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PolicyActorLike, CosersePolicyService } from './coserse-policy.service';

export interface ProactiveInsightItem {
    id: string;
    category: 'ALERT' | 'SUMMARY' | 'ACTION';
    title: string;
    subtitle: string;
    prompt: string;
}

@Injectable()
export class CoserseMemoryService implements OnModuleInit {
    private readonly logger = new Logger(CoserseMemoryService.name);
    private tablesReady = false;

    constructor(
        private readonly dataSource: DataSource,
        private readonly policyService: CosersePolicyService
    ) {}

    async onModuleInit(): Promise<void> {
        await this.ensureMemoryTables();
    }

    async ensureMemoryTables(): Promise<void> {
        if (this.tablesReady) return;
        try {
            await this.dataSource.query(`
                CREATE TABLE IF NOT EXISTS coserse_user_memory (
                    id SERIAL PRIMARY KEY,
                    user_id BIGINT NOT NULL,
                    memory_key TEXT NOT NULL,
                    memory_value TEXT NOT NULL,
                    source TEXT NOT NULL DEFAULT 'EXPLICIT',
                    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                    UNIQUE (user_id, memory_key)
                );
            `);
            await this.dataSource.query(`
                CREATE INDEX IF NOT EXISTS idx_coserse_user_memory_uid
                ON coserse_user_memory (user_id, updated_at DESC);
            `);
            await this.dataSource.query(`
                CREATE TABLE IF NOT EXISTS coserse_learning_queue (
                    id SERIAL PRIMARY KEY,
                    submitted_by_user_id BIGINT,
                    submitted_by_username TEXT,
                    category TEXT NOT NULL DEFAULT 'FIELD_LEARNING',
                    title TEXT NOT NULL,
                    content TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'PENDING',
                    reviewed_by_username TEXT,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                    reviewed_at TIMESTAMPTZ
                );
            `);
            await this.dataSource.query(`
                CREATE INDEX IF NOT EXISTS idx_coserse_learning_status
                ON coserse_learning_queue (status, created_at DESC);
            `);
            this.tablesReady = true;
        } catch (err: any) {
            this.logger.warn(`ensureMemoryTables gagal: ${err?.message || err}`);
        }
    }

    /**
     * Anonymize PII (16-digit NIK & Indonesian phone numbers) before storing shared learning candidates.
     */
    anonymizePii(raw: string): string {
        return String(raw || '')
            .replace(/\b\d{16}\b/g, '[NIK-DISAMARKAN]')
            .replace(/(?:\+?62|0)[\s.-]*8\d(?:[\s.-]*\d){6,11}/g, '[NO-HP-DISAMARKAN]')
            .trim();
    }

    async listUserMemory(userId: number | null) {
        if (!userId) return { status: 1, items: [] };
        await this.ensureMemoryTables();
        const rows = await this.dataSource.query(
            `SELECT id, memory_key, memory_value, source, updated_at
               FROM coserse_user_memory
              WHERE user_id = $1
              ORDER BY updated_at DESC
              LIMIT 20`,
            [userId]
        );
        return { status: 1, items: rows || [] };
    }

    async saveUserMemory(userId: number, key: string, value: string, source = 'EXPLICIT') {
        await this.ensureMemoryTables();
        const cleanKey = String(key || 'preferensi').trim().slice(0, 80);
        const cleanVal = String(value || '').trim().slice(0, 500);
        if (!cleanVal) return { status: 0, message: 'Isi memori tidak boleh kosong.' };
        const rows = await this.dataSource.query(
            `INSERT INTO coserse_user_memory (user_id, memory_key, memory_value, source, updated_at)
             VALUES ($1, $2, $3, $4, NOW())
             ON CONFLICT (user_id, memory_key) DO UPDATE
             SET memory_value = EXCLUDED.memory_value,
                 source = EXCLUDED.source,
                 updated_at = NOW()
             RETURNING id, memory_key, memory_value, source, updated_at`,
            [userId, cleanKey, cleanVal, source]
        );
        return { status: 1, item: rows?.[0] || null };
    }

    async deleteUserMemory(userId: number, memoryId: number) {
        await this.ensureMemoryTables();
        await this.dataSource.query(
            `DELETE FROM coserse_user_memory WHERE id = $1 AND user_id = $2`,
            [memoryId, userId]
        );
        return { status: 1 };
    }

    async getUserMemoryPromptBlock(userId: number | null): Promise<string> {
        if (!userId) return '';
        try {
            const res = await this.listUserMemory(userId);
            const items = res.items || [];
            if (!items.length) return '';
            const lines = items.slice(0, 6).map((m: any) => `- ${m.memory_key}: ${m.memory_value}`);
            return `Preferensi & Memori Pengguna:\n${lines.join('\n')}`;
        } catch {
            return '';
        }
    }

    /**
     * Tangkap perintah belajar preferensi pribadi dari obrolan natural, mis.:
     * "ingat ya panggil saya Bang Eko" / "catat preferensi: saya suka jawaban ringkas".
     */
    async tryCapturePersonalMemoryFromChat(
        actor: PolicyActorLike,
        handle: string,
        rawMessage: string
    ): Promise<string | null> {
        if (!actor.userId) return null;
        const text = String(rawMessage || '').trim();
        const m = text.match(/^(?:tolong\s+)?(?:ingat(?:\s+ya)?|catat\s+preferensi(?:\s+saya)?|simpan\s+memori)\s*[:,-]?\s*(.+)$/i);
        if (!m || !m[1] || m[1].trim().length < 4) return null;
        const fact = m[1].trim();
        let key = 'preferensi_umum';
        if (/panggil|sapa/i.test(fact)) key = 'sapaan_favorit';
        else if (/ringkas|detail|panjang|singkat|gaya/i.test(fact)) key = 'gaya_jawaban';
        else if (/satker|polres|polda|subdit|unit/i.test(fact)) key = 'fokus_unit';
        else key = `catatan_${Date.now().toString(36).slice(-4)}`;

        await this.saveUserMemory(actor.userId, key, fact, 'CHAT_AUTO');
        return `Siap ${handle}, sudah saya ingat ya! (**${key}**: _"${fact}"_). Mulai sekarang saya akan menyesuaikan obrolan kita dengan preferensi itu. Kamu bisa lihat atau hapus kapan saja lewat menu **Memori Saya**.`;
    }

    async submitLearningCandidate(
        actor: PolicyActorLike,
        payload: { category?: string; title?: string; content: string }
    ) {
        await this.ensureMemoryTables();
        const cleanContent = this.anonymizePii(payload.content).slice(0, 2000);
        if (cleanContent.length < 10) {
            return { status: 0, message: 'Konten pembelajaran terlalu singkat.' };
        }
        const cleanTitle = this.anonymizePii(payload.title || cleanContent.slice(0, 70)).slice(0, 140);
        const cleanCat = String(payload.category || 'FIELD_LEARNING').toUpperCase().slice(0, 40);
        const rows = await this.dataSource.query(
            `INSERT INTO coserse_learning_queue
                (submitted_by_user_id, submitted_by_username, category, title, content, status)
             VALUES ($1, $2, $3, $4, $5, 'PENDING')
             RETURNING *`,
            [actor.userId, actor.username, cleanCat, cleanTitle, cleanContent]
        );
        return { status: 1, item: rows?.[0] || null };
    }

    async listLearningQueue(actor: PolicyActorLike, statusFilter = 'PENDING') {
        this.policyService.assertAdmin(actor, 'melihat antrean pembelajaran Coserse');
        await this.ensureMemoryTables();
        const st = String(statusFilter || 'PENDING').toUpperCase().trim();
        const params: any[] = [];
        const where = st && st !== 'ALL' ? (params.push(st), `WHERE status = $1`) : '';
        const rows = await this.dataSource.query(
            `SELECT * FROM coserse_learning_queue ${where} ORDER BY created_at DESC LIMIT 50`,
            params
        );
        return { status: 1, items: rows || [] };
    }

    async promoteLearningCandidate(actor: PolicyActorLike, id: number, approve: boolean) {
        this.policyService.assertAdmin(actor, 'menyetujui pembelajaran global ke Mini-RAG');
        await this.ensureMemoryTables();
        const rows = await this.dataSource.query(
            `SELECT * FROM coserse_learning_queue WHERE id = $1 LIMIT 1`,
            [id]
        );
        if (!rows?.length) return { status: 0, message: `Kandidat #${id} tidak ditemukan.` };
        const item = rows[0];
        const nextStatus = approve ? 'APPROVED' : 'REJECTED';

        if (approve) {
            try {
                const docTitle = `Pembelajaran Lapangan (${item.category})`;
                const searchText = `${docTitle}\n${item.title}\n${item.content}`.trim();
                const contentHash = crypto.createHash('sha256').update(searchText).digest('hex');
                await this.dataSource.query(
                    `INSERT INTO bdb_coserse_knowledge_chunks
                        (source_doc, doc_title, section_title, pasal_ref, content, search_text, content_hash, updated_at)
                     VALUES ($1, $2, $3, NULL, $4, $5, $6, NOW())`,
                    [
                        `learning_queue_${item.id}`,
                        docTitle,
                        item.title,
                        item.content,
                        searchText,
                        contentHash
                    ]
                );
            } catch (err: any) {
                this.logger.warn(`Gagal mempromosikan ke bdb_coserse_knowledge_chunks: ${err?.message || err}`);
            }
        }

        const updatedRaw = await this.dataSource.query(
            `UPDATE coserse_learning_queue
                SET status = $2, reviewed_by_username = $3, reviewed_at = NOW()
              WHERE id = $1
              RETURNING *`,
            [id, nextStatus, actor.username]
        );
        const updated = Array.isArray(updatedRaw?.[0]) ? updatedRaw[0] : updatedRaw;
        return { status: 1, item: updated?.[0] || item };
    }

    /**
     * Proactive Insights (Smart Alerts) di beranda Coserse sesuai scope satker user.
     */
    async getProactiveInsights(actor: PolicyActorLike): Promise<{ status: number; insights: ProactiveInsightItem[] }> {
        const insights: ProactiveInsightItem[] = [];
        try {
            const isNat = Boolean(actor.isNational || !actor.satkerId);
            const params: any[] = [];
            let scopeCte = '';
            let scopeClause = '1=1';
            if (!isNat && actor.satkerId) {
                params.push(actor.satkerId);
                scopeCte = `scope_tree AS (
                    SELECT id FROM bdb_satker WHERE id = $1
                    UNION
                    SELECT s.id FROM bdb_satker s JOIN scope_tree t ON s.parent_id = t.id
                ),`;
                scopeClause = `coalesce(lp.unit_satker_id, lp.satker_id) IN (SELECT id FROM scope_tree)`;
            }

            const stats = await this.dataSource.query(
                `WITH RECURSIVE ${scopeCte} parsed AS (
                    SELECT
                        lp.status_id,
                        CASE
                            WHEN lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}' THEN to_date(left(lp.tgl_laporan, 10), 'DD-MM-YYYY')
                            WHEN lp.tgl_laporan ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN left(lp.tgl_laporan, 10)::date
                            ELSE NULL
                        END AS d
                    FROM bdb_laporan_polisi lp
                    WHERE lp.deleted_at IS NULL AND lp.tgl_laporan IS NOT NULL AND ${scopeClause}
                 )
                 SELECT
                    count(*) filter (where d >= date_trunc('month', CURRENT_DATE)::date)::int AS lp_bulan_ini,
                    count(*) filter (where status_id IN (2, 3) AND d <= (CURRENT_DATE - INTERVAL '7 days')::date AND d >= (CURRENT_DATE - INTERVAL '90 days')::date)::int AS sidik_butuh_cek
                 FROM parsed`,
                params
            );
            const st = stats?.[0] || {};
            const lpBulanIni = Number(st.lp_bulan_ini || 0);
            const sidikCek = Number(st.sidik_butuh_cek || 0);

            if (sidikCek > 0) {
                insights.push({
                    id: 'spdp-watch',
                    category: 'ALERT',
                    title: `${sidikCek.toLocaleString('id-ID')} perkara berjalan perlu pantauan SPDP/Tahap I`,
                    subtitle: 'Tercatat 7–90 hari terakhir di scope satker Anda',
                    prompt: 'Ringkaskan syarat dan batas waktu kirim SPDP serta langkah percepatan dari Sidik ke Tahap I sesuai Perkap 6/2019'
                });
            }
            insights.push({
                id: 'month-pulse',
                category: 'SUMMARY',
                title: `${lpBulanIni.toLocaleString('id-ID')} LP tercatat bulan ini`,
                subtitle: isNat ? 'Cakupan Nasional CAS' : 'Cakupan Satker Anda',
                prompt: 'Jelaskan rumus perhitungan CR Baru vs CR Lama dan cara meningkatkan indeks kinerja perkara bulan ini'
            });
            insights.push({
                id: 'batch-ready',
                category: 'ACTION',
                title: 'Update Massal LP atau Cek Nama Pihak',
                subtitle: 'Drag & drop Excel/CSV/Word atau ketik nama langsung',
                prompt: 'Bantu saya buatkan format tabel rekap update status LP yang rapi agar siap diproses cepat'
            });
        } catch (err: any) {
            this.logger.warn(`getProactiveInsights fallback: ${err?.message || err}`);
            insights.push(
                {
                    id: 'fallback-1',
                    category: 'ACTION',
                    title: 'Profiling Cepat Pihak & Perkara',
                    subtitle: 'Cari berdasarkan Nama lengkap, NIK, No HP, atau Nopol',
                    prompt: 'Bagaimana cara terbaik melakukan profiling lintas perkara di CAS?'
                },
                {
                    id: 'fallback-2',
                    category: 'SUMMARY',
                    title: 'Konsultasi Hukum & SOP Penyidikan',
                    subtitle: 'KUHAP, KUHP Baru (UU 1/2023), Perkap 6/2019, Perpol 8/2021',
                    prompt: 'Jelaskan syarat materiil dan formil Restorative Justice menurut Perpol 8/2021'
                }
            );
        }
        return { status: 1, insights: insights.slice(0, 3) };
    }
}
