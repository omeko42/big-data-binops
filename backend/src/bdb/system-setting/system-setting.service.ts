import { ForbiddenException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service';

/** Kunci pengaturan wajib-tidaknya OTP email saat login -- berlaku utk SEMUA akun sekaligus. */
const LOGIN_OTP_KEY = 'login_email_otp_required';
/** Kunci mode maintenance -- kalau aktif, semua akun SELAIN superadmin diblokir masuk/pakai sistem. */
const MAINTENANCE_KEY = 'maintenance_mode_enabled';
const MAINTENANCE_MSG_KEY = 'maintenance_message';
const MAINTENANCE_SCHEDULED_AT_KEY = 'maintenance_scheduled_at';
const MAINTENANCE_PURGE_ON_ACTIVATE_KEY = 'maintenance_purge_on_activate';
const DEFAULT_MAINTENANCE_MSG = 'Sistem sedang dalam pemeliharaan (maintenance). Silakan coba lagi beberapa saat lagi.';
/** Kontak Pusat Bantuan -- ditampilkan di halaman login/OTP/PIN/dll biar pengguna yg terkendala auth tahu harus hubungi siapa. */
const HELP_TELP1_KEY = 'pusat_bantuan_telp1';
const HELP_TELP2_KEY = 'pusat_bantuan_telp2';
const HELP_EMAIL_KEY = 'pusat_bantuan_email';
/** Konfigurasi SMTP -- kalau smtp_enabled='true', MailService pakai nilai2 ini (bukan env EMAIL_*).
 *  Default kosong/false = perilaku lama tetap jalan (fallback ke process.env.EMAIL_*), lihat MailService. */
const SMTP_ENABLED_KEY = 'smtp_enabled';
const SMTP_HOST_KEY = 'smtp_host';
const SMTP_PORT_KEY = 'smtp_port';
const SMTP_SSL_KEY = 'smtp_ssl';
const SMTP_USER_KEY = 'smtp_user';
const SMTP_PASSWORD_KEY = 'smtp_password';
const SMTP_FROM_KEY = 'smtp_from';
/** Konfigurasi SMTP SEKUNDER / CADANGAN (Gmail, M365, Yahoo, Zoho, Domain Kustom) -- dipakai failover/override/paralel. */
const SMTP_FB_ENABLED_KEY = 'smtp_fallback_enabled';
const SMTP_FB_PROVIDER_KEY = 'smtp_fallback_provider';
const SMTP_FB_EMAIL_KEY = 'smtp_fallback_email';
const SMTP_FB_HOST_KEY = 'smtp_fallback_host';
const SMTP_FB_PORT_KEY = 'smtp_fallback_port';
const SMTP_FB_ENCRYPTION_KEY = 'smtp_fallback_encryption';
const SMTP_FB_SSL_KEY = 'smtp_fallback_ssl';
const SMTP_FB_USER_KEY = 'smtp_fallback_user';
const SMTP_FB_PASSWORD_KEY = 'smtp_fallback_password';
const SMTP_FB_FROM_NAME_KEY = 'smtp_fallback_from_name';
const SMTP_FB_FROM_EMAIL_KEY = 'smtp_fallback_from_email';
const SMTP_FB_FROM_KEY = 'smtp_fallback_from';
const SMTP_FAILOVER_MODE_KEY = 'smtp_failover_mode';

/**
 * Pengaturan sistem global (key-value), dikontrol superadmin & admin_binops.
 * Akun operator/viewer hanya mengikuti nilainya -- tidak ada toggle per-akun.
 */
@Injectable()
export class SystemSettingService {
    private ready = false;
    constructor(
        private readonly dataSource: DataSource,
        private readonly audit: AuditService
    ) {}

    private async ensureTable() {
        if (this.ready) return;
        await this.dataSource.query(`
            create table if not exists bdb_system_settings (
                key text primary key,
                value text,
                updated_at timestamptz not null default now(),
                updated_by bigint references auth_users(id) on delete set null
            )`);
        this.ready = true;
    }

    private assertSuperadmin(authUser: any) {
        const role = String(authUser?.role_bdb || '').toLowerCase();
        if (role !== 'superadmin' && role !== 'admin_binops') {
            throw new ForbiddenException('Hanya superadmin/admin binops yang dapat mengubah pengaturan ini.');
        }
    }

    /** Lebih ketat dari assertSuperadmin -- khusus mode maintenance, hanya superadmin (bukan admin_binops) yg boleh kontrol. */
    private assertSuperadminOnly(authUser: any) {
        const role = String(authUser?.role_bdb || '').toLowerCase();
        if (role !== 'superadmin') {
            throw new ForbiddenException('Hanya superadmin yang dapat mengubah mode maintenance.');
        }
    }

    async getValue(key: string): Promise<string | null> {
        await this.ensureTable();
        const rows = await this.dataSource.query('select value from bdb_system_settings where key = $1', [key]);
        return rows.length ? rows[0].value : null;
    }

    private async setValue(key: string, value: string, authUser: any) {
        await this.ensureTable();
        await this.dataSource.query(
            `insert into bdb_system_settings (key, value, updated_at, updated_by)
             values ($1, $2, now(), $3)
             on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = excluded.updated_by`,
            [key, value, authUser?.id ? Number(authUser.id) : null]
        );
    }

    /** Dipanggil AuthService.signIn() -- true berarti SEMUA akun wajib OTP email saat login. */
    async isLoginOtpRequired(): Promise<boolean> {
        return (await this.getValue(LOGIN_OTP_KEY)) === 'true';
    }

    async getLoginOtpSetting() {
        return { enabled: await this.isLoginOtpRequired() };
    }

    async setLoginOtpSetting(authUser: any, enabled: boolean) {
        this.assertSuperadmin(authUser);
        await this.setValue(LOGIN_OTP_KEY, enabled ? 'true' : 'false', authUser);
        await this.audit.log({
            user: authUser,
            action: enabled ? 'ENABLE' : 'DISABLE',
            entity: 'system_setting',
            entityId: LOGIN_OTP_KEY,
            meta: { setting: LOGIN_OTP_KEY, enabled }
        });
        return { enabled };
    }

    /** Auto-aktivasi server-side: begitu jadwal hitung mundur melewati waktu target, sistem otomatis masuk Mode Maintenance walaupun tab Superadmin sudah ditutup. */
    private async checkAndPromoteScheduledMaintenance(): Promise<{ enabled: boolean; scheduledAt: string | null }> {
        const [enabledRaw, scheduledRaw, purgeRaw] = await Promise.all([
            this.getValue(MAINTENANCE_KEY),
            this.getValue(MAINTENANCE_SCHEDULED_AT_KEY),
            this.getValue(MAINTENANCE_PURGE_ON_ACTIVATE_KEY)
        ]);
        if (enabledRaw === 'true') {
            return { enabled: true, scheduledAt: null };
        }
        if (scheduledRaw) {
            const ts = Date.parse(scheduledRaw);
            if (!Number.isNaN(ts)) {
                if (Date.now() >= ts) {
                    // Promosikan secara idempoten ke mode maintenance penuh
                    await this.setValue(MAINTENANCE_KEY, 'true', null);
                    await this.setValue(MAINTENANCE_SCHEDULED_AT_KEY, '', null);
                    let purgedSessions = 0;
                    if (purgeRaw === 'true') {
                        await this.setValue(MAINTENANCE_PURGE_ON_ACTIVATE_KEY, 'false', null);
                        const delRes: any = await this.dataSource.query(
                            `delete from auth_devices where "userId" not in (select id from auth_users where lower(coalesce(role_bdb,'')) = 'superadmin')`
                        );
                        purgedSessions = Number(delRes?.[1] ?? delRes?.rowCount ?? 0);
                    }
                    await this.audit.log({
                        user: null,
                        action: 'AUTO_ENABLE',
                        entity: 'system_setting',
                        entityId: MAINTENANCE_KEY,
                        meta: { setting: MAINTENANCE_KEY, scheduled_at: scheduledRaw, purged_sessions: purgedSessions }
                    });
                    return { enabled: true, scheduledAt: null };
                }
                return { enabled: false, scheduledAt: new Date(ts).toISOString() };
            }
        }
        return { enabled: false, scheduledAt: null };
    }

    /** true = mode maintenance aktif, SEMUA akun selain superadmin diblokir. Dipanggil AuthService.signIn() & endpoint publik status. */
    async isMaintenanceEnabled(): Promise<boolean> {
        const st = await this.checkAndPromoteScheduledMaintenance();
        return st.enabled;
    }

    /** Status publik (tanpa auth) -- dipakai halaman /maintenance & guard frontend utk cek tanpa perlu login. */
    async getPublicMaintenanceStatus() {
        const [state, messageRaw, purgeRaw] = await Promise.all([
            this.checkAndPromoteScheduledMaintenance(),
            this.getValue(MAINTENANCE_MSG_KEY),
            this.getValue(MAINTENANCE_PURGE_ON_ACTIVATE_KEY)
        ]);
        const message = messageRaw || DEFAULT_MAINTENANCE_MSG;
        const remain_seconds = state.scheduledAt ? Math.max(0, Math.ceil((Date.parse(state.scheduledAt) - Date.now()) / 1000)) : 0;
        return {
            enabled: state.enabled,
            message,
            scheduled_at: state.scheduledAt,
            remain_seconds,
            purge_sessions_on_activate: purgeRaw === 'true',
            server_now: new Date().toISOString()
        };
    }

    async setMaintenanceStatus(authUser: any, enabled: boolean, message?: string, scheduledAt?: string | null, purgeOnActivate?: boolean) {
        this.assertSuperadminOnly(authUser);
        await this.setValue(MAINTENANCE_KEY, enabled ? 'true' : 'false', authUser);
        if (message !== undefined) {
            await this.setValue(MAINTENANCE_MSG_KEY, message.trim() || DEFAULT_MAINTENANCE_MSG, authUser);
        }
        if (scheduledAt !== undefined) {
            await this.setValue(MAINTENANCE_SCHEDULED_AT_KEY, scheduledAt ? String(scheduledAt).trim() : '', authUser);
        } else if (enabled) {
            await this.setValue(MAINTENANCE_SCHEDULED_AT_KEY, '', authUser);
        }
        let purgedNow = 0;
        if (enabled && purgeOnActivate) {
            await this.setValue(MAINTENANCE_PURGE_ON_ACTIVATE_KEY, 'false', authUser);
            const delRes: any = await this.dataSource.query(
                `delete from auth_devices where "userId" not in (select id from auth_users where lower(coalesce(role_bdb,'')) = 'superadmin')`
            );
            purgedNow = Number(delRes?.[1] ?? delRes?.rowCount ?? 0);
        } else if (!enabled && scheduledAt) {
            await this.setValue(MAINTENANCE_PURGE_ON_ACTIVATE_KEY, purgeOnActivate ? 'true' : 'false', authUser);
        } else if (!enabled && !scheduledAt) {
            await this.setValue(MAINTENANCE_PURGE_ON_ACTIVATE_KEY, 'false', authUser);
        }
        await this.audit.log({
            user: authUser,
            action: enabled ? 'ENABLE' : scheduledAt ? 'SCHEDULE' : 'DISABLE',
            entity: 'system_setting',
            entityId: MAINTENANCE_KEY,
            meta: { setting: MAINTENANCE_KEY, enabled, message, scheduled_at: scheduledAt ?? null, purge_on_activate: Boolean(purgeOnActivate), purged_now: purgedNow }
        });
        return { ...(await this.getPublicMaintenanceStatus()), purged_sessions: purgedNow };
    }

    /** Pantau pengguna aktif & sesi perangkat sebelum mengaktifkan Maintenance (Superadmin-only). */
    async getMaintenanceActiveUsers(authUser: any) {
        this.assertSuperadminOnly(authUser);
        const [act5Rows, act15Rows, sessRows, recentUsers] = await Promise.all([
            this.dataSource.query(
                `select count(distinct user_id)::int as cnt from bdb_audit_log where user_id is not null and created_at >= now() - interval '5 minutes'`
            ),
            this.dataSource.query(
                `select count(distinct user_id)::int as cnt from bdb_audit_log where user_id is not null and created_at >= now() - interval '15 minutes'`
            ),
            this.dataSource.query(
                `select count(*)::int as total,
                        count(*) filter (where "userId" not in (select id from auth_users where lower(coalesce(role_bdb,'')) = 'superadmin'))::int as non_superadmin
                 from auth_devices`
            ),
            this.dataSource.query(
                `select sub.user_id, sub.name, sub.username, sub.role_bdb, sub.satker_nama, sub.last_seen_at, sub.ip_address
                 from (
                    select distinct on (a.user_id)
                           a.user_id,
                           u.name,
                           u.username,
                           u.role_bdb,
                           coalesce(s.nama_canonical, s.deskripsi, 'Nasional') as satker_nama,
                           a.created_at as last_seen_at,
                           a.ip as ip_address
                    from bdb_audit_log a
                    join auth_users u on u.id = a.user_id
                    left join bdb_satker s on s.id = u.scope_satker_id
                    where a.created_at >= now() - interval '15 minutes'
                    order by a.user_id, a.created_at desc
                 ) sub
                 order by sub.last_seen_at desc
                 limit 20`
            )
        ]);
        return {
            active_5m: Number(act5Rows?.[0]?.cnt || 0),
            active_15m: Number(act15Rows?.[0]?.cnt || 0),
            total_sessions: Number(sessRows?.[0]?.total || 0),
            non_superadmin_sessions: Number(sessRows?.[0]?.non_superadmin || 0),
            users: recentUsers || [],
            checked_at: new Date().toISOString()
        };
    }

    /** Putuskan seluruh sesi perangkat non-superadmin secara aman (akun superadmin tetap login). */
    async purgeNonSuperadminSessions(authUser: any) {
        this.assertSuperadminOnly(authUser);
        const beforeRows = await this.dataSource.query(
            `select count(*)::int as cnt from auth_devices where "userId" not in (select id from auth_users where lower(coalesce(role_bdb,'')) = 'superadmin')`
        );
        const expected = Number(beforeRows?.[0]?.cnt || 0);
        await this.dataSource.query(
            `delete from auth_devices where "userId" not in (select id from auth_users where lower(coalesce(role_bdb,'')) = 'superadmin')`
        );
        await this.audit.log({
            user: authUser,
            action: 'PURGE_SESSIONS',
            entity: 'system_setting',
            entityId: MAINTENANCE_KEY,
            meta: { purged_non_superadmin_sessions: expected }
        });
        return { purged_count: expected };
    }

    /** Publik (tanpa auth) -- dipakai footer bantuan di halaman login/OTP/PIN/TOTP/forgot-password. */
    async getPusatBantuan() {
        const [telp1, telp2, email] = await Promise.all([this.getValue(HELP_TELP1_KEY), this.getValue(HELP_TELP2_KEY), this.getValue(HELP_EMAIL_KEY)]);
        return { telp1: telp1 || '', telp2: telp2 || '', email: email || '' };
    }

    async setPusatBantuan(authUser: any, data: { telp1?: string; telp2?: string; email?: string }) {
        this.assertSuperadmin(authUser);
        if (data.telp1 !== undefined) await this.setValue(HELP_TELP1_KEY, data.telp1.trim(), authUser);
        if (data.telp2 !== undefined) await this.setValue(HELP_TELP2_KEY, data.telp2.trim(), authUser);
        if (data.email !== undefined) await this.setValue(HELP_EMAIL_KEY, data.email.trim(), authUser);
        await this.audit.log({
            user: authUser,
            action: 'UPDATE',
            entity: 'system_setting',
            entityId: 'pusat_bantuan',
            meta: data
        });
        return this.getPusatBantuan();
    }

    /** Dipakai internal MailService -- termasuk password mentah, JANGAN diekspos lewat controller apa pun. */
    async getSmtpConfigInternal() {
        const [
            enabled,
            host,
            port,
            ssl,
            user,
            password,
            from,
            fbEnabled,
            fbProvider,
            fbEmail,
            fbHost,
            fbPort,
            fbEncryption,
            fbSsl,
            fbUser,
            fbPassword,
            fbFromName,
            fbFromEmail,
            fbFrom,
            failoverMode
        ] = await Promise.all([
            this.getValue(SMTP_ENABLED_KEY),
            this.getValue(SMTP_HOST_KEY),
            this.getValue(SMTP_PORT_KEY),
            this.getValue(SMTP_SSL_KEY),
            this.getValue(SMTP_USER_KEY),
            this.getValue(SMTP_PASSWORD_KEY),
            this.getValue(SMTP_FROM_KEY),
            this.getValue(SMTP_FB_ENABLED_KEY),
            this.getValue(SMTP_FB_PROVIDER_KEY),
            this.getValue(SMTP_FB_EMAIL_KEY),
            this.getValue(SMTP_FB_HOST_KEY),
            this.getValue(SMTP_FB_PORT_KEY),
            this.getValue(SMTP_FB_ENCRYPTION_KEY),
            this.getValue(SMTP_FB_SSL_KEY),
            this.getValue(SMTP_FB_USER_KEY),
            this.getValue(SMTP_FB_PASSWORD_KEY),
            this.getValue(SMTP_FB_FROM_NAME_KEY),
            this.getValue(SMTP_FB_FROM_EMAIL_KEY),
            this.getValue(SMTP_FB_FROM_KEY),
            this.getValue(SMTP_FAILOVER_MODE_KEY)
        ]);
        const resolvedFbPort = fbPort || '587';
        const resolvedFbEnc = fbEncryption || (fbSsl === 'true' || resolvedFbPort === '465' ? 'SSL' : 'STARTTLS');
        const resolvedFbSsl = fbSsl === null ? (resolvedFbEnc === 'SSL' ? 'true' : 'false') : fbSsl;
        const resolvedMode = failoverMode || 'FAILOVER_AUTO';
        return {
            enabled: enabled === 'true',
            host: host || '',
            port: port || '',
            ssl: ssl === null ? 'true' : ssl,
            user: user || '',
            password: password || '',
            from: from || '',
            fallback_enabled: fbEnabled === 'true',
            fallback_provider: fbProvider || 'GMAIL',
            fallback_email: fbEmail || fbUser || '',
            fallback_host: fbHost || '',
            fallback_port: resolvedFbPort,
            fallback_encryption: resolvedFbEnc,
            fallback_ssl: resolvedFbSsl,
            fallback_user: fbUser || fbEmail || '',
            fallback_password: fbPassword || '',
            fallback_from_name: fbFromName || 'Notifikasi CAS Bareskrim Polri',
            fallback_from_email: fbFromEmail || fbEmail || fbUser || '',
            fallback_from: fbFrom || '',
            failover_mode: resolvedMode
        };
    }

    /** Versi utk halaman Pengaturan Sistem -- password TIDAK dikirim balik, cuma flag has_password & has_secondary_password. */
    async getSmtpConfig() {
        const cfg = await this.getSmtpConfigInternal();
        const { password, fallback_password, ...rest } = cfg;
        const hasSecPwd = !!fallback_password;
        return {
            ...rest,
            has_password: !!password,
            has_fallback_password: hasSecPwd,
            has_secondary_password: hasSecPwd,
            secondary_smtp: {
                enabled: cfg.fallback_enabled,
                provider: cfg.fallback_provider,
                email: cfg.fallback_email,
                host: cfg.fallback_host,
                port: cfg.fallback_port,
                encryption: cfg.fallback_encryption,
                ssl: cfg.fallback_ssl,
                user: cfg.fallback_user,
                from_name: cfg.fallback_from_name,
                from_email: cfg.fallback_from_email,
                failover_mode: cfg.failover_mode,
                has_password: hasSecPwd
            }
        };
    }

    async setSmtpConfig(authUser: any, data: Record<string, any>) {
        this.assertSuperadmin(authUser);
        if (data.enabled !== undefined) await this.setValue(SMTP_ENABLED_KEY, data.enabled ? 'true' : 'false', authUser);
        if (data.host !== undefined) await this.setValue(SMTP_HOST_KEY, String(data.host).trim(), authUser);
        if (data.port !== undefined) await this.setValue(SMTP_PORT_KEY, String(data.port).trim(), authUser);
        if (data.ssl !== undefined) await this.setValue(SMTP_SSL_KEY, String(data.ssl) === 'true' ? 'true' : 'false', authUser);
        if (data.user !== undefined) await this.setValue(SMTP_USER_KEY, String(data.user).trim(), authUser);
        if (data.from !== undefined) await this.setValue(SMTP_FROM_KEY, String(data.from).trim(), authUser);
        if (data.password) await this.setValue(SMTP_PASSWORD_KEY, String(data.password), authUser);

        // Dukung baik payload terstruktur `secondary_smtp` (dari halaman Pengaturan Email) maupun flat `fallback_*`
        const sec = data.secondary_smtp && typeof data.secondary_smtp === 'object' ? data.secondary_smtp : null;
        const fbEnabled = sec?.enabled !== undefined ? sec.enabled : data.fallback_enabled;
        const fbProvider = sec?.provider !== undefined ? sec.provider : data.fallback_provider;
        const fbEmail = sec?.email !== undefined ? sec.email : data.fallback_email;
        const fbHost = sec?.host !== undefined ? sec.host : data.fallback_host;
        const fbPort = sec?.port !== undefined ? sec.port : data.fallback_port;
        const fbEnc = sec?.encryption !== undefined ? sec.encryption : data.fallback_encryption;
        const fbSsl = sec?.ssl !== undefined ? sec.ssl : data.fallback_ssl;
        const fbUser = sec?.user !== undefined ? sec.user : data.fallback_user;
        const fbFromName = sec?.from_name !== undefined ? sec.from_name : data.fallback_from_name;
        const fbFromEmail = sec?.from_email !== undefined ? sec.from_email : data.fallback_from_email;
        const fbMode = sec?.failover_mode !== undefined ? sec.failover_mode : data.failover_mode;
        const fbPwd = data.secondary_password || sec?.password || data.fallback_password;

        if (fbEnabled !== undefined) await this.setValue(SMTP_FB_ENABLED_KEY, fbEnabled ? 'true' : 'false', authUser);
        if (fbProvider !== undefined) await this.setValue(SMTP_FB_PROVIDER_KEY, String(fbProvider).trim().toUpperCase(), authUser);
        if (fbEmail !== undefined) await this.setValue(SMTP_FB_EMAIL_KEY, String(fbEmail).trim(), authUser);
        if (fbHost !== undefined) await this.setValue(SMTP_FB_HOST_KEY, String(fbHost).trim(), authUser);
        if (fbPort !== undefined) await this.setValue(SMTP_FB_PORT_KEY, String(fbPort).trim(), authUser);
        if (fbEnc !== undefined) await this.setValue(SMTP_FB_ENCRYPTION_KEY, String(fbEnc).trim().toUpperCase(), authUser);
        if (fbSsl !== undefined) await this.setValue(SMTP_FB_SSL_KEY, String(fbSsl) === 'true' ? 'true' : 'false', authUser);
        if (fbUser !== undefined) await this.setValue(SMTP_FB_USER_KEY, String(fbUser).trim(), authUser);
        if (fbFromName !== undefined) await this.setValue(SMTP_FB_FROM_NAME_KEY, String(fbFromName).trim(), authUser);
        if (fbFromEmail !== undefined) await this.setValue(SMTP_FB_FROM_EMAIL_KEY, String(fbFromEmail).trim(), authUser);

        const computedFbFrom =
            data.fallback_from !== undefined
                ? String(data.fallback_from).trim()
                : fbFromName || fbFromEmail || fbEmail
                  ? fbFromName && (fbFromEmail || fbEmail)
                      ? `"${String(fbFromName).replace(/["<>]/g, '').trim()}" <${String(fbFromEmail || fbEmail).trim()}>`
                      : String(fbFromEmail || fbEmail).trim()
                  : undefined;
        if (computedFbFrom !== undefined) await this.setValue(SMTP_FB_FROM_KEY, computedFbFrom, authUser);

        if (fbMode !== undefined) {
            const normMode = String(fbMode).trim().toUpperCase();
            if (['FAILOVER_AUTO', 'AUTO_FAILOVER', 'SECONDARY_PRIMARY', 'PARALLEL', 'PRIMARY_ONLY'].includes(normMode)) {
                await this.setValue(SMTP_FAILOVER_MODE_KEY, normMode === 'AUTO_FAILOVER' ? 'FAILOVER_AUTO' : normMode, authUser);
            }
        }
        if (fbPwd) await this.setValue(SMTP_FB_PASSWORD_KEY, String(fbPwd), authUser);

        const safeSecondaryMeta = sec
            ? { ...sec, password: sec.password ? '(diubah)' : undefined }
            : undefined;

        await this.audit.log({
            user: authUser,
            action: 'UPDATE',
            entity: 'email_smtp',
            entityId: 'smtp_config',
            meta: {
                ...data,
                secondary_smtp: safeSecondaryMeta,
                password: data.password ? '(diubah)' : undefined,
                secondary_password: data.secondary_password ? '(diubah)' : undefined,
                fallback_password: data.fallback_password ? '(diubah)' : undefined
            }
        });
        return this.getSmtpConfig();
    }
}
