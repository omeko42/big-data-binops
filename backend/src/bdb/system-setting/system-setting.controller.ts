import { Body, Controller, ForbiddenException, Get, Patch, Post, Req, Res, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '@app_core/auth/auth.guard';
import { CurrentUserInterceptor } from '@app_core/helper/interceptor/current-user.interceptor';
import { MailService } from '@app_core/helper/service/mail.service';
import { SystemSettingService } from './system-setting.service';
import { AuditService } from '../audit/audit.service';

@UseGuards(AuthGuard)
@UseInterceptors(CurrentUserInterceptor)
@Controller('bdb/system-setting')
export class SystemSettingController {
    constructor(
        private readonly service: SystemSettingService,
        private readonly mail: MailService,
        private readonly audit: AuditService
    ) {}

    private assertAdmin(user: any) {
        const role = String(user?.role_bdb || user?.role_name || '').toLowerCase();
        if (!['superadmin', 'admin_binops'].includes(role)) {
            throw new ForbiddenException('Hanya Superadmin atau Admin Binops yang memiliki akses ke pengaturan sistem.');
        }
    }

    @Get('login-otp')
    async getLoginOtp(@Req() req: any, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.getLoginOtpSetting());
    }

    @Patch('login-otp')
    async setLoginOtp(@Req() req: any, @Body() body: { enabled?: boolean }, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.setLoginOtpSetting(req.user, Boolean(body?.enabled)));
    }

    @Get('maintenance')
    async getMaintenance(@Req() req: any, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.getPublicMaintenanceStatus());
    }

    @Get('maintenance/active-users')
    async getMaintenanceActiveUsers(@Req() req: any, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.getMaintenanceActiveUsers(req.user));
    }

    @Post('maintenance/purge-sessions')
    async purgeMaintenanceSessions(@Req() req: any, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.purgeNonSuperadminSessions(req.user));
    }

    @Patch('maintenance')
    async setMaintenance(
        @Req() req: any,
        @Body() body: { enabled?: boolean; message?: string; scheduled_at?: string | null; countdown_seconds?: number; purge_sessions_on_activate?: boolean },
        @Res() res
    ) {
        this.assertAdmin(req.user);
        let scheduledAt: string | null | undefined = body?.scheduled_at;
        if (!body?.enabled && Number(body?.countdown_seconds || 0) > 0) {
            const secs = Math.min(3600, Math.max(10, Math.round(Number(body.countdown_seconds))));
            scheduledAt = new Date(Date.now() + secs * 1000).toISOString();
        }
        return res.sendSuccess(
            await this.service.setMaintenanceStatus(
                req.user,
                Boolean(body?.enabled),
                body?.message,
                scheduledAt,
                Boolean(body?.purge_sessions_on_activate)
            )
        );
    }

    @Get('pusat-bantuan')
    async getPusatBantuan(@Res() res) {
        return res.sendSuccess(await this.service.getPusatBantuan());
    }

    @Patch('pusat-bantuan')
    async setPusatBantuan(@Req() req: any, @Body() body: { telp1?: string; telp2?: string; email?: string }, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.setPusatBantuan(req.user, body || {}));
    }

    /** Konfigurasi SMTP -- dipakai halaman Pengaturan Sistem > Email. Password tidak pernah dikirim balik. */
    @Get('smtp')
    async getSmtp(@Req() req: any, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.getSmtpConfig());
    }

    @Patch('smtp')
    async setSmtp(@Req() req: any, @Body() body: any, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.setSmtpConfig(req.user, body || {}));
    }

    /** Uji kirim pakai nilai draft di form (belum tentu tersimpan) -- password kosong = pakai yang tersimpan di DB.
     *  Dicatat manual ke Log Audit (entity 'email_smtp', sama spt setSmtp() di atas) -- rute
     *  '/bdb/system-setting' ada di SKIP_PATH_PARTS GlobalAuditInterceptor, jadi TAK otomatis
     *  kecatat kalau tak ditulis manual di sini. Berguna sbg jejak diagnosa (siapa tes kirim ke
     *  mana, kapan, berhasil/gagal & alasannya) -- ditambah stlh investigasi laporan user soal
     *  email SMTP gagal terkirim. */
    @Post('smtp/test')
    async testSmtp(
        @Req() req: any,
        @Body()
        body: {
            host?: string;
            port?: string;
            ssl?: string;
            encryption?: string;
            user?: string;
            password?: string;
            from?: string;
            to?: string;
            use_fallback?: boolean;
            is_secondary?: boolean;
        },
        @Res() res
    ) {
        this.assertAdmin(req.user);
        try {
            const result = await this.mail.sendTestEmail({
                host: body?.host || '',
                port: body?.port || '',
                ssl: body?.ssl || 'true',
                encryption: body?.encryption,
                user: body?.user || '',
                password: body?.password,
                from: body?.from,
                to: body?.to,
                use_fallback: Boolean(body?.use_fallback || body?.is_secondary)
            });
            await this.audit.log({
                user: req.user,
                action: 'TEST_SEND',
                entity: 'email_smtp',
                entityId: 'smtp_config',
                meta: { host: body?.host, user: body?.user, from: body?.from, to: body?.to },
                outcome: 'SUCCESS'
            });
            return res.sendSuccess(result);
        } catch (e: any) {
            await this.audit.log({
                user: req.user,
                action: 'TEST_SEND',
                entity: 'email_smtp',
                entityId: 'smtp_config',
                meta: { host: body?.host, user: body?.user, from: body?.from, to: body?.to, error: e?.response?.errors || e?.message },
                outcome: 'ERROR'
            });
            throw e;
        }
    }

    /** Konfigurasi Kanal OTP Tambahan (Telegram Bot & WhatsApp Cloud API User-Initiated Rp 0). */
    @Get('otp-channels')
    async getOtpChannels(@Req() req: any, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.getOtpChannelsConfig());
    }

    @Patch('otp-channels')
    async setOtpChannels(@Req() req: any, @Body() body: any, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.setOtpChannelsConfig(req.user, body || {}));
    }

    @Post('otp-channels/test-telegram')
    async testTelegramBot(@Req() req: any, @Body() body: { bot_token?: string; register_webhook?: boolean; test_chat_id?: string }, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.testTelegramBot(req.user, body || {}));
    }

    @Post('otp-channels/test-whatsapp')
    async testWhatsAppApi(@Req() req: any, @Body() body: { phone_number_id?: string; access_token?: string }, @Res() res) {
        this.assertAdmin(req.user);
        return res.sendSuccess(await this.service.testWhatsAppApi(req.user, body || {}));
    }
}
