// mail.service.ts
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { SMTPClient } from 'emailjs';
import { DataSource } from 'typeorm';

type SmtpConfig = {
    user: string;
    password: string;
    host: string;
    port: number;
    ssl: boolean;
    encryption?: 'SSL' | 'STARTTLS' | 'NONE';
    from: string;
    label?: string;
};

const SMTP_KEYS = [
    'smtp_enabled',
    'smtp_host',
    'smtp_port',
    'smtp_ssl',
    'smtp_user',
    'smtp_password',
    'smtp_from',
    'smtp_fallback_enabled',
    'smtp_fallback_provider',
    'smtp_fallback_email',
    'smtp_fallback_host',
    'smtp_fallback_port',
    'smtp_fallback_encryption',
    'smtp_fallback_ssl',
    'smtp_fallback_user',
    'smtp_fallback_password',
    'smtp_fallback_from_name',
    'smtp_fallback_from_email',
    'smtp_fallback_from',
    'smtp_failover_mode'
];

@Injectable()
export class MailService {
    private readonly logger = new Logger(MailService.name);
    private settingsTableReady = false;
    constructor(private readonly dataSource: DataSource) {}

    private async ensureSettingsTable() {
        if (this.settingsTableReady) return;
        await this.dataSource.query(`
            create table if not exists bdb_system_settings (
                key text primary key,
                value text,
                updated_at timestamptz not null default now(),
                updated_by bigint references auth_users(id) on delete set null
            )`);
        this.settingsTableReady = true;
    }

    private async getDbSmtpSettings(): Promise<Record<string, string>> {
        await this.ensureSettingsTable();
        const rows = await this.dataSource.query('select key, value from bdb_system_settings where key = any($1)', [SMTP_KEYS]);
        const map: Record<string, string> = {};
        for (const r of rows) map[r.key] = r.value;
        return map;
    }

    /** Format header From sesuai RFC 5322 agar tidak ditolak SPF/DMARC oleh Zimbra Polri atau Gmail. */
    private formatFromHeader(rawFrom?: string, smtpUser?: string): string {
        const f = String(rawFrom || '').trim();
        const u = String(smtpUser || '').trim();
        if (f && f.includes('@')) return f;
        if (f && u && u.includes('@')) {
            const safeName = f.replace(/["<>]/g, '').trim();
            // Hindari nama pengirim ALL-CAPS mentah yang menaikkan skor spam Zimbra/Amavisd
            const cleanName = /^BDB[_\s]+ROBINOPS[_\s]+BARESKRIM$/i.test(safeName) ? 'CAS Bareskrim Polri' : safeName;
            return `${cleanName} <${u}>`;
        }
        if (u && u.includes('@')) return `CAS Bareskrim Polri <${u}>`;
        return f || 'noreply@bareskrim.polri.go.id';
    }

    private extractSenderDomain(fromHeader: string, smtpUser?: string): string {
        const match = String(smtpUser || fromHeader || '').match(/@([a-z0-9.-]+\.[a-z]{2,})/i);
        if (match && match[1]) {
            const d = match[1].toLowerCase();
            return d === 'polri.go.id' ? 'cas.bareskrim.polri.go.id' : d;
        }
        return 'cas.bareskrim.polri.go.id';
    }

    private buildSmtpClient(cfg: SmtpConfig): SMTPClient {
        const port = Number(cfg.port) || 465;
        const enc = String(cfg.encryption || '').toUpperCase();
        let useDirectSsl = false;
        let useStartTls = false;
        if (enc === 'NONE') {
            useDirectSsl = false;
            useStartTls = false;
        } else if (enc === 'SSL') {
            useDirectSsl = true;
            useStartTls = false;
        } else if (enc === 'STARTTLS') {
            useDirectSsl = false;
            useStartTls = true;
        } else {
            useDirectSsl = Boolean(cfg.ssl) && port !== 587;
            useStartTls = !useDirectSsl && (port === 587 || Boolean(cfg.ssl));
        }
        const ehloDomain = this.extractSenderDomain(cfg.from, cfg.user);
        return new SMTPClient({
            user: cfg.user,
            password: cfg.password,
            host: cfg.host,
            port,
            ssl: useDirectSsl,
            tls: useStartTls,
            domain: ehloDomain,
            timeout: 15000
        });
    }

    private async resolveConfigs(): Promise<{ primary: SmtpConfig | null; secondary: SmtpConfig | null; failoverMode: string }> {
        const db = await this.getDbSmtpSettings();
        const primaryExplicitlyDisabled = db.smtp_enabled === 'false';
        const primary: SmtpConfig | null =
            db.smtp_enabled === 'true' && db.smtp_host
                ? {
                      user: (db.smtp_user || '').trim(),
                      password: db.smtp_password || '',
                      host: db.smtp_host.trim(),
                      port: parseInt(db.smtp_port || '465', 10),
                      ssl: db.smtp_ssl !== 'false',
                      from: this.formatFromHeader(db.smtp_from, db.smtp_user),
                      label: 'SMTP Primer'
                  }
                : !primaryExplicitlyDisabled && process.env.EMAIL_HOST
                  ? {
                        user: (process.env.EMAIL_USER || '').trim(),
                        password: process.env.EMAIL_PASSWORD || '',
                        host: (process.env.EMAIL_HOST || 'localhost').trim(),
                        port: parseInt(process.env.EMAIL_PORT || '25', 10),
                        ssl: process.env.EMAIL_SSL === 'true',
                        from: this.formatFromHeader(process.env.EMAIL_FROM, process.env.EMAIL_USER),
                        label: 'SMTP Env'
                    }
                  : null;

        const secUser = (db.smtp_fallback_user || db.smtp_fallback_email || '').trim();
        const secFromRaw =
            db.smtp_fallback_from ||
            (db.smtp_fallback_from_name && (db.smtp_fallback_from_email || db.smtp_fallback_email)
                ? `"${db.smtp_fallback_from_name.replace(/["<>]/g, '').trim()}" <${(db.smtp_fallback_from_email || db.smtp_fallback_email).trim()}>`
                : db.smtp_fallback_from_email || db.smtp_fallback_email || '');
        const secPort = parseInt(db.smtp_fallback_port || '587', 10);
        const secEncRaw = String(db.smtp_fallback_encryption || '').toUpperCase();
        const secEnc = (['SSL', 'STARTTLS', 'NONE'].includes(secEncRaw) ? secEncRaw : db.smtp_fallback_ssl === 'true' || secPort === 465 ? 'SSL' : 'STARTTLS') as 'SSL' | 'STARTTLS' | 'NONE';

        const secondary: SmtpConfig | null =
            db.smtp_fallback_enabled === 'true' && db.smtp_fallback_host && secUser
                ? {
                      user: secUser,
                      password: db.smtp_fallback_password || '',
                      host: db.smtp_fallback_host.trim(),
                      port: secPort,
                      ssl: secEnc === 'SSL',
                      encryption: secEnc,
                      from: this.formatFromHeader(secFromRaw, secUser),
                      label: `SMTP Sekunder (${db.smtp_fallback_provider || 'CUSTOM'})`
                  }
                : null;

        const failoverMode = String(db.smtp_failover_mode || 'FAILOVER_AUTO').toUpperCase();
        return { primary, secondary, failoverMode };
    }

    /** Pisahkan Display Name pengirim otomatis (No-Reply) namun tetap memakai alamat SMTP terautentikasi agar lolos SPF/DKIM/Zimbra. */
    private resolveRoleFromHeader(baseFrom: string, smtpUser: string | undefined, subject: string, overrideName?: string): string {
        const emailMatch = String(smtpUser || '').trim().includes('@')
            ? String(smtpUser).trim()
            : (String(baseFrom || '').match(/<([^>]+@[^>]+)>/)?.[1] || (String(baseFrom || '').includes('@') ? String(baseFrom).trim() : ''));
        if (!emailMatch) return baseFrom;

        const cleanOverride = String(overrideName || '').replace(/["<>]/g, '').trim();
        if (cleanOverride) return `${cleanOverride} <${emailMatch}>`;

        const s = String(subject || '');
        if (/\b(otp|reset password|verifikasi|keamanan|sandi)\b/i.test(s)) {
            return `Keamanan CAS Bareskrim - No-Reply <${emailMatch}>`;
        }
        if (/\b(kredensial|undangan|akun)\b/i.test(s)) {
            return `Akun CAS Bareskrim - No-Reply <${emailMatch}>`;
        }
        return baseFrom;
    }

    private async dispatchWithConfig(
        cfg: SmtpConfig,
        to: string,
        subject: string,
        text: string,
        htmlContent: string,
        opts?: { senderName?: string; noReply?: boolean; replyTo?: string }
    ) {
        const sendOnce = async (c: SmtpConfig) => {
            const client = this.buildSmtpClient(c);
            const effectiveFrom = this.resolveRoleFromHeader(c.from, c.user, subject, opts?.senderName);
            const domain = this.extractSenderDomain(effectiveFrom, c.user);
            const msgId = `<${Date.now()}.${crypto.randomBytes(6).toString('hex')}@${domain}>`;
            const cleanSubject = String(subject || '').replace(/[\u2013\u2014]/g, '-');
            const isNoReply = opts?.noReply !== false;
            const msgHeaders: Record<string, any> = {
                from: effectiveFrom,
                to,
                subject: cleanSubject,
                text,
                'message-id': msgId,
                'x-mailer': 'CAS-Bareskrim-Mailer/2.1',
                attachment: [
                    {
                        data: htmlContent,
                        alternative: true
                    }
                ]
            };
            const safeReplyTo = String(opts?.replyTo || '').replace(/[\r\n<>"]/g, '').trim();
            if (safeReplyTo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeReplyTo)) {
                msgHeaders['reply-to'] = safeReplyTo;
            } else if (!isNoReply && c.user && c.user.includes('@')) {
                msgHeaders['reply-to'] = c.user;
            }
            if (isNoReply) {
                msgHeaders['auto-submitted'] = 'auto-generated';
                msgHeaders['x-auto-response-suppress'] = 'All';
            }
            const sent = await client.sendAsync(msgHeaders as any);
            this.logger.log(`Sent OK to=${to} from="${effectiveFrom}" via=${c.host}:${c.port} msgId=${sent?.header?.['message-id'] || msgId}`);
            return sent;
        };
        try {
            return await sendOnce(cfg);
        } catch (err: any) {
            const msg = String(err?.message || err || '');
            // Jaringan server Bareskrim memblokir/timeout banner STARTTLS port 587 ke smtp.gmail.com, sedangkan port 465 SSL lancar.
            if (/gmail\.com$/i.test(cfg.host) && Number(cfg.port) === 587 && /timedout|timeout|ECONNRESET|ETIMEDOUT/i.test(msg)) {
                this.logger.warn(`smtp.gmail.com:587 timeout, otomatis mencoba ulang via port 465 (SSL/TLS Implicit)...`);
                return await sendOnce({ ...cfg, port: 465, ssl: true, encryption: 'SSL' });
            }
            throw err;
        }
    }

    async sendEmail(to: string, subject: string, text: string, htmlContent: string, opts?: { senderName?: string; noReply?: boolean; replyTo?: string }) {
        const { primary, secondary, failoverMode } = await this.resolveConfigs();

        if (failoverMode === 'PARALLEL' && primary && secondary) {
            const results = await Promise.allSettled([
                this.dispatchWithConfig(primary, to, subject, text, htmlContent, opts),
                this.dispatchWithConfig(secondary, to, subject, text, htmlContent, opts)
            ]);
            const ok = results.find((r) => r.status === 'fulfilled') as PromiseFulfilledResult<any> | undefined;
            if (ok) {
                if (results[0].status === 'rejected') {
                    this.logger.warn(`PARALLEL: ${primary.label} gagal (${results[0].reason?.message || results[0].reason}), terkirim via ${secondary.label}`);
                }
                if (results[1].status === 'rejected') {
                    this.logger.warn(`PARALLEL: ${secondary.label} gagal (${results[1].reason?.message || results[1].reason}), terkirim via ${primary.label}`);
                }
                return ok.value;
            }
            const errMsg = (results[0] as PromiseRejectedResult).reason?.message || (results[1] as PromiseRejectedResult).reason?.message || 'SMTP error';
            this.logger.error(`PARALLEL SMTP gagal kirim ke ${to}: ${errMsg}`);
            throw new BadRequestException({
                message: 'Bad Request',
                errors: 'Gagal kirim email melalui SMTP Primer maupun SMTP Sekunder. Periksa kredensial di Pengaturan Sistem → Email.'
            });
        }

        const chain: SmtpConfig[] = [];
        if (failoverMode === 'PRIMARY_ONLY') {
            if (primary) chain.push(primary);
        } else if (failoverMode === 'SECONDARY_PRIMARY') {
            if (secondary) chain.push(secondary);
            if (primary) chain.push(primary);
        } else {
            // FAILOVER_AUTO / AUTO_FAILOVER
            if (primary) chain.push(primary);
            if (secondary) chain.push(secondary);
        }

        if (chain.length === 0) {
            throw new BadRequestException({
                message: 'Bad Request',
                errors: 'Belum ada konfigurasi SMTP aktif (Primer maupun Sekunder). Aktifkan salah satu di Pengaturan Sistem → Email.'
            });
        }

        let lastErrMsg = 'SMTP error';
        for (let i = 0; i < chain.length; i++) {
            const cfg = chain[i];
            try {
                const res = await this.dispatchWithConfig(cfg, to, subject, text, htmlContent, opts);
                if (i > 0) {
                    this.logger.log(`Failover sukses: ${cfg.label} (${cfg.host}:${cfg.port}) berhasil kirim ke ${to}`);
                }
                return res;
            } catch (err: any) {
                lastErrMsg = err?.message || String(err || 'SMTP error');
                this.logger.warn(`${cfg.label} (${cfg.host}:${cfg.port}) gagal kirim ke ${to}: ${lastErrMsg}`);
            }
        }

        const isAuthErr = /535|auth|credential|password/i.test(lastErrMsg);
        throw new BadRequestException({
            message: 'Bad Request',
            errors: isAuthErr
                ? 'Gagal kirim email: autentikasi server email dinas/SMTP ditolak. Perbarui kredensial SMTP atau aktifkan SMTP Sekunder (Gmail/Multi-Provider) di Pengaturan Sistem → Email.'
                : 'Gagal kirim email, koneksi server email tidak tersambung. Silakan coba lagi.'
        });
    }

    async sendTestEmail(draft: {
        host: string;
        port: string;
        ssl: string;
        encryption?: string;
        user: string;
        password?: string;
        from?: string;
        to?: string;
        use_fallback?: boolean;
    }) {
        const host = String(draft.host || '').trim();
        let password = draft.password || '';
        if (!password) {
            const stored = await this.getDbSmtpSettings();
            const isSecondaryTarget =
                Boolean(draft.use_fallback) ||
                (!!host &&
                    !!stored.smtp_fallback_host &&
                    host.toLowerCase() === stored.smtp_fallback_host.trim().toLowerCase() &&
                    host.toLowerCase() !== String(stored.smtp_host || '').trim().toLowerCase());
            password = isSecondaryTarget ? stored.smtp_fallback_password || '' : stored.smtp_password || '';
        }
        const user = String(draft.user || '').trim();
        const from = this.formatFromHeader(draft.from, user);
        const to = String(draft.to || '').trim();
        if (!host || !to) {
            throw new BadRequestException({
                message: 'Bad Request',
                errors: 'Isi SMTP Host & "Kirim Test Ke" (alamat email yang bisa Anda cek) dulu sebelum tes kirim.'
            });
        }
        const encRaw = String(draft.encryption || '').toUpperCase();
        const enc = (['SSL', 'STARTTLS', 'NONE'].includes(encRaw) ? encRaw : undefined) as 'SSL' | 'STARTTLS' | 'NONE' | undefined;
        const cfg: SmtpConfig = {
            user,
            password,
            host,
            port: parseInt(draft.port || '465', 10),
            ssl: enc ? enc === 'SSL' : String(draft.ssl ?? 'true') === 'true',
            encryption: enc,
            from
        };
        try {
            await this.dispatchWithConfig(
                cfg,
                to,
                'Uji Coba SMTP - BIG DATA BINOPS (CAS)',
                'Email ini dikirim otomatis untuk menguji konfigurasi SMTP BIG DATA BINOPS (CAS Bareskrim Polri).',
                `<div style="font-family:Arial,sans-serif;padding:20px;color:#0f172a">
                    <h2 style="margin:0 0 8px;color:#b91c1c">BIG DATA BINOPS — Uji Coba SMTP Berhasil</h2>
                    <p style="margin:0 0 12px;font-size:14px">Email ini dikirim otomatis untuk memverifikasi konektivitas & autentikasi SMTP pada sistem CAS Bareskrim Polri.</p>
                    <p style="margin:0;font-size:12px;color:#64748b">Pengirim: ${from} · Server: ${host}:${cfg.port}</p>
                 </div>`
            );
        } catch (error: any) {
            throw new BadRequestException({
                message: 'Bad Request',
                errors: 'Gagal kirim: ' + (error?.message || 'koneksi SMTP gagal -- cek host/port/SSL/kredensial.')
            });
        }
        return { to, from, host: cfg.host, port: cfg.port };
    }

    createOtpEmail(otp: string, opts?: { ttlMinutes?: number; magicLink?: string; purposeLabel?: string }): string {
        const ttl = Math.max(1, Number(opts?.ttlMinutes || 5));
        const magicLink = String(opts?.magicLink || '').trim();
        const heading = opts?.purposeLabel || 'Kode Verifikasi Keamanan (OTP)';
        const magicBlock = magicLink
            ? `
                                <div style="margin: 18px 0 10px;">
                                  <a href="${magicLink}" style="display: inline-block; background-color: #b91c1c; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 700; padding: 12px 24px; border-radius: 8px;">Atur Ulang Kata Sandi Sekarang (1-Klik)</a>
                                </div>
                                <p style="font-size: 12px; color: #64748b; margin: 0 0 14px;">Klik tombol di atas agar kode OTP terisi otomatis di CAS tanpa perlu mengetik ulang.</p>`
            : '';
        return `
                <html>
                  <body style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #0b0d12; margin: 0; padding: 0;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f5f7; padding: 36px 12px;">
                      <tr>
                        <td align="center">
                          <table width="460" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;">
                            <tr>
                              <td style="background-color: #111318; padding: 20px 28px; border-bottom: 3px solid #b91c1c; text-align: left;">
                                <div style="font-size: 11px; letter-spacing: 1.5px; color: #f59e0b; font-weight: 700; text-transform: uppercase;">BIG DATA BINOPS · BARESKRIM POLRI</div>
                                <div style="font-size: 18px; color: #ffffff; font-weight: 700; margin-top: 4px;">${heading}</div>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding: 28px; text-align: center;">
                                <p style="font-size: 14px; color: #475569; margin: 0 0 14px;">Gunakan kode 6 digit berikut untuk menyelesaikan verifikasi akun CAS Anda:</p>
                                <div style="display: inline-block; background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 14px 28px; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #b91c1c; margin: 4px 0 12px;">${otp}</div>${magicBlock}
                                <p style="font-size: 13px; color: #64748b; margin: 12px 0 18px;">Kode ini berlaku selama <strong>${ttl} menit</strong>. <strong>Jangan bagikan</strong> kode atau tautan ini kepada siapa pun termasuk pihak yang mengaku admin.</p>
                                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
                                <p style="font-size: 12px; color: #94a3b8; margin: 0 0 6px;">Jika Anda tidak merasa meminta kode ini, segera ganti password akun CAS Anda.</p>
                                <p style="font-size: 11px; color: #94a3b8; margin: 0;">Email otomatis (No-Reply) · Bantuan resmi: <a href="mailto:cas.bareskrim@polri.go.id" style="color: #64748b;">cas.bareskrim@polri.go.id</a></p>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </body>
                </html>
                `;
    }

    /** Kredensial login (dipakai user baru dari Import Massal & fitur reset password + kirim email). */
    createCredentialEmail(name: string, loginId: string, password: string): string {
        return `
                <html>
                  <body style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f5f7; margin: 0; padding: 0;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f5f7; padding: 36px 12px;">
                      <tr>
                        <td align="center">
                          <table width="460" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;">
                            <tr>
                              <td style="background-color: #111318; padding: 20px 28px; border-bottom: 3px solid #dc2626; text-align: left;">
                                <div style="font-size: 11px; letter-spacing: 1.5px; color: #f59e0b; font-weight: 700; text-transform: uppercase;">BIG DATA BINOPS · BARESKRIM POLRI</div>
                                <div style="font-size: 18px; color: #ffffff; font-weight: 700; margin-top: 4px;">Kredensial Akses Akun CAS</div>
                              </td>
                            </tr>
                            <tr>
                              <td style="padding: 26px 28px; text-align: left;">
                                <p style="font-size: 14px; color: #334155; margin: 0 0 16px;">Halo <strong>${name || 'Personel'}</strong>, berikut kredensial login akun BIG DATA BINOPS (CAS) Anda:</p>
                                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 0 0 18px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px;">
                                  <tr><td style="font-size: 12px; color: #64748b; padding: 2px 0;">Akun Login (Email / Username)</td></tr>
                                  <tr><td style="font-size: 15px; font-weight: 700; color: #0f172a; padding-bottom: 10px;">${loginId}</td></tr>
                                  <tr><td style="font-size: 12px; color: #64748b; padding: 2px 0;">Password Sementara</td></tr>
                                  <tr><td style="font-size: 20px; font-weight: 800; color: #b91c1c; letter-spacing: 1px;">${password}</td></tr>
                                </table>
                                <p style="font-size: 13px; color: #475569; margin: 0 0 10px;"><strong>Wajib segera setelah login:</strong></p>
                                <ul style="font-size: 13px; color: #475569; margin: 0 0 16px; padding-left: 18px;">
                                  <li>Segera ganti password sementara ini dengan password kuat yang unik.</li>
                                  <li>Aktifkan minimal 1 metode <strong>2FA</strong> (Passkey/Biometrik, PIN, Google Authenticator, atau Email OTP) di menu Keamanan.</li>
                                  <li>Jangan menyimpan password di browser PC kantor/bersama.</li>
                                </ul>
                                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 18px 0;">
                                <p style="font-size: 12px; color: #94a3b8; margin: 0 0 6px;">Jika Anda tidak merasa meminta ini, segera hubungi Admin Binops / Pusat Bantuan CAS Bareskrim Polri.</p>
                                <p style="font-size: 11px; color: #94a3b8; margin: 0;">Email otomatis (No-Reply) · Bantuan resmi: <a href="mailto:cas.bareskrim@polri.go.id" style="color: #64748b;">cas.bareskrim@polri.go.id</a></p>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </body>
                </html>
                `;
    }

    InviteMemberEmailTemplate(inviteUrl: string, orgName: string = 'BIG DATA BINOPS'): string {
        return `
    <html>
  <body style="font-family: Arial, sans-serif; background-color: #f4f6f8; margin: 0; padding: 0;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f6f8; padding: 40px 0;">
      <tr>
        <td align="center">
          <table width="480" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); padding: 30px;">
            <tr>
              <td style="text-align: center;">
                <h2 style="color: #333333; margin-bottom: 10px;">Undangan Bergabung ke ${orgName}</h2>
                <p style="font-size: 15px; color: #555555; margin-top: 0;">Anda diundang untuk bergabung dengan <strong>${orgName}</strong>.</p>
                <a href="${inviteUrl}" style="display: inline-block; background-color: #dc2626; color: #ffffff; text-decoration: none; font-size: 15px; font-weight: bold; padding: 12px 24px; border-radius: 6px; margin: 20px 0;">
                  Terima Undangan
                </a>
                <p style="font-size: 13px; color: #888888; margin-top: 16px;">Atau salin tautan berikut ke browser Anda:</p>
                <p style="font-size: 13px; color: #555555; word-break: break-all; margin: 8px 0;">
                  <a href="${inviteUrl}" style="color: #b91c1c;">${inviteUrl}</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `;
    }
}

