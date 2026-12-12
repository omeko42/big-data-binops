import { Body, Controller, Get, Param, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { AuthGuard } from '@app_core/auth/auth.guard';
import { AnevService } from './anev.service';
import { CrimeIntelService } from './crime-intel.service';

@UseGuards(AuthGuard)
@Controller('bdb/anev')
export class AnevController {
    constructor(
        private readonly service: AnevService,
        private readonly crimeIntel: CrimeIntelService
    ) {}

    @Get('meta')
    meta() {
        return this.service.meta();
    }

    /** Ringkasan dashboard CT/CC (di-scope per role: superadmin/admin=semua, operator=subtree satkernya). */
    @Get('dashboard')
    dashboard(@Query() q: Record<string, any>, @Req() req: any) {
        const uid = req?.user?.id ? Number(req.user.id) : undefined;
        return this.service.dashboard(q || {}, uid);
    }

    /** Endpoint terpisah khusus modul Peta Kejahatan (Nasional, Mabes/Bareskrim, 36 Wilkum Polda, & Drilldown Polres/Polsek). */
    @Get('peta-kejahatan')
    petaKejahatan(@Query() q: Record<string, any>, @Req() req: any) {
        const uid = req?.user?.id ? Number(req.user.id) : undefined;
        return this.service.petaKejahatan(q || {}, uid);
    }

    /** Tahap 1: Kalender Rawan Kejadian (Heatmap tanggal + Matriks 7x8 Hari x Jam + Overlay Operasi Satgas). */
    @Get('kalender-rawan')
    kalenderRawan(@Query() q: Record<string, any>, @Req() req: any) {
        const uid = req?.user?.id ? Number(req.user.id) : undefined;
        return this.crimeIntel.getKalenderRawan(q || {}, uid);
    }

    /** Tahap 2: Skor Dampak Perkara Internal (0-100) untuk Kasus Menonjol & Kasus Atensi. */
    @Get('skor-dampak-kasus')
    skorDampakKasus(@Query() q: Record<string, any>, @Req() req: any) {
        const uid = req?.user?.id ? Number(req.user.id) : undefined;
        return this.crimeIntel.getSkorDampakKasus(q || {}, uid);
    }

    /** Tahap 3: Radar Berita Kejahatan Resmi Polri (TribrataNews) + Skor Dampak 0-100 & Cross-check CAS. */
    @Get('radar-berita')
    radarBerita(@Query() q: Record<string, any>) {
        return this.crimeIntel.getRadarBerita(q || {});
    }

    @Get('rekap')
    rekap(@Query() q: Record<string, any>) {
        return this.service.rekap(q || {}, q?.parent);
    }

    @Get('rekap/export')
    async export(@Query() q: Record<string, any>, @Res() res: Response) {
        const { columns, rows } = await this.service.exportRows(q || {});
        const lbl: Record<string, string> = { PENYELIDIKAN: 'LIDIK', PENYIDIKAN: 'SIDIK' };
        const header = ['Kode', 'Satker', ...columns.map((c) => `${lbl[c.code] || c.code.replace(/_/g, ' ')} (${c.kategori})`), 'CT', 'CC', 'TOTAL', '% CC'];
        const esc = (v: any) => {
            const s = v == null ? '' : String(v);
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        const lines = [header.map(esc).join(',')];
        for (const r of rows) {
            const pct = r.TOTAL ? Math.round((r.CC / r.TOTAL) * 100) + '%' : '';
            const line = [r.kode, r.satker, ...columns.map((c) => r[c.code] ?? 0), r.CT, r.CC, r.TOTAL, pct];
            lines.push(line.map(esc).join(','));
        }
        const stamp = new Date().toISOString().slice(0, 10);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="anev-ct-cc-${stamp}.csv"`);
        return res.send('﻿' + lines.join('\n'));
    }

        @Post('lampiran/generate')
    async generateLampiran(@Body() body: any, @Req() req: any) {
        const uid = req?.user?.id ? Number(req.user.id) : undefined;
        return this.service.generateLampiranData(body || {}, uid);
    }

    @Post('lampiran/log-print')
    async logPrintLampiran(@Body() body: any, @Req() req: any) {
        const uid = req?.user?.id ? Number(req.user.id) : undefined;
        const ip = req?.headers?.['x-forwarded-for'] || req?.socket?.remoteAddress;
        const ua = req?.headers?.['user-agent'];
        return this.service.saveLampiranLog({
            ...body,
            userId: uid,
            ipAddress: Array.isArray(ip) ? ip[0] : ip,
            userAgent: ua
        });
    }

    @Get('lampiran/archives')
    async getLampiranArchives(@Query('limit') limit?: string) {
        return this.service.getLampiranArchives(undefined, limit ? parseInt(limit, 10) : 50);
    }

    @Get('lampiran/archives/:id')
    async getLampiranArchiveDetail(@Param('id') id: string) {
        return this.service.getLampiranArchiveDetail(parseInt(id, 10));
    }

}
