import * as https from 'https';

/**
 * Ekstrak alamat IP asli klien di balik reverse-proxy internal (Nginx 10.200.210.232).
 * Prioritas: X-Real-IP -> entri pertama X-Forwarded-For -> req.ip -> remoteAddress.
 * Menghapus prefix IPv4-mapped IPv6 (::ffff:) agar log audit bersih & mudah ditelusuri.
 */
export function extractClientIp(req: any): string | undefined {
    if (!req) return undefined;
    const headers = req.headers || {};

    const cleanIp = (raw: any): string | undefined => {
        if (!raw) return undefined;
        const val = Array.isArray(raw) ? raw[0] : String(raw);
        const first = val.split(',')[0]?.trim();
        if (!first) return undefined;
        return first.replace(/^::ffff:/i, '');
    };

    const isInternalProxy = (ip?: string): boolean => {
        if (!ip) return true;
        return (
            ip === '127.0.0.1' ||
            ip === '::1' ||
            ip.startsWith('10.200.210.') ||
            ip.startsWith('172.17.') ||
            ip.startsWith('172.18.') ||
            ip.startsWith('172.19.') ||
            ip.startsWith('172.20.')
        );
    };

    const realIp = cleanIp(headers['x-real-ip']);
    if (realIp && !isInternalProxy(realIp)) return realIp;

    const xffRaw = headers['x-forwarded-for'];
    if (xffRaw) {
        const parts = (Array.isArray(xffRaw) ? xffRaw.join(',') : String(xffRaw))
            .split(',')
            .map((p) => cleanIp(p))
            .filter(Boolean) as string[];
        const external = parts.find((p) => !isInternalProxy(p));
        if (external) return external;
        if (parts[0]) return parts[0];
    }

    if (realIp) return realIp;
    return cleanIp(req.ip) || cleanIp(req.socket?.remoteAddress) || cleanIp(req.connection?.remoteAddress);
}

export type IpGeoInfo = {
    ip: string;
    label: string;
    city: string | null;
    region: string | null;
    country: string | null;
    isp: string | null;
    lat: number | null;
    lon: number | null;
    is_private: boolean;
};

const GEO_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const GEO_CACHE_MAX = 5000;
const geoCache = new Map<string, { data: IpGeoInfo; exp: number }>();

export function isPrivateOrLocalIp(ip?: string | null): boolean {
    const clean = String(ip || '').trim().replace(/^::ffff:/i, '');
    if (!clean) return true;
    return (
        clean === '127.0.0.1' ||
        clean === '::1' ||
        clean === 'localhost' ||
        /^10\./.test(clean) ||
        /^192\.168\./.test(clean) ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(clean) ||
        /^fc00:|^fe80:/i.test(clean)
    );
}

/**
 * Resolusi posisi geografis nyata (kota, provinsi, negara, ISP, koordinat) dari IP publik.
 * Menggunakan cache in-memory 6 jam & timeout ketat 2,2 detik agar tidak pernah memperlambat login/API.
 */
export async function resolveIpGeoLocation(rawIp?: string | null): Promise<IpGeoInfo> {
    const ip = String(rawIp || '').split(',')[0].trim().replace(/^::ffff:/i, '');
    if (!ip) {
        return {
            ip: '',
            label: 'Lokasi tidak terdeteksi',
            city: null,
            region: null,
            country: null,
            isp: null,
            lat: null,
            lon: null,
            is_private: true
        };
    }

    if (isPrivateOrLocalIp(ip)) {
        return {
            ip,
            label: 'Jaringan Intranet / Internal Polri',
            city: null,
            region: null,
            country: 'Indonesia',
            isp: 'Intranet Polri',
            lat: null,
            lon: null,
            is_private: true
        };
    }

    const now = Date.now();
    const cached = geoCache.get(ip);
    if (cached && cached.exp > now) return cached.data;

    const fallback: IpGeoInfo = {
        ip,
        label: 'Jaringan Publik (Lokasi belum teridentifikasi)',
        city: null,
        region: null,
        country: null,
        isp: null,
        lat: null,
        lon: null,
        is_private: false
    };

    try {
        const json = await new Promise<any>((resolve, reject) => {
            const req = https.get(
                `https://ipwho.is/${encodeURIComponent(ip)}`,
                { timeout: 2200, headers: { 'User-Agent': 'CAS-Bareskrim-Security/1.0' } },
                (res) => {
                    if (res.statusCode !== 200) {
                        res.resume();
                        return resolve(null);
                    }
                    let body = '';
                    res.on('data', (chunk) => {
                        body += chunk;
                        if (body.length > 32768) req.destroy();
                    });
                    res.on('end', () => {
                        try {
                            resolve(JSON.parse(body));
                        } catch {
                            resolve(null);
                        }
                    });
                }
            );
            req.on('timeout', () => {
                req.destroy();
                resolve(null);
            });
            req.on('error', () => resolve(null));
        });

        if (json && json.success === true) {
            const city = String(json.city || '').trim() || null;
            const region = String(json.region || '').trim() || null;
            const country = String(json.country || '').trim() || null;
            const isp = String(json.connection?.isp || json.connection?.org || '').trim() || null;
            const lat = typeof json.latitude === 'number' && Number.isFinite(json.latitude) ? Number(json.latitude.toFixed(5)) : null;
            const lon = typeof json.longitude === 'number' && Number.isFinite(json.longitude) ? Number(json.longitude.toFixed(5)) : null;
            const parts = [city, region, country].filter((v, idx, arr) => v && arr.indexOf(v) === idx);
            const label = parts.length ? parts.join(', ') : fallback.label;
            const resolved: IpGeoInfo = { ip, label, city, region, country, isp, lat, lon, is_private: false };
            if (geoCache.size >= GEO_CACHE_MAX) {
                const firstKey = geoCache.keys().next().value;
                if (firstKey) geoCache.delete(firstKey);
            }
            geoCache.set(ip, { data: resolved, exp: now + GEO_CACHE_TTL_MS });
            return resolved;
        }
    } catch {}

    geoCache.set(ip, { data: fallback, exp: now + 10 * 60 * 1000 });
    return fallback;
}
