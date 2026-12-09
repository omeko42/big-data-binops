import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { jwtConstants } from './constants';
import { DataSource } from 'typeorm';

type CachedSession = {
    deviceId: number;
    userId: number;
    isActive: boolean;
    roleBdb: string;
    exp: number;
};

@Injectable()
export class AuthGuard implements CanActivate {
    private static readonly SESSION_CACHE_TTL_MS = 3000;
    private static readonly SESSION_CACHE_MAX_SIZE = 5000;
    private static readonly sessionCache = new Map<string, CachedSession>();

    constructor(
        private jwtService: JwtService,
        private readonly dataSource: DataSource
    ) {}

    /** Cabut segera cache lokal untuk 1 device_token (mis. saat logout). */
    static evictDeviceToken(deviceToken?: string | null): void {
        if (!deviceToken) return;
        AuthGuard.sessionCache.delete(String(deviceToken));
    }

    /** Cabut segera cache lokal untuk seluruh sesi milik userId (mis. saat suspend / ganti password). */
    static evictUserCache(userId?: number | string | null): void {
        const targetId = Number(userId || 0);
        if (!targetId) return;
        for (const [token, entry] of AuthGuard.sessionCache.entries()) {
            if (entry.userId === targetId) {
                AuthGuard.sessionCache.delete(token);
            }
        }
    }

    private static isUserRowActive(row: any): boolean {
        if (!row) return false;
        if (row.deleted_at || row.deactivated_at || row.self_deactivated_at) return false;
        const status = String(row.status || '').trim().toUpperCase();
        const approvalStatus = String(row.approval_status || 'APPROVED').trim().toUpperCase();
        if (approvalStatus !== 'APPROVED') return false;
        return status === 'AKTIF' || status === 'ACTIVE';
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const reqObj = context.switchToHttp().getRequest();
        if (
            reqObj.url &&
            (((reqObj.url.includes('/dpo/') || reqObj.url.includes('/pihak-terlibat/')) &&
                (reqObj.url.includes('/arsip') || reqObj.url.includes('/foto'))) ||
                reqObj.url.includes('/bdb/jukrah/stream/') ||
                reqObj.url.includes('/bdb/jukrah/share-challenge') ||
                reqObj.url.includes('/bdb/jukrah/verify-share') ||
                reqObj.url.includes('/bdb/jukrah/shared/') ||
                reqObj.url.includes('/bdb/jukrah/public/') ||
                reqObj.url.includes('/bdb/sharese/stream/') ||
                reqObj.url.includes('/bdb/sharese/share-challenge') ||
                reqObj.url.includes('/bdb/sharese/verify-share') ||
                reqObj.url.includes('/bdb/sharese/shared/') ||
                reqObj.url.includes('/bdb/sharese/public/') ||
                reqObj.url.includes('/bdb/panduan/stream/') ||
                reqObj.url.includes('/bdb/panduan/share-challenge') ||
                reqObj.url.includes('/bdb/panduan/verify-viewer') ||
                reqObj.url.includes('/bdb/panduan/public/') ||
                reqObj.url.includes('/bdb/system/orchestrator/queue-status'))
        ) {
            // Allow internal DPO archive/photo viewing, self-authenticating tokenized media stream, public sharese/panduan verification gate, and read-only queue status
            const optToken = this.extractTokenFromHeader(reqObj);
            if (optToken) {
                try {
                    reqObj['user'] = await this.jwtService.verifyAsync(optToken, {
                        secret: jwtConstants.secret
                    });
                } catch {}
            }
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const url = String(request.originalUrl || request.url || reqObj.url || '');
        const isLogoutEndpoint = url.includes('/Authentication/logout');

        const token = this.extractTokenFromHeader(request);
        if (!token) {
            throw new UnauthorizedException('Invalid token');
        }

        let payload: any;
        try {
            payload = await this.jwtService.verifyAsync(token, {
                secret: jwtConstants.secret
            });
        } catch {
            if (isLogoutEndpoint) {
                payload = this.jwtService.decode(token) || {};
                if (payload && payload.user && payload.id == null) {
                    payload.id = payload.user.id;
                }
                request['user'] = payload;
                return true;
            }
            throw new UnauthorizedException('Invalid token');
        }

        if (payload && payload.user && payload.id == null) {
            payload.id = payload.user.id;
        }
        request['user'] = payload;

        const organisasiId =
            payload.user?.organisasi_id ||
            payload.user?.organisasiId ||
            payload.user?.Organisasi?.id;

        if (!organisasiId && !isLogoutEndpoint) {
            throw new UnauthorizedException('Anda belum tergabung ke Organisasi');
        }

        const deviceToken = String(payload?.device_token || '').trim();
        const claimedUserId = Number(payload?.id || payload?.user?.id || 0);
        if (!deviceToken || !claimedUserId) {
            if (isLogoutEndpoint) return true;
            throw new UnauthorizedException('Invalid token');
        }

        const now = Date.now();
        let session = AuthGuard.sessionCache.get(deviceToken);
        if (!session || session.exp < now) {
            const rows = await this.dataSource.query(
                `SELECT d.id AS device_id,
                        u.id AS user_id,
                        u.status,
                        u.approval_status,
                        u.deactivated_at,
                        u.self_deactivated_at,
                        u.deleted_at,
                        u.role_bdb,
                        u.role_name
                 FROM auth_devices d
                 JOIN auth_users u ON u.id = d."userId"
                 WHERE d.device_token = $1
                   AND d.deleted_at IS NULL
                 LIMIT 1`,
                [deviceToken]
            );
            const row = rows?.[0];
            if (!row || Number(row.user_id) !== claimedUserId) {
                AuthGuard.sessionCache.delete(deviceToken);
                if (isLogoutEndpoint) return true;
                throw new UnauthorizedException('Invalid token');
            }
            const isActive = AuthGuard.isUserRowActive(row);
            const roleBdb = String(row.role_bdb || row.role_name || payload?.role_bdb || payload?.user?.role_bdb || '').trim().toLowerCase();
            session = {
                deviceId: Number(row.device_id),
                userId: Number(row.user_id),
                isActive,
                roleBdb,
                exp: now + AuthGuard.SESSION_CACHE_TTL_MS
            };
            if (isActive) {
                if (AuthGuard.sessionCache.size >= AuthGuard.SESSION_CACHE_MAX_SIZE) {
                    AuthGuard.sessionCache.clear();
                }
                AuthGuard.sessionCache.set(deviceToken, session);
            } else {
                AuthGuard.sessionCache.delete(deviceToken);
            }
        }

        if (!session.isActive) {
            if (isLogoutEndpoint) return true;
            throw new UnauthorizedException('Akun Anda tidak aktif atau telah dinonaktifkan.');
        }

        const method = String(request.method || '').toUpperCase();
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
            const isAllowedSessionEndpoint =
                isLogoutEndpoint ||
                url.includes('/Authentication/refresh') ||
                url.includes('/auth/logout') ||
                url.includes('/auth/refresh') ||
                url.includes('/network/probe');
            if (!isAllowedSessionEndpoint) {
                const roleBdb = session.roleBdb || String(
                    payload?.role_bdb ||
                    payload?.user?.role_bdb ||
                    payload?.role_name ||
                    payload?.user?.role_name ||
                    ''
                ).trim().toLowerCase();
                if (['testing', 'vendor_mitra', 'vendor', 'mitra'].includes(roleBdb)) {
                    throw new ForbiddenException(
                        'Akses akun Vendor / Mitra / Testing bersifat Read-Only (Hanya Lihat). Anda tidak diizinkan mengubah, menambah, atau menghapus data.'
                    );
                }
            }
        }

        return true;
    }

    private extractTokenFromHeader(request: Request): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}


