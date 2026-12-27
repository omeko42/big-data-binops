import { Injectable, OnModuleInit, OnModuleDestroy, UnauthorizedException, ConflictException, BadRequestException, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import * as os from 'os';
import { JwtService } from '@nestjs/jwt';
import { UserService } from './user/user.service';
import { DeviceService } from './device/device.service'; // Pastikan path sesuai
import { receivedInvitation, RefreshTokenDto, Register, RegisterTOTP, UserDto, verifyTOTP } from './user/dto/user.dto';
import * as bcrypt from 'bcrypt';
import { jwtConstants } from './constants';
import * as crypto from 'crypto';
import { generatePowCaptcha, verifyPowCaptcha } from './pow-captcha.util';
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';
import { Auth } from '@app_core/helper/service/auth.helper.service';
import { MailService } from '@app_core/helper/service/mail.service';
import { DataSource, In } from 'typeorm';
import { TableHelperService } from '@app_core/helper/service/table.helper.service';
import { User } from './user/entities/user.entity';
import { CurrentUser } from '@app_core/helper/decoration/current-user.decorator';
import { permission } from 'process';
import { Permission } from './permission/entities/permission.entity';
import { OrganisasiRole } from 'src/orgaisasi/entity/role.entity';
import { Organisasi } from 'src/orgaisasi/entity/organisasi.entity';
import { resolveOrganisasiRoleId } from './organisasi-role.util';
import { ForgotPasswordConfirmDto, ForgotPasswordRequestDto, ForgotPasswordTotpConfirmDto, ResetPasswordDto, sendOtpEmailDto } from './user/dto/updateUser.dto';
import { OrganisasiLevel } from 'src/orgaisasi/entity/level.entity';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { AuditService } from 'src/bdb/audit/audit.service';
import { SystemSettingService } from 'src/bdb/system-setting/system-setting.service';
import { resolveIpGeoLocation } from '@app_core/helper/util/client-ip.util';
@Injectable()
export class AuthService implements OnModuleInit, OnModuleDestroy {
    private tgPollerStopped = false;
    private tgPollerStarted = false;
    private tgPollerLeaseTableReady = false;
    private readonly tgPollerHolder = `${os.hostname()}-${process.pid}-${crypto.randomBytes(3).toString('hex')}`;

    constructor(
        private usersService: UserService,
        private jwtService: JwtService,
        private deviceService: DeviceService,
        private readonly auth: Auth,
        private mailService: MailService,
        private readonly dataSource: DataSource,
        private readonly tableHelper: TableHelperService,
        private readonly audit: AuditService,
        private readonly systemSetting: SystemSettingService,
        @Inject(CACHE_MANAGER) private cacheManager: Cache
    ) {}

    onModuleInit() {
        if (process.env.DISABLE_TELEGRAM_POLLER === 'true') return;
        if (!this.tgPollerStarted) {
            this.tgPollerStarted = true;
            setTimeout(() => {
                void this.runTelegramPollerLoop();
            }, 3000);
        }
    }

    onModuleDestroy() {
        this.tgPollerStopped = true;
    }

    private normalizeEmail(email?: string): string {
        return String(email || '').trim().toLowerCase();
    }

    private normalizeRequestedRole(role?: string): string {
        const value = String(role || '').trim().toLowerCase();
        return ['admin_binops', 'operator', 'viewer', 'sharese'].includes(value) ? value : 'viewer';
    }

    private normalizeBdbRole(role?: string): string {
        const value = String(role || '').trim().toLowerCase();
        return ['superadmin', 'admin_binops', 'operator', 'viewer', 'sharese'].includes(value) ? value : 'viewer';
    }

    private cleanOptionalText(value: any): string | null {
        if (value === undefined || value === null) return null;
        const text = String(value).trim();
        return text === '' ? null : text;
    }

    private securityKey(): Uint8Array {
        const secret = process.env.CAPTCHA_SECRET || 'default_secret_key';
        const keyBuffer = crypto.createHash('sha256').update(secret).digest();
        return new Uint8Array(keyBuffer);
    }

    private encryptSecurityPayload(payload: Record<string, any>): string {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-cbc', this.securityKey(), iv);
        let encrypted = cipher.update(JSON.stringify(payload), 'utf8', 'base64');
        encrypted += cipher.final('base64');
        return iv.toString('base64') + ':' + encrypted;
    }

    /** Dekripsi payload TANPA cek kedaluwarsa -- dipakai utk resend (payload lama boleh sudah expired). */
    private decryptSecurityPayloadRaw(payloadId: string): any {
        const [ivBase64, encryptedBase64] = String(payloadId || '').split(':');
        if (!ivBase64 || !encryptedBase64) {
            throw new BadRequestException({
                errors: { otp_token: ['Format token tidak valid'] }
            });
        }

        const iv = Buffer.from(ivBase64, 'base64');
        const decipher = crypto.createDecipheriv('aes-256-cbc', this.securityKey(), iv);
        let decrypted = decipher.update(encryptedBase64, 'base64', 'utf8');
        decrypted += decipher.final('utf8');
        return JSON.parse(decrypted);
    }

    private decryptSecurityPayload(payloadId: string): any {
        const payload = this.decryptSecurityPayloadRaw(payloadId);
        if (payload.expired_at && new Date(payload.expired_at) < new Date()) {
            throw new BadRequestException({
                errors: { otp_token: ['Kode sudah kedaluwarsa'] }
            });
        }

        return payload;
    }

    private resolveUserEmails(user: User, preferred?: string) {
        const emailDinas = this.normalizeEmail(user.email_polri);
        const candidates = [this.normalizeEmail((user as any).email_google), this.normalizeEmail(user.email)].filter(Boolean);
        const emailSekunder = candidates.find((em) => em !== emailDinas) || '';
        const pref = String(preferred || '').trim().toLowerCase();
        let target = emailDinas || emailSekunder;
        if (pref === 'sekunder' || pref === 'google' || pref === 'secondary') {
            target = emailSekunder || emailDinas;
        } else if (pref === 'dinas' || pref === 'polri') {
            target = emailDinas || emailSekunder;
        } else if (pref && pref.includes('@') && (pref === emailDinas || pref === emailSekunder)) {
            target = pref;
        }
        const mask = (em: string) => (em ? em.replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => a + '*'.repeat(Math.max(b.length, 3)) + c) : null);
        return {
            target,
            emailDinas: emailDinas || null,
            emailSekunder: emailSekunder || null,
            targetMasked: mask(target),
            emailDinasMasked: mask(emailDinas),
            emailSekunderMasked: mask(emailSekunder)
        };
    }

    /** OTP login mendukung Email Dinas (@polri.go.id) MAUPUN Email Sekunder/Google yang terhubung di profil akun. */
    private async sendLoginOtp(user: User, targetChoice?: string) {
        const resolved = this.resolveUserEmails(user, targetChoice);
        if (!resolved.target) {
            throw new BadRequestException({
                errors: { email: ['Belum ada alamat email (dinas @polri.go.id maupun email sekunder/Google) di akun ini. Hubungi admin untuk melengkapi.'] }
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);
        const expiredAt = new Date(Date.now() + 300 * 1000);
        const otpId = this.encryptSecurityPayload({
            action: 'login',
            user_id: Number(user.id),
            email: resolved.target,
            otp: hashedOtp,
            expired_at: expiredAt.toISOString()
        });

        const htmlContent = this.mailService.createOtpEmail(otp);
        await this.mailService.sendEmail(resolved.target, 'BIG DATA BINOPS — Kode OTP Login', `Kode OTP login CAS Anda: ${otp} (berlaku 5 menit).`, htmlContent);

        return {
            otp_id: otpId,
            requires_otp: true,
            expired_at: expiredAt.toISOString(),
            expires_at: expiredAt.toISOString(),
            resend_available_at: new Date(Date.now() + 60 * 1000).toISOString(),
            cooldown_seconds: 60,
            otp_email: resolved.target,
            otp_email_masked: resolved.targetMasked,
            email_polri_masked: resolved.emailDinasMasked,
            email_sekunder_masked: resolved.emailSekunderMasked
        };
    }

    /** Kirim ulang OTP login -- bisa pilih ganti target ke Email Dinas atau Email Sekunder/Google. */
    async resendLoginOtp(otpId: string, targetChoice?: string) {
        const payload = this.decryptSecurityPayloadRaw(otpId);
        if (payload.action !== 'login') {
            throw new BadRequestException({
                errors: { otp_token: ['Sesi OTP tidak valid'] }
            });
        }
        const user = await this.dataSource.getRepository(User).findOne({ where: { id: Number(payload.user_id) } });
        if (!user) {
            throw new BadRequestException({
                errors: { otp_token: ['Sesi OTP tidak valid'] }
            });
        }
        const allowed = [this.normalizeEmail(user.email_polri), this.normalizeEmail((user as any).email_google), this.normalizeEmail(user.email)].filter(Boolean);
        if (!allowed.includes(this.normalizeEmail(payload.email))) {
            throw new BadRequestException({
                errors: { otp_token: ['Sesi OTP tidak valid'] }
            });
        }
        return this.sendLoginOtp(user, targetChoice || payload.email);
    }

    private otpRateLimits = new Map<string, { lastSentAt: number; attempts: number; windowStart: number }>();

    private checkOtpRateLimit(key: string) {
        const now = Date.now();
        const existing = this.otpRateLimits.get(key);
        if (!existing) {
            this.otpRateLimits.set(key, { lastSentAt: now, attempts: 1, windowStart: now });
            return;
        }

        // Window 15 menit
        if (now - existing.windowStart > 15 * 60 * 1000) {
            existing.windowStart = now;
            existing.attempts = 1;
            existing.lastSentAt = now;
            return;
        }

        // Cek jeda / cooldown 60 detik (1 menit) sebelum boleh kirim ulang
        const elapsed = now - existing.lastSentAt;
        if (elapsed < 60 * 1000) {
            const waitSeconds = Math.ceil((60 * 1000 - elapsed) / 1000);
            throw new BadRequestException({
                message: `Tunggu ${waitSeconds} detik sebelum meminta kode OTP kembali.`,
                errors: { otp: [`Tunggu ${waitSeconds} detik sebelum meminta kode OTP kembali.`] }
            });
        }

        // Cek batas maksimal 3 kali percobaan pengiriman
        if (existing.attempts >= 3) {
            throw new BadRequestException({
                message: 'Batas pengiriman OTP tercapai (maksimal 3 kali). Silakan coba lagi nanti.',
                errors: { otp: ['Batas pengiriman OTP tercapai (maksimal 3 kali). Silakan coba lagi dalam 15 menit.'] }
            });
        }

        existing.attempts += 1;
        existing.lastSentAt = now;
    }

    private clearOtpRateLimit(key: string) {
        this.otpRateLimits.delete(key);
    }

    private async createSecurityOtp(user: User, action: string, targetChoice?: string) {
        const rateLimitKey = `sec_otp:${user.id}:${action}`;
        this.checkOtpRateLimit(rateLimitKey);
        const resolved = this.resolveUserEmails(user, targetChoice);
        const email = resolved.target;

        if (!email) {
            throw new BadRequestException({
                errors: { email: ['Email akun belum tersedia (dinas maupun sekunder/Google)'] }
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);
        const expiredAt = new Date(Date.now() + 300 * 1000);
        const otpId = this.encryptSecurityPayload({
            action,
            user_id: Number(user.id),
            email,
            otp: hashedOtp,
            expired_at: expiredAt.toISOString()
        });

        const htmlContent = this.mailService.createOtpEmail(otp);
        await this.mailService.sendEmail(email, 'BIG DATA BINOPS — Kode Verifikasi Keamanan (OTP)', `Kode OTP keamanan CAS Anda: ${otp} (berlaku 5 menit).`, htmlContent);

        return {
            otp_id: otpId,
            requires_otp: true,
            expired_at: expiredAt.toISOString(),
            expires_at: expiredAt.toISOString(),
            resend_available_at: new Date(Date.now() + 60 * 1000).toISOString(),
            cooldown_seconds: 60,
            sent_to: email,
            sent_to_masked: resolved.targetMasked,
            email_polri_masked: resolved.emailDinasMasked,
            email_sekunder_masked: resolved.emailSekunderMasked
        };
    }

    private async validateSecurityOtp(user: User, action: string, otpId: string, otpToken: string) {
        const payload = await this.falidationOtp(otpId, otpToken);
        if (payload instanceof Error) {
            throw new BadRequestException({
                errors: { otp_token: ['OTP belum diisi'] }
            });
        }

        const pEmail = this.normalizeEmail(payload.email);
        const allowedEmails = [
            this.normalizeEmail(user.email),
            this.normalizeEmail(user.email_polri),
            this.normalizeEmail((user as any).email_google)
        ].filter(Boolean);
        if (payload.action !== action || Number(payload.user_id) !== Number(user.id) || !allowedEmails.includes(pEmail)) {
            throw new BadRequestException({
                errors: { otp_token: ['OTP tidak sesuai untuk tindakan ini'] }
            });
        }

        this.clearOtpRateLimit(`sec_otp:${user.id}:${action}`);
        return payload;
    }

    private verifyTotpCode(token: any, secret: string | null | undefined): boolean {
        const clean = String(token || '').replace(/\s+/g, '').trim();
        if (!clean || !secret) return false;
        authenticator.options = { window: [4, 4] };
        return authenticator.check(clean, secret);
    }

    private validatePinFormat(pin: any, field = 'pin'): string {
        const value = String(pin || '').trim();
        if (!/^\d{6,8}$/.test(value)) {
            throw new BadRequestException({
                errors: { [field]: ['PIN wajib 6-8 digit angka'] }
            });
        }
        return value;
    }

    /**
     * Gerbang TERAKHIR sebelum sesi dibuat -- dipanggil setelah PIN/TOTP (kalau ada) lolos.
     * OTP email dicek dari pengaturan GLOBAL superadmin ATAU flag per-akun (email_otp_required),
     * supaya akun berisiko/terpulihkan atau yg mengaktifkan Email OTP di profil selalu wajib OTP.
     */
    private async finishLoginAfterFactors(user: User, result: any, method: string): Promise<any> {
        const globalOtpRequired = await this.systemSetting.isLoginOtpRequired();
        const resolved = this.resolveUserEmails(user);
        const perUserOtpRequired = Boolean((user as any).email_otp_required) && Boolean(resolved.target);
        if (globalOtpRequired || perUserOtpRequired) {
            const otp = await this.sendLoginOtp(user);
            return {
                requires_otp: true,
                requires_totp: false,
                requires_pin: false,
                totp_secret: false,
                access_token: '',
                refresh_token: '',
                otp_id: otp.otp_id,
                expired_at: otp.expired_at,
                otp_email: otp.otp_email,
                otp_email_masked: otp.otp_email_masked,
                email_polri_masked: otp.email_polri_masked,
                email_sekunder_masked: otp.email_sekunder_masked
            };
        }
        return this.createLoginSession(user, result, method);
    }

    private async createLoginSession(user: User, result: any, method: string, impersonatedBy?: { id: number; name: string }) {
        const compactUser: any = { id: user.id, name: user.name, username: user.username, email: user.email, role_bdb: user.role_bdb, role_name: user.role_name, organisasi_id: (user as any).organisasi_id || (user as any).organisasiId || (user as any).Organisasi?.id || 1, scope_satker_id: (user as any).scope_satker_id, scope_satker_key: (user as any).scope_satker_key };
        const clientIp = result?.clientIp ? String(result.clientIp).trim() : null;
        const geo = clientIp ? await resolveIpGeoLocation(clientIp).catch(() => null) : null;
        const device = await this.deviceService.create(
            user.id,
            result?.device?.model || 'Unknown Device',
            result?.device?.vendor || 'Unknown Token',
            result?.os?.name || 'Unknown OS',
            (result?.browser?.name || 'Browser') + (result?.browser?.version ? ` ${result.browser.version}` : ''),
            {
                ipAddress: clientIp,
                location: geo?.label || null,
                isp: geo?.isp || null,
                lat: geo?.lat ?? null,
                lon: geo?.lon ?? null
            }
        );
        const payload: any = {
            id: user.id,
            username: user.name,
            device_id: device.id,
            device_token: device.device_token,
            user: compactUser
        };
        if (impersonatedBy) payload.impersonated_by = impersonatedBy;
        const accessToken = await this.jwtService.signAsync(payload, {
            // Sesi impersonate sengaja lebih pendek (30 menit) daripada login normal (240 menit).
            expiresIn: impersonatedBy ? '30m' : '240m'
        });
        const expiresAt = new Date(Date.now() + (impersonatedBy ? 29 : 230) * 60 * 1000).toISOString();
        const refreshToken = device.refresh_token;
        // Jangan timpa histori login asli target saat cuma di-impersonate oleh superadmin.
        if (!impersonatedBy) {
            await this.usersService.markLogin(user.id, method);
            void this.notifyTelegramLoginIfNew(user, {
                deviceId: Number(device.id),
                ip: clientIp,
                location: geo?.label || null,
                isp: geo?.isp || null,
                os: result?.os?.name || 'Unknown OS',
                browser: (result?.browser?.name || 'Browser') + (result?.browser?.version ? ` ${result.browser.version}` : ''),
                method
            }).catch(() => {});
        }
        return {
            requires_otp: false,
            requires_totp: false,
            requires_pin: false,
            totp_secret: false,
            access_token: accessToken,
            refresh_token: refreshToken,
            expires_at: expiresAt,
            impersonated: !!impersonatedBy
        };
    }

    /**
     * Superadmin masuk sebagai user lain (tanpa tahu passwordnya) -- utk dukungan/investigasi.
     * Tidak boleh ke sesama superadmin, wajib keterangan (min. 10 kata), sesi lebih pendek,
     * dan setiap pemakaian tercatat penuh ke audit log (siapa impersonate siapa, kapan, alasan).
     */
    async impersonate(actorUser: any, targetUserId: number, uaResult: any, keterangan: string) {
        const actorRole = String(actorUser?.role_bdb || '').toLowerCase();
        const actorId = Number(actorUser?.id);
        if (actorRole !== 'superadmin') {
            throw new ForbiddenException('Hanya superadmin yang dapat impersonate akun lain.');
        }
        if (Number(targetUserId) === actorId) {
            throw new BadRequestException('Tidak bisa impersonate akun sendiri.');
        }
        const wordCount = String(keterangan || '').trim().split(/\s+/).filter(Boolean).length;
        if (wordCount < 10) {
            throw new BadRequestException('Keterangan/alasan impersonate wajib diisi, minimal 10 kata.');
        }

        const target = await this.usersService.findOne(String(targetUserId));
        if (!target) throw new NotFoundException('Pengguna tidak ditemukan.');
        if (String(target.role_bdb || '').toLowerCase() === 'superadmin') {
            throw new ForbiddenException('Tidak bisa impersonate akun superadmin.');
        }

        const session = await this.createLoginSession(target, uaResult, 'IMPERSONATE', { id: actorId, name: actorUser.name });

        await this.audit.log({
            userId: actorId,
            userName: actorUser.name,
            action: 'IMPERSONATE',
            entity: 'auth',
            entityId: target.id,
            meta: {
                target_user_id: target.id,
                target_name: target.name,
                target_email: target.email,
                target_role: target.role_bdb,
                keterangan: keterangan.trim()
            }
        });

        return session;
    }

    async signIn(userDto: UserDto, result: any): Promise<any> {
        if (!(await this.validateCaptcha(userDto.captcha_id, userDto.captcha))) {
            throw new BadRequestException({
                errors: { captcha: ['invalid captcha'] }
            });
        }
        const user = await this.usersService.findByLoginIdentifier(userDto.email);
        if (!user) {
            throw new BadRequestException({
                errors: { password: ['invalid credentials'] }
            });
        }

        this.usersService.assertCanPasswordLogin(user);

        // Akun terkunci karena terlalu banyak gagal login?
        const lockedMinutes = this.usersService.lockRemainingMinutes(user);
        if (lockedMinutes > 0) {
            throw new BadRequestException({
                errors: { password: [`Akun terkunci karena 3x gagal login. Coba lagi dalam ${lockedMinutes} menit.`] }
            });
        }

        if (!(await bcrypt.compare(userDto.password, user.password))) {
            const r = await this.usersService.registerFailedLogin(user);
            if (r.locked || r.remaining <= 1) {
                void this.sendTelegramSecurityAlert(Number(user.id), '⚠️ PERINGATAN KEAMANAN — Percobaan Login Gagal', [
                    `Akun: @${user.username || user.email}`,
                    `Status: ${r.locked ? `Akun dikunci ${r.minutes} menit (3× gagal)` : `Password salah (sisa ${r.remaining} percobaan)`}`,
                    `IP: ${result?.clientIp || '-'}`,
                    'Jika bukan Anda yang mencoba masuk, segera perkuat 2FA dan ganti kata sandi.'
                ]).catch(() => {});
            }
            throw new BadRequestException({
                errors: {
                    password: [r.locked ? `Password salah. Akun dikunci ${r.minutes} menit karena 3x gagal.` : `Password salah. Sisa percobaan: ${r.remaining}.`]
                }
            });
        }

        // Mode maintenance: SEMUA akun selain superadmin diblokir masuk, biar superadmin selalu bisa login utk mematikannya lagi.
        if (String(user.role_bdb || '').toLowerCase() !== 'superadmin' && (await this.systemSetting.isMaintenanceEnabled())) {
            const status = await this.systemSetting.getPublicMaintenanceStatus();
            throw new BadRequestException({
                errors: { account: [status.message] },
                data: { maintenance: true }
            });
        }

        const requiresTotp = Boolean(user.totp || user.two_factor_required);
        const requiresPin = Boolean(user.pin_required && user.security_pin_hash);
        const hasEmailOtp = Boolean((user as any).email_otp_required && this.resolveUserEmails(user).target) || (await this.systemSetting.isLoginOtpRequired());
        if (requiresPin) {
            return {
                requires_otp: false,
                requires_totp: requiresTotp,
                requires_pin: true,
                has_email_otp: hasEmailOtp,
                totp_secret: user.totp_secret ? true : false,
                access_token: '',
                refresh_token: ''
            };
        }

        if (requiresTotp) {
            return {
                requires_otp: false,
                requires_totp: true,
                requires_pin: false,
                has_email_otp: hasEmailOtp,
                totp_secret: user.totp_secret ? true : false,
                access_token: '',
                refresh_token: ''
            };
        }

        // OTP email saat login: kontrol GLOBAL milik superadmin (bdb_system_settings), bukan per-akun.
        // Kalau aktif, SEMUA akun (termasuk superadmin) wajib OTP -- kode dikirim ke email dinas Polri.
        return this.finishLoginAfterFactors(user, result, 'LOCAL');
    }

    /** Verifikasi OTP email saat login lalu buat sesi. Dipanggil setelah signIn() mengembalikan requires_otp:true. */
    async verifyLoginOtp(dto: { otp_id?: string; otp_token?: string }, result: any): Promise<any> {
        const payload = await this.falidationOtp(dto?.otp_id, dto?.otp_token);
        if (payload instanceof Error) {
            throw new BadRequestException({
                errors: { otp_token: ['OTP belum diisi'] }
            });
        }
        if (payload.action !== 'login') {
            throw new BadRequestException({
                errors: { otp_token: ['OTP tidak sesuai untuk tindakan ini'] }
            });
        }
        const user = await this.usersService.findByLoginIdentifier(payload.email);
        if (!user || Number(user.id) !== Number(payload.user_id)) {
            throw new BadRequestException({
                errors: { otp_token: ['Sesi OTP tidak valid'] }
            });
        }
        if (!this.usersService.isApprovedActive(user)) {
            throw new BadRequestException({
                errors: { account: ['akun belum aktif atau sudah dinonaktifkan'] }
            });
        }
        return this.createLoginSession(user, result, 'LOCAL_OTP');
    }

    async verifyPin(dto: any, result: any): Promise<any> {
        const user = await this.usersService.findByLoginIdentifier(dto?.email);
        if (!user) {
            throw new BadRequestException({
                errors: { pin: ['invalid credentials'] }
            });
        }

        this.usersService.assertCanPasswordLogin(user);

        // Akun terkunci karena terlalu banyak gagal (password ATAU PIN) -- endpoint ini juga re-cek
        // password, jadi tanpa pengecekan ini lockout login bisa dilewati dgn menyerang verify-pin
        // langsung alih-alih /login.
        const lockedMinutes = this.usersService.lockRemainingMinutes(user);
        if (lockedMinutes > 0) {
            throw new BadRequestException({
                errors: { pin: [`Akun terkunci karena terlalu banyak percobaan gagal. Coba lagi dalam ${lockedMinutes} menit.`] }
            });
        }

        if (!(await bcrypt.compare(dto?.password || '', user.password))) {
            const r = await this.usersService.registerFailedLogin(user);
            throw new BadRequestException({
                errors: {
                    pin: [r.locked ? `Password salah. Akun dikunci ${r.minutes} menit karena terlalu banyak percobaan gagal.` : `Password salah. Sisa percobaan: ${r.remaining}.`]
                }
            });
        }

        if (!user.pin_required || !user.security_pin_hash) {
            throw new BadRequestException({
                errors: { pin: ['PIN login belum aktif'] }
            });
        }

        const pin = this.validatePinFormat(dto?.pin);
        if (!(await bcrypt.compare(pin, user.security_pin_hash))) {
            const r = await this.usersService.registerFailedLogin(user);
            throw new BadRequestException({
                errors: {
                    pin: [r.locked ? `PIN salah. Akun dikunci ${r.minutes} menit karena terlalu banyak percobaan gagal.` : `PIN salah. Sisa percobaan: ${r.remaining}.`]
                }
            });
        }

        const requiresTotp = Boolean(user.totp || user.two_factor_required);
        if (requiresTotp) {
            const hasEmailOtp = Boolean((user as any).email_otp_required && this.resolveUserEmails(user).target) || (await this.systemSetting.isLoginOtpRequired());
            return {
                requires_otp: false,
                requires_totp: true,
                requires_pin: false,
                has_email_otp: hasEmailOtp,
                pin_session_id: this.encryptSecurityPayload({
                    action: 'pin_verified',
                    user_id: Number(user.id),
                    email: this.normalizeEmail(user.email),
                    expired_at: new Date(Date.now() + 5 * 60 * 1000).toISOString()
                }),
                totp_secret: user.totp_secret ? true : false,
                access_token: '',
                refresh_token: ''
            };
        }

        return this.finishLoginAfterFactors(user, result, 'LOCAL_PIN');
    }

    async register(dto: Register, result: any): Promise<any> {
        const primaryEmail = this.normalizeEmail(dto.email);
        const emailGoogle = this.normalizeEmail(dto.email_google) || (primaryEmail.endsWith('@gmail.com') ? primaryEmail : null);
        const emailPolri = this.normalizeEmail(dto.email_polri) || (primaryEmail.endsWith('@polri.go.id') ? primaryEmail : null);
        const candidateEmails = Array.from(new Set([primaryEmail, emailGoogle, emailPolri].filter(Boolean)));

        for (const email of candidateEmails) {
            const existingUser = await this.usersService.findByEmail(email);
            if (existingUser) {
                throw new BadRequestException({
                    errors: { email: ['email sudah digunakan'] }
                });
            }
        }
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);
        const expiredAt = new Date(Date.now() + 120 * 1000);
        const payload = {
            new_user: {
                ...dto,
                email: primaryEmail,
                email_google: emailGoogle,
                email_polri: emailPolri,
                requested_role_bdb: this.normalizeRequestedRole(dto.requested_role_bdb)
            },
            otp: hashedOtp,
            expired_at: expiredAt.toISOString()
        };
        const secret = process.env.CAPTCHA_SECRET || 'default_secret_key';
        const keyBuffer = crypto.createHash('sha256').update(secret).digest();
        const key = new Uint8Array(keyBuffer);
        const iv = crypto.randomBytes(16);

        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(JSON.stringify(payload), 'utf8', 'base64');
        encrypted += cipher.final('base64');

        const otp_id = iv.toString('base64') + ':' + encrypted;
        const htmlContent = this.mailService.createOtpEmail(otp);
        await this.mailService.sendEmail(dto.email, 'Bareskrim CAS OTP', 'otp verivication', htmlContent);
        return {
            otp_id: otp_id,
            requires_otp: true
        };
    }
    async refreshToken(refreshTokenDto: RefreshTokenDto, res: any, req: any) {
        const renew_refres_toke = await this.deviceService.ReNewRefreshToken(refreshTokenDto.refresh_token);
        const accessToken = await this.jwtService.signAsync(renew_refres_toke.payload, { expiresIn: '240m' });
        const expiresAt = new Date(Date.now() + 230 * 60 * 1000).toISOString();
        return {
            requires_otp: false,
            access_token: accessToken,
            refresh_token: renew_refres_toke.data.refresh_token,
            expires_at: expiresAt
        };
    }

    async signOut(request: Request): Promise<any> {
        const token = await this.extractTokenFromHeader(request);
        if (!token) {
            throw new UnauthorizedException('Token not found');
        }
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(token, {
                secret: jwtConstants.secret
            });
        } catch (error) {
            throw new UnauthorizedException('Invalid token');
        }
        if (!payload.device_id) {
            throw new UnauthorizedException('Device ID not found in token');
        }
        const device = await this.deviceService.remove(payload.device_id);
        return device;
    }

    private async extractTokenFromHeader(request: any): Promise<string | undefined> {
        const authHeader = request.headers.authorization;
        if (authHeader) {
            const [type, token] = authHeader.split(' ');
            return type === 'Bearer' ? token : undefined;
        }
        return undefined;
    }

    async user(@CurrentUser() authUser, currentReqIp?: string): Promise<any> {
        console.time('Total Execution');

        // Step 1: Load User + Org + Level + Role
        console.time('Step 1: Load User + Org + Level');
        const user = await this.dataSource.getRepository(User).createQueryBuilder('user').leftJoinAndSelect('user.Organisasi', 'org').leftJoinAndSelect('org.OrganisasiLevel', 'level').leftJoinAndSelect('user.OrganisasiRole', 'role').where('user.id = :id', { id: authUser.id }).getOne();
        console.timeEnd('Step 1: Load User + Org + Level');

        if (!user) throw new NotFoundException('User tidak ditemukan');

        // Step 2: Parallel Load Permission, Menu Tree, Root Levels
        console.time('Step 2: Parallel Load Permissions, Menu, Root Levels');

        const cacheKeyMenu = 'treeMenu';
        const cacheKeyRoot = 'rootLevels_Cache';

        const [levelPermissions, rolePermissions, treeMenu, rootLevels] = await Promise.all([
            this.dataSource.getRepository(Permission).createQueryBuilder('perm').innerJoin('perm.OrganisasiLevel', 'level').where('level.id = :levelId', { levelId: user.Organisasi?.OrganisasiLevel?.id }).getMany(),
            this.dataSource.getRepository(Permission).createQueryBuilder('perm').innerJoin('perm.OrganisasiRole', 'role').where('role.id = :roleId', { roleId: user.OrganisasiRole?.id }).getMany(),

            this.cacheGetOrSet.call(
                this,
                cacheKeyMenu,
                async () => {
                    return await this.dataSource.getTreeRepository(Permission).findTrees({ depth: 20 });
                },
                // 86400000
                0
            ),

            this.cacheGetOrSet.call(
                this,
                cacheKeyRoot,
                async () => {
                    return await this.dataSource.getRepository(OrganisasiLevel).find({
                        where: { level_name: In(['Mabes', 'Polda']) }
                    });
                },
                // 86400000
                0
            )
        ]);
        console.timeEnd('Step 2: Parallel Load Permissions, Menu, Root Levels');

        // Inject loaded permissions
        user.Organisasi.OrganisasiLevel.Permission = levelPermissions;
        user.OrganisasiRole.Permission = rolePermissions;

        // Step 3: Extract IDs
        console.time('Step 3: Extract Permission IDs');
        const permissionIds = rolePermissions.map(p => p.id);
        const levelPermissionIds = levelPermissions.map(p => p.id);
        console.timeEnd('Step 3: Extract Permission IDs');

        // Step 4: Filter Tree
        console.time('Step 4: Filter Tree Menu');
        function filterTree(tree: Permission[]): any[] {
            return tree
                .filter(node => permissionIds.includes(node.id) && levelPermissionIds.includes(node.id) && node.action === null && node.hide !== true)
                .map(node => {
                    let { Timestamps, ...rawNode } = node;
                    const newNode = rawNode as any;

                    newNode.label = newNode.menu ?? newNode.group;
                    newNode.items = newNode.children ? filterTree(newNode.children) : [];

                    delete newNode.children;
                    delete newNode.method;
                    delete newNode.access_route;
                    delete newNode.group;
                    delete newNode.action;
                    delete newNode.form_id;
                    delete newNode.parent_menu;

                    return newNode;
                });
        }

        const filteredTree = filterTree(treeMenu);
        console.timeEnd('Step 4: Filter Tree Menu');

        // Step 5: Clean Permissions
        console.time('Step 5: Clean Permissions');
        const cleanedPermission = rolePermissions.map(({ Timestamps, ...rest }) => rest);
        console.timeEnd('Step 5: Clean Permissions');

        // Step 6: Resolve Satker
        console.time('Step 6: Resolve Satker');
        const userPath = user.Organisasi?.OrganisasiLevel?.path ?? '';
        const matchedRoot = rootLevels.filter(root => userPath.startsWith(root.path)).sort((a, b) => b.path.length - a.path.length)[0];

        let satker = user.Organisasi?.name;
        if (matchedRoot) {
            const orgPathIds = user.Organisasi.path.split('/').filter(Boolean);
            const rootLevelPathIds = matchedRoot.path.split('/').filter(Boolean);
            const startIndex = rootLevelPathIds.length - 1;
            const resultOrgIds = orgPathIds.slice(startIndex);

            const orgs = await this.dataSource.getRepository(Organisasi).findBy({
                id: In(resultOrgIds)
            });
            satker = orgs
                .sort((a, b) => b.path.length - a.path.length)
                .map(org => org.name)
                .join(' ');
        }
        console.timeEnd('Step 6: Resolve Satker');

        await this.deviceService.ensureGeoColumns();
        const [scopeRowsMaster, policeRows, passkeyCountRows, sessionSummaryRows, auditIpRows] = await Promise.all([
            this.dataSource.query(`
                select id, satker_key, nama_satker_canonical, level, full_path
                from bdb_satker_master
                where ($1::bigint is not null and id = $1::bigint)
                   or ($2::text is not null and satker_key = $2::text)
                order by id asc
                limit 1
                `, [user.scope_satker_id ? Number(user.scope_satker_id) : null, user.scope_satker_key || null]),
            this.dataSource.query(`
                select nrp, nama, satuan, no_hp, pangkat, jabatan, email, foto, is_pns, social_media
                from trb_police
                where lower(email) = any($1::text[])
                order by id desc
                limit 1
                `, [[this.normalizeEmail(user.email), this.normalizeEmail(user.email_polri)].filter(Boolean)]),
            this.dataSource
                .query('select count(*)::int as cnt from auth_passkeys where user_id = $1', [Number(user.id)])
                .catch(() => [{ cnt: 0 }]),
            this.dataSource
                .query(
                    `select id, device_os, device_browser, ip_address, login_location, login_isp, login_lat, login_lon,
                            created_at, last_hit,
                            count(*) over()::int as total_sessions
                     from auth_devices
                     where "userId" = $1
                       and deleted_at is null
                       and (refresh_token_expired_at is null or refresh_token_expired_at > now())
                     order by coalesce(last_hit, updated_at, created_at) desc
                     limit 1`,
                    [Number(user.id)]
                )
                .catch(() => []),
            this.dataSource
                .query(
                    `select ip, action, created_at
                     from bdb_audit_log
                     where user_id = $1
                       and ip is not null
                       and ip not in ('127.0.0.1', '::1', '::ffff:127.0.0.1', '10.200.210.232', '::ffff:10.200.210.232')
                       and ip !~ '^(::ffff:)?(127\\.|10\\.200\\.210\\.|172\\.(1[6-9]|2[0-9]|3[0-1])\\.)'
                     order by case when action in ('LOGIN', 'LOGIN_OTP', 'LOGIN_PASSKEY') then 0 else 1 end, created_at desc
                     limit 1`,
                    [Number(user.id)]
                )
                .catch(() => [])
        ]);
        const passkeyCount = Number(passkeyCountRows?.[0]?.cnt || 0);
        const latestDev = sessionSummaryRows?.[0] || null;
        const latestAuditIp = auditIpRows?.[0]?.ip ? String(auditIpRows[0].ip).replace(/^::ffff:/i, '') : null;
        const activeSessionCount = Number(latestDev?.total_sessions || 0);
        const isProxyOrLocalIp = (ip?: string | null) =>
            !ip || /^(127\.|::1$|10\.200\.210\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(ip);
        const rawCurIp = currentReqIp ? String(currentReqIp).trim().replace(/^::ffff:/i, '') : null;
        const cleanCurrentIp = rawCurIp && !isProxyOrLocalIp(rawCurIp) ? rawCurIp : null;
        const devStoredIp =
            latestDev?.ip_address && !isProxyOrLocalIp(String(latestDev.ip_address))
                ? String(latestDev.ip_address)
                : null;
        const lastLoginIp = devStoredIp || latestAuditIp || cleanCurrentIp || null;

        let lastLoginLocation: string | null = devStoredIp ? latestDev?.login_location || null : null;
        let lastLoginIsp: string | null = devStoredIp ? latestDev?.login_isp || null : null;
        let lastLoginLat: number | null = devStoredIp ? (latestDev?.login_lat ?? null) : null;
        let lastLoginLon: number | null = devStoredIp ? (latestDev?.login_lon ?? null) : null;

        if (lastLoginIp && !lastLoginLocation) {
            const resolvedGeo = await resolveIpGeoLocation(lastLoginIp).catch(() => null);
            if (resolvedGeo) {
                lastLoginLocation = resolvedGeo.label;
                lastLoginIsp = resolvedGeo.isp;
                lastLoginLat = resolvedGeo.lat;
                lastLoginLon = resolvedGeo.lon;
                // Self-heal baris auth_devices sesi aktif hanya jika IP bukan localhost/proxy internal
                const targetDevId = Number(authUser?.device_id || latestDev?.id || 0);
                if (targetDevId > 0 && cleanCurrentIp && !devStoredIp) {
                    void this.dataSource
                        .query(
                            `update auth_devices
                             set ip_address = $2,
                                 login_location = $3,
                                 login_isp = $4,
                                 login_lat = $5,
                                 login_lon = $6
                             where id = $1 and "userId" = $7`,
                            [targetDevId, lastLoginIp, lastLoginLocation, lastLoginIsp, lastLoginLat, lastLoginLon, Number(user.id)]
                        )
                        .catch(() => {});
                }
            }
        }
        const currentGeo =
            cleanCurrentIp && cleanCurrentIp !== lastLoginIp
                ? await resolveIpGeoLocation(cleanCurrentIp).catch(() => null)
                : null;
        const lastLoginDevice = latestDev
            ? [latestDev.device_browser, latestDev.device_os].filter((v) => v && !/^unknown/i.test(String(v))).join(' · ') || null
            : null;
        let scopeRow = scopeRowsMaster[0];
        if (!scopeRow) {
            const bdbSatkerRows = await this.dataSource.query(`
                select id, kode as satker_key, coalesce(deskripsi, nama_singkat) as nama_satker_canonical, tipe_satker as level, coalesce(deskripsi, nama_singkat) as full_path
                from bdb_satker
                where ($1::bigint is not null and id = $1::bigint)
                   or ($2::text is not null and kode = $2::text)
                order by id asc
                limit 1
            `, [user.scope_satker_id ? Number(user.scope_satker_id) : null, user.scope_satker_key || null]);
            scopeRow = bdbSatkerRows[0];
        }
        const policeProfile = policeRows[0];
        const roleBdb = this.normalizeBdbRole(user.role_bdb);
        if (scopeRow?.nama_satker_canonical && roleBdb !== 'superadmin') {
            satker = scopeRow.nama_satker_canonical;
        }
        const scopeAccessDisplay = roleBdb === 'superadmin'
            ? 'Nasional'
            : scopeRow?.nama_satker_canonical
                ? `${scopeRow.nama_satker_canonical} dan bawahannya`
                : satker || 'Belum pilih';

        // Step 7: Transform Result
        console.time('Step 7: Transform Final Object');
        const transformUser = {
            id: user.id,
            user_name: user.name,
            name: user.name,
            email: user.email,
            email_google: user.email_google,
            email_polri: user.email_polri,
            username: user.username,
            callsign: user.username,
            login_method: user.login_method,
            local_password_enabled: user.local_password_enabled,
            role_bdb: user.role_bdb,
            requested_role_bdb: user.requested_role_bdb,
            approval_status: user.approval_status,
            status: user.status,
            scope_satker_id: user.scope_satker_id,
            scope_satker_key: user.scope_satker_key,
            scope_satker_name: roleBdb === 'superadmin' ? '-' : scopeRow?.nama_satker_canonical || null,
            scope_satker_level: roleBdb === 'superadmin' ? null : scopeRow?.level || null,
            scope_access_display: scopeAccessDisplay,
            nrp: policeProfile?.nrp || null,
            no_hp: policeProfile?.no_hp || null,
            satuan: policeProfile?.satuan || null,
            pangkat: (Number(user.id) === 1)
                ? ((!policeProfile?.pangkat || String(policeProfile.pangkat).toUpperCase() === 'KOMPOL') ? 'Briptu' : policeProfile.pangkat)
                : (policeProfile?.pangkat || null),
            jabatan: policeProfile?.jabatan || null,
            foto: user.photo_url || policeProfile?.foto || null,
            photo_url: user.photo_url || policeProfile?.foto || null,
            is_pns: Boolean(user.is_pns || policeProfile?.is_pns),
            social_media: user.social_media || policeProfile?.social_media || {},
            two_factor_required: user.two_factor_required,
            email_otp_required: (await this.systemSetting.isLoginOtpRequired()) || Boolean(user.email_otp_required),
            email_otp_user_enabled: Boolean(user.email_otp_required),
            totp_enabled: Boolean(user.totp_secret || user.totp),
            pin_required: Boolean(user.pin_required),
            passkey_count: passkeyCount,
            has_any_2fa: Boolean(user.totp_secret || user.totp || user.pin_required || user.email_otp_required || passkeyCount > 0),
            last_login_at: user.last_login_at || latestDev?.created_at || null,
            last_login_method: user.last_login_method || 'PASSWORD',
            last_login_ip: lastLoginIp,
            last_login_location: lastLoginLocation,
            last_login_isp: lastLoginIsp,
            last_login_lat: lastLoginLat,
            last_login_lon: lastLoginLon,
            last_login_device: lastLoginDevice,
            current_ip: cleanCurrentIp || lastLoginIp,
            current_location: currentGeo?.label || lastLoginLocation,
            active_session_count: activeSessionCount,
            satker: satker,
            Organisasi: user.Organisasi,
            role: {
                role_name: user.OrganisasiRole.role_name,
                role_bdb: user.role_bdb,
                menu: filteredTree,
                permission: cleanedPermission
            }
        };
        console.timeEnd('Step 7: Transform Final Object');

        console.timeEnd('Total Execution');
        return transformUser;
    }

    // Fungsi generic untuk cache get/set dengan TTL
    async cacheGetOrSet<T>(key: string, fetcher: () => Promise<T>, ttl: number): Promise<T> {
        const cached = await this.cacheManager.get<T>(key);
        if (cached !== undefined && cached !== null) {
            return cached;
        }
        const freshData = await fetcher();
        await this.cacheManager.set(key, freshData, ttl); // TTL dalam detik (sesuaikan kalau cacheManager-mu expect ms)
        return freshData;
    }

    async verifyOtp(action: string, otp_id: string, otp_token: string): Promise<any> {
        if (action === 'registration') {
            const payload = await this.falidationOtp(otp_id, otp_token);
            const queryRunner = this.dataSource.createQueryRunner();
            await queryRunner.connect();
            await queryRunner.startTransaction();
            try {
                const existingdata = await queryRunner.manager.findOne(User, {
                    where: { email: payload.new_user.email }
                });
                if (existingdata) {
                    throw new BadRequestException({
                        errors: { otp_token: ['Email sudah digunakan'] }
                    });
                }
                if (payload.new_user.password !== payload.new_user.password_confirmation) {
                    throw new BadRequestException({
                        message: 'Bad Request',
                        errors: {
                            password: ['Password confirmation does not match password']
                        }
                    });
                }
                const hashedPassword = await bcrypt.hash(payload.new_user.password, 10);
                // role_bdb SELALU 'viewer' di titik ini (baru disetel jadi role sungguhan saat
                // admin approve lewat UserService.reviewApproval()) -- organisasiRoleId (legacy)
                // WAJIB ikut cari id "viewer", JANGAN hardcode id manapun (lihat organisasi-role.util.ts
                // utk riwayat bug fatal: hardcode id 1/"superadmin" di sini bikin user yg baru
                // registrasi mandiri, begitu diapprove admin dgn role apa pun, tetap kebagian akses
                // menu penuh spt superadmin krn field ini tak pernah disentuh ulang).
                const viewerRoleId = await resolveOrganisasiRoleId(this.dataSource, 'viewer');
                const newData = queryRunner.manager.create(User, {
                    name: payload.new_user.name,
                    email: payload.new_user.email,
                    email_google: payload.new_user.email_google || null,
                    email_polri: payload.new_user.email_polri || null,
                    password: hashedPassword,
                    login_method: 'HYBRID',
                    local_password_enabled: true,
                    role_name: 'viewer',
                    role_bdb: 'viewer',
                    requested_role_bdb: this.normalizeRequestedRole(payload.new_user.requested_role_bdb),
                    requested_scope_satker_id: payload.new_user.requested_scope_satker_id || null,
                    requested_scope_satker_key: payload.new_user.requested_scope_satker_key || null,
                    approval_status: 'PENDING_APPROVAL',
                    status: 'PENDING_APPROVAL',
                    two_factor_required: false,
                    email_otp_required: true,
                    totp: false,
                    otp: false,
                    Organisasi: { id: 1 },
                    ...(viewerRoleId != null ? { OrganisasiRole: { id: viewerRoleId } } : {}),
                    Police: {
                        nrp: payload.new_user.nrp,
                        nama: payload.new_user.nama,
                        jenis_kelamin: payload.new_user.jenis_kelamin,
                        pangkat: payload.new_user.pangkat,
                        jabatan: payload.new_user.jabatan,
                        satuan: payload.new_user.satuan,
                        no_hp: payload.new_user.no_hp,
                        email: payload.new_user.email
                    }
                });

                await queryRunner.manager.save(newData);
                await queryRunner.commitTransaction();
                return newData;
            } catch (error) {
                await queryRunner.rollbackTransaction();
                throw error;
            } finally {
                await queryRunner.release();
            }
        }
    }

    async captcha(): Promise<any> {
        // Captcha proof-of-work (self-hosted, tanpa Google & tanpa gambar):
        // user cukup klik "I'm not a robot", browser menghitung nonce PoW.
        return generatePowCaptcha();
    }

    async validateCaptcha(captchaId: string, userInput: string): Promise<boolean> {
        // userInput = nonce hasil proof-of-work dari browser
        return verifyPowCaptcha(captchaId, userInput);
    }
    async TotpRegistration(registerTotp: RegisterTOTP): Promise<any> {
        const secret = authenticator.generateSecret();
        const service = process.env.APP_NAME || 'Bareskrim-CAS';

        const user = await this.usersService.findByLoginIdentifier(registerTotp.email);
        if (!user) {
            throw new BadRequestException({
                message: 'Akun tidak ditemukan atau sesi login telah berakhir',
                errors: { password: ['invalid credentials'] }
            });
        }
        this.usersService.assertCanPasswordLogin(user);
        if (!(await bcrypt.compare(registerTotp.password, user.password))) {
            throw new BadRequestException({
                message: 'Password salah',
                errors: { password: ['invalid credentials'] }
            });
        }
        if (user.pin_required && user.security_pin_hash) {
            let pinSession: any;
            try {
                pinSession = this.decryptSecurityPayload((registerTotp as any).pin_session_id);
            } catch {
                throw new BadRequestException({
                    message: 'PIN belum diverifikasi',
                    errors: { pin: ['PIN belum diverifikasi'] }
                });
            }
            if (pinSession.action !== 'pin_verified' || Number(pinSession.user_id) !== Number(user.id) || this.normalizeEmail(pinSession.email) !== this.normalizeEmail(user.email)) {
                throw new BadRequestException({
                    message: 'Sesi verifikasi PIN tidak valid',
                    errors: { pin: ['PIN belum diverifikasi'] }
                });
            }
        }
        const label = user.email_polri || user.email || user.username || registerTotp.email;
        const otpAuthUrl = authenticator.keyuri(label, service, secret);
        const qrCodeImage = await QRCode.toDataURL(otpAuthUrl);
        user.totp_secret = secret;
        await this.usersService.save(user);
        return { totp_image: qrCodeImage };
    }

    async TotpValidation(verifyTotp: verifyTOTP, result: any): Promise<any> {
        const user = await this.usersService.findByLoginIdentifier(verifyTotp.email);
        if (!user) {
            throw new BadRequestException({
                message: 'Akun tidak ditemukan atau sesi login telah berakhir',
                errors: { password: ['invalid credentials'] }
            });
        }
        this.usersService.assertCanPasswordLogin(user);
        if (!(await bcrypt.compare(verifyTotp.password, user.password))) {
            throw new BadRequestException({
                message: 'Password salah',
                errors: { password: ['invalid credentials'] }
            });
        }
        if (user.pin_required && user.security_pin_hash) {
            let pinSession: any;
            try {
                pinSession = this.decryptSecurityPayload((verifyTotp as any).pin_session_id);
            } catch {
                throw new BadRequestException({
                    message: 'PIN belum diverifikasi',
                    errors: { pin: ['PIN belum diverifikasi'] }
                });
            }
            if (pinSession.action !== 'pin_verified' || Number(pinSession.user_id) !== Number(user.id) || this.normalizeEmail(pinSession.email) !== this.normalizeEmail(user.email)) {
                throw new BadRequestException({
                    message: 'Sesi verifikasi PIN tidak valid',
                    errors: { pin: ['PIN belum diverifikasi'] }
                });
            }
        }
        if (!user.totp_secret) {
            throw new BadRequestException({
                message: 'Aplikasi Authenticator belum dikonfigurasi pada akun ini',
                errors: { totp_token: ['Aplikasi Authenticator belum dikonfigurasi pada akun ini'] }
            });
        }
        if (!verifyTotp.totp_token) {
            throw new BadRequestException({
                message: 'Masukkan 6 digit kode authenticator',
                errors: { totp_token: ['Masukkan 6 digit kode authenticator'] }
            });
        }
        const isValid = this.verifyTotpCode(verifyTotp.totp_token, user.totp_secret);
        if (!isValid) {
            throw new BadRequestException({
                message: 'Kode authenticator salah atau telah kedaluwarsa',
                errors: { totp_token: ['Kode authenticator salah atau telah kedaluwarsa'] }
            });
        }
        return this.finishLoginAfterFactors(user, result, 'LOCAL_TOTP');
    }

    async receivedInvitation(dto: receivedInvitation): Promise<any> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        const userEmail = `${dto.nrp}@polri.go.id`;
        const user = await queryRunner.manager.getRepository(User).createQueryBuilder('user').addSelect('user.password').leftJoinAndSelect('user.OrganisasiRole', 'OrganisasiRole').where('user.email = :email', { email: userEmail }).getOne();

        const role = await queryRunner.manager.findOneOrFail(OrganisasiRole, {
            where: { invitation_code: dto.role_code }
        });
        // role_bdb (kolom asli BDB) WAJIB ikut disamakan dgn OrganisasiRole yg diundang --
        // sebelumnya cuma OrganisasiRole yg diisi, role_bdb tak pernah disentuh. Dibatasi CHECK
        // constraint ke 4 role baku (auth_users_role_bdb_check) -- role CUSTOM sengaja tak dipaksa
        // isi (bakal gagal krn constraint), biarkan default apa adanya.
        const BAKU_ROLES = ['superadmin', 'admin_binops', 'operator', 'viewer', 'sharese'];
        const roleBdbForInvite = BAKU_ROLES.includes(String(role.role_name || '').trim().toLowerCase()) ? String(role.role_name).trim().toLowerCase() : undefined;
        try {
            await queryRunner.startTransaction();

            if (user) {
                if (user.invitation_code === dto.inv_code && role.id === user.OrganisasiRole.id) {
                    await this.falidationOtp(dto.otp_id, dto.otp_token);
                    const updatedUser = queryRunner.manager.merge(User, user, {
                        password: user.password ? user.password : await bcrypt.hash(dto.password, 10),
                        status: 'active'
                    });
                    console.log(updatedUser);

                    await queryRunner.manager.save(updatedUser);
                } else if (user.invitation_code != dto.inv_code) {
                    await this.falidationOtp(dto.otp_id, dto.otp_token);
                    const updatedUser = queryRunner.manager.merge(User, user, {
                        password: user.password ? user.password : await bcrypt.hash(dto.password, 10),
                        OrganisasiRole: { id: role.id },
                        Organisasi: { id: role.organisasi_id },
                        ...(roleBdbForInvite ? { role_bdb: roleBdbForInvite, role_name: roleBdbForInvite, requested_role_bdb: roleBdbForInvite } : {}),
                        status: 'waiting approval'
                    });
                    await queryRunner.manager.save(updatedUser);
                } else {
                    await this.falidationOtp(dto.otp_id, dto.otp_token);
                    const updatedUser = queryRunner.manager.merge(User, user, {
                        password: user.password ? user.password : await bcrypt.hash(dto.password, 10),
                        status: 'active'
                    });
                    await queryRunner.manager.save(updatedUser);
                }
            } else {
                await this.falidationOtp(dto.otp_id, dto.otp_token);
                const newUser = queryRunner.manager.create(User, {
                    email: userEmail,
                    OrganisasiRole: { id: role.id },
                    Organisasi: { id: role.organisasi_id },
                    ...(roleBdbForInvite ? { role_bdb: roleBdbForInvite, role_name: roleBdbForInvite, requested_role_bdb: roleBdbForInvite } : {}),
                    password: await bcrypt.hash(dto.password, 10),
                    status: 'waiting approval'
                });
                await queryRunner.manager.save(newUser);
            }

            await queryRunner.commitTransaction();

            return 'Email berhasil dikirim';
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
    async sendOtp(dto: sendOtpEmailDto) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);
        const expiredAt = new Date(Date.now() + 120 * 1000);
        const payload = {
            otp: hashedOtp,
            expired_at: expiredAt.toISOString()
        };
        const secret = process.env.CAPTCHA_SECRET || 'default_secret_key';
        const keyBuffer = crypto.createHash('sha256').update(secret).digest();
        const key = new Uint8Array(keyBuffer);
        const iv = crypto.randomBytes(16);

        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(JSON.stringify(payload), 'utf8', 'base64');
        encrypted += cipher.final('base64');

        const otp_id = iv.toString('base64') + ':' + encrypted;
        const htmlContent = this.mailService.createOtpEmail(otp);

        await this.mailService.sendEmail(dto.email, 'Bareskrim CAS OTP', 'otp verivication', htmlContent);
        return {
            otp_id: otp_id,
            requires_otp: true
        };
    }

    async updateProfile(authUser: User, dto: any) {
        const userRepository = this.dataSource.getRepository(User);
        const user = await userRepository.findOne({ where: { id: Number(authUser.id) } });
        if (!user) throw new NotFoundException('User tidak ditemukan');

        const emailGoogle = this.cleanOptionalText(dto?.email_google);
        const emailPolri = this.cleanOptionalText(dto?.email_polri);
        const emailCandidates = [emailGoogle, emailPolri].map(email => this.normalizeEmail(email)).filter(Boolean);

        if (emailCandidates.length) {
            const conflictRows = await this.dataSource.query(
                `
                select id
                from auth_users
                where id <> $1
                  and (
                    lower(email) = any($2::text[])
                    or lower(coalesce(email_google, '')) = any($2::text[])
                    or lower(coalesce(email_polri, '')) = any($2::text[])
                  )
                limit 1
                `,
                [Number(user.id), emailCandidates]
            );

            if (conflictRows.length) {
                throw new ConflictException({
                    errors: { email: ['Email sudah digunakan akun lain'] }
                });
            }
        }

        const updateData: Record<string, any> = {};
        if (Object.prototype.hasOwnProperty.call(dto || {}, 'name')) updateData.name = this.cleanOptionalText(dto.name) || user.name;
        if (Object.prototype.hasOwnProperty.call(dto || {}, 'email_google')) updateData.email_google = emailGoogle;
        if (Object.prototype.hasOwnProperty.call(dto || {}, 'email_polri')) updateData.email_polri = emailPolri;

        if (Object.keys(updateData).length) {
            await userRepository.update(Number(user.id), updateData);
        }

        const nrp = this.cleanOptionalText(dto?.nrp || dto?.nip || dto?.nrp_nip);
        const noHp = this.cleanOptionalText(dto?.no_hp || dto?.phone || dto?.no_handphone);
        const profileName = this.cleanOptionalText(dto?.name || user.name);
        if (nrp || noHp || profileName) {
            const existingRows = await this.dataSource.query(
                `
                select id
                from trb_police
                where lower(email) = $1
                order by id desc
                limit 1
                `,
                [this.normalizeEmail(user.email)]
            );

            if (existingRows[0]?.id) {
                await this.dataSource.query(
                    `
                    update trb_police
                    set
                        nrp = coalesce($2, nrp),
                        nama = coalesce($3, nama),
                        no_hp = coalesce($4, no_hp),
                        email = $5,
                        updated_at = now()
                    where id = $1
                    `,
                    [existingRows[0].id, nrp, profileName, noHp, this.normalizeEmail(user.email)]
                );
            } else {
                await this.dataSource.query(
                    `
                    insert into trb_police (
                        nrp,
                        nama,
                        jenis_kelamin,
                        pangkat,
                        jabatan,
                        satuan,
                        no_hp,
                        email,
                        created_at,
                        updated_at
                    )
                    values ($1, $2, 'l', '-', '-', '-', $3, $4, now(), now())
                    `,
                    [nrp, profileName, noHp, this.normalizeEmail(user.email)]
                );
            }
        }

        return this.user({ id: user.id });
    }

    async updateProfilePrimaryEmail(authUser: User, dto: any) {
        const userRepository = this.dataSource.getRepository(User);
        const user = await userRepository.findOne({ where: { id: Number(authUser.id) } });
        if (!user) throw new NotFoundException('User tidak ditemukan');

        const field = String(dto?.field || '').trim();
        if (!['email_google', 'email_polri'].includes(field)) {
            throw new BadRequestException({
                errors: { field: ['Pilihan email tidak valid'] }
            });
        }

        const targetEmail = this.normalizeEmail(field === 'email_google' ? user.email_google : user.email_polri);
        const currentEmail = this.normalizeEmail(user.email);
        if (!targetEmail) {
            throw new BadRequestException({
                errors: { field: ['Email belum diisi'] }
            });
        }

        if (targetEmail === currentEmail) {
            return this.user({ id: user.id });
        }

        await this.validateSecurityOtp(user, 'set_primary_email', dto?.otp_id, dto?.otp_token);

        const conflicts = await this.dataSource.query(
            `
            select id
            from auth_users
            where id <> $1
              and (
                lower(email) = $2
                or lower(coalesce(email_google, '')) = $2
                or lower(coalesce(email_polri, '')) = $2
              )
            limit 1
            `,
            [Number(user.id), targetEmail]
        );
        if (conflicts.length) {
            throw new ConflictException({
                errors: { email: ['Email sudah digunakan akun lain'] }
            });
        }

        const updateData: Record<string, any> = { email: targetEmail };
        if (field === 'email_google') updateData.email_google = targetEmail;
        if (field === 'email_polri') updateData.email_polri = targetEmail;
        if (currentEmail.endsWith('@gmail.com') && field !== 'email_google' && !user.email_google) {
            updateData.email_google = currentEmail;
        }
        if (currentEmail.endsWith('@polri.go.id') && field !== 'email_polri' && !user.email_polri) {
            updateData.email_polri = currentEmail;
        }

        await userRepository.update(Number(user.id), updateData);
        await this.dataSource.query(
            `
            update trb_police
            set email = $2,
                updated_at = now()
            where lower(email) = $1
            `,
            [currentEmail, targetEmail]
        );

        return this.user({ id: user.id });
    }

    async requestProfileSecurityOtp(authUser: User, dto: any) {
        const action = String(dto?.action || '').trim();
        const allowedActions = ['set_primary_email', 'disable_totp', 'enable_totp', 'enable_pin', 'change_pin', 'disable_pin', 'enable_email_otp', 'disable_email_otp', 'self_deactivate', 'change_password', 'override_password'];
        if (!allowedActions.includes(action)) {
            throw new BadRequestException({
                errors: { action: ['Aksi keamanan tidak valid'] }
            });
        }

        const userRepository = this.dataSource.getRepository(User);
        const user = await userRepository
            .createQueryBuilder('user')
            .addSelect('user.password')
            .where('user.id = :id', { id: Number(authUser.id) })
            .getOne();
        if (!user) throw new NotFoundException('User tidak ditemukan');

        // Validasi password akun terlebih dahulu jika dikirimkan atau aksi aktivasi (mencegah OTP terbuang jika salah password)
        if (dto?.password || ['enable_email_otp', 'enable_pin', 'change_pin'].includes(action)) {
            if (!dto?.password) {
                throw new BadRequestException({
                    errors: { password: ['Silakan masukkan password akun Anda terlebih dahulu'] }
                });
            }
            if (!user.password) {
                throw new BadRequestException({
                    errors: { password: ['Akun ini belum memiliki password lokal'] }
                });
            }
            const isMatch = await bcrypt.compare(String(dto.password), String(user.password));
            if (!isMatch) {
                throw new BadRequestException({
                    errors: { password: ['Password akun salah. Silakan periksa kembali password Anda.'] }
                });
            }
        }

        return this.createSecurityOtp(user, action, dto?.target_email);
    }

    async createProfileTotpSetup(authUser: User, dto: any) {
        const userRepository = this.dataSource.getRepository(User);
        const user = await userRepository
            .createQueryBuilder('user')
            .addSelect('user.password')
            .where('user.id = :id', { id: Number(authUser.id) })
            .getOne();
        if (!user) throw new NotFoundException('User tidak ditemukan');

        if (!dto?.password) {
            throw new BadRequestException({
                errors: { password: ['Silakan masukkan password akun Anda untuk melanjutkan'] }
            });
        }
        if (!user.password) {
            throw new BadRequestException({
                errors: { password: ['Akun ini belum memiliki password lokal'] }
            });
        }
        const isMatch = await bcrypt.compare(String(dto.password), String(user.password));
        if (!isMatch) {
            throw new BadRequestException({
                errors: { password: ['Password akun salah. Silakan periksa kembali password Anda.'] }
            });
        }

        const mode = String(dto?.mode || '').trim().toLowerCase();
        const action = mode === 'reset' ? 'reset_totp' : 'enable_totp';
        const secret = authenticator.generateSecret();
        const service = process.env.APP_NAME || 'BIG DATA BINOPS';
        const email = this.normalizeEmail(user.email_polri || user.email);
        const otpAuthUrl = authenticator.keyuri(email, service, secret);
        const qrCodeImage = await QRCode.toDataURL(otpAuthUrl);
        const expiredAt = new Date(Date.now() + 15 * 60 * 1000);
        const setupId = this.encryptSecurityPayload({
            action,
            user_id: Number(user.id),
            email,
            secret,
            expired_at: expiredAt.toISOString()
        });

        return {
            setup_id: setupId,
            secret,
            totp_image: qrCodeImage,
            expired_at: expiredAt.toISOString()
        };
    }

    private clearUserSecurityRateLimits(userId: number | string) {
        const id = Number(userId);
        const actions = ['set_primary_email', 'disable_totp', 'enable_totp', 'reset_totp', 'enable_pin', 'change_pin', 'disable_pin', 'enable_email_otp', 'disable_email_otp'];
        for (const act of actions) {
            this.clearOtpRateLimit(`sec_otp:${id}:${act}`);
        }
    }

    async updateProfileTotp(authUser: User, dto: any) {
        const userRepository = this.dataSource.getRepository(User);
        const user = await userRepository
            .createQueryBuilder('user')
            .addSelect('user.password')
            .addSelect('user.totp_secret')
            .addSelect('user.security_pin_hash')
            .where('user.id = :id', { id: Number(authUser.id) })
            .getOne();
        if (!user) throw new NotFoundException('User tidak ditemukan');

        const enabled = Boolean(dto?.enabled);
        if (enabled) {
            const setupPayload = this.decryptSecurityPayload(dto?.setup_id);
            const action = setupPayload.action;
            if (!['enable_totp', 'reset_totp'].includes(action) || Number(setupPayload.user_id) !== Number(user.id)) {
                throw new BadRequestException({
                    errors: { totp_token: ['Setup authenticator tidak valid atau telah kedaluwarsa'] }
                });
            }

            if (!dto?.totp_token || !this.verifyTotpCode(dto.totp_token, setupPayload.secret)) {
                throw new BadRequestException({
                    errors: { totp_token: ['Kode authenticator (6 digit) tidak valid atau salah'] }
                });
            }

            await userRepository.update(Number(user.id), {
                totp_secret: setupPayload.secret,
                totp: true,
                two_factor_required: true
            });
            this.clearUserSecurityRateLimits(user.id);
            return this.user({ id: user.id });
        }

        // Disable TOTP: allow verification with TOTP token, Password, or PIN
        let verified = false;
        if (dto?.totp_token && user.totp_secret && this.verifyTotpCode(dto.totp_token, user.totp_secret)) {
            verified = true;
        } else if (dto?.password && user.password && (await bcrypt.compare(String(dto.password), String(user.password)))) {
            verified = true;
        } else if (dto?.pin && user.security_pin_hash && (await bcrypt.compare(String(dto.pin), String(user.security_pin_hash)))) {
            verified = true;
        } else if (dto?.otp_id && dto?.otp_token) {
            await this.validateSecurityOtp(user, 'disable_totp', dto.otp_id, dto.otp_token);
            verified = true;
        }

        if (!verified) {
            throw new BadRequestException({
                errors: { totp_token: ['Verifikasi gagal: Masukkan kode Authenticator yang benar atau Password akun Anda'] }
            });
        }

        await userRepository.update(Number(user.id), {
            totp_secret: null,
            totp: false,
            two_factor_required: false
        });
        this.clearUserSecurityRateLimits(user.id);
        return this.user({ id: user.id });
    }

    async updateProfileEmailOtp(authUser: User, dto: any) {
        const userRepository = this.dataSource.getRepository(User);
        const user = await userRepository
            .createQueryBuilder('user')
            .addSelect('user.password')
            .addSelect('user.totp_secret')
            .addSelect('user.security_pin_hash')
            .where('user.id = :id', { id: Number(authUser.id) })
            .getOne();
        if (!user) throw new NotFoundException('User tidak ditemukan');

        const enabled = Boolean(dto?.enabled);
        const action = enabled ? 'enable_email_otp' : 'disable_email_otp';

        if (enabled) {
            await this.validateSecurityOtp(user, action, dto?.otp_id, dto?.otp_token);
        } else {
            let verified = false;
            if (dto?.password && user.password && (await bcrypt.compare(String(dto.password), String(user.password)))) {
                verified = true;
            } else if (dto?.totp_token && user.totp_secret && this.verifyTotpCode(dto.totp_token, user.totp_secret)) {
                verified = true;
            } else if (dto?.pin && user.security_pin_hash && (await bcrypt.compare(String(dto.pin), String(user.security_pin_hash)))) {
                verified = true;
            } else if (dto?.otp_id && dto?.otp_token) {
                await this.validateSecurityOtp(user, action, dto.otp_id, dto.otp_token);
                verified = true;
            }
            if (!verified) {
                throw new BadRequestException({
                    errors: { password: ['Verifikasi keamanan diperlukan untuk menonaktifkan fitur ini'] }
                });
            }
        }

        await userRepository.update(Number(user.id), {
            email_otp_required: enabled
        });

        if (['superadmin', 'admin_binops'].includes(String(user.role_bdb).toLowerCase()) && dto?.apply_global) {
            await this.systemSetting.setLoginOtpSetting(authUser, enabled);
        }

        this.clearUserSecurityRateLimits(user.id);
        return this.user({ id: user.id });
    }

    async updateProfilePin(authUser: User, dto: any) {
        const userRepository = this.dataSource.getRepository(User);
        const user = await userRepository
            .createQueryBuilder('user')
            .addSelect('user.password')
            .addSelect('user.totp_secret')
            .addSelect('user.security_pin_hash')
            .where('user.id = :id', { id: Number(authUser.id) })
            .getOne();
        if (!user) throw new NotFoundException('User tidak ditemukan');

        const enabled = Boolean(dto?.enabled);
        const action = String(dto?.action || (enabled ? (user.pin_required ? 'change_pin' : 'enable_pin') : 'disable_pin'));

        if (enabled) {
            const pin = this.validatePinFormat(dto?.pin);
            const pinConfirmation = this.validatePinFormat(dto?.pin_confirmation || dto?.pin, 'pin_confirmation');
            if (pin !== pinConfirmation) {
                throw new BadRequestException({
                    errors: { pin_confirmation: ['Konfirmasi PIN belum sama'] }
                });
            }

            let verified = false;
            if (dto?.otp_id && dto?.otp_token) {
                await this.validateSecurityOtp(user, action, dto.otp_id, dto.otp_token);
                verified = true;
            } else if (dto?.password && user.password && (await bcrypt.compare(String(dto.password), String(user.password)))) {
                verified = true;
            }
            if (!verified) {
                throw new BadRequestException({
                    errors: { password: ['Verifikasi gagal: Masukkan kata sandi akun Anda yang benar atau kode OTP verifikasi'] }
                });
            }

            await userRepository.update(Number(user.id), {
                pin_required: true,
                security_pin_hash: await bcrypt.hash(pin, 10)
            });
            this.clearUserSecurityRateLimits(user.id);
            return this.user({ id: user.id });
        } else {
            let verified = false;
            if (dto?.password && user.password && (await bcrypt.compare(String(dto.password), String(user.password)))) {
                verified = true;
            } else if (dto?.pin && user.security_pin_hash && (await bcrypt.compare(String(dto.pin), String(user.security_pin_hash)))) {
                verified = true;
            } else if (dto?.totp_token && user.totp_secret && this.verifyTotpCode(dto.totp_token, user.totp_secret)) {
                verified = true;
            } else if (dto?.otp_id && dto?.otp_token) {
                await this.validateSecurityOtp(user, action, dto.otp_id, dto.otp_token);
                verified = true;
            }

            if (!verified) {
                throw new BadRequestException({
                    errors: { password: ['Verifikasi gagal: Masukkan password akun atau PIN lama Anda'] }
                });
            }

            await userRepository.update(Number(user.id), {
                pin_required: false,
                security_pin_hash: null
            });
            this.clearUserSecurityRateLimits(user.id);
            return this.user({ id: user.id });
        }
    }

    private otpChannelSchemaReady = false;
    private readonly forgotResendCooldown = new Map<number, number>();

    private async ensureOtpChannelSchema() {
        if (this.otpChannelSchemaReady) return;
        await this.dataSource.query(`ALTER TABLE auth_users ADD COLUMN IF NOT EXISTS telegram_chat_id TEXT`);
        await this.dataSource.query(`ALTER TABLE auth_users ADD COLUMN IF NOT EXISTS telegram_username TEXT`);
        await this.dataSource.query(`ALTER TABLE auth_users ADD COLUMN IF NOT EXISTS telegram_linked_at TIMESTAMPTZ`);
        await this.dataSource.query(`ALTER TABLE auth_users ADD COLUMN IF NOT EXISTS whatsapp_number TEXT`);
        await this.dataSource.query(`ALTER TABLE auth_users ADD COLUMN IF NOT EXISTS whatsapp_verified_at TIMESTAMPTZ`);
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS bdb_otp_channel_tokens (
                token TEXT PRIMARY KEY,
                purpose TEXT NOT NULL,
                user_id BIGINT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
                channel TEXT NOT NULL,
                otp_id TEXT,
                otp_plain_enc TEXT,
                target_masked TEXT,
                status TEXT NOT NULL DEFAULT 'PENDING',
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                expires_at TIMESTAMPTZ NOT NULL
            )
        `);
        await this.dataSource.query(`CREATE INDEX IF NOT EXISTS idx_bdb_otp_channel_tokens_user ON bdb_otp_channel_tokens (user_id, created_at DESC)`);
        this.otpChannelSchemaReady = true;
    }

    private normalizePhone62(raw?: string): string {
        let digits = String(raw || '').replace(/\D+/g, '');
        if (!digits) return '';
        if (digits.startsWith('0')) digits = '62' + digits.slice(1);
        else if (digits.startsWith('8')) digits = '62' + digits;
        return digits;
    }

    private maskPhone(raw?: string | null): string | null {
        const d = this.normalizePhone62(raw || '');
        if (!d || d.length < 8) return null;
        return '+' + d.slice(0, 4) + '****' + d.slice(-3);
    }

    private maskTelegramUsername(raw?: string | null): string | null {
        const u = String(raw || '').trim().replace(/^@+/, '');
        if (!u) return null;
        return '@' + (u.length <= 3 ? u[0] + '***' : u.slice(0, 2) + '***' + u.slice(-2));
    }

    private buildMagicResetLink(email: string, otpId: string, otpCode: string): string {
        const baseUrl = String(process.env.PUBLIC_APP_URL || 'https://cas.bareskrim.polri.go.id').replace(/\/+$/, '');
        return `${baseUrl}/forgot-password?mode=magic&email=${encodeURIComponent(email)}&otp_id=${encodeURIComponent(otpId)}&code=${encodeURIComponent(otpCode)}`;
    }

    private async sendTelegramText(botToken: string, chatId: string, text: string): Promise<boolean> {
        const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
            signal: AbortSignal.timeout(12000)
        });
        const json: any = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
            console.warn(`[Telegram] sendMessage failed chat_id=${chatId} status=${res.status} desc=${json?.description || 'unknown'}`);
            return false;
        }
        return true;
    }

    private formatWibNow(): string {
        return (
            new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
                .format(new Date())
                .replace(/\./g, ':') + ' WIB'
        );
    }

    private async sendTelegramSecurityAlert(userId: number, heading: string, lines: string[]): Promise<void> {
        if (!userId) return;
        const sys = await this.systemSetting.getOtpChannelsConfigInternal().catch(() => null);
        if (!sys?.telegram?.ready || !sys.telegram.bot_token) return;
        const rows = await this.dataSource
            .query(`SELECT telegram_chat_id FROM auth_users WHERE id = $1`, [Number(userId)])
            .catch(() => []);
        const chatId = rows?.[0]?.telegram_chat_id;
        if (!chatId) return;
        const body = [heading, `Waktu: ${this.formatWibNow()}`, '', ...lines.filter(Boolean)].join('\n');
        await this.sendTelegramText(sys.telegram.bot_token, String(chatId), body).catch(() => {});
    }

    private async notifyTelegramLoginIfNew(
        user: User,
        info: { deviceId: number; ip: string | null; location: string | null; isp: string | null; os: string; browser: string; method: string }
    ): Promise<void> {
        const sys = await this.systemSetting.getOtpChannelsConfigInternal().catch(() => null);
        if (!sys?.telegram?.ready || !sys.telegram.bot_token) return;
        const rows = await this.dataSource
            .query(`SELECT telegram_chat_id FROM auth_users WHERE id = $1`, [Number(user.id)])
            .catch(() => []);
        const chatId = rows?.[0]?.telegram_chat_id;
        if (!chatId) return;

        // Cek apakah kombinasi IP + OS/Browser sudah pernah login 30 hari terakhir (kecuali sesi baru ini)
        const prev = await this.dataSource
            .query(
                `SELECT 1 FROM auth_devices
                 WHERE user_id = $1 AND id <> $2
                   AND created_at > NOW() - INTERVAL '30 days'
                   AND COALESCE(ip_address, '') = COALESCE($3, '')
                   AND COALESCE(os, '') = COALESCE($4, '')
                 LIMIT 1`,
                [Number(user.id), Number(info.deviceId || 0), info.ip || '', info.os || '']
            )
            .catch(() => []);
        if (prev?.length) return;

        const locStr = [info.location, info.isp].filter(Boolean).join(' • ');
        const lines = [
            `Akun: @${user.username || user.email}`,
            `IP: ${info.ip || 'Tidak diketahui'}${locStr ? ` (${locStr})` : ''}`,
            `Perangkat: ${info.browser} • ${info.os}`,
            `Metode: ${info.method}`,
            '',
            'Jika ini BUKAN Anda, segera ganti kata sandi & cabut seluruh sesi di menu Keamanan Akun CAS.'
        ];
        await this.sendTelegramSecurityAlert(Number(user.id), '🛡️ ALERT KEAMANAN CAS — Login Perangkat/IP Baru', lines);
    }

    private async sendWhatsAppText(phoneNumberId: string, accessToken: string, toDigits62: string, bodyText: string): Promise<boolean> {
        const res = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                messaging_product: 'whatsapp',
                to: toDigits62,
                type: 'text',
                text: { preview_url: false, body: bodyText }
            }),
            signal: AbortSignal.timeout(12000)
        });
        const json: any = await res.json().catch(() => null);
        return Boolean(res.ok && !json?.error);
    }

    async forgotPasswordOptions(dto: { email?: string; captcha_id?: string; captcha?: string }) {
        await this.ensureOtpChannelSchema();
        if (!(await this.validateCaptcha(dto?.captcha_id, dto?.captcha))) {
            throw new BadRequestException({
                errors: { captcha: ['Selesaikan verifikasi captcha terlebih dahulu'] }
            });
        }
        const rawInput = this.normalizeEmail(dto?.email);
        if (!rawInput) {
            throw new BadRequestException({ errors: { email: ['Masukkan email, username, atau NRP akun Anda'] } });
        }
        const user = (await this.usersService.findByLoginIdentifier(rawInput)) || (await this.usersService.findByEmail(rawInput));
        if (!user) {
            throw new BadRequestException({
                errors: { email: ['Akun tidak ditemukan. Periksa kembali Email Dinas, Email Google, atau Username Anda.'] }
            });
        }

        const resolved = this.resolveUserEmails(user);
        const rows = await this.dataSource.query(
            `SELECT telegram_chat_id, telegram_username, telegram_linked_at, whatsapp_number, whatsapp_verified_at, totp_secret FROM auth_users WHERE id = $1`,
            [Number(user.id)]
        );
        const extra = rows?.[0] || {};
        const sysChannels = await this.systemSetting.getPublicOtpChannelsStatus();
        const sessionToken = this.encryptSecurityPayload({
            action: 'forgot_session',
            user_id: Number(user.id),
            email: this.normalizeEmail(user.email_polri || user.email),
            expired_at: new Date(Date.now() + 15 * 60 * 1000).toISOString()
        });

        return {
            session_token: sessionToken,
            account_label: resolved.emailDinasMasked || resolved.emailSekunderMasked || user.username,
            has_email_polri: Boolean(resolved.emailDinas),
            email_polri_masked: resolved.emailDinasMasked,
            has_email_sekunder: Boolean(resolved.emailSekunder),
            email_sekunder_masked: resolved.emailSekunderMasked,
            has_totp: Boolean(extra.totp_secret || user.totp_secret),
            telegram: {
                system_enabled: sysChannels.telegram_enabled,
                system_ready: sysChannels.telegram_ready,
                bot_username: sysChannels.telegram_bot_username,
                linked: Boolean(extra.telegram_chat_id),
                username_masked: this.maskTelegramUsername(extra.telegram_username)
            },
            whatsapp: {
                system_enabled: sysChannels.whatsapp_enabled,
                system_ready: sysChannels.whatsapp_ready,
                otp_phone_number: sysChannels.whatsapp_phone_number,
                mode: sysChannels.whatsapp_mode,
                linked: Boolean(extra.whatsapp_number),
                verified: Boolean(extra.whatsapp_verified_at),
                number_masked: this.maskPhone(extra.whatsapp_number)
            },
            otp_ttl_minutes: 15
        };
    }

    async forgotPasswordRequest(dto: ForgotPasswordRequestDto) {
        await this.ensureOtpChannelSchema();
        const inputEmail = this.normalizeEmail(dto.email);
        let user: User | null = null;

        if (dto.session_token) {
            let sess: any;
            try {
                sess = this.decryptSecurityPayload(dto.session_token);
            } catch {
                throw new BadRequestException({
                    errors: { captcha: ['Sesi verifikasi sudah habis, silakan ulangi captcha'] }
                });
            }
            if (sess?.action !== 'forgot_session' || !sess?.user_id) {
                throw new BadRequestException({ errors: { captcha: ['Sesi verifikasi tidak valid'] } });
            }
            user = await this.usersService.findOne(String(sess.user_id));
        } else {
            if (!(await this.validateCaptcha(dto.captcha_id, dto.captcha))) {
                throw new BadRequestException({
                    errors: { captcha: ['invalid captcha'] }
                });
            }
            user = (await this.usersService.findByLoginIdentifier(inputEmail)) || (await this.usersService.findByEmail(inputEmail));
        }

        if (!user) {
            throw new BadRequestException({
                errors: { email: ['email tidak ditemukan'] }
            });
        }

        const uid = Number(user.id);
        const now = Date.now();
        const lastSent = this.forgotResendCooldown.get(uid) || 0;
        const waitSec = Math.ceil((lastSent + 45000 - now) / 1000);
        if (waitSec > 0) {
            throw new BadRequestException({
                errors: { email: [`Mohon tunggu ${waitSec} detik sebelum meminta kode OTP baru agar kode sebelumnya tidak tertimpa.`] }
            });
        }

        const channelRaw = String(dto.channel || '').trim().toLowerCase();
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);
        const ttlMinutes = 15;
        const expiredAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

        const resolvedPref =
            channelRaw === 'email_google'
                ? 'sekunder'
                : channelRaw === 'email_polri'
                  ? 'dinas'
                  : (dto as any)?.target_email || (inputEmail.includes('@') ? inputEmail : undefined);
        const resolved = this.resolveUserEmails(user, resolvedPref);
        const canonicalEmail = resolved.target || this.normalizeEmail(user.email_polri || user.email);

        const payload = {
            action: 'forgot_password',
            user_id: uid,
            email: canonicalEmail,
            otp: hashedOtp,
            expired_at: expiredAt.toISOString()
        };
        const otp_id = this.encryptSecurityPayload(payload);
        const magicLink = this.buildMagicResetLink(canonicalEmail, otp_id, otp);

        // --- CHANNEL C: TELEGRAM BOT ---
        if (channelRaw === 'telegram') {
            const sysCfg = await this.systemSetting.getOtpChannelsConfigInternal();
            if (!sysCfg.telegram.ready) {
                throw new BadRequestException({
                    errors: { email: ['Kanal Telegram Bot belum diaktifkan oleh Admin di Pengaturan Sistem → Email & Kanal OTP.'] }
                });
            }
            const extraRows = await this.dataSource.query(`SELECT telegram_chat_id, telegram_username FROM auth_users WHERE id = $1`, [uid]);
            const tgChatId = extraRows?.[0]?.telegram_chat_id;
            if (!tgChatId) {
                throw new BadRequestException({
                    errors: { email: ['Akun Anda belum menautkan Telegram di menu Keamanan Akun. Silakan gunakan Email atau Authenticator.'] }
                });
            }
            const tgMsg = [
                '🔐 BIG DATA BINOPS (CAS Bareskrim Polri)',
                'Permintaan Reset Password Akun CAS:',
                '',
                `Kode OTP: ${otp}`,
                `Berlaku: ${ttlMinutes} menit`,
                '',
                `Tautan 1-Klik (otomatis isi OTP):`,
                magicLink,
                '',
                '⚠️ Jangan bagikan kode/tautan ini kepada siapa pun.'
            ].join('\n');
            const ok = await this.sendTelegramText(sysCfg.telegram.bot_token, String(tgChatId), tgMsg);
            if (!ok) {
                throw new BadRequestException({
                    errors: { email: ['Gagal mengirim pesan ke Telegram Anda. Pastikan bot tidak diblokir lalu coba lagi.'] }
                });
            }
            this.forgotResendCooldown.set(uid, now);
            return {
                otp_id,
                requires_otp: true,
                channel: 'telegram',
                otp_ttl_minutes: ttlMinutes,
                sent_to_masked: this.maskTelegramUsername(extraRows?.[0]?.telegram_username) || 'Telegram Terhubung',
                message: 'Kode OTP & tautan 1-klik berhasil dikirim ke Telegram Anda (berlaku 15 menit).'
            };
        }

        // --- CHANNEL D: WHATSAPP CLOUD API (USER-INITIATED RP 0!) ---
        if (channelRaw === 'whatsapp') {
            const sysCfg = await this.systemSetting.getOtpChannelsConfigInternal();
            if (!sysCfg.whatsapp.enabled || !sysCfg.whatsapp.phone_number) {
                throw new BadRequestException({
                    errors: { email: ['Kanal WhatsApp OTP belum diatur oleh Admin di Pengaturan Sistem → Email & Kanal OTP.'] }
                });
            }
            const extraRows = await this.dataSource.query(`SELECT whatsapp_number, whatsapp_verified_at FROM auth_users WHERE id = $1`, [uid]);
            const userWa = this.normalizePhone62(extraRows?.[0]?.whatsapp_number || '');
            if (!userWa) {
                throw new BadRequestException({
                    errors: { email: ['Akun Anda belum mendaftarkan nomor WhatsApp di menu Keamanan Akun. Silakan gunakan Email atau Authenticator.'] }
                });
            }
            const randCode = crypto.randomBytes(3).toString('hex').toUpperCase();
            const waCode = `RESET-CAS-${randCode}`;
            const otpEnc = this.encryptSecurityPayload({ otp, magicLink, expired_at: expiredAt.toISOString() });
            await this.dataSource.query(
                `INSERT INTO bdb_otp_channel_tokens (token, purpose, user_id, channel, otp_id, otp_plain_enc, target_masked, status, expires_at)
                 VALUES ($1, 'reset_whatsapp', $2, 'whatsapp', $3, $4, $5, 'PENDING', $6)`,
                [waCode, uid, otp_id, otpEnc, this.maskPhone(userWa), expiredAt.toISOString()]
            );
            this.forgotResendCooldown.set(uid, now);
            const waLink = `https://wa.me/${sysCfg.whatsapp.phone_number}?text=${encodeURIComponent(waCode)}`;
            return {
                otp_id,
                requires_otp: true,
                channel: 'whatsapp',
                requires_user_wa_send: true,
                wa_code: waCode,
                wa_link: waLink,
                wa_otp_number: '+' + sysCfg.whatsapp.phone_number,
                otp_ttl_minutes: ttlMinutes,
                sent_to_masked: this.maskPhone(userWa),
                message: 'Klik tombol Kirim Pesan WhatsApp di bawah dari nomor WA terdaftar Anda. Bot resmi CAS akan langsung membalas kode OTP GRATIS (Rp 0).'
            };
        }

        // --- CHANNEL A: EMAIL DINAS (ZIMBRA) / EMAIL GOOGLE SEKUNDER + 1-CLICK MAGIC LINK ---
        const sendToEmail = resolved.target;
        if (!sendToEmail) {
            throw new BadRequestException({
                errors: { email: ['Akun tidak memiliki alamat email terdaftar untuk menerima OTP'] }
            });
        }

        const htmlContent = this.mailService.createOtpEmail(otp, {
            ttlMinutes,
            magicLink,
            purposeLabel: 'Reset Password Akun CAS'
        });

        await this.mailService.sendEmail(
            sendToEmail,
            'BIG DATA BINOPS — OTP Reset Password (Berlaku 15 Menit)',
            `Kode OTP reset password CAS Anda: ${otp} (berlaku ${ttlMinutes} menit).\nAtau klik tautan 1-klik berikut untuk langsung mengatur kata sandi baru:\n${magicLink}`,
            htmlContent
        );
        this.forgotResendCooldown.set(uid, now);
        return {
            otp_id,
            requires_otp: true,
            channel: sendToEmail.endsWith('@polri.go.id') ? 'email_polri' : 'email_google',
            otp_ttl_minutes: ttlMinutes,
            sent_to: resolved.targetMasked,
            sent_to_masked: resolved.targetMasked,
            email_polri_masked: resolved.emailDinasMasked,
            email_sekunder_masked: resolved.emailSekunderMasked,
            message: `OTP & tautan 1-klik berhasil dikirim ke ${resolved.targetMasked || sendToEmail} (berlaku ${ttlMinutes} menit).`
        };
    }

    /** CHANNEL B: Reset Password Mandiri via Google Authenticator (TOTP) — Tanpa Tunggu Email! */
    async forgotPasswordConfirmTotp(dto: ForgotPasswordTotpConfirmDto) {
        await this.ensureOtpChannelSchema();
        if (dto.password !== dto.password_confirmation) {
            throw new BadRequestException({
                message: 'Bad Request',
                errors: { password_confirmation: ['Konfirmasi password tidak sama'] }
            });
        }

        let user: User | null = null;
        if (dto.session_token) {
            let sess: any;
            try {
                sess = this.decryptSecurityPayload(dto.session_token);
            } catch {
                throw new BadRequestException({
                    errors: { totp_token: ['Sesi verifikasi sudah habis, silakan ulangi dari langkah pertama'] }
                });
            }
            if (sess?.action !== 'forgot_session' || !sess?.user_id) {
                throw new BadRequestException({ errors: { totp_token: ['Sesi verifikasi tidak valid'] } });
            }
            user = await this.usersService.findOne(String(sess.user_id));
        } else {
            if (!(await this.validateCaptcha(dto.captcha_id, dto.captcha))) {
                throw new BadRequestException({ errors: { captcha: ['Verifikasi captcha tidak valid'] } });
            }
            const idf = this.normalizeEmail(dto.email);
            user = (await this.usersService.findByLoginIdentifier(idf)) || (await this.usersService.findByEmail(idf));
        }

        if (!user) {
            throw new BadRequestException({ errors: { email: ['Akun tidak ditemukan'] } });
        }

        const lockedMinutes = this.usersService.lockRemainingMinutes(user);
        if (lockedMinutes > 0) {
            throw new BadRequestException({
                errors: { totp_token: [`Akun terkunci sementara karena terlalu banyak percobaan gagal. Coba lagi dalam ${lockedMinutes} menit.`] }
            });
        }

        const secretRows = await this.dataSource.query(`SELECT totp_secret FROM auth_users WHERE id = $1`, [Number(user.id)]);
        const totpSecret = secretRows?.[0]?.totp_secret || user.totp_secret;
        if (!totpSecret) {
            throw new BadRequestException({
                errors: { totp_token: ['Akun ini belum mengaktifkan Google Authenticator (TOTP). Gunakan metode Email.'] }
            });
        }

        if (!this.verifyTotpCode(dto.totp_token, totpSecret)) {
            await this.usersService.registerFailedLogin(user).catch(() => {});
            throw new BadRequestException({
                errors: { totp_token: ['Kode Google Authenticator (6 digit) salah atau sudah berganti. Cek jam perangkat Anda.'] }
            });
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const loginMethod = user.login_method && user.login_method !== 'LOCAL' ? 'HYBRID' : user.login_method || 'HYBRID';
        await this.dataSource.query(
            `UPDATE auth_users SET password = $1, local_password_enabled = true, login_method = $2, failed_login_attempts = 0, locked_until = NULL, must_change_password = false, updated_at = NOW() WHERE id = $3`,
            [hashedPassword, loginMethod, Number(user.id)]
        );
        await this.deviceService.revokeAllByUserId(Number(user.id)).catch(() => {});
        this.clearUserSecurityRateLimits(user.id);
        void this.audit.log({
            userId: Number(user.id),
            userName: user.username || user.email,
            action: 'RESET_PASSWORD_TOTP',
            entity: 'auth',
            meta: { method: 'TOTP_SELF_SERVICE' },
            outcome: 'SUCCESS'
        });
        void this.sendTelegramSecurityAlert(Number(user.id), '🔑 NOTIFIKASI KEAMANAN CAS — Kata Sandi Direset', [
            `Akun: @${user.username || user.email}`,
            'Metode: Google Authenticator (TOTP)',
            'Seluruh sesi perangkat lama telah dicabut otomatis. Jika bukan Anda, segera hubungi Admin Pusat.'
        ]).catch(() => {});
        return { message: 'Password berhasil direset menggunakan Google Authenticator.' };
    }

    // ==========================================
    // PROFILE SECURITY: TELEGRAM & WHATSAPP LINKING (C & D)
    // ==========================================

    async getProfileSecurityChannels(authUser: any) {
        await this.ensureOtpChannelSchema();
        const uid = Number(authUser?.id);
        const [rows, sys] = await Promise.all([
            this.dataSource.query(
                `SELECT telegram_chat_id, telegram_username, telegram_linked_at, whatsapp_number, whatsapp_verified_at FROM auth_users WHERE id = $1`,
                [uid]
            ),
            this.systemSetting.getPublicOtpChannelsStatus()
        ]);
        const r = rows?.[0] || {};
        return {
            telegram: {
                linked: Boolean(r.telegram_chat_id),
                username: r.telegram_username ? '@' + String(r.telegram_username).replace(/^@+/, '') : null,
                linked_at: r.telegram_linked_at || null,
                system_enabled: sys.telegram_enabled,
                system_ready: sys.telegram_ready,
                bot_username: sys.telegram_bot_username
            },
            whatsapp: {
                linked: Boolean(r.whatsapp_number),
                verified: Boolean(r.whatsapp_verified_at),
                number_masked: this.maskPhone(r.whatsapp_number),
                verified_at: r.whatsapp_verified_at || null,
                system_enabled: sys.whatsapp_enabled,
                system_ready: sys.whatsapp_ready,
                otp_phone_number: sys.whatsapp_phone_number
            }
        };
    }

    async startTelegramLink(authUser: any) {
        await this.ensureOtpChannelSchema();
        const uid = Number(authUser?.id);
        const sys = await this.systemSetting.getOtpChannelsConfigInternal();
        if (!sys.telegram.bot_username) {
            throw new BadRequestException({
                errors: { telegram: ['Bot Telegram CAS belum dikonfigurasi Admin (Pengaturan Sistem → Email & Kanal OTP).'] }
            });
        }
        const tok = 'LINK_' + crypto.randomBytes(6).toString('hex').toUpperCase();
        const exp = new Date(Date.now() + 15 * 60 * 1000);
        await this.dataSource.query(
            `INSERT INTO bdb_otp_channel_tokens (token, purpose, user_id, channel, status, expires_at)
             VALUES ($1, 'link_telegram', $2, 'telegram', 'PENDING', $3)`,
            [tok, uid, exp.toISOString()]
        );
        return {
            token: tok,
            bot_username: sys.telegram.bot_username,
            system_ready: sys.telegram.ready,
            link_url: `https://t.me/${sys.telegram.bot_username}?start=${tok}`,
            expires_in_minutes: 15
        };
    }

    async unlinkTelegram(authUser: any) {
        await this.ensureOtpChannelSchema();
        const uid = Number(authUser?.id);
        await this.dataSource.query(
            `UPDATE auth_users SET telegram_chat_id = NULL, telegram_username = NULL, telegram_linked_at = NULL WHERE id = $1`,
            [uid]
        );
        return { unlinked: true };
    }

    async startWhatsAppLink(authUser: any, dto: { whatsapp_number?: string }) {
        await this.ensureOtpChannelSchema();
        const uid = Number(authUser?.id);
        const norm = this.normalizePhone62(dto?.whatsapp_number);
        if (!norm || norm.length < 10 || norm.length > 15 || !norm.startsWith('62')) {
            throw new BadRequestException({
                errors: { whatsapp_number: ['Masukkan nomor WhatsApp Indonesia yang valid (contoh: 081234567890 atau 6281234567890).'] }
            });
        }
        const curRows = await this.dataSource.query(`SELECT whatsapp_number, whatsapp_verified_at FROM auth_users WHERE id = $1`, [uid]);
        const unchanged = curRows?.[0]?.whatsapp_number === norm && Boolean(curRows?.[0]?.whatsapp_verified_at);
        if (!unchanged) {
            await this.dataSource.query(
                `UPDATE auth_users SET whatsapp_number = $1, whatsapp_verified_at = NULL WHERE id = $2`,
                [norm, uid]
            );
        }
        const sys = await this.systemSetting.getOtpChannelsConfigInternal();
        const waCode = 'LINK-CAS-' + crypto.randomBytes(3).toString('hex').toUpperCase();
        const exp = new Date(Date.now() + 15 * 60 * 1000);
        await this.dataSource.query(
            `INSERT INTO bdb_otp_channel_tokens (token, purpose, user_id, channel, target_masked, status, expires_at)
             VALUES ($1, 'link_whatsapp', $2, 'whatsapp', $3, 'PENDING', $4)`,
            [waCode, uid, this.maskPhone(norm), exp.toISOString()]
        );
        const waLink = sys.whatsapp.phone_number ? `https://wa.me/${sys.whatsapp.phone_number}?text=${encodeURIComponent(waCode)}` : null;
        return {
            saved: true,
            verified: unchanged,
            number_masked: this.maskPhone(norm),
            system_ready: sys.whatsapp.ready,
            otp_phone_number: sys.whatsapp.phone_number ? '+' + sys.whatsapp.phone_number : null,
            wa_code: waCode,
            wa_link: waLink,
            message: waLink
                ? 'Nomor WA tersimpan. Klik tombol Kirim Pesan Verifikasi ke WA Resmi CAS agar nomor Anda terverifikasi GRATIS (Rp 0).'
                : 'Nomor WA tersimpan. Verifikasi otomatis aktif setelah Admin mengisi nomor WA khusus OTP di Pengaturan Sistem.'
        };
    }

    async unlinkWhatsApp(authUser: any) {
        await this.ensureOtpChannelSchema();
        const uid = Number(authUser?.id);
        await this.dataSource.query(
            `UPDATE auth_users SET whatsapp_number = NULL, whatsapp_verified_at = NULL WHERE id = $1`,
            [uid]
        );
        return { unlinked: true };
    }

    // ==========================================
    // PUBLIC WEBHOOKS: TELEGRAM BOT & META WHATSAPP CLOUD API (RP 0 USER-INITIATED)
    // ==========================================

    /** Cluster-safe outbound long-polling (getUpdates) agar bot tetap instan di balik firewall/WAF Polri yang memblokir webhook inbound. */
    private async runTelegramPollerLoop() {
        const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
        while (!this.tgPollerStopped) {
            try {
                const sys = await this.systemSetting.getOtpChannelsConfigInternal().catch(() => null);
                if (!sys?.telegram?.ready || !sys.telegram.bot_token) {
                    await sleep(20000);
                    continue;
                }
                const botToken = sys.telegram.bot_token;
                if (!this.tgPollerLeaseTableReady) {
                    await this.dataSource.query(`
                        CREATE TABLE IF NOT EXISTS bdb_telegram_poller_lease (
                            id INT PRIMARY KEY,
                            holder TEXT NOT NULL,
                            leased_until TIMESTAMPTZ NOT NULL,
                            last_update_id BIGINT NOT NULL DEFAULT 0,
                            webhook_cleared_for TEXT
                        )
                    `);
                    this.tgPollerLeaseTableReady = true;
                }

                // Atomic PgBouncer-safe lease: hanya 1 replika (bdb-api atau bdb-api-2) yang melakukan getUpdates
                const leaseRows = await this.dataSource.query(
                    `INSERT INTO bdb_telegram_poller_lease (id, holder, leased_until, last_update_id)
                     VALUES (1, $1, NOW() + INTERVAL '55 seconds', 0)
                     ON CONFLICT (id) DO UPDATE
                       SET holder = EXCLUDED.holder, leased_until = EXCLUDED.leased_until
                       WHERE bdb_telegram_poller_lease.holder = $1
                          OR bdb_telegram_poller_lease.leased_until < NOW()
                     RETURNING holder, last_update_id, webhook_cleared_for`,
                    [this.tgPollerHolder]
                );
                if (!leaseRows?.length) {
                    await sleep(15000);
                    continue;
                }

                const lease = leaseRows[0];
                const tokenHash = crypto.createHash('sha256').update(botToken).digest('hex').slice(0, 16);
                if (lease.webhook_cleared_for !== tokenHash) {
                    const delRes = await fetch(`https://api.telegram.org/bot${botToken}/deleteWebhook`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ drop_pending_updates: false }),
                        signal: AbortSignal.timeout(10000)
                    }).then((r) => r.json()).catch(() => null);
                    if (delRes?.ok) {
                        await this.dataSource.query(
                            `UPDATE bdb_telegram_poller_lease SET webhook_cleared_for = $1 WHERE id = 1`,
                            [tokenHash]
                        );
                        console.log(`[TelegramPoller] Active on ${this.tgPollerHolder} (webhook switched to outbound getUpdates)`);
                    }
                }

                const offset = Number(lease.last_update_id || 0) > 0 ? Number(lease.last_update_id) + 1 : 0;
                const qs = `timeout=20&allowed_updates=${encodeURIComponent(JSON.stringify(['message']))}${offset ? `&offset=${offset}` : ''}`;
                const resp = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates?${qs}`, {
                    method: 'GET',
                    signal: AbortSignal.timeout(28000)
                });
                const json: any = await resp.json().catch(() => null);
                if (!resp.ok || !json?.ok) {
                    const desc = String(json?.description || resp.status);
                    console.warn(`[TelegramPoller] getUpdates error (${resp.status}): ${desc}`);
                    await sleep(resp.status === 409 ? 15000 : 5000);
                    continue;
                }

                const updates = Array.isArray(json.result) ? json.result : [];
                if (updates.length > 0) {
                    let maxId = Number(lease.last_update_id || 0);
                    for (const upd of updates) {
                        const uidNum = Number(upd?.update_id || 0);
                        if (uidNum > maxId) maxId = uidNum;
                    }
                    await this.dataSource.query(
                        `UPDATE bdb_telegram_poller_lease SET last_update_id = GREATEST(last_update_id, $1::bigint), leased_until = NOW() + INTERVAL '55 seconds' WHERE id = 1 AND holder = $2`,
                        [maxId, this.tgPollerHolder]
                    );
                    for (const upd of updates) {
                        try {
                            await this.processTelegramUpdate(botToken, upd);
                        } catch (e: any) {
                            console.warn(`[TelegramPoller] processUpdate failed: ${e?.message || e}`);
                        }
                    }
                }
            } catch (err: any) {
                if (!this.tgPollerStopped) {
                    console.warn(`[TelegramPoller] loop error: ${err?.message || err}`);
                    await sleep(6000);
                }
            }
        }
    }

    async handleTelegramWebhook(secretHeader: string | undefined, body: any) {
        await this.ensureOtpChannelSchema();
        const sys = await this.systemSetting.getOtpChannelsConfigInternal();
        if (!sys.telegram.bot_token) return { ok: true, ignored: 'not_configured' };

        if (sys.telegram.webhook_secret) {
            const expected = Buffer.from(sys.telegram.webhook_secret);
            const received = Buffer.from(String(secretHeader || ''));
            if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
                throw new UnauthorizedException('Invalid Telegram webhook secret');
            }
        }

        return this.processTelegramUpdate(sys.telegram.bot_token, body);
    }

    private async processTelegramUpdate(botToken: string, body: any) {
        await this.ensureOtpChannelSchema();
        const msg = body?.message;
        const chatId = msg?.chat?.id ? String(msg.chat.id) : '';
        const username = msg?.from?.username ? String(msg.from.username) : '';
        const text = String(msg?.text || '').trim();
        if (!chatId || !text) return { ok: true };

        const startMatch = text.match(/^\/start(?:\s+([A-Za-z0-9_-]+))?/i);
        if (!startMatch) {
            await this.sendTelegramText(
                botToken,
                chatId,
                'Halo! Bot resmi CAS Bareskrim Polri hanya digunakan untuk menautkan akun, pengiriman OTP keamanan, dan notifikasi kedinasan.\n\nBuka menu Keamanan Akun di CAS lalu klik "Hubungkan Telegram" (atau kirim perintah /start LINK_... yang disalin dari CAS).'
            ).catch(() => {});
            return { ok: true };
        }

        const param = (startMatch[1] || '').trim();
        if (!param) {
            const existing = await this.dataSource
                .query(`SELECT username FROM auth_users WHERE telegram_chat_id = $1 LIMIT 1`, [chatId])
                .catch(() => []);
            if (existing?.[0]?.username) {
                await this.sendTelegramText(
                    botToken,
                    chatId,
                    `✅ Bot CAS Bareskrim Polri aktif.\nTelegram Anda sudah terhubung dengan akun CAS (@${existing[0].username}). OTP lupa password & peringatan keamanan otomatis dikirim ke sini.`
                ).catch(() => {});
            } else {
                await this.sendTelegramText(
                    botToken,
                    chatId,
                    '✅ Bot CAS Bareskrim Polri aktif!\n\nUntuk menautkan akun Anda:\n1. Buka menu Keamanan Akun di aplikasi CAS\n2. Klik "Hubungkan Telegram"\n3. Klik "Salin Perintah" lalu kirim kode /start LINK_... ke chat ini.'
                ).catch(() => {});
            }
            return { ok: true };
        }

        const rows = await this.dataSource.query(
            `SELECT token, purpose, user_id, otp_plain_enc, status, expires_at FROM bdb_otp_channel_tokens WHERE token = $1`,
            [param]
        );
        const rec = rows?.[0];
        if (!rec || rec.status === 'USED' || new Date(rec.expires_at) < new Date()) {
            await this.sendTelegramText(
                botToken,
                chatId,
                '⚠️ Tautan verifikasi sudah kedaluwarsa atau sudah dipakai. Silakan klik "Hubungkan Telegram" ulang di aplikasi CAS.'
            ).catch(() => {});
            return { ok: true };
        }

        if (rec.purpose === 'link_telegram') {
            await this.dataSource.query(
                `UPDATE auth_users SET telegram_chat_id = $1, telegram_username = $2, telegram_linked_at = NOW() WHERE id = $3`,
                [chatId, username || null, Number(rec.user_id)]
            );
            await this.dataSource.query(`UPDATE bdb_otp_channel_tokens SET status = 'USED' WHERE token = $1`, [rec.token]);
            console.log(`[Telegram] Linked user_id=${rec.user_id} chat_id=${chatId} username=${username || '-'}`);
            await this.sendTelegramText(
                botToken,
                chatId,
                '✅ Telegram Anda berhasil terhubung dengan akun BIG DATA BINOPS (CAS Bareskrim Polri)!\nKini Anda akan menerima kode OTP reset password dan notifikasi keamanan secara instan di sini.'
            ).catch(() => {});
            return { ok: true, linked: true };
        }
        return { ok: true };
    }

    async verifyWhatsAppWebhookChallenge(mode?: string, token?: string, challenge?: string): Promise<string> {
        const sys = await this.systemSetting.getOtpChannelsConfigInternal();
        if (mode === 'subscribe' && sys.whatsapp.verify_token && token === sys.whatsapp.verify_token && challenge) {
            return String(challenge);
        }
        throw new ForbiddenException('Webhook verification failed');
    }

    async handleWhatsAppWebhook(signatureHeader: string | undefined, rawBody: Buffer | string | undefined, body: any) {
        await this.ensureOtpChannelSchema();
        const sys = await this.systemSetting.getOtpChannelsConfigInternal();
        if (!sys.whatsapp.enabled || !sys.whatsapp.phone_number_id || !sys.whatsapp.access_token) {
            return { ok: true, ignored: 'not_configured' };
        }
        if (sys.whatsapp.app_secret) {
            if (!rawBody) {
                throw new UnauthorizedException('Invalid WhatsApp signature');
            }
            const expectedSig = 'sha256=' + crypto.createHmac('sha256', sys.whatsapp.app_secret).update(rawBody).digest('hex');
            const recBuf = Buffer.from(String(signatureHeader || ''));
            const expBuf = Buffer.from(expectedSig);
            if (recBuf.length !== expBuf.length || !crypto.timingSafeEqual(recBuf, expBuf)) {
                throw new UnauthorizedException('Invalid WhatsApp signature');
            }
        }

        const entries = Array.isArray(body?.entry) ? body.entry : [];
        for (const entry of entries) {
            const changes = Array.isArray(entry?.changes) ? entry.changes : [];
            for (const ch of changes) {
                const messages = Array.isArray(ch?.value?.messages) ? ch.value.messages : [];
                for (const m of messages) {
                    const fromNum = this.normalizePhone62(m?.from || '');
                    const txt = String(m?.text?.body || '').trim().toUpperCase();
                    if (!fromNum || !txt) continue;

                    const codeMatch = txt.match(/\b((?:LINK|RESET)-CAS-[A-Z0-9]{6})\b/);
                    if (!codeMatch) continue;
                    const code = codeMatch[1];

                    const tokRows = await this.dataSource.query(
                        `SELECT t.token, t.purpose, t.user_id, t.otp_plain_enc, t.status, t.expires_at, u.whatsapp_number
                         FROM bdb_otp_channel_tokens t
                         JOIN auth_users u ON u.id = t.user_id
                         WHERE t.token = $1`,
                        [code]
                    );
                    const rec = tokRows?.[0];
                    if (!rec || rec.status !== 'PENDING' || new Date(rec.expires_at) < new Date()) {
                        await this.sendWhatsAppText(
                            sys.whatsapp.phone_number_id,
                            sys.whatsapp.access_token,
                            fromNum,
                            '⚠️ Kode permintaan CAS sudah kedaluwarsa atau telah digunakan. Silakan minta kode baru di halaman CAS.'
                        ).catch(() => {});
                        continue;
                    }

                    const registeredWa = this.normalizePhone62(rec.whatsapp_number || '');
                    if (!registeredWa || registeredWa !== fromNum) {
                        await this.sendWhatsAppText(
                            sys.whatsapp.phone_number_id,
                            sys.whatsapp.access_token,
                            fromNum,
                            '⚠️ Nomor WhatsApp pengirim tidak cocok dengan nomor WA terdaftar di akun CAS tersebut.'
                        ).catch(() => {});
                        continue;
                    }

                    if (rec.purpose === 'link_whatsapp') {
                        await this.dataSource.query(`UPDATE auth_users SET whatsapp_verified_at = NOW() WHERE id = $1`, [Number(rec.user_id)]);
                        await this.dataSource.query(`UPDATE bdb_otp_channel_tokens SET status = 'USED' WHERE token = $1`, [rec.token]);
                        await this.sendWhatsAppText(
                            sys.whatsapp.phone_number_id,
                            sys.whatsapp.access_token,
                            fromNum,
                            '✅ Nomor WhatsApp Anda berhasil diverifikasi untuk akun BIG DATA BINOPS (CAS Bareskrim Polri). Kini nomor ini dapat dipakai untuk pemulihan OTP reset password gratis.'
                        ).catch(() => {});
                    } else if (rec.purpose === 'reset_whatsapp' && rec.otp_plain_enc) {
                        let dec: any = null;
                        try {
                            dec = this.decryptSecurityPayload(rec.otp_plain_enc);
                        } catch {
                            dec = null;
                        }
                        if (dec?.otp) {
                            await this.dataSource.query(`UPDATE bdb_otp_channel_tokens SET status = 'USED' WHERE token = $1`, [rec.token]);
                            const replyText = [
                                '🔐 BIG DATA BINOPS (CAS Bareskrim Polri)',
                                'Kode OTP Reset Password Anda:',
                                '',
                                `*${dec.otp}*`,
                                '(Berlaku 15 menit)',
                                '',
                                dec.magicLink ? `Atau klik tautan 1-klik:\n${dec.magicLink}\n` : '',
                                '⚠️ Jangan bagikan kode ini kepada siapa pun.'
                            ].filter(Boolean).join('\n');
                            await this.sendWhatsAppText(sys.whatsapp.phone_number_id, sys.whatsapp.access_token, fromNum, replyText).catch(() => {});
                        }
                    }
                }
            }
        }
        return { ok: true };
    }

    async forgotPasswordConfirm(dto: ForgotPasswordConfirmDto) {
        const email = this.normalizeEmail(dto.email);
        if (dto.password !== dto.password_confirmation) {
            throw new BadRequestException({
                message: 'Bad Request',
                errors: { password_confirmation: ['Konfirmasi password tidak sama'] }
            });
        }

        const payload = await this.falidationOtp(dto.otp_id, dto.otp_token);
        if (payload instanceof Error || payload.action !== 'forgot_password') {
            throw new BadRequestException({
                errors: { otp_token: ['OTP tidak sesuai untuk reset password akun ini'] }
            });
        }

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const qb = queryRunner.manager
                .getRepository(User)
                .createQueryBuilder('user')
                .addSelect('user.password');
            if (payload.user_id) {
                qb.where('user.id = :uid', { uid: Number(payload.user_id) });
            } else {
                const lookupEmail = this.normalizeEmail(payload.email || email);
                qb.where('lower(user.email) = :email', { email: lookupEmail })
                    .orWhere('lower(user.email_google) = :email', { email: lookupEmail })
                    .orWhere('lower(user.email_polri) = :email', { email: lookupEmail })
                    .orWhere('lower(user.username) = :email', { email: lookupEmail });
            }
            const user = await qb.getOne();

            if (!user) {
                throw new BadRequestException({
                    errors: { email: ['email tidak ditemukan'] }
                });
            }

            const normalizedInput = email.replace(/^@+/, '');
            const validIdentifiers = [
                this.normalizeEmail(payload.email),
                this.normalizeEmail(user.email),
                this.normalizeEmail(user.email_google),
                this.normalizeEmail(user.email_polri),
                this.normalizeEmail(user.username)?.replace(/^@+/, ''),
                String((user as any).nrp || '').trim().toLowerCase()
            ].filter(Boolean);
            if (normalizedInput && !validIdentifiers.includes(normalizedInput)) {
                throw new BadRequestException({
                    errors: { otp_token: ['OTP tidak sesuai untuk reset password akun ini'] }
                });
            }

            const hashedPassword = await bcrypt.hash(dto.password, 10);
            const loginMethod = user.login_method && user.login_method !== 'LOCAL' ? 'HYBRID' : user.login_method || 'HYBRID';
            await queryRunner.manager.update(User, user.id, {
                password: hashedPassword,
                local_password_enabled: true,
                login_method: loginMethod,
                pin_required: false,
                security_pin_hash: null,
                failed_login_attempts: 0,
                locked_until: null
            });

            await queryRunner.commitTransaction();
            await this.deviceService.revokeAllByUserId(Number(user.id)).catch(() => {});
            this.clearUserSecurityRateLimits(user.id);
            void this.sendTelegramSecurityAlert(Number(user.id), '🔑 NOTIFIKASI KEAMANAN CAS — Kata Sandi Direset', [
                `Akun: @${user.username || user.email}`,
                'Metode: Reset Password OTP / Tautan 1-Klik',
                'Seluruh sesi perangkat lama telah dicabut otomatis. Jika bukan Anda, segera hubungi Admin Pusat.'
            ]).catch(() => {});
            return { message: 'Password berhasil direset' };
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async falidationOtp(otp_id: string, otp_token: string) {
        if (!otp_id || !otp_token) {
            return new Error('otp tidak terisi / belum mengirimkan kode otp');
        }
        const secret = process.env.CAPTCHA_SECRET || 'default_secret_key';
        const keyBuffer = crypto.createHash('sha256').update(secret).digest();
        const key = new Uint8Array(keyBuffer);
        const [ivBase64, encryptedBase64] = otp_id.split(':');
        if (!ivBase64 || !encryptedBase64) {
            throw new BadRequestException({
                errors: { otp_token: ['Invalid format'] }
            });
        }
        const iv = Buffer.from(ivBase64, 'base64');
        const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
        let decrypted = decipher.update(encryptedBase64, 'base64', 'utf8');
        decrypted += decipher.final('utf8');
        const payload = JSON.parse(decrypted);
        if (new Date(payload.expired_at) < new Date()) {
            throw new BadRequestException({
                errors: { otp_token: ['expired token'] }
            });
        }

        // Batasi percobaan tebak kode OTP spt lockout login (pakai akun yg sama) -- tanpa ini kode
        // 6 digit bisa di-brute-force ratusan ribu kali dlm jendela 5 menit sblm token kedaluwarsa.
        const otpUser = payload.user_id ? await this.usersService.findOne(String(payload.user_id)) : null;
        if (otpUser) {
            const lockedMinutes = this.usersService.lockRemainingMinutes(otpUser);
            if (lockedMinutes > 0) {
                throw new BadRequestException({
                    errors: { otp_token: [`Akun terkunci karena terlalu banyak percobaan gagal. Coba lagi dalam ${lockedMinutes} menit.`] }
                });
            }
        }

        const isMatch = await bcrypt.compare(otp_token, payload.otp);
        if (!isMatch) {
            if (otpUser) {
                const r = await this.usersService.registerFailedLogin(otpUser);
                throw new BadRequestException({
                    errors: {
                        otp_token: [r.locked ? `Kode OTP salah. Akun dikunci ${r.minutes} menit karena terlalu banyak percobaan gagal.` : `Kode OTP salah. Sisa percobaan: ${r.remaining}.`]
                    }
                });
            }
            throw new BadRequestException({
                errors: { otp_token: ['Invalid OTP token'] }
            });
        }
        return payload;
    }

    async resetPassword(dto: ResetPasswordDto, @CurrentUser() authUser, req) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const user = await queryRunner.manager
                .getRepository(User)
                .createQueryBuilder('user')
                .addSelect('user.password')
                .setLock('pessimistic_write')
                .where('user.id = :id', { id: authUser.id })
                .getOne();

            if (!user) {
                throw new NotFoundException('Pengguna tidak ditemukan');
            }

            const isMatch = await bcrypt.compare(dto.oldPassword, user.password);
            if (!isMatch) {
                throw new BadRequestException('Password lama salah');
            }

            const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
            await queryRunner.manager.update(User, authUser.id, { password: hashedPassword });
            await queryRunner.commitTransaction();
        } catch (error) {
            if (queryRunner.isTransactionActive) {
                await queryRunner.rollbackTransaction();
            }
            throw error;
        } finally {
            await queryRunner.release();
        }

        // Password sudah committed. Cabut SEMUA sesi perangkat milik user (termasuk perangkat lain/penyerang).
        let sessionRevoked = true;
        let revokedCount = 0;
        try {
            revokedCount = await this.deviceService.revokeAllByUserId(Number(authUser.id));
        } catch {
            sessionRevoked = false;
        }
        await this.usersService.logOwnPasswordChange(authUser, sessionRevoked, revokedCount);
        void this.sendTelegramSecurityAlert(Number(authUser.id), '🔑 NOTIFIKASI KEAMANAN CAS — Kata Sandi Diubah', [
            `Akun: @${authUser.username || authUser.email}`,
            'Metode: Ubah Kata Sandi Mandiri',
            `Sesi perangkat dicabut: ${revokedCount} sesi. Jika bukan Anda, segera reset sandi & hubungi Admin.`
        ]).catch(() => {});
        return { message: 'Password berhasil diubah. Seluruh sesi perangkat telah dicabut.' };
    }

    /**
     * Ubah password tanpa password lama (wajib lolos minimal 1 verifikasi MFA sekunder).
     * Password baru HANYA ditulis ke DB setelah verifikasi sekunder sukses.
     */
    async changePasswordWithMfa(authUser: User, dto: any, req?: any) {
        const newPassword = String(dto?.new_password || dto?.newPassword || '').trim();
        const confirmPassword = String(dto?.confirm_password || dto?.confirmPassword || newPassword).trim();
        const method = String(dto?.method || '').trim().toLowerCase();

        if (newPassword.length < 8) {
            throw new BadRequestException({ errors: { new_password: ['Password baru minimal 8 karakter.'] } });
        }
        if (newPassword !== confirmPassword) {
            throw new BadRequestException({ errors: { confirm_password: ['Konfirmasi password baru tidak cocok.'] } });
        }
        if (!['otp_email', 'totp_authenticator', 'pin', 'passkey_webauthn'].includes(method)) {
            throw new BadRequestException({ errors: { method: ['Metode verifikasi sekunder tidak valid.'] } });
        }

        const userRepo = this.dataSource.getRepository(User);
        const user = await userRepo
            .createQueryBuilder('user')
            .addSelect(['user.password', 'user.totp_secret', 'user.security_pin_hash'])
            .where('user.id = :id', { id: Number(authUser.id) })
            .getOne();
        if (!user) throw new NotFoundException('Pengguna tidak ditemukan.');

        if (method === 'otp_email') {
            const otpId = String(dto?.otp_id || '').trim();
            const otpToken = String(dto?.otp_token || '').trim();
            if (!otpId || !otpToken) {
                throw new BadRequestException({ errors: { otp_token: ['Kode OTP Email wajib diisi.'] } });
            }
            const payload = this.decryptSecurityPayload(otpId);
            if (!payload || payload.action !== 'change_password' || Number(payload.user_id) !== Number(user.id)) {
                throw new BadRequestException({ errors: { otp_token: ['Sesi OTP tidak valid untuk ubah password.'] } });
            }
            if (!payload.expired_at || Date.now() > new Date(payload.expired_at).getTime()) {
                throw new BadRequestException({ errors: { otp_token: ['Kode OTP sudah kedaluwarsa. Silakan kirim ulang OTP.'] } });
            }
            const okOtp = await bcrypt.compare(otpToken, String(payload.otp || ''));
            if (!okOtp) {
                throw new BadRequestException({ errors: { otp_token: ['Kode OTP Email salah.'] } });
            }
        } else if (method === 'totp_authenticator') {
            const totpToken = String(dto?.totp_token || '').trim();
            if (!user.totp_secret) {
                throw new BadRequestException({ errors: { totp_token: ['Authenticator App (TOTP) belum aktif pada akun ini.'] } });
            }
            const okTotp = this.verifyTotpCode(totpToken, user.totp_secret);
            if (!okTotp) {
                throw new BadRequestException({ errors: { totp_token: ['Kode Authenticator (TOTP) salah atau kedaluwarsa.'] } });
            }
        } else if (method === 'pin') {
            const pin = String(dto?.pin || '').trim();
            if (!(user as any).security_pin_hash) {
                throw new BadRequestException({ errors: { pin: ['PIN Keamanan belum aktif pada akun ini.'] } });
            }
            const okPin = await bcrypt.compare(pin, String((user as any).security_pin_hash));
            if (!okPin) {
                throw new BadRequestException({ errors: { pin: ['PIN Keamanan 6 digit salah.'] } });
            }
        } else if (method === 'passkey_webauthn') {
            if (!dto?.credential) {
                throw new BadRequestException({ errors: { passkey: ['Verifikasi Passkey / Windows Hello diperlukan.'] } });
            }
            await this.passkeyLoginVerify({ username: user.username, credential: dto.credential }, {});
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await userRepo.update(Number(user.id), { password: hashedPassword } as any);
        await this.dataSource.query('UPDATE auth_users SET must_change_password = false WHERE id = $1', [Number(user.id)]).catch(() => {});
        let keepDeviceId: number | undefined;
        try {
            const token = req ? await this.extractTokenFromHeader(req) : undefined;
            if (token) {
                const decoded: any = this.jwtService.decode(token);
                if (decoded?.device_id) keepDeviceId = Number(decoded.device_id);
            }
        } catch {}
        const revokedOtherDevices = await this.deviceService.revokeAllByUserId(Number(user.id), keepDeviceId).catch(() => 0);
        await this.audit.log({
            user: authUser,
            action: 'CHANGE_PASSWORD_MFA',
            entity: 'user',
            entityId: Number(user.id),
            meta: { method, without_old_password: true, revoked_other_devices: revokedOtherDevices }
        });
        void this.sendTelegramSecurityAlert(Number(user.id), '🔑 NOTIFIKASI KEAMANAN CAS — Kata Sandi Diubah (MFA)', [
            `Akun: @${user.username || user.email}`,
            `Metode Verifikasi: ${method}`,
            `Sesi perangkat lain dicabut: ${revokedOtherDevices} sesi. Jika bukan Anda, segera hubungi Admin.`
        ]).catch(() => {});
        return { message: 'Password berhasil diubah melalui verifikasi ' + method };
    }

    /** Daftar metode 2FA aktif milik user yang sedang login (dipakai modal verifikasi Superadmin Override Password). */
    async getOwnMfaMethods(authUser: User) {
        const userRepo = this.dataSource.getRepository(User);
        const user = await userRepo
            .createQueryBuilder('user')
            .addSelect(['user.totp_secret', 'user.security_pin_hash'])
            .where('user.id = :id', { id: Number(authUser.id) })
            .getOne();
        if (!user) throw new NotFoundException('Pengguna tidak ditemukan.');

        let passkeyCount = 0;
        try {
            const devices = await this.passkeyGetDevices(authUser);
            passkeyCount = Array.isArray(devices) ? devices.length : 0;
        } catch {
            passkeyCount = 0;
        }

        const recipientEmail = user.email_polri || user.email || null;
        return {
            has_pin: Boolean((user as any).security_pin_hash),
            has_totp: Boolean(user.totp_secret),
            has_email_otp: Boolean(recipientEmail),
            has_passkey: passkeyCount > 0,
            email: recipientEmail,
            username: user.username
        };
    }

    /**
     * KHUSUS SUPERADMIN: Override ganti password akun pengguna lain secara langsung (tanpa SMTP email),
     * wajib melewati verifikasi 2FA milik Superadmin sendiri (PIN / TOTP / OTP Email / Passkey).
     * Secara default `must_change_password = true` agar user langsung diminta mengganti password saat login.
     */
    private overrideFailBuckets = new Map<number, { count: number; resetAt: number }>();

    private assertOverrideRateLimit(adminId: number): void {
        const now = Date.now();
        const rec = this.overrideFailBuckets.get(adminId);
        if (rec && rec.resetAt > now && rec.count >= 5) {
            const mins = Math.max(1, Math.ceil((rec.resetAt - now) / 60000));
            throw new BadRequestException({
                errors: {
                    mfa: [`Terlalu banyak percobaan verifikasi gagal. Coba lagi dalam ${mins} menit.`]
                }
            });
        }
        if (rec && rec.resetAt <= now) this.overrideFailBuckets.delete(adminId);
    }

    private recordOverrideFailure(adminId: number): void {
        const now = Date.now();
        const rec = this.overrideFailBuckets.get(adminId);
        if (!rec || rec.resetAt <= now) {
            this.overrideFailBuckets.set(adminId, { count: 1, resetAt: now + 10 * 60 * 1000 });
        } else {
            rec.count += 1;
        }
    }

    async superadminOverrideUserPassword(authUser: User, targetUserId: number, dto: any) {
        const actorRole = String((authUser as any)?.role_bdb || '').trim().toLowerCase();
        if (actorRole !== 'superadmin') {
            throw new ForbiddenException('Hanya Superadmin yang dapat melakukan Overide Ganti Password.');
        }

        const adminId = Number(authUser.id);
        this.assertOverrideRateLimit(adminId);

        const targetId = Number(targetUserId);
        if (!Number.isInteger(targetId) || targetId <= 0) {
            throw new BadRequestException({ errors: { target: ['ID pengguna tujuan tidak valid.'] } });
        }
        if (adminId === targetId) {
            throw new BadRequestException({ errors: { target: ['Tidak bisa override password akun sendiri melalui fitur ini.'] } });
        }

        // Wajib Verifikasi Captcha (1-kali pakai, anti-replay & anti-bot)
        const captchaId = String(dto?.captcha_id || dto?.captchaId || '').trim();
        const captchaNonce = dto?.captcha ?? dto?.captcha_nonce ?? '';
        if (!captchaId || captchaNonce === '' || !verifyPowCaptcha(captchaId, captchaNonce, { consume: true })) {
            this.recordOverrideFailure(adminId);
            throw new BadRequestException({
                errors: {
                    captcha: ['Verifikasi Captcha wajib diselesaikan atau sudah kedaluwarsa. Silakan centang ulang Captcha.']
                }
            });
        }

        const newPassword = String(dto?.new_password || dto?.newPassword || '').trim();
        const confirmPassword = String(dto?.confirm_password || dto?.confirmPassword || newPassword).trim();
        const method = String(dto?.method || '').trim().toLowerCase();
        const mustChange = dto?.must_change_password !== false && dto?.mustChangePassword !== false;

        if (newPassword.length < 8) {
            throw new BadRequestException({ errors: { new_password: ['Password baru minimal 8 karakter.'] } });
        }
        if (newPassword !== confirmPassword) {
            throw new BadRequestException({ errors: { confirm_password: ['Konfirmasi password baru tidak cocok.'] } });
        }
        if (!['otp_email', 'totp_authenticator', 'pin', 'passkey_webauthn'].includes(method)) {
            throw new BadRequestException({ errors: { method: ['Pilih metode otentikasi 2FA Superadmin yang valid.'] } });
        }

        const userRepo = this.dataSource.getRepository(User);
        const [admin, target] = await Promise.all([
            userRepo
                .createQueryBuilder('user')
                .addSelect(['user.password', 'user.totp_secret', 'user.security_pin_hash'])
                .where('user.id = :id', { id: adminId })
                .getOne(),
            userRepo.findOne({ where: { id: targetId } })
        ]);
        if (!admin) throw new NotFoundException('Akun Superadmin tidak ditemukan.');
        if (!target) throw new NotFoundException('Pengguna tujuan tidak ditemukan.');

        if (method === 'otp_email') {
            const otpId = String(dto?.otp_id || '').trim();
            const otpToken = String(dto?.otp_token || '').trim();
            if (!otpId || !otpToken) {
                throw new BadRequestException({ errors: { otp_token: ['Kode OTP Email Superadmin wajib diisi.'] } });
            }
            const payload = this.decryptSecurityPayload(otpId);
            if (!payload || !['override_password', 'change_password'].includes(String(payload.action || '')) || Number(payload.user_id) !== Number(admin.id)) {
                this.recordOverrideFailure(adminId);
                throw new BadRequestException({ errors: { otp_token: ['Sesi OTP tidak valid untuk override password.'] } });
            }
            if (!payload.expired_at || Date.now() > new Date(payload.expired_at).getTime()) {
                throw new BadRequestException({ errors: { otp_token: ['Kode OTP sudah kedaluwarsa. Silakan kirim ulang OTP.'] } });
            }
            const okOtp = await bcrypt.compare(otpToken, String(payload.otp || ''));
            if (!okOtp) {
                this.recordOverrideFailure(adminId);
                throw new BadRequestException({ errors: { otp_token: ['Kode OTP Email salah.'] } });
            }
        } else if (method === 'totp_authenticator') {
            const totpToken = String(dto?.totp_token || '').trim();
            if (!admin.totp_secret) {
                throw new BadRequestException({ errors: { totp_token: ['Authenticator App (TOTP) belum aktif pada akun Superadmin Anda.'] } });
            }
            const okTotp = this.verifyTotpCode(totpToken, admin.totp_secret);
            if (!okTotp) {
                this.recordOverrideFailure(adminId);
                throw new BadRequestException({ errors: { totp_token: ['Kode Authenticator (TOTP) salah atau kedaluwarsa.'] } });
            }
        } else if (method === 'pin') {
            const pin = String(dto?.pin || '').trim();
            if (!(admin as any).security_pin_hash) {
                throw new BadRequestException({ errors: { pin: ['PIN Keamanan belum aktif pada akun Superadmin Anda.'] } });
            }
            const okPin = await bcrypt.compare(pin, String((admin as any).security_pin_hash));
            if (!okPin) {
                this.recordOverrideFailure(adminId);
                throw new BadRequestException({ errors: { pin: ['PIN Keamanan 6 digit salah.'] } });
            }
        } else if (method === 'passkey_webauthn') {
            if (!dto?.credential) {
                throw new BadRequestException({ errors: { passkey: ['Verifikasi Passkey / Biometrik Superadmin diperlukan.'] } });
            }
            await this.passkeyLoginVerify({ username: admin.username, credential: dto.credential }, {});
        }
        this.overrideFailBuckets.delete(adminId);

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await this.dataSource.query(
            `UPDATE auth_users
             SET password = $1,
                 must_change_password = $2,
                 failed_login_attempts = 0,
                 locked_until = NULL,
                 updated_at = now()
             WHERE id = $3`,
            [hashedPassword, mustChange, targetId]
        );
        const revokedDevices = await this.deviceService.revokeAllByUserId(targetId).catch(() => 0);

        await this.audit.log({
            user: authUser,
            action: 'OVERRIDE_PASSWORD_SUPERADMIN',
            entity: 'user',
            entityId: targetId,
            outcome: 'SUCCESS',
            meta: {
                target_username: target.username || null,
                target_email: target.email_polri || target.email || null,
                method,
                must_change_password: mustChange,
                revoked_devices: revokedDevices
            }
        });

        return {
            id: targetId,
            username: target.username,
            name: target.name,
            email: target.email_polri || target.email,
            must_change_password: mustChange,
            message: `Password akun ${target.name || target.username} berhasil di-override.`
        };
    }

    // ==========================================
    // PASSKEY / WEBAUTHN / BIOMETRIC AUTHENTICATION
    // ==========================================

    private getRPInfo() {
        return {
            rpName: 'CAS Bareskrim Polri',
            rpID: process.env.WEBAUTHN_RP_ID || 'cas.bareskrim.polri.go.id',
            expectedOrigin: process.env.WEBAUTHN_ORIGIN || 'https://cas.bareskrim.polri.go.id'
        };
    }

    private buildOsSig(ua: any): string {
        return [ua?.os?.name, ua?.device?.type || 'desktop', ua?.device?.vendor, ua?.device?.model]
            .map(x => String(x || '').trim().toLowerCase())
            .filter(Boolean)
            .join('|');
    }

    private inferPasskeyExpectedOs(pk: any): string {
        if (pk?.os_name) return String(pk.os_name).trim();
        const dn = String(pk?.device_name || '').toLowerCase();
        if (dn.includes('windows')) return 'Windows';
        if (dn.includes('mac')) return 'Mac OS';
        if (dn.includes('iphone') || dn.includes('ipad') || dn.includes('ios')) return 'iOS';
        if (dn.includes('android')) return 'Android';
        return '';
    }

    /** 1. Generate Registration Options for current authenticated user */
    async passkeyRegisterOptions(user: any) {
        const { generateRegistrationOptions } = require('@simplewebauthn/server');
        const { rpName, rpID } = this.getRPInfo();

        const uid = Number(user.id);

        // Allow registering multiple devices (PC Windows Hello, Mac TouchID, iPhone/Android via QR or direct mobile browser)
        // without failing with InvalidStateError when a synced passkey already exists in the same iCloud/Google account,
        // and without restricting authenticatorAttachment to 'platform' only so cross-device QR registration works seamlessly.
        const options = await generateRegistrationOptions({
            rpName,
            rpID,
            userID: new Uint8Array(Buffer.from(String(uid))),
            userName: user.username || user.email || `user_${uid}`,
            userDisplayName: user.name || user.username || 'Personil CAS',
            attestationType: 'none',
            excludeCredentials: [],
            authenticatorSelection: {
                residentKey: 'preferred',
                userVerification: 'preferred'
            }
        });

        await this.dataSource.query(
            `INSERT INTO auth_passkey_challenges (id, user_id, challenge, type, expires_at)
             VALUES ($1, $2, $3, 'registration', NOW() + INTERVAL '5 minutes')
             ON CONFLICT (id) DO UPDATE SET challenge = $3, expires_at = NOW() + INTERVAL '5 minutes'`,
            [`reg_${uid}`, uid, options.challenge]
        );

        return options;
    }

    /** 2. Verify Registration Response and store passkey */
    async passkeyRegisterVerify(user: any, dto: any, userAgentResult: any) {
        const { verifyRegistrationResponse } = require('@simplewebauthn/server');
        const { rpID, expectedOrigin } = this.getRPInfo();
        const uid = Number(user.id);

        const challengeRows = await this.dataSource.query(
            `SELECT challenge FROM auth_passkey_challenges 
             WHERE id = $1 AND type = 'registration' AND expires_at > NOW()`,
            [`reg_${uid}`]
        );

        if (!challengeRows.length) {
            throw new BadRequestException('Sesi pendaftaran biometrik telah kedaluwarsa. Silakan ulangi.');
        }

        const expectedChallenge = challengeRows[0].challenge;
        const regResponse = dto.registrationResponse || dto;

        let verification: any;
        try {
            verification = await verifyRegistrationResponse({
                response: regResponse,
                expectedChallenge,
                expectedOrigin,
                expectedRPID: rpID,
                requireUserVerification: false
            });
        } catch (err: any) {
            throw new BadRequestException(`Gagal memverifikasi pendaftaran biometrik: ${err?.message || 'Data tidak valid'}`);
        }

        if (!verification.verified || !verification.registrationInfo) {
            throw new BadRequestException('Verifikasi pendaftaran biometrik gagal.');
        }

        const info = verification.registrationInfo;
        const credentialID = info.credentialID || info.credential?.id || regResponse.id;
        const pubKey = info.credentialPublicKey || info.credential?.publicKey;
        const publicKeyB64 = pubKey ? Buffer.from(pubKey).toString('base64') : '';
        const counter = Number(info.counter || 0);
        const aaguid = String(info.aaguid || '').toLowerCase() || null;
        const credentialDeviceType = info.credentialDeviceType || 'singleDevice';
        const credentialBackedUp = Boolean(info.credentialBackedUp);

        const isCrossPlatform = regResponse.authenticatorAttachment === 'cross-platform' ||
            (Array.isArray(regResponse.response?.transports) && regResponse.response.transports.includes('hybrid') && !regResponse.response.transports.includes('internal'));

        const isAppleKeychain = aaguid === 'fbfc3007-154e-4ecc-8c0b-6e020557d7bd' || aaguid === '00000000-0000-0000-0000-000000000000';
        const isGooglePm = aaguid === 'ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4' || aaguid === 'adce0002-35bc-c60a-648b-0b25f1f05503';

        let os = userAgentResult?.os?.name || '';
        const vendor = userAgentResult?.device?.vendor || '';
        const model = userAgentResult?.device?.model || '';
        const browser = userAgentResult?.browser?.name || '';
        const rawTransports = Array.isArray(regResponse.response?.transports) && regResponse.response.transports.length > 0
            ? regResponse.response.transports
            : ['internal', 'hybrid'];
        const transports = Array.from(new Set([...rawTransports, 'internal', 'hybrid']));

        const deviceFingerprint = isCrossPlatform
            ? null
            : (String(dto?.device_fingerprint || dto?.deviceFingerprint || dto?.fingerprint || '').trim() || null);
        const osSignature = isCrossPlatform ? null : (this.buildOsSig(userAgentResult) || null);

        let devName = String(dto.deviceName || '').trim();
        if (isCrossPlatform && (!devName || /Windows|Linux|Macintosh/i.test(devName))) {
            if (isAppleKeychain) {
                devName = 'Apple iPhone / iPad (FIDO2)';
                os = 'iOS';
            } else if (isGooglePm) {
                devName = 'Gawai Android (FIDO2)';
                os = 'Android';
            } else {
                devName = 'Gawai Mobile / Passkey (FIDO2)';
                os = '';
            }
        } else if (!devName) {
            if (vendor || model) {
                devName = `${vendor} ${model}`.trim();
            } else if (os) {
                devName = `${os} (${browser || 'Browser'})`.trim();
            } else {
                devName = 'Gawai Terpercaya (FIDO2)';
            }
        }

        await this.dataSource.query(
            `INSERT INTO auth_passkeys (
                user_id, credential_id, public_key, counter, device_name, transports,
                aaguid, credential_device_type, credential_backed_up, os_name, browser_name,
                device_fingerprint, os_signature,
                created_at, last_used_at
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())
             ON CONFLICT (credential_id) DO UPDATE SET
                public_key = $3, counter = $4, device_name = $5, transports = $6,
                aaguid = $7, credential_device_type = $8, credential_backed_up = $9,
                os_name = $10, browser_name = $11,
                device_fingerprint = COALESCE($12, auth_passkeys.device_fingerprint),
                os_signature = COALESCE($13, auth_passkeys.os_signature),
                last_used_at = NOW()`,
            [uid, credentialID, publicKeyB64, counter, devName, transports, aaguid, credentialDeviceType, credentialBackedUp, os || null, browser || null, deviceFingerprint, osSignature]
        );

        await this.dataSource.query(`DELETE FROM auth_passkey_challenges WHERE id = $1`, [`reg_${uid}`]);

        void this.audit.log({
            userId: uid,
            userName: user.username,
            action: 'PASSKEY_REGISTER',
            entity: 'auth_passkeys',
            meta: {
                device_name: devName,
                os_name: os || null,
                browser_name: browser || null,
                os_signature: osSignature,
                has_device_fingerprint: Boolean(deviceFingerprint)
            },
            ip: undefined
        });

        return { verified: true, device_name: devName };
    }

    /** 3. Get Registered Devices for current user */
    async passkeyGetDevices(user: any) {
        const uid = Number(user.id);
        const rows = await this.dataSource.query(
            `SELECT id, device_name, device_type, transports, created_at, last_used_at
             FROM auth_passkeys
             WHERE user_id = $1
             ORDER BY last_used_at DESC NULLS LAST, created_at DESC`,
            [uid]
        );
        return rows.map((r: any) => ({
            id: Number(r.id),
            device_name: r.device_name || 'Gawai Terpercaya',
            transports: r.transports || [],
            created_at: r.created_at,
            last_used_at: r.last_used_at
        }));
    }

    /** 4. Delete / Revoke a Registered Device */
    async passkeyDeleteDevice(user: any, deviceId: number, dto?: any) {
        const uid = Number(user.id);
        const inputCode = String(dto?.password || dto?.code || dto?.pin || dto?.totp_token || dto?.verification || '').trim();

        if (!inputCode) {
            throw new BadRequestException('Masukkan password akun atau kode keamanan (PIN / 2FA) untuk konfirmasi pencabutan gawai.');
        }

        const uRows = await this.dataSource.query('SELECT id, password, security_pin_hash, totp_secret FROM auth_users WHERE id = $1 LIMIT 1', [uid]);
        const userEntity = uRows[0];
        if (!userEntity) {
            throw new NotFoundException('Data personil tidak ditemukan.');
        }

        const bcrypt = require('bcrypt');
        let verified = false;

        if (userEntity.password && (await bcrypt.compare(inputCode, userEntity.password))) {
            verified = true;
        }
        else if (userEntity.security_pin_hash && (await bcrypt.compare(inputCode, userEntity.security_pin_hash))) {
            verified = true;
        }
        else if (userEntity.totp_secret) {
            try {
                if (this.verifyTotpCode(inputCode, userEntity.totp_secret)) {
                    verified = true;
                }
            } catch(_e) {}
        }

        if (!verified) {
            throw new BadRequestException('Password atau kode verifikasi keamanan salah. Otorisasi pencabutan akses ditolak.');
        }

        const res = await this.dataSource.query(
            `DELETE FROM auth_passkeys WHERE id = $1 AND user_id = $2 RETURNING device_name`,
            [deviceId, uid]
        );
        if (!res.length) {
            throw new NotFoundException('Perangkat tidak ditemukan atau sudah dihapus.');
        }

        void this.audit.log({
            userId: uid,
            userName: user.username,
            action: 'PASSKEY_REVOKE',
            entity: 'auth_passkeys',
            meta: { device_id: deviceId, device_name: res[0].device_name },
            ip: undefined
        });

        return { success: true, message: 'Akses gawai berhasil dicabut.' };
    }

    /** 5. Generate Login Authentication Options (Public) */
    async passkeyLoginOptions(username?: string) {
        const { generateAuthenticationOptions } = require('@simplewebauthn/server');
        const { rpID } = this.getRPInfo();

        let allowCredentials: any[] = [];
        let targetUid: number | null = null;

        if (username) {
            const cleanUser = String(username).trim().toLowerCase();
            const uRows = await this.dataSource.query(
                `SELECT id FROM auth_users WHERE LOWER(username) = $1 OR LOWER(email) = $1`,
                [cleanUser]
            );
            if (uRows.length) {
                targetUid = Number(uRows[0].id);
                const pkRows = await this.dataSource.query(
                    `SELECT credential_id, transports FROM auth_passkeys WHERE user_id = $1`,
                    [targetUid]
                );
                allowCredentials = pkRows.map((pk: any) => ({
                    id: pk.credential_id,
                    transports: Array.from(new Set([...(Array.isArray(pk.transports) ? pk.transports : []), 'internal', 'hybrid']))
                }));
            }
        }

        const options = await generateAuthenticationOptions({
            rpID,
            userVerification: 'preferred',
            allowCredentials: allowCredentials.length > 0 ? allowCredentials : undefined
        });

        await this.dataSource.query(
            `INSERT INTO auth_passkey_challenges (id, user_id, challenge, type, expires_at)
             VALUES ($1, $2, $3, 'authentication', NOW() + INTERVAL '5 minutes')`,
            [options.challenge, targetUid, options.challenge]
        );

        return options;
    }

    /** 6. Verify Login Authentication Response & Issue JWT Session (Public) */
    async passkeyLoginVerify(dto: any, userAgentResult: any) {
        const { verifyAuthenticationResponse } = require('@simplewebauthn/server');
        const { rpID, expectedOrigin } = this.getRPInfo();

        const authResponse = dto.authResponse || dto;
        const credId = authResponse.id;

        const pkRows = await this.dataSource.query(
            `SELECT p.id, p.user_id, p.credential_id, p.public_key, p.counter, p.transports, p.device_name,
                    p.aaguid, p.credential_device_type, p.credential_backed_up, p.os_name, p.browser_name,
                    p.device_fingerprint, p.os_signature,
                    u.id as user_db_id, u.username, u.name, u.email, u.role_bdb, u.role_name, u.scope_satker_id,
                    u.status, u.approval_status, u.deactivated_at, u.self_deactivated_at, u.deleted_at
             FROM auth_passkeys p
             JOIN auth_users u ON u.id = p.user_id
             WHERE p.credential_id = $1`,
            [credId]
        );

        if (!pkRows.length) {
            throw new UnauthorizedException('Kredensial biometrik tidak terdaftar pada sistem CAS.');
        }

        const pk = pkRows[0];
        const pkStatus = String(pk.status || '').trim().toUpperCase();
        const pkApproval = String(pk.approval_status || 'APPROVED').trim().toUpperCase();
        if (
            pk.deleted_at ||
            pk.deactivated_at ||
            pk.self_deactivated_at ||
            pkApproval !== 'APPROVED' ||
            (pkStatus !== 'AKTIF' && pkStatus !== 'ACTIVE')
        ) {
            throw new UnauthorizedException('Akun personil sedang dinonaktifkan.');
        }

        const challengeToFind = dto.challenge;
        let challengeRow: any = null;

        if (challengeToFind) {
            const chRows = await this.dataSource.query(
                `SELECT challenge FROM auth_passkey_challenges 
                 WHERE challenge = $1 AND type = 'authentication' AND expires_at > NOW()`,
                [challengeToFind]
            );
            if (chRows.length) challengeRow = chRows[0];
        }

        if (!challengeRow) {
            const recentRows = await this.dataSource.query(
                `SELECT challenge FROM auth_passkey_challenges 
                 WHERE type = 'authentication' AND expires_at > NOW()
                 ORDER BY created_at DESC LIMIT 1`
            );
            if (recentRows.length) challengeRow = recentRows[0];
        }

        if (!challengeRow) {
            throw new BadRequestException('Sesi verifikasi biometrik kedaluwarsa. Silakan coba lagi.');
        }

        let verification: any;
        const savedTransports = Array.from(new Set([...(Array.isArray(pk.transports) ? pk.transports : []), 'internal', 'hybrid']));
        try {
            verification = await verifyAuthenticationResponse({
                response: authResponse,
                expectedChallenge: challengeRow.challenge,
                expectedOrigin,
                expectedRPID: rpID,
                authenticator: {
                    credentialID: pk.credential_id,
                    credentialPublicKey: new Uint8Array(Buffer.from(pk.public_key, 'base64')),
                    counter: Number(pk.counter || 0),
                    transports: savedTransports
                },
                credential: {
                    id: pk.credential_id,
                    publicKey: Buffer.from(pk.public_key, 'base64'),
                    counter: Number(pk.counter || 0),
                    transports: savedTransports
                },
                requireUserVerification: false
            });
        } catch (err: any) {
            throw new UnauthorizedException(`Verifikasi biometrik gagal: ${err?.message || 'Tanda tangan tidak valid'}`);
        }

        if (!verification.verified) {
            throw new UnauthorizedException('Verifikasi biometrik ditolak.');
        }

        const authInfo = verification.authenticationInfo || {};
        const currentOs = String(userAgentResult?.os?.name || '').trim();
        const currentBrowser = String(userAgentResult?.browser?.name || '').trim();
        const currentOsSig = this.buildOsSig(userAgentResult);
        const incomingFp = String(dto?.device_fingerprint || dto?.deviceFingerprint || dto?.fingerprint || '').trim();

        // FIDO2 / WebAuthn cryptographic verification above already proves possession of the private key
        // stored in the registered hardware/platform/hybrid authenticator (TPM / Secure Enclave / iCloud Keychain / Google PM).
        // Do NOT reject valid cryptographic assertions based on User-Agent OS strings (e.g. iOS Safari reporting macOS desktop UA)
        // or missing browser localStorage fingerprints on the /login screen.
        if (incomingFp && !pk.device_fingerprint) {
            await this.dataSource.query(
                `UPDATE auth_passkeys SET device_fingerprint = $1, os_signature = COALESCE(os_signature, $2) WHERE id = $3`,
                [incomingFp, currentOsSig || null, pk.id]
            );
        }

        const newCounter = Number(authInfo.newCounter || pk.counter || 0);
        await this.dataSource.query(
            `UPDATE auth_passkeys
             SET counter = $1,
                 credential_device_type = COALESCE(credential_device_type, $2),
                 credential_backed_up = COALESCE($3, credential_backed_up),
                 os_name = COALESCE(os_name, $4),
                 browser_name = COALESCE(browser_name, $5),
                 os_signature = COALESCE(os_signature, $6),
                 last_used_at = NOW()
             WHERE id = $7`,
            [
                newCounter,
                authInfo.credentialDeviceType || null,
                typeof authInfo.credentialBackedUp === 'boolean' ? authInfo.credentialBackedUp : false,
                currentOs || null,
                currentBrowser || null,
                currentOsSig || null,
                pk.id
            ]
        );

        await this.dataSource.query(
            `DELETE FROM auth_passkey_challenges WHERE challenge = $1`,
            [challengeRow.challenge]
        );

        const userEntity = await this.usersService.findOne(pk.user_db_id);
        if (!userEntity) {
            throw new NotFoundException('Data personil tidak ditemukan.');
        }

        void this.audit.log({
            userId: Number(pk.user_db_id),
            userName: pk.username,
            action: 'LOGIN_PASSKEY',
            entity: 'auth',
            meta: { device_name: pk.device_name, outcome: 'SUCCESS' },
            ip: undefined
        });

        return this.createLoginSession(userEntity, userAgentResult, 'PASSKEY_BIOMETRIC');
    }

    /** Buat challenge hitungan sederhana bertanda-tangan HMAC (stateless, aman lintas replika bdb-api). */
    createPublicHelpChallenge() {
        const a = 2 + crypto.randomInt(0, 8);
        const b = 1 + crypto.randomInt(0, 8);
        const exp = Date.now() + 10 * 60 * 1000;
        const nonce = crypto.randomBytes(6).toString('hex');
        const payload = `${a + b}.${exp}.${nonce}`;
        const sig = crypto
            .createHmac('sha256', `cas-help-v1:${jwtConstants.secret}`)
            .update(payload)
            .digest('hex')
            .slice(0, 32);
        return {
            question: `${a} + ${b} = ?`,
            token: Buffer.from(`${payload}.${sig}`).toString('base64url')
        };
    }

    private verifyPublicHelpChallenge(token: string, answer: string): boolean {
        try {
            const raw = Buffer.from(String(token || '').trim(), 'base64url').toString('utf8');
            const parts = raw.split('.');
            if (parts.length !== 4) return false;
            const [expectedAns, expStr, nonce, sig] = parts;
            const exp = Number(expStr);
            if (!Number.isFinite(exp) || Date.now() > exp) return false;
            const expectedSig = crypto
                .createHmac('sha256', `cas-help-v1:${jwtConstants.secret}`)
                .update(`${expectedAns}.${expStr}.${nonce}`)
                .digest('hex')
                .slice(0, 32);
            const aBuf = Buffer.from(sig);
            const bBuf = Buffer.from(expectedSig);
            if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) return false;
            return String(answer || '').trim() === expectedAns;
        } catch {
            return false;
        }
    }

    /** Terima pesan bantuan dari halaman login/auth lalu teruskan ke email Pusat Bantuan di sisi server tanpa mengekspos email ke publik. */
    async submitPublicHelpRequest(
        body: {
            nama?: string;
            satker?: string;
            kontak?: string;
            kategori?: string;
            pesan?: string;
            challenge_token?: string;
            challenge_answer?: string;
            website?: string;
        },
        clientIp?: string,
        userAgent?: string
    ) {
        // Honeypot senyap untuk bot spam
        if (String(body?.website || '').trim().length > 0) {
            return { sent: true, ticket_ref: `HLP-${Date.now().toString(36).toUpperCase().slice(-6)}` };
        }

        const nama = String(body?.nama || '').trim().slice(0, 120);
        const satker = String(body?.satker || '').trim().slice(0, 160);
        const kontak = String(body?.kontak || '').trim().slice(0, 120);
        const kategori = String(body?.kategori || 'Kendala Akses / Login').trim().slice(0, 80);
        const pesan = String(body?.pesan || '').trim().slice(0, 1500);

        if (nama.length < 3) throw new BadRequestException('Isi Nama & Pangkat / NRP minimal 3 karakter.');
        if (satker.length < 2) throw new BadRequestException('Isi asal Satker (Polda / Polres / Polsek).');
        if (kontak.length < 5) throw new BadRequestException('Isi Email atau No. WhatsApp balasan yang aktif.');
        if (pesan.length < 10) throw new BadRequestException('Jelaskan kendala yang dialami minimal 10 karakter.');

        if (!this.verifyPublicHelpChallenge(body?.challenge_token || '', body?.challenge_answer || '')) {
            throw new BadRequestException('Jawaban verifikasi hitungan salah atau sudah kedaluwarsa. Muat ulang hitungan dan coba lagi.');
        }

        const ip = String(clientIp || 'unknown').trim().slice(0, 64);
        const recentRows = await this.dataSource
            .query(
                `SELECT count(*)::int AS cnt FROM bdb_audit_log WHERE action = 'HELP_REQUEST' AND entity = 'pusat_bantuan' AND ip = $1 AND created_at > NOW() - INTERVAL '15 minutes'`,
                [ip]
            )
            .catch(() => [{ cnt: 0 }]);
        if (Number(recentRows?.[0]?.cnt || 0) >= 3) {
            throw new BadRequestException('Batas pengiriman pesan bantuan tercapai (maks. 3 kali per 15 menit). Silakan tunggu sebentar.');
        }

        const helpCfg = await this.systemSetting.getPusatBantuan();
        let targetEmail = String(helpCfg?.email || '').trim();
        if (!targetEmail || !targetEmail.includes('@')) {
            const smtpCfg = await this.systemSetting.getSmtpConfigInternal().catch(() => null as any);
            targetEmail = String(smtpCfg?.user || '').trim();
        }
        if (!targetEmail || !targetEmail.includes('@')) {
            throw new BadRequestException('Email tujuan Pusat Bantuan belum dikonfigurasi oleh Superadmin.');
        }

        const ticketRef = `HLP-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
        const escHtml = (v: string) =>
            String(v || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        const waktuWib = new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta',
            dateStyle: 'medium',
            timeStyle: 'short'
        }).format(new Date());

        const subject = `[${ticketRef}] Bantuan Login CAS - ${kategori} (${satker})`;
        const text = [
            `Permintaan Bantuan Akses CAS Bareskrim Polri`,
            `Nomor Tiket : ${ticketRef}`,
            `Waktu (WIB) : ${waktuWib}`,
            `Kategori    : ${kategori}`,
            `Nama / NRP  : ${nama}`,
            `Satker      : ${satker}`,
            `Kontak      : ${kontak}`,
            `IP Pengirim : ${ip}`,
            ``,
            `Uraian Kendala:`,
            pesan
        ].join('\n');

        const html = `
<div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;color:#0f172a;">
  <div style="background:#991b1b;color:#ffffff;padding:14px 18px;">
    <div style="font-size:11px;letter-spacing:0.06em;opacity:0.85;text-transform:uppercase;">Pusat Bantuan CAS Bareskrim Polri</div>
    <div style="font-size:16px;font-weight:700;margin-top:3px;">Tiket ${escHtml(ticketRef)} · ${escHtml(kategori)}</div>
  </div>
  <div style="padding:16px 18px;font-size:13px;line-height:1.55;">
    <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
      <tr><td style="padding:4px 0;color:#64748b;width:130px;">Nama / NRP</td><td style="padding:4px 0;font-weight:700;">${escHtml(nama)}</td></tr>
      <tr><td style="padding:4px 0;color:#64748b;">Satker</td><td style="padding:4px 0;font-weight:600;">${escHtml(satker)}</td></tr>
      <tr><td style="padding:4px 0;color:#64748b;">Kontak Balasan</td><td style="padding:4px 0;font-weight:700;color:#b91c1c;">${escHtml(kontak)}</td></tr>
      <tr><td style="padding:4px 0;color:#64748b;">Waktu / IP</td><td style="padding:4px 0;">${escHtml(waktuWib)} WIB · ${escHtml(ip)}</td></tr>
    </table>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;white-space:pre-wrap;">${escHtml(pesan)}</div>
    <p style="font-size:11px;color:#64748b;margin:12px 0 0;">Pesan ini dikirim melalui formulir Pusat Bantuan halaman login CAS tanpa menampilkan alamat email dinas di publik. Balas langsung ke kontak pengirim di atas.</p>
  </div>
</div>`.trim();

        const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kontak) ? kontak : undefined;
        await this.mailService.sendEmail(targetEmail, subject, text, html, {
            senderName: 'Pusat Bantuan CAS Bareskrim',
            noReply: false,
            replyTo
        });

        await this.audit.log({
            userName: nama,
            action: 'HELP_REQUEST',
            entity: 'pusat_bantuan',
            entityId: ticketRef,
            ip,
            meta: {
                ticket_ref: ticketRef,
                kategori,
                satker,
                kontak_masked: kontak.length > 4 ? `${kontak.slice(0, 3)}***${kontak.slice(-2)}` : '***',
                ua: String(userAgent || '').slice(0, 180)
            },
            outcome: 'SUCCESS'
        });

        return { sent: true, ticket_ref: ticketRef };
    }
}
