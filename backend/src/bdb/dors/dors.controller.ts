import { Body, Controller, Get, Param, Post, Put, Query, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '../../app_core/auth/auth.guard';
import { CurrentUserInterceptor } from '../../app_core/helper/interceptor/current-user.interceptor';
import { DorsService } from './dors.service';

// Seluruh endpoint di sini khusus superadmin/admin_binops/operator (sama seperti gate menu "Integrasi" di
// frontend)
@UseGuards(AuthGuard)
@UseInterceptors(CurrentUserInterceptor)
@Controller('bdb/dors')
export class DorsController {
    constructor(private readonly service: DorsService) {}

    /** Daftar sumber DORS (dinamis dari config). */
    @Get('sources')
    sources(@Req() req: any) {
        return this.service.getSources(req.user);
    }

    /** Monitor status tiap sumber (aktif/tidak + jumlah data). */
    @Get('status')
    status(@Req() req: any, @Query('from') from?: string, @Query('to') to?: string) {
        return this.service.status(req.user, from, to);
    }

    /** Config efektif (client id di-mask). */
    @Get('config')
    getConfig(@Req() req: any) {
        return this.service.getConfigPublic(req.user);
    }

    /** Client ID asli (tak di-mask) -- superadmin-only, buat verifikasi saat troubleshoot koneksi. */
    @Get('config/reveal')
    getConfigReveal(@Req() req: any) {
        return this.service.getConfigReveal(req.user);
    }

    /** Ubah config (base_url/client_header/client_id/timeout_ms + penjadwalan). Client id kosong = tak diubah. */
    @Put('config')
    saveConfig(
        @Req() req: any,
        @Body()
        body: {
            base_url?: string;
            client_header?: string;
            client_id?: string;
            timeout_ms?: number;
            sync_enabled?: boolean;
            sync_cron?: string;
            sync_days_back?: number;
            data_scope?: string;
        }
    ) {
        return this.service.saveConfig(req.user, body || {});
    }

    /**
     * Mulai penarikan data LP (manual) -- balas CEPAT dgn log_id, proses sesungguhnya jalan di latar
     * belakang (bisa berjam-jam utk backfill besar) supaya tak menggantungkan 1 request HTTP lama.
     * Kosongkan tanggal = pakai default config (mundur N hari s/d hari ini). Pantau progres via
     * GET sync/status/:logId (dipoll berkala dari UI).
     */
    @Post('sync')
    sync(@Req() req: any, @Body() body: { from?: string; to?: string; showby?: 'updated_at' | 'tgl_laporan' }) {
        return this.service.manualSyncStart(req.user, body?.from, body?.to, body?.showby);
    }

    /** Tarik LP spesifik secara instan on-demand berdasarkan No LP atau DORS ID */
    @Post('sync-single')
    syncSingle(
        @Req() req: any,
        @Body() body: { no_laporan?: string; dors_lp_id?: number; model_lp?: string; from?: string; to?: string }
    ) {
        return this.service.syncSingleLp(req.user, body);
    }

    /** Status live 1 job sync (poll tiap beberapa detik selama status='running'). */
    @Get('sync/status/:logId')
    syncStatus(@Req() req: any, @Param('logId') logId: string) {
        return this.service.getSyncJobStatus(req.user, parseInt(logId, 10));
    }

    /** Riwayat eksekusi sinkronisasi + info jadwal (mendukung paginasi penuh & filter tanpa batas penghapusan log). */
    @Get('sync/logs')
    logs(
        @Req() req: any,
        @Query('limit') limit?: string,
        @Query('page') page?: string,
        @Query('row') row?: string,
        @Query('status') status?: string,
        @Query('trigger') trigger?: string,
        @Query('search') search?: string,
        @Query('from') from?: string,
        @Query('to') to?: string
    ) {
        return this.service.recentLogs(req.user, limit ? parseInt(limit, 10) : 25, {
            page: page ? parseInt(page, 10) : 1,
            row: row ? parseInt(row, 10) : (limit ? parseInt(limit, 10) : 25),
            status,
            trigger,
            search,
            from,
            to
        });
    }

    /** Daftar Portal Integrasi Masuk (dinamis + kapabilitas + status). */
    @Get('portals')
    listPortals(@Req() req: any, @Query('search') search?: string, @Query('status') status?: string) {
        return this.service.listInboundPortals(req.user, { search, status });
    }

    /** Tambah Portal Integrasi Masuk baru. */
    @Post('portals')
    createPortal(@Req() req: any, @Body() body: any) {
        return this.service.saveInboundPortal(req.user, null, body || {});
    }

    /** Ubah Portal Integrasi Masuk. */
    @Put('portals/:id')
    updatePortal(@Req() req: any, @Param('id') id: string, @Body() body: any) {
        return this.service.saveInboundPortal(req.user, parseInt(id, 10), body || {});
    }

    /** Aktifkan / Nonaktifkan Portal Integrasi Masuk. */
    @Post('portals/:id/status')
    togglePortalStatus(@Req() req: any, @Param('id') id: string, @Body() body: { status_aktif?: boolean }) {
        return this.service.toggleInboundPortalStatus(req.user, parseInt(id, 10), body?.status_aktif);
    }

    /** Hapus Portal Integrasi Masuk. */
    @Post('portals/:id/delete')
    deletePortal(@Req() req: any, @Param('id') id: string) {
        return this.service.deleteInboundPortal(req.user, parseInt(id, 10));
    }

    /** Batalkan / hentikan proses sinkronisasi DORS yang sedang berjalan. */
    @Post('sync/cancel')
    cancelSync(@Req() req: any, @Body() body?: { logId?: number }) {
        return this.service.cancelSync(req.user, body?.logId);
    }

    /** Metrik terpadu DORS (total ditarik per model, unmapped, history delete, dan status scheduler). */
    @Get('metrics')
    getMetrics(@Req() req: any) {
        return this.service.getDorsMetrics(req.user);
    }

    /** Riwayat LP yang dihapus / dibatalkan di DORS (dari gk_history_delete). */
    @Get('history-delete')
    getHistoryDelete(
        @Req() req: any,
        @Query('page') page?: string,
        @Query('row') row?: string,
        @Query('search') search?: string,
        @Query('applied') applied?: string,
        @Query('from') from?: string,
        @Query('to') to?: string
    ) {
        return this.service.listHistoryDelete(req.user, {
            page: page ? parseInt(page, 10) : 1,
            row: row ? parseInt(row, 10) : 25,
            search,
            applied,
            from,
            to
        });
    }

    /** Tarik riwayat LP dihapus dari endpoint DORS gk_history_delete secara manual / on-demand. */
    @Post('history-delete/sync')
    syncHistoryDelete(@Req() req: any, @Body() body?: { from?: string; to?: string }) {
        return this.service.syncHistoryDelete(req.user, body?.from, body?.to);
    }

    /** Terapkan status penghapusan massal ke Laporan Polisi (soft delete) untuk data yang belum ter-apply. */
    @Post('history-delete/apply')
    applyHistoryDelete(@Req() req: any) {
        return this.service.applyPendingHistoryDelete(req.user);
    }

    /** Ringkasan data LP hasil tarikan (jumlah per model + sync terakhir). */
    @Get('data/stats')
    dataStats(@Req() req: any, @Query('from') from?: string, @Query('to') to?: string) {
        return this.service.dataStats(req.user, from, to);
    }

    /** Normalisasi ulang data raw yang belum terpecah ke tabel relasi (data lama). */
    @Post('normalize/backfill')
    backfill(@Req() req: any, @Body() body: { limit?: number }) {
        return this.service.backfillNormalization(req.user, body?.limit ?? 1000);
    }

    /** Daftar data LP hasil tarikan (paginasi + filter). */
    @Get('data')
    listData(
        @Req() req: any,
        @Query('model') model?: string,
        @Query('search') search?: string,
        @Query('level') level?: string,
        @Query('from') from?: string,
        @Query('to') to?: string,
        @Query('page') page?: string,
        @Query('row') row?: string
    ) {
        return this.service.listData(req.user, {
            model,
            search,
            level,
            from,
            to,
            page: page ? parseInt(page, 10) : 1,
            row: row ? parseInt(row, 10) : 25
        });
    }

    /** Pindai GAP LP per tanggal antara API DORS (showby=tgl_laporan) vs DB CAS. */
    @Get('gap-scan')
    gapScan(@Req() req: any, @Query('from') from?: string, @Query('to') to?: string) {
        return this.service.scanDorsDateGaps(req.user, from, to);
    }

    /** Tarik ulang & selamatkan LP bolong (termasuk halaman HTTP 501) memakai Time-Window Bisection. */
    @Post('gap-rescue')
    gapRescue(@Req() req: any, @Body() body: { from?: string; to?: string; date?: string; max_days?: number }) {
        return this.service.rescueDorsGaps(req.user, body || {});
    }

    /** Mulai / lanjutkan penarikan mundur GAP DORS otomatis (per minggu 2026..2021, per bulan 2020..2002). */
    @Post('gap-backfill/start')
    gapBackfillStart(@Req() req: any, @Body() body: { from?: string; to?: string; reset_errors?: boolean }) {
        return this.service.startGapBackfill(req.user, body || {});
    }

    /** Jeda penarikan mundur GAP DORS. */
    @Post('gap-backfill/pause')
    gapBackfillPause(@Req() req: any) {
        return this.service.pauseGapBackfill(req.user);
    }

    /** Pantau progres live penarikan mundur GAP DORS. */
    @Get('gap-backfill/status')
    gapBackfillStatus(@Req() req: any) {
        return this.service.getGapBackfillStatus(req.user);
    }

    /** Pantau status Auto-Mapping Probe (bdb_dors_raw_lp -> bdb_laporan_polisi). */
    @Get('mapping-probe/status')
    mappingProbeStatus(@Req() req: any) {
        return this.service.getMappingProbeStatus(req.user);
    }

    /** Picu Auto-Mapping Probe on-demand (atau toggle enabled). */
    @Post('mapping-probe/run')
    mappingProbeRun(@Req() req: any, @Body() body?: { force?: boolean; enabled?: boolean }) {
        return this.service.triggerMappingProbe(req.user, body || {});
    }
}
