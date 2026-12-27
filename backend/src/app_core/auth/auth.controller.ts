import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, Query, Req, Request, Res, UseGuards, UseInterceptors, UsePipes } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { receivedInvitation, RefreshTokenDto, Register, RegisterTOTP, UserDto, verifyTOTP } from './user/dto/user.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from './user/dto/createUser.dto';
import * as UAParserLib from 'ua-parser-js';
import { CustomValidationPipe } from '@app_core/helper/service/pipe.helper.service';
import { AuthGuard } from './auth.guard';
import { AuthLoginGuard } from './auth-login.guard';
import { CurrentUserInterceptor } from '@app_core/helper/interceptor/current-user.interceptor';
import { CurrentUser } from '@app_core/helper/decoration/current-user.decorator';
import { ControllerTag } from './route/route-name.decorator';
import { ForgotPasswordConfirmDto, ForgotPasswordRequestDto, ForgotPasswordTotpConfirmDto, ResetPasswordDto, sendOtpEmailDto } from './user/dto/updateUser.dto';
import { AuditService } from 'src/bdb/audit/audit.service';
import { SystemSettingService } from 'src/bdb/system-setting/system-setting.service';
import { extractClientIp } from '@app_core/helper/util/client-ip.util';

@ApiTags('auth')
@ControllerTag('auth')
@ApiBearerAuth('access-token')
@UsePipes(new CustomValidationPipe())
@Controller('Authentication/')
export class AuthController {
    constructor(
        private authService: AuthService,
        private readonly audit: AuditService,
        private readonly jwtService: JwtService,
        private readonly systemSetting: SystemSettingService
    ) {}

    /** Status maintenance publik (tanpa auth) -- dipakai halaman /maintenance & guard frontend sblm/tanpa login. */
    @Get('maintenance-status')
    async maintenanceStatus(@Res() res) {
        return res.sendSuccess(await this.systemSetting.getPublicMaintenanceStatus());
    }

    /** Kontak Pusat Bantuan publik (tanpa auth) -- email asli disembunyikan untuk anti-scraping/spam. */
    @Get('pusat-bantuan')
    async pusatBantuan(@Res() res) {
        return res.sendSuccess(await this.systemSetting.getPublicPusatBantuan());
    }

    /** Challenge anti-spam stateless untuk form Hubungi Pusat Bantuan di halaman login/auth. */
    @Get('pusat-bantuan/challenge')
    async pusatBantuanChallenge(@Res() res) {
        return res.sendSuccess(this.authService.createPublicHelpChallenge());
    }

    /** Kirim laporan kendala akses dari halaman login/auth ke email admin secara tertutup di server. */
    @Post('pusat-bantuan/kirim')
    async pusatBantuanKirim(
        @Body() body: { nama?: string; satker?: string; kontak?: string; kategori?: string; pesan?: string; challenge_token?: string; challenge_answer?: string; website?: string },
        @Headers('user-agent') userAgent: string,
        @Req() req: any,
        @Res() res
    ) {
        return res.sendSuccess(await this.authService.submitPublicHelpRequest(body || {}, extractClientIp(req), userAgent));
    }

    @Post('register')
    async register(@Body() dto: Register, @Headers('user-agent') userAgent: string, @Res() res) {
        const parser = new UAParserLib.UAParser(userAgent);
        const result = parser.getResult();
        return res.sendSuccess(await this.authService.register(dto, result));
    }

    /** Login diaudit terpisah (bukan lewat GlobalAuditInterceptor): rute ini pre-auth, req.user belum ada. */
    @Post('login')
    @UseGuards(AuthLoginGuard)
    async login(@Body() userDto: UserDto, @Headers('user-agent') userAgent: string, @Res() res, @Req() req: any) {
        const parser = new UAParserLib.UAParser(userAgent);
        const result: any = parser.getResult();
        result.clientIp = extractClientIp(req);
        try {
            const data = await this.authService.signIn(userDto, result);
            let userId: number | undefined;
            let userName: string | undefined;
            if (data?.access_token) {
                const payload: any = this.jwtService.decode(data.access_token);
                userId = payload?.id ? Number(payload.id) : undefined;
                userName = payload?.username || payload?.user?.name;
            }
            const outcome = data?.access_token ? 'SUCCESS' : data?.requires_totp ? 'PARTIAL_TOTP' : data?.requires_pin ? 'PARTIAL_PIN' : 'SUCCESS';
            void this.audit.log({ userId, userName: userName || userDto?.email, action: 'LOGIN', entity: 'auth', meta: { email: userDto?.email, outcome, ua: userAgent || null }, ip: extractClientIp(req), outcome: 'SUCCESS' });
            return res.sendSuccess(data);
        } catch (e: any) {
            const message = e?.response?.errors ? JSON.stringify(e.response.errors) : e?.message || 'Login gagal';
            void this.audit.log({ userName: userDto?.email, action: 'LOGIN', entity: 'auth', meta: { email: userDto?.email, outcome: 'ERROR', message, ua: userAgent || null }, ip: extractClientIp(req), outcome: 'ERROR' });
            throw e;
        }
    }

    /** Langkah kedua login OTP-email: verifikasi kode lalu buat sesi. Diaudit terpisah, sama seperti login. */
    @Post('verify-login-otp')
    async verifyLoginOtp(@Body() dto: { otp_id?: string; otp_token?: string }, @Headers('user-agent') userAgent: string, @Res() res, @Req() req: any) {
        const parser = new UAParserLib.UAParser(userAgent);
        const result: any = parser.getResult();
        result.clientIp = extractClientIp(req);
        try {
            const data = await this.authService.verifyLoginOtp(dto, result);
            const payload: any = data?.access_token ? this.jwtService.decode(data.access_token) : null;
            void this.audit.log({ userId: payload?.id ? Number(payload.id) : undefined, userName: payload?.username, action: 'LOGIN_OTP', entity: 'auth', meta: { outcome: data?.access_token ? 'SUCCESS' : 'ERROR', ua: userAgent || null }, ip: extractClientIp(req), outcome: data?.access_token ? 'SUCCESS' : 'ERROR' });
            return res.sendSuccess(data);
        } catch (e: any) {
            const message = e?.response?.errors ? JSON.stringify(e.response.errors) : e?.message || 'Verifikasi OTP gagal';
            void this.audit.log({ action: 'LOGIN_OTP', entity: 'auth', meta: { outcome: 'ERROR', message, ua: userAgent || null }, ip: extractClientIp(req), outcome: 'ERROR' });
            throw e;
        }
    }

    /** Kirim ulang OTP login (mis. kode lama kedaluwarsa atau pindah ke email sekunder/Google) -- tidak perlu password lagi. */
    @Post('resend-login-otp')
    async resendLoginOtp(@Body() dto: { otp_id?: string; target_email?: string }, @Res() res) {
        return res.sendSuccess(await this.authService.resendLoginOtp(dto?.otp_id || '', dto?.target_email));
    }

    @Post('refresh-token')
    @UseGuards(AuthLoginGuard)
    async refreshToken(@Body() refreshTokenDto: RefreshTokenDto, @Res() res, @Req() req) {
        return res.sendSuccess(await this.authService.refreshToken(refreshTokenDto, res, req));
    }

    /** Superadmin masuk sebagai user lain (tanpa password-nya). Diaudit di dalam AuthService.impersonate(). */
    @Post('impersonate/:userId')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async impersonate(@CurrentUser() authUser, @Param('userId') userId: string, @Body() body: { keterangan?: string }, @Headers('user-agent') userAgent: string, @Req() req: any, @Res() res) {
        const parser = new UAParserLib.UAParser(userAgent);
        const result: any = parser.getResult();
        result.clientIp = extractClientIp(req);
        const data = await this.authService.impersonate(authUser, parseInt(userId, 10), result, body?.keterangan || '');
        return res.sendSuccess(data);
    }

    @Get('logout')
    @UseGuards(AuthGuard)
    async logout(@Request() req, @Res() res) {
        return res.sendSuccess(await this.authService.signOut(req));
    }

    @Get('user')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async user(@CurrentUser() authUser, @Req() req: any, @Res() res) {
        const user = await this.authService.user(authUser, extractClientIp(req));
        return res.sendSuccess(user);
    }

    @Get('verify-otp/:otp_id/:otp_token/:action')
    async verifyOtp(@Param('action') action: string, @Param('otp_id') otp_id: string, @Param('otp_token') otp_token: string, @Request() req, @Res() res) {
        if (action === 'login') {
            return res.sendSuccess();
        } else if (action === 'register') {
            return res.sendSuccess(await this.authService.verifyOtp('registration', otp_id, otp_token));
        } else {
            return res.sendSuccess();
        }
    }

    @Get('captcha')
    async captcha(@Req() req, @Res({ passthrough: true }) res) {
        return res.sendSuccess(await this.authService.captcha());
    }

    @Get('captchaValidation/:captcha_id/:captcha')
    async captchaValidation(@Param('captcha_id') captcha_id: string, @Param('captcha') captcha: string, @Req() req, @Res({ passthrough: true }) res) {
        return res.sendSuccess(await this.authService.validateCaptcha(captcha_id, captcha));
    }

    @Post('captcha/verify')
    async captchaVerify(@Body() body: { id: string; selected: string }, @Res({ passthrough: true }) res) {
        const valid = await this.authService.validateCaptcha(body?.id, body?.selected);
        return res.sendSuccess({ valid });
    }

    @Post('totp-registration')
    async totpRegistration(@Body() registerTotp: RegisterTOTP, @Req() req, @Res({ passthrough: true }) res) {
        return res.sendSuccess(await this.authService.TotpRegistration(registerTotp));
    }

    @Post('verify-totp')
    async verifyTotp(@Body() verify: verifyTOTP, @Headers('user-agent') userAgent: string, @Req() req: any, @Res() res) {
        const parser = new UAParserLib.UAParser(userAgent);
        const result: any = parser.getResult();
        result.clientIp = extractClientIp(req);
        try {
            const data = await this.authService.TotpValidation(verify, result);
            const payload: any = data?.access_token ? this.jwtService.decode(data.access_token) : null;
            const outcome = data?.access_token ? 'SUCCESS' : data?.requires_otp ? 'PARTIAL_OTP' : 'SUCCESS';
            void this.audit.log({ userId: payload?.id ? Number(payload.id) : undefined, userName: payload?.username || verify?.email, action: 'LOGIN_TOTP', entity: 'auth', meta: { email: verify?.email, outcome, ua: userAgent || null }, ip: extractClientIp(req), outcome: 'SUCCESS' });
            return res.sendSuccess(data);
        } catch (e: any) {
            const message = e?.response?.errors ? JSON.stringify(e.response.errors) : e?.message || 'Verifikasi TOTP gagal';
            void this.audit.log({ userName: verify?.email, action: 'LOGIN_TOTP', entity: 'auth', meta: { email: verify?.email, outcome: 'ERROR', message, ua: userAgent || null }, ip: extractClientIp(req), outcome: 'ERROR' });
            throw e;
        }
    }

    @Post('verify-pin')
    async verifyPin(@Body() dto: any, @Headers('user-agent') userAgent: string, @Req() req: any, @Res() res) {
        const parser = new UAParserLib.UAParser(userAgent);
        const result: any = parser.getResult();
        result.clientIp = extractClientIp(req);
        try {
            const data = await this.authService.verifyPin(dto, result);
            const payload: any = data?.access_token ? this.jwtService.decode(data.access_token) : null;
            const outcome = data?.access_token ? 'SUCCESS' : data?.requires_totp ? 'PARTIAL_TOTP' : data?.requires_otp ? 'PARTIAL_OTP' : 'SUCCESS';
            void this.audit.log({ userId: payload?.id ? Number(payload.id) : undefined, userName: payload?.username || dto?.email, action: 'LOGIN_PIN', entity: 'auth', meta: { email: dto?.email, outcome, ua: userAgent || null }, ip: extractClientIp(req), outcome: 'SUCCESS' });
            return res.sendSuccess(data);
        } catch (e: any) {
            const message = e?.response?.errors ? JSON.stringify(e.response.errors) : e?.message || 'Verifikasi PIN gagal';
            void this.audit.log({ userName: dto?.email, action: 'LOGIN_PIN', entity: 'auth', meta: { email: dto?.email, outcome: 'ERROR', message, ua: userAgent || null }, ip: extractClientIp(req), outcome: 'ERROR' });
            throw e;
        }
    }

    @Post('received-invitation')
    async receivedInvitation(@Body() dto: receivedInvitation, @Res() res) {
        return res.sendSuccess(await this.authService.receivedInvitation(dto));
    }

    @Post('sendOtp')
    async sendOtp(@Body() dto: sendOtpEmailDto, @Res() res) {
        return res.sendSuccess(await this.authService.sendOtp(dto));
    }

    @Patch('profile')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async updateProfile(@CurrentUser() authUser, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.updateProfile(authUser, dto));
    }

    @Patch('profile/primary-email')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async updateProfilePrimaryEmail(@CurrentUser() authUser, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.updateProfilePrimaryEmail(authUser, dto));
    }

    @Post('profile/security/otp')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async requestProfileSecurityOtp(@CurrentUser() authUser, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.requestProfileSecurityOtp(authUser, dto));
    }

    @Post('profile/security/totp-setup')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async createProfileTotpSetupAlias(@CurrentUser() authUser, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.createProfileTotpSetup(authUser, dto));
    }

    @Patch('profile/security/email-otp')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async updateProfileEmailOtp(@CurrentUser() authUser, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.updateProfileEmailOtp(authUser, dto));
    }

    @Post('profile/security/totp/setup')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async createProfileTotpSetup(@CurrentUser() authUser, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.createProfileTotpSetup(authUser, dto));
    }

    @Patch('profile/security/totp')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async updateProfileTotp(@CurrentUser() authUser, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.updateProfileTotp(authUser, dto));
    }

    @Patch('profile/security/pin')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async updateProfilePin(@CurrentUser() authUser, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.updateProfilePin(authUser, dto));
    }

    @Post('profile/security/password')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async changePasswordWithMfa(@CurrentUser() authUser, @Body() dto: any, @Req() req: any, @Res() res) {
        return res.sendSuccess(await this.authService.changePasswordWithMfa(authUser, dto, req));
    }

    @Get('profile/security/mfa-methods')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async getOwnMfaMethods(@CurrentUser() authUser, @Res() res) {
        return res.sendSuccess(await this.authService.getOwnMfaMethods(authUser));
    }

    @Post('superadmin/override-password/:id')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async superadminOverrideUserPassword(@CurrentUser() authUser, @Param('id') id: string, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.superadminOverrideUserPassword(authUser, parseInt(id, 10), dto));
    }

    @Post('forgot-password/options')
    async forgotPasswordOptions(@Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.forgotPasswordOptions(dto));
    }

    @Post('forgot-password/request')
    async forgotPasswordRequest(@Body() dto: ForgotPasswordRequestDto, @Res() res) {
        return res.sendSuccess(await this.authService.forgotPasswordRequest(dto));
    }

    @Post('forgot-password/confirm')
    async forgotPasswordConfirm(@Body() dto: ForgotPasswordConfirmDto, @Res() res) {
        return res.sendSuccess(await this.authService.forgotPasswordConfirm(dto));
    }

    @Post('forgot-password/confirm-totp')
    async forgotPasswordConfirmTotp(@Body() dto: ForgotPasswordTotpConfirmDto, @Res() res) {
        return res.sendSuccess(await this.authService.forgotPasswordConfirmTotp(dto));
    }

    @Get('profile/security/channels')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async getProfileSecurityChannels(@CurrentUser() authUser, @Res() res) {
        return res.sendSuccess(await this.authService.getProfileSecurityChannels(authUser));
    }

    @Post('profile/security/telegram/link-start')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async startTelegramLink(@CurrentUser() authUser, @Res() res) {
        return res.sendSuccess(await this.authService.startTelegramLink(authUser));
    }

    @Delete('profile/security/telegram')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async unlinkTelegram(@CurrentUser() authUser, @Res() res) {
        return res.sendSuccess(await this.authService.unlinkTelegram(authUser));
    }

    @Post('profile/security/whatsapp/link-start')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async startWhatsAppLink(@CurrentUser() authUser, @Body() dto: any, @Res() res) {
        return res.sendSuccess(await this.authService.startWhatsAppLink(authUser, dto || {}));
    }

    @Delete('profile/security/whatsapp')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async unlinkWhatsApp(@CurrentUser() authUser, @Res() res) {
        return res.sendSuccess(await this.authService.unlinkWhatsApp(authUser));
    }

    @Post('webhook/telegram')
    async telegramWebhook(@Headers('x-telegram-bot-api-secret-token') secretHeader: string, @Body() body: any, @Res() res) {
        try {
            return res.status(200).json(await this.authService.handleTelegramWebhook(secretHeader, body));
        } catch (err: any) {
            const code = typeof err?.getStatus === 'function' ? err.getStatus() : 401;
            return res.status(code).json({ ok: false, message: err?.message || 'Unauthorized' });
        }
    }

    @Get('webhook/whatsapp')
    async whatsappWebhookVerify(
        @Query('hub.mode') mode: string,
        @Query('hub.verify_token') verifyToken: string,
        @Query('hub.challenge') challenge: string,
        @Res() res
    ) {
        try {
            const result = await this.authService.verifyWhatsAppWebhookChallenge(mode, verifyToken, challenge);
            return res.status(200).type('text/plain').send(result);
        } catch {
            return res.status(403).type('text/plain').send('Forbidden');
        }
    }

    @Post('webhook/whatsapp')
    async whatsappWebhook(@Headers('x-hub-signature-256') signatureHeader: string, @Req() req: any, @Body() body: any, @Res() res) {
        try {
            return res.status(200).json(await this.authService.handleWhatsAppWebhook(signatureHeader, req?.rawBody, body));
        } catch (err: any) {
            const code = typeof err?.getStatus === 'function' ? err.getStatus() : 401;
            return res.status(code).json({ ok: false, message: err?.message || 'Unauthorized' });
        }
    }

    @Post('reset-password')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async resetPassword(@Body() updateUserDto: ResetPasswordDto, @CurrentUser() authUser, @Res() res, @Req() req) {
        return res.sendSuccess(await this.authService.resetPassword(updateUserDto, authUser, req));
    }

    // ==========================================
    // PASSKEY / WEBAUTHN BIOMETRIC ENDPOINTS
    // ==========================================

    @Get('passkey/register-options')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async passkeyRegisterOptions(@CurrentUser() authUser, @Res() res) {
        return res.sendSuccess(await this.authService.passkeyRegisterOptions(authUser));
    }

    @Post('passkey/register-verify')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async passkeyRegisterVerify(@CurrentUser() authUser, @Body() dto: any, @Headers('user-agent') userAgent: string, @Res() res) {
        const parser = new UAParserLib.UAParser(userAgent);
        const result = parser.getResult();
        return res.sendSuccess(await this.authService.passkeyRegisterVerify(authUser, dto, result));
    }

    @Get('passkey/devices')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async passkeyGetDevices(@CurrentUser() authUser, @Res() res) {
        return res.sendSuccess(await this.authService.passkeyGetDevices(authUser));
    }

    @Delete('passkey/devices/:id')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async passkeyDeleteDevice(@CurrentUser() authUser, @Param('id') id: string, @Body() body: any, @Query() query: any, @Req() req: any, @Res() res) {
        const dto = Object.assign({}, req?.body || {}, body || {}, query || {});
        return res.sendSuccess(await this.authService.passkeyDeleteDevice(authUser, parseInt(id, 10), dto));
    }

    @Get('passkey/login-options')
    async passkeyLoginOptions(@Query('username') username: string, @Res() res) {
        return res.sendSuccess(await this.authService.passkeyLoginOptions(username));
    }

    @Post('passkey/login-verify')
    async passkeyLoginVerify(@Body() dto: any, @Headers('user-agent') userAgent: string, @Req() req: any, @Res() res) {
        const parser = new UAParserLib.UAParser(userAgent);
        const result: any = parser.getResult();
        result.clientIp = extractClientIp(req);
        try {
            const data = await this.authService.passkeyLoginVerify(dto, result);
            const payload: any = data?.access_token ? this.jwtService.decode(data.access_token) : null;
            void this.audit.log({
                userId: payload?.id ? Number(payload.id) : undefined,
                userName: payload?.username,
                action: 'LOGIN_PASSKEY',
                entity: 'auth',
                meta: { outcome: 'SUCCESS', ua: userAgent || null },
                ip: extractClientIp(req),
                outcome: 'SUCCESS'
            });
            return res.sendSuccess(data);
        } catch (e: any) {
            void this.audit.log({
                action: 'LOGIN_PASSKEY',
                entity: 'auth',
                meta: { outcome: 'ERROR', message: e?.message || 'Login biometrik gagal', ua: userAgent || null },
                ip: extractClientIp(req),
                outcome: 'ERROR'
            });
            throw e;
        }
    }
}
