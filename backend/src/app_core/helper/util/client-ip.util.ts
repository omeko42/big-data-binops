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
