import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AppCoreModule } from './app_core/app_core.module';
import * as dotenv from 'dotenv';
import * as express from 'express';
import * as cookieParser from 'cookie-parser';
// somewhere in your initialization file
import { ErrorExceptionFilter } from '@app_core/helper/service/errorException.helper.service';
import { CoreLogger } from '@app_core/helper/service/loger.service';
import * as compression from 'compression';
import { ValidationPipe } from '@nestjs/common';
import { runPendingMigrations } from './run-pending-migrations';
async function bootstrap() {
    // dotenv duluan di sini (bukan cuma nunggu baris dotenv.config() di bawah, atau
    // DatabaseModule punya sendiri) -- runPendingMigrations() butuh process.env.DB_* SEBELUM
    // NestFactory.create(AppModule) (yg baru trigger DatabaseModule-nya sendiri) supaya migration
    // pending selesai lebih dulu drpd ada service manapun sempat query tabel yg belum ada.
    dotenv.config();
    await runPendingMigrations();
    const app = await NestFactory.create(AppModule);
    const logger = new CoreLogger();
    app.useLogger(logger);
    const globalPrefix = process.env.GLOBAL_PREFIX || '';
    app.setGlobalPrefix(globalPrefix);
    const appCoreModule = app.get(AppCoreModule);
    appCoreModule.setApplication(app);
    dotenv.config();

    app.use(
        express.json({
            limit: '50mb',
            verify: (req: any, _res: any, buf: Buffer) => {
                if (req?.originalUrl && String(req.originalUrl).includes('/webhook/whatsapp')) {
                    req.rawBody = buf;
                }
            }
        })
    );
    app.use(express.urlencoded({ limit: '50mb', extended: true }));
    app.use(cookieParser());
    app.useGlobalFilters(new ErrorExceptionFilter());
    app.use(compression());

    // Security Headers, Real-IP Trust Proxy & Fingerprint Hardening
    try {
        const expressInstance = app.getHttpAdapter().getInstance();
        expressInstance.disable('x-powered-by');
        expressInstance.set('trust proxy', 'loopback, linklocal, uniquelocal');
    } catch {}
    app.use((_req: any, res: any, next: any) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'SAMEORIGIN');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
        next();
    });

    // Strict CORS Allowlist (Production CAS + Internal VPN + Local Dev)
    const allowedOrigins = new Set<string>(
        [
            process.env.FRONTEND,
            'https://cas.bareskrim.polri.go.id',
            'http://cas.bareskrim.polri.go.id',
            'http://10.200.210.232:3000',
            'http://10.200.210.232'
        ]
            .filter(Boolean)
            .map((u) => String(u).replace(/\/+$/, ''))
    );
    app.enableCors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            const clean = String(origin).replace(/\/+$/, '');
            if (
                allowedOrigins.has(clean) ||
                /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean) ||
                /^https?:\/\/10\.200\.210\.\d+(:\d+)?$/i.test(clean)
            ) {
                return callback(null, true);
            }
            return callback(new Error('CORS origin tidak diizinkan'), false);
        },
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: 'Authorization,Content-Type,Accept,X-Device-Fingerprint,x-device-fingerprint,X-Requested-With',
        credentials: true
    });
    await app.listen(process.env.PORT);
}
bootstrap();
