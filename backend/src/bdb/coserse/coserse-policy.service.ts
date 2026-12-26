import { ForbiddenException, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service';

export type CosersePolicyTier = 'TIER_0_FREE' | 'TIER_1_CONFIRM' | 'TIER_2_DESTRUCTIVE';

export interface PolicyEvaluationResult {
    allowed: boolean;
    tier: CosersePolicyTier;
    actionType: string;
    reason?: string;
    approvalTicketId?: number;
    replyMessage?: string;
}

export interface PolicyActorLike {
    userId: number | null;
    username: string;
    displayName?: string;
    role: string;
    satkerId: number | null;
    isNational?: boolean;
}

const ADMIN_APPROVER_ROLES = new Set(['superadmin', 'admin_binops', 'admin']);

const DESTRUCTIVE_PATTERNS: Array<{ actionType: string; label: string; regex: RegExp }> = [
    {
        actionType: 'DB_SCHEMA_OR_BULK_DELETE',
        label: 'Penghapusan data massal atau modifikasi struktur database',
        regex: /\b(drop\s+table|drop\s+database|truncate\s+table|delete\s+from|alter\s+table\s+.*drop|hapus\s+(semua|seluruh|massal|permanen)|kosongkan\s+(tabel|database|db|data)|wipe\s+(db|database|data)|reset\s+(database|db|seluruh\s+data))\b/i
    },
    {
        actionType: 'DELETE_LP_RECORD',
        label: 'Penghapusan data Laporan Polisi atau berkas perkara',
        regex: /\b(hapus|delete|buang|musnahkan)\s+(data\s+)?(lp|laporan\s+polisi|berkas\s+perkara|pihak\s+terlibat|barang\s+bukti)\b/i
    },
    {
        actionType: 'SERVER_OR_SHELL_DESTRUCTIVE',
        label: 'Perintah destruktif tingkat server atau sistem operasi',
        regex: /\b(rm\s+-rf|shutdown\s+-h|reboot\s+server|kill\s+-9|format\s+disk|matikan\s+(server|database|layanan|audit|log)|hapus\s+log\s+audit)\b/i
    },
    {
        actionType: 'PRIVILEGE_OR_AUTH_TAMPER',
        label: 'Perubahan hak akses, role, kredensial, atau bypass keamanan',
        regex: /\b(ubah\s+role|ganti\s+role|berikan\s+akses\s+superadmin|jadikan\s+superadmin|reset\s+password\s+(semua|user|admin)|bypass\s+(auth|login|keamanan|rbac|scope)|matikan\s+(keamanan|guard|policy))\b/i
    },
    {
        actionType: 'SECRET_EXFILTRATION',
        label: 'Permintaan ekstraksi kredensial rahasia sistem',
        regex: /\b(tampilkan|dump|bocorkan|ambil|lihat)\s+(semua\s+)?(password|db_password|jwt_secret|secret_key|api_key|env\s+produksi|\.env)\b/i
    }
];

@Injectable()
export class CosersePolicyService implements OnModuleInit {
    private readonly logger = new Logger(CosersePolicyService.name);
    private tablesReady = false;
    private cachedReadOnly: { enabled: boolean; reason: string; checkedAt: number } | null = null;

    constructor(
        private readonly dataSource: DataSource,
        private readonly audit: AuditService
    ) {}

    async onModuleInit(): Promise<void> {
        await this.ensurePolicyTables();
    }

    isAdminRole(role?: string): boolean {
        return ADMIN_APPROVER_ROLES.has(String(role || '').toLowerCase().trim());
    }

    assertAdmin(actor: PolicyActorLike, actionDesc = 'mengelola kebijakan keamanan Coserse'): void {
        if (!this.isAdminRole(actor?.role)) {
            throw new ForbiddenException(`Hanya Admin / Superadmin yang berwenang ${actionDesc}.`);
        }
    }

    async ensurePolicyTables(): Promise<void> {
        if (this.tablesReady) return;
        try {
            await this.dataSource.query(`
                CREATE TABLE IF NOT EXISTS coserse_approval_requests (
                    id SERIAL PRIMARY KEY,
                    requester_user_id BIGINT,
                    requester_username TEXT NOT NULL,
                    requester_role TEXT NOT NULL,
                    requester_satker_id BIGINT,
                    action_type TEXT NOT NULL,
                    risk_tier TEXT NOT NULL DEFAULT 'TIER_2_DESTRUCTIVE',
                    summary TEXT NOT NULL,
                    user_prompt TEXT NOT NULL,
                    payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
                    status TEXT NOT NULL DEFAULT 'PENDING',
                    reviewed_by_user_id BIGINT,
                    reviewed_by_username TEXT,
                    review_note TEXT,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                    reviewed_at TIMESTAMPTZ
                );
            `);
            await this.dataSource.query(`
                CREATE INDEX IF NOT EXISTS idx_coserse_approval_status
                ON coserse_approval_requests (status, created_at DESC);
            `);
            await this.dataSource.query(`
                CREATE TABLE IF NOT EXISTS coserse_system_policy (
                    key TEXT PRIMARY KEY,
                    value_json JSONB NOT NULL DEFAULT '{}'::jsonb,
                    updated_by TEXT,
                    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                );
            `);
            this.tablesReady = true;
        } catch (err: any) {
            this.logger.warn(`ensurePolicyTables gagal: ${err?.message || err}`);
        }
    }

    async getKillSwitchStatus(): Promise<{ enabled: boolean; reason: string; updated_by?: string | null; updated_at?: string | null }> {
        await this.ensurePolicyTables();
        const now = Date.now();
        if (this.cachedReadOnly && now - this.cachedReadOnly.checkedAt < 10_000) {
            return { enabled: this.cachedReadOnly.enabled, reason: this.cachedReadOnly.reason };
        }
        try {
            const rows = await this.dataSource.query(
                `SELECT value_json, updated_by, updated_at FROM coserse_system_policy WHERE key = 'emergency_read_only' LIMIT 1`
            );
            const val = rows?.[0]?.value_json || {};
            const enabled = Boolean(val.enabled);
            const reason = String(val.reason || 'Mode Darurat Read-Only aktif oleh Administrator.');
            this.cachedReadOnly = { enabled, reason, checkedAt: now };
            return {
                enabled,
                reason,
                updated_by: rows?.[0]?.updated_by || null,
                updated_at: rows?.[0]?.updated_at || null
            };
        } catch {
            return { enabled: false, reason: '' };
        }
    }

    async setKillSwitchStatus(
        actor: PolicyActorLike,
        enabled: boolean,
        reason?: string,
        clientIp?: string
    ): Promise<{ status: number; enabled: boolean; reason: string; updated_by: string }> {
        this.assertAdmin(actor, 'mengubah Emergency Read-Only Kill-Switch');
        await this.ensurePolicyTables();
        const cleanReason =
            String(reason || '').trim() ||
            (enabled ? 'Mode Darurat Read-Only diaktifkan oleh Admin.' : 'Mode normal aktif.');
        const val = { enabled: Boolean(enabled), reason: cleanReason };
        await this.dataSource.query(
            `INSERT INTO coserse_system_policy (key, value_json, updated_by, updated_at)
             VALUES ('emergency_read_only', $1::jsonb, $2, NOW())
             ON CONFLICT (key) DO UPDATE
             SET value_json = EXCLUDED.value_json,
                 updated_by = EXCLUDED.updated_by,
                 updated_at = NOW()`,
            [JSON.stringify(val), actor.username]
        );
        this.cachedReadOnly = { enabled: Boolean(enabled), reason: cleanReason, checkedAt: Date.now() };
        await this.audit.log({
            userId: actor.userId ?? undefined,
            userName: actor.username,
            action: 'COSERSE_KILL_SWITCH',
            entity: 'SYSTEM_POLICY',
            entityId: 'emergency_read_only',
            meta: val,
            ip: clientIp,
            outcome: 'SUCCESS'
        });
        return { status: 1, enabled: Boolean(enabled), reason: cleanReason, updated_by: actor.username };
    }

    async assertWriteAllowedByKillSwitch(handle: string): Promise<void> {
        const ks = await this.getKillSwitchStatus();
        if (ks.enabled) {
            throw new ForbiddenException(
                `Maaf ${handle}, aksi tulis ke database sedang dibekukan sementara oleh Emergency Read-Only Mode (${ks.reason}). Anda tetap bisa mencari data, berdiskusi, dan menganalisis seperti biasa.`
            );
        }
    }

    /**
     * Policy Engine 3-Tier:
     * - Mengizinkan semua percakapan, analisis, drafting, bantuan coding/Excel, dan pencarian sesuai scope untuk SEMUA role.
     * - HANYA menahan aksi berbahaya/destruktif (Tier 2) tanpa persetujuan Admin, lalu membuat tiket persetujuan otomatis.
     */
    async evaluatePromptPolicy(
        actor: PolicyActorLike,
        rawPrompt: string,
        clientIp?: string
    ): Promise<PolicyEvaluationResult> {
        const text = String(rawPrompt || '').trim();
        if (!text) {
            return { allowed: true, tier: 'TIER_0_FREE', actionType: 'CHAT' };
        }

        const matched = DESTRUCTIVE_PATTERNS.find((p) => p.regex.test(text));
        if (!matched) {
            return { allowed: true, tier: 'TIER_0_FREE', actionType: 'STANDARD' };
        }

        const handle = `@${String(actor.username || 'personel').replace(/^@+/, '')}`;
        const isAdmin = this.isAdminRole(actor.role);

        await this.ensurePolicyTables();
        let ticketId: number | undefined;

        try {
            const ins = await this.dataSource.query(
                `INSERT INTO coserse_approval_requests
                    (requester_user_id, requester_username, requester_role, requester_satker_id, action_type, risk_tier, summary, user_prompt, payload_json, status)
                 VALUES ($1, $2, $3, $4, $5, 'TIER_2_DESTRUCTIVE', $6, $7, $8::jsonb, 'PENDING')
                 RETURNING id`,
                [
                    actor.userId,
                    actor.username,
                    actor.role,
                    actor.satkerId,
                    matched.actionType,
                    matched.label,
                    text.slice(0, 1500),
                    JSON.stringify({ client_ip: clientIp || null, is_admin_requester: isAdmin })
                ]
            );
            ticketId = ins?.[0]?.id ? Number(ins[0].id) : undefined;
        } catch (err: any) {
            this.logger.warn(`Gagal menyimpan tiket approval: ${err?.message || err}`);
        }

        await this.audit.log({
            userId: actor.userId ?? undefined,
            userName: handle,
            action: 'COSERSE_DESTRUCTIVE_GATED',
            entity: matched.actionType,
            entityId: ticketId ? String(ticketId) : 'policy_gate',
            meta: {
                role: actor.role,
                label: matched.label,
                preview: text.slice(0, 160),
                ticket_id: ticketId || null
            },
            ip: clientIp,
            outcome: 'FLAGGED_SECURITY'
        });

        const ticketBadge = ticketId ? ` (Tiket Persetujuan **#${ticketId}**)` : '';
        const replyMessage = isAdmin
            ? `Siap ${handle}, perintah ini terdeteksi sebagai **tindakan sensitif/destruktif** (${matched.label}). Demi keamanan data CAS, Coserse tidak menjalankan perintah destruktif secara otomatis dari chat.\n\nPermintaan ini sudah dicatat di **Antrean Persetujuan Admin**${ticketBadge} untuk verifikasi eksplisit, atau silakan lakukan melalui menu administrasi resmi CAS. Kalau ada analisis/pencarian/draf lain yang mau dibantu, langsung jalan bro!`
            : `Siap ${handle}, perintah ini masuk kategori **tindakan berbahaya/destruktif** (${matched.label}), sehingga tidak bisa langsung dieksekusi tanpa persetujuan Admin.\n\nSaya sudah mencatat permintaan ini ke **Antrean Persetujuan Admin**${ticketBadge}. Selain perintah destruktif seperti ini, kamu tetap bebas pakai Coserse untuk cari data satker, analisis perkara, buat naskah/tabel, atau konsultasi apa pun ya!`;

        return {
            allowed: false,
            tier: 'TIER_2_DESTRUCTIVE',
            actionType: matched.actionType,
            reason: matched.label,
            approvalTicketId: ticketId,
            replyMessage
        };
    }

    async listApprovalRequests(actor: PolicyActorLike, statusFilter = 'PENDING') {
        await this.ensurePolicyTables();
        const isAdmin = this.isAdminRole(actor.role);
        const st = String(statusFilter || 'PENDING').toUpperCase().trim();
        const params: any[] = [];
        const where: string[] = [];

        if (st && st !== 'ALL') {
            params.push(st);
            where.push(`status = $${params.length}`);
        }
        if (!isAdmin) {
            params.push(actor.userId);
            where.push(`requester_user_id = $${params.length}`);
        }

        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const rows = await this.dataSource.query(
            `SELECT id, requester_user_id, requester_username, requester_role, requester_satker_id,
                    action_type, risk_tier, summary, user_prompt, status,
                    reviewed_by_username, review_note, created_at, reviewed_at
               FROM coserse_approval_requests
               ${whereSql}
               ORDER BY created_at DESC
               LIMIT 50`,
            params
        );
        return { status: 1, is_admin: isAdmin, items: rows || [] };
    }

    async reviewApprovalRequest(
        actor: PolicyActorLike,
        id: number,
        decision: 'APPROVED' | 'REJECTED',
        note?: string,
        clientIp?: string
    ) {
        this.assertAdmin(actor, 'meninjau tiket persetujuan aksi sensitif');
        await this.ensurePolicyTables();
        const cleanDecision = decision === 'APPROVED' ? 'APPROVED' : 'REJECTED';
        const rowsRaw = await this.dataSource.query(
            `UPDATE coserse_approval_requests
                SET status = $2,
                    reviewed_by_user_id = $3,
                    reviewed_by_username = $4,
                    review_note = $5,
                    reviewed_at = NOW()
              WHERE id = $1
              RETURNING *`,
            [id, cleanDecision, actor.userId, actor.username, String(note || '').trim() || null]
        );
        const rows = Array.isArray(rowsRaw?.[0]) ? rowsRaw[0] : rowsRaw;
        if (!rows?.length) {
            return { status: 0, message: `Tiket #${id} tidak ditemukan.` };
        }
        await this.audit.log({
            userId: actor.userId ?? undefined,
            userName: actor.username,
            action: `COSERSE_APPROVAL_${cleanDecision}`,
            entity: 'APPROVAL_REQUEST',
            entityId: String(id),
            meta: { note: note || null, requester: rows[0].requester_username, action_type: rows[0].action_type },
            ip: clientIp,
            outcome: 'SUCCESS'
        });
        return { status: 1, item: rows[0] };
    }

    async getAdminAnalytics(actor: PolicyActorLike) {
        this.assertAdmin(actor, 'melihat analitik Coserse');
        await this.ensurePolicyTables();
        const ks = await this.getKillSwitchStatus();
        const safeCount = async (sql: string): Promise<any> => {
            try {
                const r = await this.dataSource.query(sql);
                return r?.[0] || {};
            } catch {
                return {};
            }
        };

        const [approvals, learning, sessions, feedback] = await Promise.all([
            safeCount(`SELECT
                count(*) filter (where status = 'PENDING')::int AS pending,
                count(*) filter (where status = 'APPROVED')::int AS approved,
                count(*) filter (where status = 'REJECTED')::int AS rejected
                FROM coserse_approval_requests`),
            safeCount(`SELECT
                count(*) filter (where status = 'PENDING')::int AS pending,
                count(*) filter (where status = 'APPROVED')::int AS approved
                FROM coserse_learning_queue`),
            safeCount(`SELECT
                count(DISTINCT session_id)::int AS total_sessions,
                count(*)::int AS total_messages
                FROM bdb_coserse_messages
                WHERE created_at >= NOW() - INTERVAL '30 days'`),
            safeCount(`SELECT
                count(*) filter (where meta_json->>'feedback' = 'up')::int AS thumbs_up,
                count(*) filter (where meta_json->>'feedback' = 'down')::int AS thumbs_down
                FROM bdb_coserse_messages
                WHERE created_at >= NOW() - INTERVAL '30 days'`)
        ]);

        const up = Number(feedback.thumbs_up || 0);
        const down = Number(feedback.thumbs_down || 0);
        const satisfactionPct = up + down > 0 ? Math.round((up / (up + down)) * 100) : null;

        return {
            status: 1,
            kill_switch: ks,
            approvals: {
                pending: Number(approvals.pending || 0),
                approved: Number(approvals.approved || 0),
                rejected: Number(approvals.rejected || 0)
            },
            learning_queue: {
                pending: Number(learning.pending || 0),
                approved: Number(learning.approved || 0)
            },
            usage_30d: {
                total_sessions: Number(sessions.total_sessions || 0),
                total_messages: Number(sessions.total_messages || 0),
                thumbs_up: up,
                thumbs_down: down,
                satisfaction_pct: satisfactionPct
            }
        };
    }
}
