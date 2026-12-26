import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { DataSource } from 'typeorm';
import { readFileSync } from 'fs';
import { join } from 'path';
import { LaporanPolisiService } from '../laporan-polisi/laporan-polisi.service';
import { SatkerService } from '../satker/satker.service';
import { SyncLogStore } from './sync-log.store';

export type DorsSource = { key: string; label: string; path: string; kategori?: string };
type DorsConfig = {
    base_url: string;
    client_id: string;
    client_header: string;
    timeout_ms: number;
    sync_enabled: boolean;
    sync_mode: 'interval' | 'cron';
    sync_interval_minutes: number;
    sync_cron: string;
    sync_days_back: number;
    data_scope: string;
};

/**
 * Integrasi DORS. Konfigurasi (base url / client id / header / timeout) tersimpan
 * di tabel bdb_dors_config (bisa diubah dari UI), fallback ke ENV DORS_*.
 * Daftar sumber dinamis dari config/dors-sources.json.
 */
const DORS_CRON_NAME = 'dors-lp-sync';
const DORS_INTERVAL_NAME = 'dors-lp-sync-interval';

@Injectable()
export class DorsService implements OnModuleInit {
    private readonly logger = new Logger('DorsService');
    private syncing = false; // guard: cegah dua sync jalan bersamaan
    private lastSyncActivityAt = 0; // watchdog: cegah flag syncing terkunci selamanya jika promise menggantung
    private stopRequested = false; // flag: hentikan proses sync segera bila dibatalkan
    private gapBackfillLoopRunning = false; // guard: maks 1 loop backfill per worker container
    private mappingProbeTimer: NodeJS.Timeout | null = null;
    private configWatcherTimer: NodeJS.Timeout | null = null;
    private lastConfigUpdatedAt = '';
    private static readonly MAPPING_PROBE_INTERVAL_MS = 5 * 60_000;
    private readonly workerInstanceId = `${process.env.HOSTNAME || 'api'}-${process.pid}`;
    private syncLogStore: SyncLogStore | null = null;
    private configSchemaCheck: Promise<void> | null = null;

    private isCronDisabled(): boolean {
        if (String(process.env.DISABLE_CRON || '').toLowerCase() === 'true') return true;
        const idx = process.env.NODE_APP_INSTANCE;
        return idx !== undefined && idx !== '0';
    }

    private get syncLogs(): SyncLogStore {
        return this.syncLogStore ||= new SyncLogStore(this.dataSource, this.logger);
    }

    async onModuleDestroy() {
        if (this.mappingProbeTimer) {
            clearInterval(this.mappingProbeTimer);
            this.mappingProbeTimer = null;
        }
        if (this.configWatcherTimer) {
            clearInterval(this.configWatcherTimer);
            this.configWatcherTimer = null;
        }
        if (this.syncLogStore) await this.syncLogStore.close();
    }
    private nextIntervalRun: Date | null = null; // perkiraan waktu jalan berikutnya (mode interval)
    constructor(
        private readonly dataSource: DataSource,
        private readonly scheduler: SchedulerRegistry,
        private readonly laporanPolisi: LaporanPolisiService,
        private readonly satkerService: SatkerService
    ) {}

    /** Saat boot: siapkan tabel normalisasi, bersihkan job sync yg "nyangkut" dari sebelum restart, pasang jadwal. */
    async onModuleInit() {
        try {
            await this.ensureNormalizedTables();
        } catch (e: any) {
            this.logger.warn('gagal menyiapkan tabel normalisasi DORS: ' + (e?.message || e));
        }
        try {
            await this.cleanupOrphanedSyncJobs();
        } catch (e: any) {
            this.logger.warn('gagal bersihkan job sync nyangkut: ' + (e?.message || e));
        }
        try {
            await this.reloadSchedule();
        } catch (e: any) {
            this.logger.warn('gagal pasang jadwal DORS saat boot: ' + (e?.message || e));
        }
        this.checkStartupSync().catch((e: any) => this.logger.error('Startup sync DORS error: ' + (e?.message || e)));
        if (!this.isCronDisabled()) {
            setTimeout(() => {
                this.autoResumeGapBackfillIfEnabled().catch((e: any) => this.logger.warn('Auto-resume gap backfill gagal: ' + (e?.message || e)));
            }, 15_000);
            this.startConfigWatcher();
        }
        this.startMappingProbeScheduler();
    }

    /** Pantau perubahan bdb_dors_config dari worker lain (multi-container) agar toggle auto-sync langsung aktif di primary. */
    private startConfigWatcher(): void {
        if (this.isCronDisabled() || this.configWatcherTimer) return;
        this.configWatcherTimer = setInterval(async () => {
            try {
                const rows = await this.syncLogs.query(`select updated_at from bdb_dors_config where id = 1`);
                const ts = rows?.[0]?.updated_at ? new Date(rows[0].updated_at).toISOString() : '';
                if (ts && ts !== this.lastConfigUpdatedAt) {
                    const firstInit = !this.lastConfigUpdatedAt;
                    this.lastConfigUpdatedAt = ts;
                    if (!firstInit) {
                        this.logger.log('[DorsService] Terdeteksi perubahan konfigurasi DORS dari worker lain, memuat ulang jadwal...');
                        await this.reloadSchedule();
                    }
                }
            } catch {}
        }, 30_000);
        if (typeof (this.configWatcherTimer as any)?.unref === 'function') {
            (this.configWatcherTimer as any).unref();
        }
    }

    private async checkStartupSync() {
        if (this.isCronDisabled()) return;
        try {
            const cfg = await this.getConfig();
            if (!cfg.sync_enabled || !cfg.client_id) return;

            const lastRows = await this.syncLogs.query(
                `select started_at, status from bdb_dors_sync_log where status='success' order by started_at desc limit 1`
            );
            const lastSync = lastRows[0]?.started_at ? new Date(lastRows[0].started_at).getTime() : 0;
            const intervalMs = Math.max(15, cfg.sync_interval_minutes) * 60_000;
            const now = Date.now();

            if (now - lastSync > intervalMs) {
                this.logger.log(`[DorsService] Sync terakhir (${lastRows[0]?.started_at ? new Date(lastRows[0].started_at).toLocaleString() : 'belum ada'}) telah melewati interval (${cfg.sync_interval_minutes}m). Menjadwalkan startup sync dalam 10 detik...`);
                setTimeout(() => {
                    this.runScheduledSync().catch((e) => this.logger.error('Startup DORS sync gagal: ' + (e?.message || e)));
                }, 10_000);
            }
        } catch (err: any) {
            this.logger.warn('Gagal cek status startup sync DORS: ' + (err?.message || err));
        }
    }

    /**
     * Job dgn status='running' yg masih ada saat server BARU nyala pasti sisa dari sebelum restart/crash
     * -- proses aslinya sudah pasti mati (flag `syncing` di memori otomatis reset ke false tiap boot),
     * jadi baris itu cuma nyangkut nampilin "sedang berjalan" padahal tidak. Ditandai jelas supaya admin
     * tahu harus klik "Tarik Sekarang" lagi (aman diulang -- checkpoint per-chunk yg sudah beres tak
     * diulang krn insert idempotent by dors_lp_id), bukan dibiarkan terlihat seperti masih berjalan.
     */
    private async cleanupOrphanedSyncJobs() {
        await this.ensureConfigTable();
        // Worker non-primary (DISABLE_CRON=true) tidak boleh mematikan job sync yg sedang jalan di primary saat restart.
        if (this.isCronDisabled()) return;
        const rows = await this.syncLogs.query(
            `update bdb_dors_sync_log set status='error', stopped_reason='Proses terhenti (server restart/mati sebelum selesai). Progres sebagian sudah tersimpan (aman, tidak dobel) -- klik "Tarik Sekarang" lagi dgn rentang yg sama utk melanjutkan.', error='Terputus oleh restart server.', finished_at=now(), updated_at=now()
             where status='running' returning id`
        );
        if (rows.length) this.logger.warn(`Ditemukan ${rows.length} job sync DORS nyangkut dari sebelum restart, ditandai error.`);
    }

    private async ensureConfigTable() {
        if (!this.configSchemaCheck) {
            this.configSchemaCheck = (async () => {
                await this.syncLogs.query(`alter table bdb_dors_sync_log add column if not exists updated_at timestamptz not null default now()`);
                await this.syncLogs.query(`select id,base_url,client_id,client_header,timeout_ms,
                    sync_enabled,sync_mode,sync_interval_minutes,sync_cron,sync_days_back,data_scope
                    from bdb_dors_config where false`);
                await this.syncLogs.query(`select id,status,trigger,from_date,to_date,total_fetched,
                    total_upserted,sources_json,error,stopped_reason,started_at,finished_at,duration_ms,
                    attempt,max_attempts,current_source,current_page,current_last_page,
                    current_chunk_from,current_chunk_to,chunks_done,chunks_total,updated_at
                    from bdb_dors_sync_log where false`);
            })().catch((error) => { this.configSchemaCheck = null; throw error; });
        }
        await this.configSchemaCheck;
    }

    private async ensureConfigTableForMigration() {
        await this.dataSource.query(`
            create table if not exists bdb_dors_config (
                id int primary key default 1,
                base_url text,
                client_id text,
                client_header text,
                timeout_ms integer,
                updated_at timestamp not null default now(),
                constraint bdb_dors_config_single check (id = 1)
            );
        `);
        // kolom penjadwalan (idempotent, selaras migrasi 015)
        await this.dataSource.query(`
            alter table bdb_dors_config add column if not exists sync_enabled          boolean not null default false;
            alter table bdb_dors_config add column if not exists sync_mode             text    not null default 'interval';
            alter table bdb_dors_config add column if not exists sync_interval_minutes integer not null default 30;
            alter table bdb_dors_config add column if not exists sync_cron             text    not null default '0 2 * * *';
            alter table bdb_dors_config add column if not exists sync_days_back        integer not null default 1;
            alter table bdb_dors_config add column if not exists data_scope            text    not null default 'OPERASIONAL';
            create table if not exists bdb_dors_sync_log (
                id bigserial primary key,
                trigger text not null default 'manual',
                from_date date, to_date date,
                status text not null default 'running',
                total_fetched integer not null default 0,
                total_upserted integer not null default 0,
                sources_json jsonb not null default '[]'::jsonb,
                error text,
                started_at timestamp not null default now(),
                finished_at timestamp, duration_ms integer
            );
            -- Progress live + checkpoint per-halaman (idempotent, selaras migrasi lanjutan) --
            -- sources_json diperbarui TIAP HALAMAN selama proses jalan (bukan cuma di akhir), jadi
            -- bisa dipoll dari UI utk lihat "sedang di halaman berapa" tanpa nunggu selesai/gagal.
            alter table bdb_dors_sync_log add column if not exists attempt integer not null default 1;
            alter table bdb_dors_sync_log add column if not exists max_attempts integer not null default 5;
            alter table bdb_dors_sync_log add column if not exists current_source text;
            alter table bdb_dors_sync_log add column if not exists current_page integer;
            alter table bdb_dors_sync_log add column if not exists current_last_page integer;
            alter table bdb_dors_sync_log add column if not exists stopped_reason text;
            -- rentang tanggal DIPECAH jadi beberapa chunk (lihat splitIntoChunks) supaya backfill besar
            -- (mis. 1 tahun) tak jadi satu proses raksasa tak terputus -- tiap chunk checkpoint sendiri.
            alter table bdb_dors_sync_log add column if not exists current_chunk_from date;
            alter table bdb_dors_sync_log add column if not exists current_chunk_to date;
            alter table bdb_dors_sync_log add column if not exists chunks_done integer;
            alter table bdb_dors_sync_log add column if not exists chunks_total integer;
        `);
    }

    private envConfig(): DorsConfig {
        return {
            base_url: (process.env.DORS_BASE_URL || 'https://dors.stamaops.polri.go.id/api/v1').replace(/\/+$/, ''),
            client_id: process.env.DORS_CLIENT_ID || '',
            client_header: process.env.DORS_CLIENT_HEADER || 'CLIENTID',
            timeout_ms: parseInt(process.env.DORS_TIMEOUT_MS || '20000', 10),
            sync_enabled: false,
            sync_mode: 'interval',
            sync_interval_minutes: 30,
            sync_cron: '0 2 * * *',
            sync_days_back: 1,
            data_scope: 'OPERASIONAL'
        };
    }

    /** Config efektif: DB (jika ada) menimpa ENV. */
    async getConfig(): Promise<DorsConfig> {
        const env = this.envConfig();
        try {
            await this.ensureConfigTable();
            const rows = await this.syncLogs.query(
                'select base_url, client_id, client_header, timeout_ms, sync_enabled, sync_mode, sync_interval_minutes, sync_cron, sync_days_back, data_scope from bdb_dors_config where id = 1'
            );
            if (rows.length) {
                const r = rows[0];
                return {
                    base_url: (r.base_url || env.base_url).replace(/\/+$/, ''),
                    client_id: r.client_id ?? env.client_id,
                    client_header: r.client_header || env.client_header,
                    timeout_ms: r.timeout_ms || env.timeout_ms,
                    sync_enabled: r.sync_enabled ?? env.sync_enabled,
                    sync_mode: r.sync_mode === 'cron' ? 'cron' : 'interval',
                    sync_interval_minutes: r.sync_interval_minutes ?? env.sync_interval_minutes,
                    sync_cron: r.sync_cron || env.sync_cron,
                    sync_days_back: r.sync_days_back ?? env.sync_days_back,
                    data_scope: r.data_scope || env.data_scope
                };
            }
        } catch (e: any) {
            this.logger.warn('baca config DORS gagal, pakai env: ' + (e?.message || e));
        }
        return env;
    }

    async saveConfig(authUser: any, p: Partial<DorsConfig>) {
        this.assertAdmin(authUser);
        await this.ensureConfigTable();
        const cur = await this.getConfig();
        const scope = ['TEST', 'OPERASIONAL', 'ARCHIVE'].includes(String(p.data_scope)) ? String(p.data_scope) : cur.data_scope;
        const next: DorsConfig = {
            base_url: (p.base_url ?? cur.base_url).replace(/\/+$/, ''),
            // client_id hanya ditimpa bila diisi (biar tidak terhapus saat kosong)
            client_id: p.client_id !== undefined && p.client_id !== '' ? p.client_id : cur.client_id,
            client_header: p.client_header ?? cur.client_header,
            timeout_ms: Number(p.timeout_ms ?? cur.timeout_ms) || 20000,
            sync_enabled: p.sync_enabled ?? cur.sync_enabled,
            sync_mode: p.sync_mode === 'cron' || p.sync_mode === 'interval' ? p.sync_mode : cur.sync_mode,
            sync_interval_minutes: Math.max(1, Math.min(1440, Number(p.sync_interval_minutes ?? cur.sync_interval_minutes) || 30)),
            sync_cron: this.validCron(p.sync_cron) ? String(p.sync_cron) : cur.sync_cron,
            sync_days_back: Math.max(0, Math.min(365, Number(p.sync_days_back ?? cur.sync_days_back) || 0)),
            data_scope: scope
        };
        await this.dataSource.query(
            `insert into bdb_dors_config (id, base_url, client_id, client_header, timeout_ms, sync_enabled, sync_mode, sync_interval_minutes, sync_cron, sync_days_back, data_scope, updated_at)
             values (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now())
             on conflict (id) do update set base_url=$1, client_id=$2, client_header=$3, timeout_ms=$4,
                 sync_enabled=$5, sync_mode=$6, sync_interval_minutes=$7, sync_cron=$8, sync_days_back=$9, data_scope=$10, updated_at=now()`,
            [next.base_url, next.client_id, next.client_header, next.timeout_ms, next.sync_enabled, next.sync_mode, next.sync_interval_minutes, next.sync_cron, next.sync_days_back, next.data_scope]
        );
        await this.reloadSchedule(); // terapkan jadwal baru langsung
        return { status: 1, data: this.publicConfig(next), message: 'Konfigurasi DORS disimpan' };
    }

    private validCron(expr?: string): boolean {
        if (!expr || typeof expr !== 'string') return false;
        try {
            // CronJob melempar bila ekspresi tidak valid
            new CronJob(expr, () => {});
            return true;
        } catch {
            return false;
        }
    }

    /** Pasang / lepas jadwal sesuai config (dipanggil saat boot & tiap simpan config). */
    async reloadSchedule() {
        const cfg = await this.getConfig();
        this.clearSchedule();
        try {
            const tsRows = await this.syncLogs.query(`select updated_at from bdb_dors_config where id = 1`);
            if (tsRows?.[0]?.updated_at) {
                this.lastConfigUpdatedAt = new Date(tsRows[0].updated_at).toISOString();
            }
        } catch {}
        if (this.isCronDisabled()) {
            this.logger.log('Jadwal sync DORS dinonaktifkan pada instance ini (DISABLE_CRON=true).');
            return;
        }
        if (!cfg.sync_enabled) {
            this.logger.log('Jadwal sync DORS non-aktif.');
            return;
        }
        if (cfg.sync_mode === 'interval') {
            const ms = Math.max(1, cfg.sync_interval_minutes) * 60_000;
            const handle = setInterval(() => {
                this.runScheduledSync().catch((e) => this.logger.error('sync terjadwal gagal: ' + (e?.message || e)));
            }, ms);
            this.scheduler.addInterval(DORS_INTERVAL_NAME, handle);
            this.nextIntervalRun = new Date(Date.now() + ms); // perkiraan jalan berikutnya
            this.logger.log(`Jadwal sync DORS aktif: tiap ${cfg.sync_interval_minutes} menit (mundur ${cfg.sync_days_back} hari, scope ${cfg.data_scope}).`);
        } else {
            if (!this.validCron(cfg.sync_cron)) {
                this.logger.warn('Ekspresi cron DORS tidak valid, jadwal tidak dipasang.');
                return;
            }
            const job = new CronJob(cfg.sync_cron, () => {
                this.runScheduledSync().catch((e) => this.logger.error('sync terjadwal gagal: ' + (e?.message || e)));
            });
            this.scheduler.addCronJob(DORS_CRON_NAME, job as any);
            job.start();
            this.logger.log(`Jadwal sync DORS aktif: cron "${cfg.sync_cron}" (mundur ${cfg.sync_days_back} hari, scope ${cfg.data_scope}).`);
        }
    }

    private clearSchedule() {
        try {
            this.scheduler.getCronJob(DORS_CRON_NAME).stop();
            this.scheduler.deleteCronJob(DORS_CRON_NAME);
        } catch {
            /* belum ada */
        }
        try {
            this.scheduler.deleteInterval(DORS_INTERVAL_NAME);
        } catch {
            /* belum ada */
        }
        this.nextIntervalRun = null;
    }

    private publicConfig(c: DorsConfig) {
        return {
            base_url: c.base_url,
            client_header: c.client_header,
            timeout_ms: c.timeout_ms,
            client_configured: !!c.client_id,
            client_id_masked: c.client_id ? `${c.client_id.slice(0, 4)}••••${c.client_id.slice(-4)}` : '',
            sync_enabled: c.sync_enabled,
            sync_mode: c.sync_mode,
            sync_interval_minutes: c.sync_interval_minutes,
            sync_cron: c.sync_cron,
            sync_days_back: c.sync_days_back,
            data_scope: c.data_scope,
            next_run: this.nextRun(c)
        };
    }

    private nextRun(c: DorsConfig): string | null {
        if (!c.sync_enabled) return null;
        if (c.sync_mode === 'interval') {
            return this.nextIntervalRun ? this.nextIntervalRun.toISOString() : null;
        }
        if (!this.validCron(c.sync_cron)) return null;
        try {
            const j = new CronJob(c.sync_cron, () => {});
            return j.nextDate().toISO();
        } catch {
            return null;
        }
    }

    /** Semua endpoint DORS (monitor/config/data) dibatasi khusus superadmin dan admin binops. */
    private assertAdmin(authUser: any) {
        const role = String(authUser?.role_bdb || authUser?.role_name || '').toLowerCase();
        const orgRole = String(authUser?.OrganisasiRole?.role_name || '').toLowerCase();
        if (
            ['superadmin', 'admin_binops'].includes(role) ||
            role.includes('admin') ||
            role.includes('super') ||
            orgRole.includes('admin')
        ) {
            return;
        }
        throw new ForbiddenException('Hanya Superadmin atau Admin Binops yang dapat mengakses Integrasi DORS.');
    }

    async getConfigPublic(authUser: any) {
        this.assertAdmin(authUser);
        return { status: 1, data: this.publicConfig(await this.getConfig()) };
    }

    /** Client ID asli (tak di-mask) -- superadmin-only, dipakai utk verifikasi konfigurasi saat troubleshoot. */
    async getConfigReveal(authUser: any) {
        const role = String(authUser?.role_bdb || '').toLowerCase();
        if (role !== 'superadmin') {
            throw new ForbiddenException('Hanya superadmin yang dapat melihat Client ID asli.');
        }
        const cfg = await this.getConfig();
        return { status: 1, data: { client_id: cfg.client_id } };
    }

    sources(): DorsSource[] {
        try {
            const p = join(process.cwd(), 'config', 'dors-sources.json');
            const raw = JSON.parse(readFileSync(p, 'utf8'));
            if (Array.isArray(raw) && raw.length) return raw;
        } catch (e: any) {
            this.logger.warn('config/dors-sources.json tidak terbaca, pakai default: ' + (e?.message || e));
        }
        return [
            { key: 'lp_a', label: 'LP Model A', path: 'lp_a', kategori: 'lp_model_a' },
            { key: 'lp_b', label: 'LP Model B', path: 'lp_b', kategori: 'lp_model_b' }
        ];
    }

    getSources(authUser: any) {
        this.assertAdmin(authUser);
        return { status: 1, data: this.sources().map((s) => ({ key: s.key, label: s.label, path: s.path, kategori: s.kategori })) };
    }

    private twoDigit(n: number) {
        return String(n).padStart(2, '0');
    }
    private ymd(d: Date) {
        return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d);
    }

    private async checkOne(cfg: DorsConfig, src: DorsSource, from?: string, to?: string) {
        const today = this.ymd(new Date());
        const f = from || today;
        const t = to || today;
        const url = `${cfg.base_url}/${src.path}?from=${f}&to=${t}&from_hour=00:00:00&to_hour=23:59:59&page=1&showby=updated_at&order_by=updated_at`;
        const started = Date.now();
        try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), cfg.timeout_ms);
            const res = await fetch(url, { signal: ctrl.signal, headers: { [cfg.client_header]: cfg.client_id, Accept: 'application/json' } });
            clearTimeout(timer);
            let total: number | null = null;
            let currentPage: number | null = null;
            let lastPage: number | null = null;
            let bodyOk = true;
            let msg: string | undefined;
            try {
                const j: any = await res.json();
                if (j && j.status === false) {
                    bodyOk = false;
                    msg = j.msg || 'ditolak DORS';
                }
                total = typeof j?.total === 'number' ? j.total : Array.isArray(j?.data) ? j.data.length : null;
                currentPage = j?.current_page ?? null;
                lastPage = j?.last_page ?? null;
            } catch {
                bodyOk = false;
                msg = 'respons bukan JSON';
            }
            return { key: src.key, label: src.label, path: src.path, url, active: res.ok && bodyOk, http_status: res.status, total, current_page: currentPage, last_page: lastPage, error: bodyOk ? undefined : msg, ms: Date.now() - started, checked_at: new Date().toISOString() };
        } catch (e: any) {
            return { key: src.key, label: src.label, path: src.path, url, active: false, http_status: 0, total: null, error: e?.name === 'AbortError' ? 'timeout' : e?.message || 'tidak terjangkau', ms: Date.now() - started, checked_at: new Date().toISOString() };
        }
    }

    async status(authUser: any, from?: string, to?: string) {
        this.assertAdmin(authUser);
        const cfg = await this.getConfig();
        const data = await Promise.all(this.sources().map((s) => this.checkOne(cfg, s, from, to)));
        return { status: 1, data, base_url: cfg.base_url, client_configured: !!cfg.client_id };
    }

    // ==================== SINKRONISASI DATA LP ====================

    private daysAgo(n: number): string {
        const d = new Date();
        d.setDate(d.getDate() - Math.max(0, n));
        return this.ymd(d);
    }

    /**
     * Ambil satu halaman DORS. Melempar bila ditolak / bukan JSON -- pesannya selalu disertai
     * status HTTP + cuplikan mentah respons, supaya kalau gagal lagi penyebabnya langsung
     * kelihatan di Riwayat Penarikan (bukan cuma "respons DORS tidak valid" generik).
     * Mendukung showby 'updated_at' (default cron) maupun 'tgl_laporan' (backfill data historis).
     */
    private async fetchPage(
        cfg: DorsConfig,
        src: DorsSource,
        f: string,
        t: string,
        page: number,
        showby: 'updated_at' | 'tgl_laporan' = 'updated_at',
        fromHour = '00:00:00',
        toHour = '23:59:59'
    ): Promise<any> {
        const url = `${cfg.base_url}/${src.path}?from=${f}&to=${t}&from_hour=${fromHour}&to_hour=${toHour}&page=${page}&showby=${showby}&order_by=${showby}`;
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), cfg.timeout_ms);
        try {
            const res = await fetch(url, { signal: ctrl.signal, headers: { [cfg.client_header]: cfg.client_id, Accept: 'application/json' } });
            const rawText = await res.text().catch(() => '');
            let j: any = null;
            try {
                j = rawText ? JSON.parse(rawText) : null;
            } catch {
                j = null;
            }
            const snippet = rawText ? rawText.replace(/\s+/g, ' ').trim().slice(0, 200) : '(kosong)';
            if (!res.ok) throw new Error(`HTTP ${res.status} halaman ${page}: ${snippet}`);
            if (!j) throw new Error(`respons bukan JSON valid (halaman ${page}): ${snippet}`);
            if (j.status === false) throw new Error(j?.msg ? `ditolak DORS (halaman ${page}): ${j.msg}` : `ditolak DORS (halaman ${page}), tanpa pesan: ${snippet}`);
            return j;
        } catch (e: any) {
            if (e?.name === 'AbortError') throw new Error(`timeout setelah ${cfg.timeout_ms}ms (halaman ${page})`);
            throw e;
        } finally {
            clearTimeout(timer);
        }
    }

    /**
     * Sama seperti fetchPage, tapi coba ulang beberapa kali dengan jeda kalau gagal transient
     * (server DORS kadang sesaat balas kosong/timeout, terutama setelah sumber lain baru saja
     * menghajarnya ratusan halaman berturut-turut) -- supaya satu hiccup sesaat tidak
     * menggagalkan seluruh sumber.
     */
    private async fetchPageWithRetry(
        cfg: DorsConfig,
        src: DorsSource,
        f: string,
        t: string,
        page: number,
        retries = 2,
        showby: 'updated_at' | 'tgl_laporan' = 'updated_at',
        fromHour = '00:00:00',
        toHour = '23:59:59'
    ): Promise<any> {
        let lastErr: any;
        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                return await this.fetchPage(cfg, src, f, t, page, showby, fromHour, toHour);
            } catch (e: any) {
                lastErr = e;
                if (attempt < retries) await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
            }
        }
        throw lastErr;
    }

    // ============ NORMALISASI RELASI (tabel masing-masing, saat tarik) ============
    // Kolom skalar top-level LP (obj/array dipetakan ke tabel relasi tersendiri).
    private static readonly MAIN_COLS = [
        'apa_terjadi', 'bagaimana_terjadi', 'dilimpahkan', 'id_emp_modus_operandi', 'id_emp_motif_kejahatan', 'id_emp_sasaran_kejahatan',
        'id_hubungan_korban_pelaku', 'id_kategori_lokasi', 'id_operasi', 'id_pasal_kamtibmas', 'id_polda', 'id_polres', 'id_polsek',
        'id_satuan', 'id_unit_terusan', 'kategori', 'kerugian', 'nama_mengetahui', 'nama_pembuat', 'no_laporan', 'no_sttlp',
        'nrp_mengetahui', 'nrp_pembuat', 'nrp_penerima', 'pangkat_mengetahui', 'pangkat_pembuat', 'pelimpahan', 'perhatian_publik',
        'redaksional_mengetahui_spkt', 'status_aktif', 'tempat_kejadian', 'tgl_laporan', 'tkp_id_desa', 'tkp_id_kecamatan',
        'tkp_id_kota', 'tkp_id_provinsi', 'uraian_kejadian', 'uraian_singkat_kejadian', 'waktu_kejadian', 'waktu_kejadian_faktual', 'zona_waktu'
    ];
    // Relasi objek 1:1 -> satu tabel per relasi (satu baris per LP).
    private static readonly OBJ_RELS: Record<string, string[]> = {
        polda: ['id', 'kode', 'nama', 'alamat', 'kode_pusiknas', 'jml_desa', 'jml_kel', 'jml_penduduk', 'jml_pers_dsp', 'jml_pers_riil', 'luas_wilayah'],
        polres: ['id', 'kode', 'nama', 'alamat', 'kode_polda', 'kode_pusiknas', 'jml_desa', 'jml_kel', 'jml_penduduk', 'jml_pers_dsp', 'jml_pers_riil', 'luas_wilayah'],
        polsek: ['id', 'kode', 'nama', 'alamat', 'alamat_web', 'kode_polda', 'kode_polres', 'kode_pusiknas', 'jml_desa', 'jml_kel', 'jml_penduduk', 'jml_pers_dsp', 'jml_pers_riil', 'luas_wilayah'],
        unit: ['id', 'unit', 'level', 'id_emp'],
        tkp_provinsi: ['kode_provinsi', 'provinsi', 'singkatan'],
        tkp_kota: ['kode_provinsi', 'kode_kabupaten', 'kabupaten', 'ibukota', 'singkatan'],
        tkp_kecamatan: ['kode_provinsi', 'kode_kabupaten', 'kode_kecamatan', 'kecamatan', 'singkatan'],
        tkp_desa: ['kode_provinsi', 'kode_kabupaten', 'kode_kecamatan', 'kode_desa', 'desa', 'singkatan'],
        hubungan_korban_pelaku: ['id', 'nama'],
        kategori_gk: ['id', 'id_emp', 'id_sub_golongan', 'id_uu', 'pasal', 'pasal_mapping', 'keterangan', 'kasus_menonjol', 'atensi_pimpinan'],
        kategori_lokasi: ['id', 'id_emp', 'lokasi'],
        petugas_penerima: ['nrp_admin', 'username', 'nama', 'pangkat', 'email', 'no_telpon']
    };
    // Relasi array 1:N -> satu tabel per relasi (banyak baris per LP).
    private static readonly ARR_RELS: Record<string, string[]> = {
        terlibat: ['id', 'id_laporan', 'nama', 'nik', 'jenis_identitas', 'jenis_kelamin', 'gender', 'tempat_lahir', 'tgl_lahir', 'umur', 'agama', 'suku', 'kewarganegaraan', 'pekerjaan', 'pendidikan_terakhir', 'alamat', 'alamat_non_nkri', 'no_hp', 'telphone', 'email', 'sosmed', 'keterlibatan', 'jenis_korban', 'status_korban', 'nomor_visum', 'created_at', 'updated_at'],
        tindak_pidana: ['id', 'id_lp', 'id_kategori_kejahatan', 'nama_kategori_kejahatan', 'id_uu', 'nama_uu', 'pasal', 'pasal_tambahan', 'pasal_mapping', 'juncto', 'subsider', 'updated_at'],
        barang_bukti: ['id', 'id_laporan', 'kode_bb', 'jenis_bb', 'jumlah', 'keterangan', 'ran_jenis', 'ran_merk', 'ran_model', 'ran_type', 'ran_warna', 'ran_warna_tnkb', 'ran_no_registrasi', 'ran_no_rangka', 'ran_no_mesin', 'ran_no_bpkb', 'ran_nama_pemilik', 'ran_alamat', 'ran_thn_pembuatan', 'ran_thn_registrasi', 'ran_isi_silinder', 'ran_bahan_bakar', 'created_at', 'updated_at']
    };

    private tableOf(rel: string) {
        return `bdb_dors_lp_${rel}`;
    }
    // rename kolom yang bentrok dgn kolom teknis tabel
    private dbCol(c: string): string {
        if (c === 'id') return 'dors_ref_id';
        if (c === 'created_at') return 'source_created_at';
        if (c === 'updated_at') return 'source_updated_at';
        return c;
    }
    // nilai sel -> text (objek/array kompleks di-serialize, sisanya as-is)
    private cell(v: any): string | null {
        if (v === undefined || v === null || v === '') return null;
        if (typeof v === 'object') return JSON.stringify(v);
        return String(v);
    }

    private normReady = false;
    /** Buat tabel-tabel normalisasi (idempotent). */
    async ensureNormalizedTables() {
        if (this.normReady) return;
        const mainCols = DorsService.MAIN_COLS.map((c) => `"${c}" text`).join(', ');
        await this.dataSource.query(`
            create table if not exists bdb_dors_lp (
                id bigserial primary key,
                raw_id bigint references bdb_dors_raw_lp(id) on delete set null,
                dors_lp_id bigint not null,
                model_lp text not null,
                data_scope text,
                import_batch text,
                source_created_at text,
                source_updated_at text,
                synced_at timestamp not null default now(),
                ${mainCols},
                unique (dors_lp_id, model_lp)
            );
        `);
        for (const [rel, cols] of Object.entries(DorsService.OBJ_RELS)) {
            const colDefs = cols.map((c) => `"${this.dbCol(c)}" text`).join(', ');
            await this.dataSource.query(`
                create table if not exists ${this.tableOf(rel)} (
                    id bigserial primary key,
                    lp_id bigint not null references bdb_dors_lp(id) on delete cascade,
                    dors_lp_id bigint,
                    model_lp text,
                    ${colDefs},
                    unique (lp_id)
                );
            `);
        }
        for (const [rel, cols] of Object.entries(DorsService.ARR_RELS)) {
            const colDefs = cols.map((c) => `"${this.dbCol(c)}" text`).join(', ');
            await this.dataSource.query(`
                create table if not exists ${this.tableOf(rel)} (
                    id bigserial primary key,
                    lp_id bigint not null references bdb_dors_lp(id) on delete cascade,
                    dors_lp_id bigint,
                    model_lp text,
                    ${colDefs}
                );
            `);
            await this.dataSource.query(`create index if not exists ${this.tableOf(rel)}_lp_idx on ${this.tableOf(rel)} (lp_id);`);
        }
        this.normReady = true;
    }

    /** Normalisasi satu LP: pecah objek & array ke tabel masing-masing (tak ada obj/array tersisa). */
    private async normalizeLp(p: any, model: string, scope: string, batch: string, rawId: number | null) {
        // 1) baris utama (skalar) -> bdb_dors_lp
        const cols = ['raw_id', 'dors_lp_id', 'model_lp', 'data_scope', 'import_batch', 'source_created_at', 'source_updated_at', ...DorsService.MAIN_COLS];
        const vals = [rawId, p.id, model, scope, batch, this.cell(p.created_at), this.cell(p.updated_at), ...DorsService.MAIN_COLS.map((c) => this.cell(p[c]))];
        const ph = vals.map((_, i) => `$${i + 1}`).join(',');
        const updSet = cols.filter((c) => c !== 'dors_lp_id' && c !== 'model_lp').map((c) => `"${c}"=excluded."${c}"`).join(', ');
        const ret = await this.dataSource.query(
            `insert into bdb_dors_lp (${cols.map((c) => `"${c}"`).join(',')}, synced_at)
             values (${ph}, now())
             on conflict (dors_lp_id, model_lp) do update set ${updSet}, synced_at=now()
             returning id`,
            vals
        );
        const lpId = ret[0].id;

        // 2) relasi objek 1:1 -> hapus lama lalu insert
        for (const [rel, relCols] of Object.entries(DorsService.OBJ_RELS)) {
            await this.dataSource.query(`delete from ${this.tableOf(rel)} where lp_id=$1`, [lpId]);
            const o = p[rel];
            if (!o || typeof o !== 'object' || Array.isArray(o)) continue;
            const c2 = ['lp_id', 'dors_lp_id', 'model_lp', ...relCols.map((c) => this.dbCol(c))];
            const v2 = [lpId, p.id, model, ...relCols.map((c) => this.cell(o[c]))];
            await this.dataSource.query(
                `insert into ${this.tableOf(rel)} (${c2.map((c) => `"${c}"`).join(',')}) values (${v2.map((_, i) => `$${i + 1}`).join(',')})`,
                v2
            );
        }

        // 3) relasi array 1:N -> hapus lama lalu insert tiap elemen
        for (const [rel, relCols] of Object.entries(DorsService.ARR_RELS)) {
            await this.dataSource.query(`delete from ${this.tableOf(rel)} where lp_id=$1`, [lpId]);
            const arr = p[rel];
            if (!Array.isArray(arr) || !arr.length) continue;
            const c2 = ['lp_id', 'dors_lp_id', 'model_lp', ...relCols.map((c) => this.dbCol(c))];
            for (const el of arr) {
                if (!el || typeof el !== 'object') continue;
                const v2 = [lpId, p.id, model, ...relCols.map((c) => this.cell(el[c]))];
                await this.dataSource.query(
                    `insert into ${this.tableOf(rel)} (${c2.map((c) => `"${c}"`).join(',')}) values (${v2.map((_, i) => `$${i + 1}`).join(',')})`,
                    v2
                );
            }
        }
        return lpId;
    }

    /**
     * Simpan baris LP BARU (dedup by dors_lp_id+model_lp): ke bdb_dors_raw_lp (payload utuh)
     * lalu dinormalisasi ke tabel-tabel relasi. ID yang sudah pernah ditarik DILEWATI.
     * Mengembalikan jumlah baris baru.
     */
    private async insertNewRows(rows: any[], model: string, scope: string, batch: string): Promise<number> {
        const valid = rows.filter((r) => r && r.id !== undefined && r.id !== null);
        if (!valid.length) return 0;
        await this.ensureNormalizedTables();
        const CHUNK = 100;
        let inserted = 0;
        for (let i = 0; i < valid.length; i += CHUNK) {
            const slice = valid.slice(i, i + CHUNK);
            // baris yang benar-benar baru (belum ada di raw untuk model ini)
            const ids = slice.map((r) => r.id);
            const existRows = await this.dataSource.query(`select dors_lp_id from bdb_dors_raw_lp where model_lp=$1 and dors_lp_id = any($2)`, [model, ids]);
            const existing = new Set(existRows.map((r: any) => String(r.dors_lp_id)));
            const fresh = slice.filter((r) => !existing.has(String(r.id)));
            if (!fresh.length) continue;

            // insert raw (payload utuh) untuk yang baru
            const params: any[] = [];
            const scopeIdx = fresh.length * 4 + 1;
            const batchIdx = fresh.length * 4 + 2;
            const valuesSql = fresh
                .map((r, idx) => {
                    const b = idx * 4;
                    params.push(r.id, model, r.no_laporan ?? null, JSON.stringify(r));
                    return `($${b + 1},$${b + 2},$${b + 3},$${b + 4}::jsonb,'DORS',$${scopeIdx},$${batchIdx}, now(), now(), now())`;
                })
                .join(',');
            params.push(scope, batch);
            const ret = await this.dataSource.query(
                `insert into bdb_dors_raw_lp (dors_lp_id, model_lp, no_laporan, payload_json, source, data_scope, import_batch, synced_at, created_at, updated_at)
                 values ${valuesSql}
                 on conflict (dors_lp_id, model_lp) do nothing
                 returning id, dors_lp_id`,
                params
            );
            const rawIdByDors = new Map<string, number>((ret || []).map((x: any) => [String(x.dors_lp_id), x.id]));

            // normalisasi tiap baris baru -> tabel relasi masing-masing
            for (const r of fresh) {
                try {
                    await this.normalizeLp(r, model, scope, batch, rawIdByDors.get(String(r.id)) ?? null);
                    inserted++;
                } catch (e: any) {
                    this.logger.warn(`normalisasi LP ${r.id} (${model}) gagal: ${e?.message || e}`);
                }
            }
        }
        return inserted;
    }

    /**
     * Normalisasi ulang baris raw yang BELUM ternormalisasi (mis. data lama sebelum
     * tabel relasi ada). Dipanggil manual via endpoint. Aman diulang.
     */
    async backfillNormalization(authUser: any, limit = 1000) {
        this.assertAdmin(authUser);
        await this.ensureNormalizedTables();
        const cap = Math.max(1, Math.min(5000, Number(limit) || 1000));
        const rows = await this.dataSource.query(
            `select r.id as raw_id, r.dors_lp_id, r.model_lp, r.data_scope, r.import_batch, r.payload_json
             from bdb_dors_raw_lp r
             left join bdb_dors_lp n on n.dors_lp_id = r.dors_lp_id and n.model_lp = r.model_lp
             where n.id is null
             order by r.id
             limit $1`,
            [cap]
        );
        let done = 0;
        let fail = 0;
        for (const r of rows) {
            try {
                await this.normalizeLp(r.payload_json, r.model_lp, r.data_scope || 'OPERASIONAL', r.import_batch || 'backfill', r.raw_id);
                done++;
            } catch (e: any) {
                fail++;
                this.logger.warn(`backfill LP ${r.dors_lp_id} gagal: ${e?.message || e}`);
            }
        }
        const remain = await this.dataSource.query(
            `select count(*)::int as c from bdb_dors_raw_lp r left join bdb_dors_lp n on n.dors_lp_id=r.dors_lp_id and n.model_lp=r.model_lp where n.id is null`
        );
        return { status: 1, data: { normalized: done, failed: fail, remaining: remain[0]?.c || 0 }, message: `Backfill: ${done} dinormalisasi, sisa ${remain[0]?.c || 0}.` };
    }

    private static readonly MAX_AUTO_ATTEMPTS = 5;
    // jeda antar percobaan otomatis (naik bertahap) -- kasih server DORS waktu pulih dari hiccup
    // sesaat (rate limit / server lagi sibuk) sebelum dicoba lagi, bukan langsung digempur ulang.
    private static readonly RETRY_BACKOFF_MS = [5000, 15000, 30000, 60000, 60000];

    /** Progress hidup 1 sumber dlm 1 job sync -- disimpan di sources_json, dibaca ulang tiap percobaan
     *  otomatis berikutnya supaya TIDAK mulai dari halaman 1 lagi kalau sebelumnya sudah sampai halaman N. */
    private async persistProgress(
        logId: number,
        states: any[],
        extra: { current_source?: string | null; current_page?: number | null; current_last_page?: number | null; current_chunk_from?: string | null; current_chunk_to?: string | null; attempt: number }
    ) {
        this.lastSyncActivityAt = Date.now();
        const chunksDone = states.filter((s) => s.status === 'done').length;
        const rows = await this.syncLogs.progress(
            `update bdb_dors_sync_log set sources_json=$2::jsonb, current_source=$3, current_page=$4, current_last_page=$5, current_chunk_from=$6, current_chunk_to=$7, chunks_done=$8, chunks_total=$9, attempt=$10, total_fetched=$11, total_upserted=$12, updated_at=now() where id=$1 and status='running' returning id`,
            [logId, JSON.stringify(states), extra.current_source ?? null, extra.current_page ?? null, extra.current_last_page ?? null, extra.current_chunk_from ?? null, extra.current_chunk_to ?? null, chunksDone, states.length, extra.attempt, states.reduce((n, s) => n + s.fetched, 0), states.reduce((n, s) => n + s.upserted, 0)]
        );
        // Bila baris log sudah diubah menjadi 'stopped' oleh cancelSync di container lain, hentikan loop segera.
        if (Array.isArray(rows) && rows.length === 0) {
            this.stopRequested = true;
        }
    }

    /**
     * Pecah [from,to] jadi beberapa sub-rentang (default per 31 hari) -- backfill besar (mis. 1 tahun)
     * jadi banyak unit KECIL yg checkpoint & retry SENDIRI-SENDIRI, bukan 1 pull raksasa tak terputus.
     * Kalau chunk ke-7 dari 12 macet terus, chunk 1-6 yg sudah beres TIDAK diulang -- hanya chunk 7 dst.
     * Urutan antar-chunk tidak penting (tiap chunk independen, insert idempotent by dors_lp_id).
     */
    private splitIntoChunks(from: string, to: string, maxDays = 31): { from: string; to: string }[] {
        const chunks: { from: string; to: string }[] = [];
        const end = new Date(`${to}T00:00:00`);
        let curStart = new Date(`${from}T00:00:00`);
        while (curStart.getTime() <= end.getTime()) {
            const curEnd = new Date(curStart);
            curEnd.setDate(curEnd.getDate() + maxDays - 1);
            if (curEnd.getTime() > end.getTime()) curEnd.setTime(end.getTime());
            chunks.push({ from: this.ymd(curStart), to: this.ymd(curEnd) });
            curStart = new Date(curEnd);
            curStart.setDate(curStart.getDate() + 1);
        }
        return chunks.length ? chunks : [{ from, to }];
    }

    /**
     * Jalankan SATU percobaan utk satu sumber, MULAI dari checkpoint terakhir (state.last_success_page)
     * -- bukan selalu dari halaman 1 -- supaya percobaan otomatis berikutnya melanjutkan, bukan mengulang.
     * onPageDone dipanggil TIAP HALAMAN berhasil (bukan cuma di akhir) utk update progress live yg dipoll UI.
     */
    private async runOneSourceAttempt(cfg: DorsConfig, src: DorsSource, f: string, t: string, scope: string, batch: string, state: any, onPageDone: () => Promise<void>, showby: 'updated_at' | 'tgl_laporan' = 'updated_at'): Promise<void> {
        const model = state.model;
        state.status = 'running';
        state.error = null;
        const startedAttempt = Date.now();
        try {
            let startPage = state.last_success_page + 1;
            if (state.last_success_page === 0) {
                const first = await this.fetchPageWithRetry(cfg, src, f, t, 1, 2, showby);
                state.pages = Number(first?.last_page) || 1;
                state.total = typeof first?.total === 'number' ? first.total : null;
                const rows = first?.data || [];
                state.upserted += await this.insertNewRows(rows, model, scope, batch);
                state.fetched += rows.length;
                state.last_success_page = 1;
                await onPageDone();
                startPage = 2;
            }
            const maxSkippedPages = Math.max(50, Math.ceil((state.pages || 1) * 0.25));
            if (!Array.isArray(state.skipped_pages)) state.skipped_pages = [];
            if (typeof state.skipped_pages_count !== 'number') state.skipped_pages_count = state.skipped_pages.length;
            for (let p = startPage; p <= state.pages; p++) {
                if (this.stopRequested) {
                    state.status = 'error';
                    state.error = 'Sinkronisasi dihentikan manual oleh pengguna.';
                    break;
                }
                let j: any;
                try {
                    j = await this.fetchPageWithRetry(cfg, src, f, t, p, 2, showby);
                } catch (pageErr: any) {
                    const msg = String(pageErr?.message || '');
                    const isPoisonedPage = /HTTP 501\b|Trailing data/i.test(msg);
                    if (isPoisonedPage && state.skipped_pages_count < maxSkippedPages) {
                        state.skipped_pages_count += 1;
                        if (state.skipped_pages.length < 30) {
                            state.skipped_pages.push({ page: p, error: msg.slice(0, 220) });
                        }
                        this.logger.warn(`DORS ${src.key} (${f}..${t}) melewati halaman rusak ${p}/${state.pages} (${state.skipped_pages_count}/${maxSkippedPages}): ${msg.slice(0, 180)}`);
                        state.last_success_page = p;
                        await onPageDone();
                        continue;
                    }
                    throw pageErr;
                }
                const rows = Array.isArray(j?.data) ? j.data : [];
                state.upserted += await this.insertNewRows(rows, model, scope, batch);
                state.fetched += rows.length;
                state.last_success_page = p;
                await onPageDone();
            }
            if (!this.stopRequested) {
                state.status = 'done';
                if (state.skipped_pages_count > 0) {
                    const samplePages = state.skipped_pages.map((x: any) => x.page).join(', ');
                    const suffix = state.skipped_pages_count > state.skipped_pages.length ? ', ...' : '';
                    state.error = `Selesai dgn melewati ${state.skipped_pages_count} halaman rusak dari DORS (hal. ${samplePages}${suffix})`;
                }
            }
        } catch (e: any) {
            // checkpoint (last_success_page) TETAP tersimpan apa adanya -- percobaan berikutnya
            // (atau klik "Tarik Sekarang" ulang) lanjut dari sini, bukan dari halaman 1.
            state.status = 'error';
            state.error = e?.message || 'gagal';
        } finally {
            state.ms += Date.now() - startedAttempt;
        }
    }

    /**
     * Jalankan job sync SAMPAI SELESAI atau habis percobaan (MAX_AUTO_ATTEMPTS) -- rentang [f,t] dipecah
     * jadi chunk (splitIntoChunks) x sumber, tiap kombinasi checkpoint & retry SENDIRI. Chunk yg masih
     * 'error'/'pending' dicoba lagi otomatis dari checkpoint halamannya, dgn jeda naik bertahap. Baru
     * benar-benar berhenti & lapor jelas ("macet di periode X halaman Y") setelah percobaan habis.
     */
    private async runSyncJob(logId: number, cfg: DorsConfig, f: string, t: string, scope: string, batch: string, showby: 'updated_at' | 'tgl_laporan' = 'updated_at') {
        const chunks = this.splitIntoChunks(f, t);
        const states: any[] = [
            ...this.sources().flatMap((s) =>
                chunks.map((c, ci) => ({
                    key: s.key, label: s.label, model: s.kategori || s.key,
                    chunk_index: ci, chunk_total: chunks.length, chunk_from: c.from, chunk_to: c.to,
                    total: null as number | null, pages: 0, last_success_page: 0, fetched: 0, upserted: 0,
                    status: 'pending' as 'pending' | 'running' | 'done' | 'error', error: null as string | null, ms: 0
                }))
            ),
            {
                key: 'history_delete', label: 'Riwayat LP Dihapus', model: 'gk_history_delete',
                chunk_index: 0, chunk_total: 1, chunk_from: f, chunk_to: t,
                total: null as number | null, pages: 1, last_success_page: 0, fetched: 0, upserted: 0,
                status: 'pending' as 'pending' | 'running' | 'done' | 'error', error: null as string | null, ms: 0
            }
        ];
        let attempt = 0;
        while (attempt < DorsService.MAX_AUTO_ATTEMPTS) {
            attempt++;
            const pending = states.filter((s) => s.status !== 'done' && s.key !== 'history_delete');
            if (!pending.length) break;
            // Sumber (LP Model A/B) jalan PARALEL -- tak ada state/tabel yg dishare antar sumber
            // (insertNewRows beda model_lp, tiap state chunk independen), jadi aman. Chunk dalam
            // SATU sumber tetap berurutan (checkpoint per-chunk lebih simpel, & tak menghajar DORS
            // dgn >2 koneksi bersamaan sekaligus).
            const bySource = new Map<string, typeof pending>();
            for (const s of pending) {
                if (!bySource.has(s.key)) bySource.set(s.key, []);
                bySource.get(s.key)!.push(s);
            }
            // Tarik A/B tetap paralel, tetapi selesaikan per ronde chunk. Mapping global
            // hanya dipanggil SEKALI setelah pasangan chunk A/B selesai. Sebelumnya tiap
            // sumber memanggil mapFromDors() sendiri dari Promise.all sehingga dua scan
            // berat bisa bertabrakan dan menghabiskan pool koneksi DB.
            const sourceLists = Array.from(bySource.values());
            const maxRounds = Math.max(0, ...sourceLists.map((list) => list.length));
            for (let roundIndex = 0; roundIndex < maxRounds; roundIndex++) {
                if (this.stopRequested) break;
                const round = sourceLists.map((list) => list[roundIndex]).filter(Boolean);
                await Promise.all(round.map(async (s) => {
                    if (this.stopRequested) return;
                    const src = this.sources().find((x) => x.key === s.key)!;
                    await this.runOneSourceAttempt(cfg, src, s.chunk_from, s.chunk_to, scope, batch, s, () =>
                        this.persistProgress(logId, states, { current_source: s.key, current_page: s.last_success_page, current_last_page: s.pages, current_chunk_from: s.chunk_from, current_chunk_to: s.chunk_to, attempt }),
                        showby
                    );
                }));
                // Jalankan mapping otomatis setelah setiap ronde chunk selesai agar data langsung masuk CAS
                try {
                    const unmapped = await this.laporanPolisi.unmappedCount();
                    if (unmapped > 0) {
                        this.logger.log(`Auto-mapping ${unmapped} LP unmapped setelah ronde chunk ${roundIndex + 1}/${maxRounds}...`);
                        await this.laporanPolisi.mapFromDors();
                    }
                } catch (e: any) {
                    this.logger.warn(`auto-map ronde chunk ${roundIndex + 1} gagal: ` + (e?.message || e));
                }
            }
            if (this.stopRequested) break;
            await this.persistProgress(logId, states, { attempt });
            if (states.filter((s) => s.key !== 'history_delete').every((s) => s.status === 'done')) break;
            if (attempt < DorsService.MAX_AUTO_ATTEMPTS) {
                const wait = DorsService.RETRY_BACKOFF_MS[Math.min(attempt - 1, DorsService.RETRY_BACKOFF_MS.length - 1)];
                this.logger.warn(`Sync DORS: ${states.filter((s) => s.status === 'error').length} chunk blm selesai di percobaan ${attempt}, coba lagi dlm ${wait / 1000}s...`);
                await new Promise((r) => setTimeout(r, wait));
            }
        }
        // Jalankan penarikan riwayat LP dihapus (gk_history_delete) serentak untuk periode yang sama
        const hdState = states.find((s) => s.key === 'history_delete');
        if (hdState && !this.stopRequested) {
            hdState.status = 'running';
            await this.persistProgress(logId, states, { current_source: 'history_delete', current_page: 1, current_last_page: 1, current_chunk_from: f, current_chunk_to: t, attempt });
            const hdStart = Date.now();
            try {
                this.logger.log(`Menjalankan sinkronisasi otomatis gk_history_delete (${f}..${t})...`);
                const hdRes = await this.syncHistoryDelete({ role_bdb: 'superadmin' }, f, t);
                hdState.total = hdRes?.data?.total_fetched ?? 0;
                hdState.fetched = hdRes?.data?.total_fetched ?? 0;
                hdState.upserted = hdRes?.data?.total_upserted ?? 0;
                hdState.last_success_page = 1;
                hdState.status = hdRes?.status === 1 ? 'done' : 'error';
                hdState.error = hdRes?.status === 1 ? null : (hdRes?.message || 'Gagal sinkron');
                hdState.ms = Date.now() - hdStart;
                this.logger.log(`Auto-sync riwayat hapus DORS (${f}..${t}) selesai: ${hdRes?.data?.total_fetched || 0} riwayat ditarik, ${hdRes?.data?.applied_lp_count || 0} soft-deleted.`);
            } catch (err: any) {
                hdState.status = 'error';
                hdState.error = err?.message || 'Gagal sinkron';
                hdState.ms = Date.now() - hdStart;
                this.logger.warn(`Auto-sync riwayat hapus DORS (${f}..${t}) gagal: ` + (err?.message || err));
            }
            await this.persistProgress(logId, states, { current_source: 'history_delete', current_page: 1, current_last_page: 1, attempt });
        }

        const allDone = states.every((s) => s.status === 'done');
        const lpStates = states.filter((s) => s.key !== 'history_delete');
        const totalFetched = lpStates.reduce((a, s) => a + s.fetched, 0);
        const totalNew = lpStates.reduce((a, s) => a + s.upserted, 0);
        const failedStates = states.filter((s) => s.status !== 'done');
        const stoppedReason = this.stopRequested
            ? 'Sinkronisasi dihentikan manual oleh pengguna.'
            : failedStates.length
            ? `Berhenti setelah ${attempt} percobaan: ${failedStates.map((s) => `${s.label} macet di periode ${s.chunk_from}..${s.chunk_to} halaman ${s.last_success_page + 1}${s.pages ? '/' + s.pages : ''} (${s.error})`).join('; ')}`
            : null;
        return { states, allDone, totalFetched, totalNew, attempt, stoppedReason };
    }

    /** Bagian CEPAT (validasi + buat baris log + kunci flag syncing) -- dipisah dari eksekusi lambatnya. */
    private async beginSync(from?: string, to?: string, trigger: 'manual' | 'cron' = 'manual', showby: 'updated_at' | 'tgl_laporan' = 'updated_at') {
        await this.ensureConfigTable();
        if (this.syncing) {
            const staleLocalMs = this.lastSyncActivityAt > 0 ? Date.now() - this.lastSyncActivityAt : 0;
            if (staleLocalMs > 50 * 60_000) {
                try {
                    const stillActive = await this.syncLogs.query(
                        `select id from bdb_dors_sync_log
                         where status = 'running'
                           and trigger in ('cron', 'manual', 'gap_rescue')
                           and coalesce(updated_at, started_at) > now() - interval '45 minutes'
                         limit 1`
                    );
                    if (!stillActive.length) {
                        this.logger.warn(`[DorsService] Watchdog melepas flag syncing lokal yg macet (${Math.round(staleLocalMs / 60000)}m tanpa progres & tanpa job aktif di DB).`);
                        this.syncing = false;
                    }
                } catch {}
            }
            if (this.syncing) {
                return { ok: false as const, status: 0, message: 'Sinkronisasi lain sedang berjalan, coba lagi sebentar.' };
            }
        }
        // Cek lintas-container di DB agar bdb-api & bdb-api-2 tidak menjalankan 2 job sync bersamaan.
        try {
            const activeCluster = await this.syncLogs.query(
                `select id, trigger from bdb_dors_sync_log
                 where status = 'running'
                   and trigger in ('cron', 'manual', 'gap_rescue')
                   and coalesce(updated_at, started_at) > now() - interval '45 minutes'
                 order by id desc limit 1`
            );
            if (activeCluster.length) {
                return {
                    ok: false as const,
                    status: 0,
                    message: `Sinkronisasi lain sedang berjalan (log #${activeCluster[0].id} / ${activeCluster[0].trigger}), pantau di Riwayat Penarikan atau batalkan dulu jika perlu.`
                };
            }
        } catch {}
        // Claim before the first await so concurrent requests cannot start two jobs.
        this.syncing = true;
        this.lastSyncActivityAt = Date.now();
        this.stopRequested = false;
        try {
        const cfg = await this.getConfig();
        const today = this.ymd(new Date());
        const t = to || today;
        // manual: default hari ini; cron/terjadwal: mundur N hari s/d hari ini + auto-catchup bila server sempat mati
        let cronFrom = this.daysAgo(cfg.sync_days_back);
        if (!from && trigger === 'cron') {
            try {
                const lastOk = await this.syncLogs.query(
                    "SELECT to_char((MAX(to_date::date) - INTERVAL '1 day')::date, 'YYYY-MM-DD') AS catchup_from FROM bdb_dors_sync_log WHERE status = 'success'",
                    [],
                    false
                );
                const catchupFrom = lastOk?.[0]?.catchup_from;
                const minAllowed = this.daysAgo(Math.max(cfg.sync_days_back, 30));
                if (catchupFrom && catchupFrom < cronFrom) {
                    cronFrom = catchupFrom < minAllowed ? minAllowed : catchupFrom;
                    this.logger.log(`Auto-catchup DORS pasca server downtime: menarik mundur dari ${cronFrom} s/d ${t}`);
                }
            } catch {}
        }
        const f = from || (trigger === 'cron' ? cronFrom : today);
        if (!cfg.client_id) {
            this.syncing = false;
            DorsService.invalidateCache();
            return { ok: false as const, status: 0, message: 'Client ID DORS belum dikonfigurasi.' };
        }
        const batch = `${trigger}-${new Date().toISOString()}`;
        const logRow = await this.syncLogs.query(
            `insert into bdb_dors_sync_log (trigger, from_date, to_date, status, started_at, attempt, max_attempts)
             values ($1,$2,$3,'running', now(), 0, $4) returning id`,
            [trigger, f, t, DorsService.MAX_AUTO_ATTEMPTS], false
        );
        return { ok: true as const, logId: logRow[0].id as number, cfg, f, t, batch, started: Date.now() };
        } catch (error) {
            this.syncing = false;
            throw error;
        }
    }

    /** Jalankan job penuh (semua percobaan) sampai selesai, lalu tutup log & lepas flag syncing. */
    private async finishSyncJob(logId: number, cfg: DorsConfig, f: string, t: string, batch: string, started: number, showby: 'updated_at' | 'tgl_laporan' = 'updated_at') {
        try {
            const result = await this.runSyncJob(logId, cfg, f, t, cfg.data_scope, batch, showby);
            // Bila selama sync ada halaman rusak (HTTP 501 Trailing data) yg dilewati atau bikin macet,
            // jalankan Time-Window Bisection otomatis utk menyelamatkan LP valid di halaman yg terlewati.
            const poisonedStates = result.states.filter(
                (s) =>
                    s.key !== 'history_delete' &&
                    ((Number(s.skipped_pages_count || 0) > 0) ||
                        (Array.isArray(s.skipped_pages) && s.skipped_pages.length > 0) ||
                        (s.status !== 'done' && /HTTP 501\b|Trailing data/i.test(String(s.error || ''))))
            );
            const spanDays = Math.max(
                1,
                Math.round((new Date(`${t}T00:00:00`).getTime() - new Date(`${f}T00:00:00`).getTime()) / 86400000) + 1
            );
            if (poisonedStates.length > 0 && !this.stopRequested && spanDays <= 31) {
                try {
                    this.logger.log(
                        `[DORS-AutoBisection] Terdeteksi halaman HTTP 501 pada ${poisonedStates.map((s) => s.key).join(', ')} (${f}..${t}); menjalankan Time-Window Bisection otomatis...`
                    );
                    const rescue = await this.rescueDorsGaps(
                        { role_bdb: 'superadmin' },
                        { from: f, to: t, max_days: spanDays, skipRoleCheck: true, nestedInSync: true }
                    );
                    const rescuedNew = Number(rescue?.total_upserted_new || 0);
                    const rescuedFetched = Number(rescue?.total_fetched || 0);
                    const corruptCount = Array.isArray(rescue?.isolated_corrupt_slices) ? rescue.isolated_corrupt_slices.length : 0;
                    result.totalNew += rescuedNew;
                    result.totalFetched += rescuedFetched;
                    for (const ps of poisonedStates) {
                        if (rescue?.status === 1 && ps.status !== 'done' && /HTTP 501\b|Trailing data/i.test(String(ps.error || ''))) {
                            ps.status = 'done';
                        }
                        ps.auto_bisection = {
                            rescued_new: rescuedNew,
                            rescued_fetched: rescuedFetched,
                            isolated_corrupt: corruptCount
                        };
                    }
                    result.allDone = result.states.every((s) => s.status === 'done');
                    if (result.allDone) result.stoppedReason = null;
                    this.logger.log(
                        `[DORS-AutoBisection] Selesai (${f}..${t}): +${rescuedNew} LP terselamatkan, ${corruptCount} slice corrupt DORS terisolasi.`
                    );
                } catch (rescueErr: any) {
                    this.logger.warn(`[DORS-AutoBisection] Gagal jalankan bisection pasca-sync: ${rescueErr?.message || rescueErr}`);
                }
            }
            const status = result.allDone ? 'success' : result.totalNew > 0 ? 'partial' : 'error';
            await this.syncLogs.terminal(
                `update bdb_dors_sync_log set status=$2, total_fetched=$3, total_upserted=$4, sources_json=$5::jsonb, error=$6, stopped_reason=$6, finished_at=now(), updated_at=now(), duration_ms=$7, attempt=$8 where id=$1`,
                [logId, status, result.totalFetched, result.totalNew, JSON.stringify(result.states), result.stoppedReason, Date.now() - started, result.attempt]
            );
            this.logger.log(`Sync DORS (${showby}) ${f}..${t}: ${result.totalNew} baru, status=${status}, percobaan=${result.attempt}${result.stoppedReason ? ', ' + result.stoppedReason : ''}`);
            this.syncing = false;
            // Setelah sinkron, petakan LP baru ke Laporan Polisi (yang kode_pusiknas cocok satker)
            let mappedBaru = 0;
            try {
                const unmapped = await this.laporanPolisi.unmappedCount();
                if (unmapped > 0) {
                    const mapRes = await this.laporanPolisi.mapFromDors();
                    mappedBaru = mapRes?.data?.mapped_baru || 0;
                }
            } catch (e: any) {
                this.logger.warn('auto-map ke Laporan Polisi gagal: ' + (e?.message || e));
            }
            // Jumlah Penduduk satker WILAYAH (Polda/Polres/Polsek) ikut disinkron dari data DORS yg
            // baru masuk -- sekali per job (bukan per-chunk spt mapFromDors di atas) krn ini scan
            // seluruh bdb_laporan_polisi, cukup jalan di ujung.
            try {
                await this.satkerService.syncPopulasiWilayahDariDors();
            } catch (e: any) {
                this.logger.warn('sinkron Jumlah Penduduk dari DORS gagal: ' + (e?.message || e));
            }
            // Pastikan sisa pending history-delete ikut diterapkan setelah mapping LP baru selesai
            try {
                await this.applyPendingHistoryDelete({ role_bdb: 'superadmin' });
            } catch (e: any) {
                this.logger.warn('apply pending history-delete gagal: ' + (e?.message || e));
            }
            const hdStateFinal = result.states.find((s) => s.key === 'history_delete');
            return {
                status: result.allDone ? 1 : 0,
                data: {
                    log_id: logId,
                    from: f,
                    to: t,
                    total_fetched: result.totalFetched,
                    total_new: result.totalNew,
                    history_delete: hdStateFinal ? { fetched: hdStateFinal.fetched, upserted: hdStateFinal.upserted, status: hdStateFinal.status } : null,
                    mapped_baru: mappedBaru,
                    attempt: result.attempt,
                    stopped_reason: result.stoppedReason,
                    sources: result.states,
                    duration_ms: Date.now() - started
                },
                message: result.allDone
                    ? `Sinkronisasi selesai: ${result.totalNew} data LP baru, ${hdStateFinal?.fetched || 0} riwayat hapus DORS diproses, ${mappedBaru} dipetakan ke Laporan Polisi.`
                    : `Sinkronisasi berhenti setelah ${result.attempt} percobaan. ${result.stoppedReason || ''}`
            };
        } catch (e: any) {
            await this.syncLogs.terminal(`update bdb_dors_sync_log set status='error', error=$2, stopped_reason=$2, finished_at=now(), duration_ms=$3 where id=$1`, [logId, e?.message || 'gagal', Date.now() - started]);
            this.logger.error('Sync DORS gagal total: ' + (e?.message || e));
            return { status: 0, message: 'Sinkronisasi gagal: ' + (e?.message || e) };
        } finally {
            this.syncing = false;
        }
    }

    /**
     * Tarik data LP dari semua sumber untuk rentang tanggal, simpan ke DB -- MENUNGGU sampai selesai
     * (dipakai jadwal/cron, yg memang tidak terikat 1 respons HTTP jadi aman menunggu lama).
     */
    async syncRange(from?: string, to?: string, trigger: 'manual' | 'cron' = 'manual', showby: 'updated_at' | 'tgl_laporan' = 'updated_at') {
        const begin = await this.beginSync(from, to, trigger, showby);
        if (!begin.ok) return begin;
        return this.finishSyncJob(begin.logId, begin.cfg, begin.f, begin.t, begin.batch, begin.started, showby);
    }

    /**
     * Dipicu tombol "Tarik Sekarang" di UI -- balas CEPAT dgn log_id (bagian beginSync saja),
     * proses sesungguhnya (bisa berjam-jam utk backfill besar) jalan di LATAR BELAKANG supaya tak
     * menggantungkan 1 request HTTP berjam-jam (rawan kena timeout browser/proxy). Progress dipoll
     * lewat getSyncJobStatus(). Kalau koneksi klien putus di tengah, proses TETAP lanjut di server.
     */
    async manualSyncStart(authUser: any, from?: string, to?: string, showby: 'updated_at' | 'tgl_laporan' = 'updated_at') {
        this.assertAdmin(authUser);
        const begin = await this.beginSync(from, to, 'manual', showby);
        if (!begin.ok) return begin;
        this.finishSyncJob(begin.logId, begin.cfg, begin.f, begin.t, begin.batch, begin.started, showby).catch((e: any) => {
            this.logger.error('finishSyncJob (manual) tak tertangani: ' + (e?.message || e));
        });
        return { status: 1, data: { log_id: begin.logId }, message: 'Sinkronisasi dimulai di latar belakang. Progres bisa dipantau langsung di bawah.' };
    }

    /**
     * Tarik LP spesifik secara instan on-demand berdasarkan No LP atau DORS ID.
     * Otomatis mem-parsing bulan dan tahun dari no_laporan untuk mengisolasi query ke DORS.
     */
    async syncSingleLp(authUser: any, opts: { no_laporan?: string; dors_lp_id?: number; model_lp?: string; from?: string; to?: string }) {
        this.assertAdmin(authUser);
        const cfg = await this.getConfig();
        if (!cfg.client_id) throw new BadRequestException('Client ID DORS belum dikonfigurasi.');
        
        const targetNoLap = String(opts.no_laporan || '').trim();
        const targetId = opts.dors_lp_id ? Number(opts.dors_lp_id) : undefined;
        
        if (!targetNoLap && !targetId) {
            throw new BadRequestException('Nomor laporan atau ID DORS wajib diisi.');
        }

        let fromDate = opts.from;
        let toDate = opts.to;
        if (!fromDate || !toDate) {
            const romanMonths: Record<string, string> = {
                'I': '01', 'II': '02', 'III': '03', 'IV': '04', 'V': '05', 'VI': '06',
                'VII': '07', 'VIII': '08', 'IX': '09', 'X': '10', 'XI': '11', 'XII': '12'
            };
            const m = targetNoLap.match(/\/(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)\/(\d{4})\//i);
            if (m) {
                const mo = romanMonths[m[1].toUpperCase()] || '01';
                const yr = m[2];
                fromDate = `${yr}-${mo}-01`;
                const lastDay = new Date(Number(yr), Number(mo), 0).getDate();
                toDate = `${yr}-${mo}-${String(lastDay).padStart(2, '0')}`;
            } else {
                fromDate = this.daysAgo(30);
                toDate = this.ymd(new Date());
            }
        }

        const sources = this.sources().filter((s) => !opts.model_lp || (s.kategori || s.key) === opts.model_lp);
        let foundRow: any = null;
        let foundSource: DorsSource | null = null;

        for (const showby of ['tgl_laporan', 'updated_at'] as const) {
            for (const src of sources) {
                const srcModel = src.kategori || src.key;
                try {
                    const first = await this.fetchPageWithRetry(cfg, src, fromDate, toDate, 1, 2, showby);
                    const pages = Number(first?.last_page) || 1;
                    const checkRows = (rows: any[]) => {
                        return rows.find((r: any) => {
                            if (targetId && (Number(r.id) === targetId || Number(r.id_laporan) === targetId)) return true;
                            if (targetNoLap && String(r.no_laporan || '').trim().toLowerCase() === targetNoLap.toLowerCase()) return true;
                            return false;
                        });
                    };
                    foundRow = checkRows(first?.data || []);
                    if (foundRow) {
                        foundSource = src;
                        break;
                    }
                    for (let p = 2; p <= pages; p++) {
                        const next = await this.fetchPageWithRetry(cfg, src, fromDate, toDate, p, 2, showby);
                        foundRow = checkRows(next?.data || []);
                        if (foundRow) {
                            foundSource = src;
                            break;
                        }
                    }
                    if (foundRow) break;
                } catch (e: any) {
                    this.logger.warn(`Pencarian DORS ${srcModel} (${showby}) gagal: ${e?.message || e}`);
                }
            }
            if (foundRow) break;
        }

        if (!foundRow || !foundSource) {
            throw new NotFoundException(`LP "${targetNoLap || targetId}" tidak ditemukan di DORS untuk periode ${fromDate} s/d ${toDate}.`);
        }

        const foundModel = foundSource.kategori || foundSource.key;
        const batch = `single-${new Date().toISOString()}`;
        const upserted = await this.insertNewRows([foundRow], foundModel, cfg.data_scope, batch);
        
        let mapRes = null;
        try {
            mapRes = await this.laporanPolisi.mapFromDors();
        } catch (e: any) {
            this.logger.warn('Auto map LP baru gagal: ' + (e?.message || e));
        }

        const lpInDb = await this.dataSource.query(
            'select id, no_laporan, tgl_laporan, satker_nama, unit_satker_nama from bdb_laporan_polisi where dors_lp_id = $1 and model_lp = $2',
            [foundRow.id, foundModel]
        );

        return {
            status: 1,
            data: {
                found: true,
                dors_lp_id: foundRow.id,
                no_laporan: foundRow.no_laporan,
                tgl_laporan: foundRow.tgl_laporan,
                model_lp: foundModel,
                upserted,
                laporan_polisi: lpInDb[0] || null
            },
            message: `LP "${foundRow.no_laporan}" berhasil ditarik langsung dari DORS dan disinkronkan ke CAS.`
        };
    }

    /** Status live 1 job sync (dipoll dari UI tiap beberapa detik selama status='running'). */
    async getSyncJobStatus(authUser: any, logId: number) {
        this.assertAdmin(authUser);
        const rows = await this.syncLogs.query(
            `select id, trigger, from_date, to_date, status, total_fetched, total_upserted, sources_json, error, stopped_reason,
                    attempt, max_attempts, current_source, current_page, current_last_page, current_chunk_from, current_chunk_to,
                    chunks_done, chunks_total, started_at, finished_at, duration_ms
             from bdb_dors_sync_log where id=$1`,
            [logId]
        );
        if (!rows.length) throw new NotFoundException('Log sinkronisasi tidak ditemukan.');
        return { status: 1, data: { ...rows[0], running: rows[0].status === 'running' } };
    }

    /** Dipanggil oleh jadwal: rentang otomatis dari config (mundur N hari s/d hari ini). */
    async runScheduledSync() {
        const cfg = await this.getConfig();
        // perbarui perkiraan jalan berikutnya (mode interval)
        if (cfg.sync_mode === 'interval') {
            this.nextIntervalRun = new Date(Date.now() + Math.max(1, cfg.sync_interval_minutes) * 60_000);
        }
        return this.syncRange(undefined, undefined, 'cron');
    }

    private buildMitigationAdvice(row: any): string {
        const st = String(row?.status || '').toLowerCase();
        if (st === 'success' || st === 'running') return '';
        const err = String(row?.error || row?.stopped_reason || '').toLowerCase();
        const chunkInfo = row?.current_chunk_from && row?.current_chunk_to
            ? ` (Chunk terakhir: ${String(row.current_chunk_from).slice(0, 10)} s/d ${String(row.current_chunk_to).slice(0, 10)}, Hal. ${row.current_page || 1}/${row.current_last_page || '?'})`
            : '';
        if (err.includes('timeout') || err.includes('etimedout') || err.includes('aborted')) {
            return `Koneksi ke server sumber melebihi batas waktu (timeout)${chunkInfo}. Mitigasi: Naikkan Timeout (ms) di Konfigurasi Portal atau tarik ulang pada rentang tanggal chunk tersebut.`;
        }
        if (err.includes('econnreset') || err.includes('econnrefused') || err.includes('enotfound') || err.includes('socket') || err.includes('fetch failed')) {
            return `Jaringan atau koneksi ke endpoint sumber terputus (${row?.current_source || 'API'})${chunkInfo}. Mitigasi: Pastikan jaringan/VPN ke server sumber stabil, lalu jalankan Tarik Data ulang mulai dari tanggal chunk terakhir.`;
        }
        if (err.includes('401') || err.includes('403') || err.includes('unauthorized') || err.includes('forbidden') || err.includes('client')) {
            return `Autentikasi ditolak oleh server sumber (HTTP 401/403). Mitigasi: Periksa Header Auth & Client ID / Token pada Konfigurasi Portal Integrasi Masuk.`;
        }
        if (err.includes('500') || err.includes('502') || err.includes('503') || err.includes('504')) {
            return `Server sumber mengalami gangguan internal / overload (HTTP 5xx)${chunkInfo}. Mitigasi: Tunggu beberapa saat hingga endpoint sumber pulih, lalu ulangi penarikan pada periode yang gagal.`;
        }
        if (st === 'cancelled' || err.includes('dibatalkan') || err.includes('manual')) {
            return `Proses dihentikan secara manual oleh operator/admin${chunkInfo}. Data pada chunk sebelumnya telah tersimpan aman (checkpointed).`;
        }
        if (err.includes('latar belakang') || err.includes('terputus')) {
            return `Worker sinkronisasi terhenti saat service restart${chunkInfo}. Mitigasi: Lanjutkan penarikan manual dari rentang tanggal chunk terakhir (${row?.current_chunk_from ? String(row.current_chunk_from).slice(0, 10) : (row?.from_date ? String(row.from_date).slice(0, 10) : 'terakhir')}).`;
        }
        return `Terjadi kendala saat eksekusi (${row?.error || row?.stopped_reason || 'Unknown Error'})${chunkInfo}. Mitigasi: Periksa status endpoint dan jalankan ulang penarikan pada rentang tanggal terkait.`;
    }

    /** Riwayat eksekusi sync (mendukung paginasi penuh & filter tanpa batas penghapusan log). */
    async recentLogs(
        authUser: any,
        limit = 25,
        opts?: { page?: number; row?: number; status?: string; trigger?: string; search?: string; from?: string; to?: string }
    ) {
        this.assertAdmin(authUser);
        await this.ensureConfigTable();
        // Cluster-safe stale cleanup: jangan matikan job yg masih hidup di container lain!
        // Hanya tandai error bila heartbeat updated_at sudah mati > 45 menit (dan bukan probe yg leasenya masih aktif).
        await this.syncLogs.query(
            `update bdb_dors_sync_log
                set status='error',
                    stopped_reason='Proses terhenti di latar belakang (tidak ada pembaruan > 45 menit).',
                    error='Terputus.',
                    finished_at=now(),
                    updated_at=now()
              where status='running'
                and coalesce(updated_at, started_at) < now() - interval '45 minutes'
                and not (
                    trigger = 'mapping_probe'
                    and exists (
                        select 1 from bdb_dors_mapping_probe_state
                         where id = 1 and running = true and locked_until > now()
                    )
                )`
        );
        const page = Math.max(1, Number(opts?.page) || 1);
        const row = Math.max(1, Math.min(500, Number(opts?.row || limit) || 25));
        const offset = (page - 1) * row;

        const where: string[] = [];
        const params: any[] = [];

        if (opts?.status && opts.status !== 'all') {
            params.push(String(opts.status).toLowerCase());
            where.push(`lower(status) = $${params.length}`);
        }
        if (opts?.trigger && opts.trigger !== 'all') {
            params.push(String(opts.trigger).toLowerCase());
            where.push(`lower(trigger) = $${params.length}`);
        }
        if (opts?.from) {
            params.push(opts.from);
            where.push(`started_at >= $${params.length}::date`);
        }
        if (opts?.to) {
            params.push(opts.to);
            where.push(`started_at <= ($${params.length}::date + time '23:59:59')`);
        }
        if (opts?.search && String(opts.search).trim()) {
            params.push(`%${String(opts.search).trim()}%`);
            const pIdx = params.length;
            where.push(`(coalesce(error,'') ilike $${pIdx} or coalesce(stopped_reason,'') ilike $${pIdx} or coalesce(current_source,'') ilike $${pIdx} or coalesce(trigger,'') ilike $${pIdx} or id::text ilike $${pIdx})`);
        }

        const whereSql = where.length ? `where ${where.join(' and ')}` : '';
        const countRes = await this.syncLogs.query(`select count(*)::int as c from bdb_dors_sync_log ${whereSql}`, params);
        const total = Number(countRes?.[0]?.c || 0);

        const summaryRes = await this.syncLogs.query(
            `select count(*)::int as total_all,
                    count(*) filter (where status='success')::int as total_success,
                    count(*) filter (where status='partial')::int as total_partial,
                    count(*) filter (where status='error')::int as total_error,
                    count(*) filter (where status='cancelled')::int as total_cancelled,
                    count(*) filter (where status='running')::int as total_running
             from bdb_dors_sync_log`
        );

        params.push(row);
        const pLimit = params.length;
        params.push(offset);
        const pOffset = params.length;

        const rows = await this.syncLogs.query(
            `select id, trigger, from_date, to_date, status, total_fetched, total_upserted, sources_json, error, stopped_reason,
                    attempt, max_attempts, current_source, current_page, current_last_page, current_chunk_from, current_chunk_to,
                    chunks_done, chunks_total, started_at, finished_at, duration_ms
             from bdb_dors_sync_log
             ${whereSql}
             order by started_at desc, id desc
             limit $${pLimit} offset $${pOffset}`,
            params
        );
        const enrichedRows = rows.map((r: any) => ({
            ...r,
            mitigasi_saran: this.buildMitigationAdvice(r)
        }));
        const cfg = await this.getConfig();
        const rawSummary = summaryRes?.[0] || {
            total_all: total,
            total_success: 0,
            total_partial: 0,
            total_error: 0,
            total_cancelled: 0,
            total_running: 0
        };
        const summary = {
            ...rawSummary,
            total_partial: Number(rawSummary.total_partial || 0),
            success_logs: Number(rawSummary.total_success || 0),
            partial_logs: Number(rawSummary.total_partial || 0),
            failed_logs: Number(rawSummary.total_error || 0)
        };
        const isRunning = Boolean(this.syncing || Number(summary.total_running || 0) > 0 || enrichedRows?.[0]?.status === 'running');
        return {
            status: 1,
            data: enrichedRows,
            total,
            page,
            row,
            total_page: Math.max(1, Math.ceil(total / row)),
            summary,
            running: isRunning,
            schedule: {
                enabled: cfg.sync_enabled,
                mode: cfg.sync_mode,
                interval_minutes: cfg.sync_interval_minutes,
                cron: cfg.sync_cron,
                days_back: cfg.sync_days_back,
                data_scope: cfg.data_scope,
                next_run: this.nextRun(cfg)
            }
        };
    }

    private inboundPortalSchemaReady = false;
    private async ensureInboundPortalsTable() {
        if (this.inboundPortalSchemaReady) return;
        await this.dataSource.query(`
            create table if not exists bdb_inbound_integration_portal (
                id serial primary key,
                nama_portal text not null,
                kode_portal text not null unique,
                instansi_sumber text not null default 'Internal Polri',
                kategori_data text not null default 'Laporan Polisi & Penyidikan',
                protokol text not null default 'REST API / JSON',
                base_url text,
                auth_header text default 'CLIENTID',
                auth_token text,
                jadwal_mode text default 'interval',
                jadwal_nilai text default '30 menit',
                fitur_kapabilitas jsonb not null default '[]'::jsonb,
                deskripsi text,
                is_engine_linked boolean not null default false,
                status_aktif boolean not null default true,
                created_at timestamp not null default now(),
                updated_at timestamp not null default now()
            );
        `);
        const cfg = await this.getConfig();
        await this.dataSource.query(
            `insert into bdb_inbound_integration_portal
                (id, nama_portal, kode_portal, instansi_sumber, kategori_data, protokol, base_url, auth_header, auth_token, fitur_kapabilitas, deskripsi, is_engine_linked, status_aktif)
             values (
                1,
                'Portal Sinkronisasi Laporan Polisi Terpadu',
                'INBOUND_LP_PRIMARY',
                'Sistem Operasional Pelaporan Polri',
                'Laporan Polisi (Model A & B), Pihak, Barang Bukti, Riwayat Hapus',
                'REST API / JSON (Chunked Checkpoint)',
                $1,
                $2,
                $3,
                $4::jsonb,
                'Portal integrasi masuk utama untuk penarikan data Laporan Polisi, pemetaan Satker/Kejahatan otomatis, sinkronisasi riwayat hapus, dan rekonsiliasi data.',
                true,
                true
             )
             on conflict (kode_portal) do update set
                base_url = coalesce(excluded.base_url, bdb_inbound_integration_portal.base_url),
                auth_header = coalesce(excluded.auth_header, bdb_inbound_integration_portal.auth_header)`,
            [
                cfg.base_url,
                cfg.client_header,
                cfg.client_id ? '***TERKONFIGURASI***' : '',
                JSON.stringify([
                    'Tarik Data Manual & Backfill Terjadwal',
                    'Penjadwalan Otomatis (Interval / Cron)',
                    'Sinkronisasi Riwayat LP Dihapus',
                    'Pemetaan Otomatis Satker & Jenis Kejahatan',
                    'Audit Log Eksekusi Permanen & Mitigasi Error'
                ])
            ]
        );
        await this.dataSource.query(`select setval(pg_get_serial_sequence('bdb_inbound_integration_portal', 'id'), greatest((select coalesce(max(id), 1) from bdb_inbound_integration_portal), 1))`);
        this.inboundPortalSchemaReady = true;
    }

    async listInboundPortals(authUser: any, opts?: { search?: string; status?: string }) {
        this.assertAdmin(authUser);
        await this.ensureInboundPortalsTable();
        const cfg = await this.getConfig();
        const where: string[] = [];
        const params: any[] = [];
        if (opts?.status === 'aktif') {
            where.push(`status_aktif = true`);
        } else if (opts?.status === 'nonaktif') {
            where.push(`status_aktif = false`);
        }
        if (opts?.search && String(opts.search).trim()) {
            params.push(`%${String(opts.search).trim()}%`);
            const p = params.length;
            where.push(`(nama_portal ilike $${p} or kode_portal ilike $${p} or instansi_sumber ilike $${p} or kategori_data ilike $${p} or coalesce(base_url,'') ilike $${p})`);
        }
        const whereSql = where.length ? `where ${where.join(' and ')}` : '';
        const rows = await this.dataSource.query(
            `select id, nama_portal, kode_portal, instansi_sumber, kategori_data, protokol, base_url, auth_header,
                    case when coalesce(auth_token,'') <> '' then '***TERKONFIGURASI***' else '' end as auth_token_masked,
                    fitur_kapabilitas, deskripsi, is_engine_linked, status_aktif, created_at, updated_at
             from bdb_inbound_integration_portal
             ${whereSql}
             order by is_engine_linked desc, id asc`,
            params
        );
        const lastLogRes = await this.syncLogs.query(
            `select id, status, started_at, finished_at, total_fetched, total_upserted, error, stopped_reason
             from bdb_dors_sync_log order by started_at desc limit 1`
        );
        const logStatsRes = await this.syncLogs.query(
            `select count(*)::int as total_logs,
                    count(*) filter (where status='success')::int as success_logs,
                    count(*) filter (where status='error')::int as error_logs
             from bdb_dors_sync_log`
        );
        const lastLog = lastLogRes?.[0] || null;
        const logStats = logStatsRes?.[0] || { total_logs: 0, success_logs: 0, error_logs: 0 };

        const data = rows.map((r: any) => {
            if (r.is_engine_linked) {
                return {
                    ...r,
                    base_url: cfg.base_url || r.base_url,
                    auth_header: cfg.client_header || r.auth_header,
                    sync_enabled: cfg.sync_enabled,
                    sync_mode: cfg.sync_mode,
                    sync_interval_minutes: cfg.sync_interval_minutes,
                    sync_cron: cfg.sync_cron,
                    last_sync_at: lastLog?.finished_at || lastLog?.started_at || null,
                    last_sync_status: lastLog?.status || 'idle',
                    last_sync_fetched: Number(lastLog?.total_fetched || 0),
                    last_sync_upserted: Number(lastLog?.total_upserted || 0),
                    total_logs: Number(logStats.total_logs || 0),
                    success_logs: Number(logStats.success_logs || 0),
                    error_logs: Number(logStats.error_logs || 0)
                };
            }
            return {
                ...r,
                sync_enabled: false,
                sync_mode: 'manual',
                last_sync_at: null,
                last_sync_status: r.status_aktif ? 'standby' : 'disabled',
                last_sync_fetched: 0,
                last_sync_upserted: 0,
                total_logs: 0,
                success_logs: 0,
                error_logs: 0
            };
        });
        return { status: 1, data, total: data.length };
    }

    async saveInboundPortal(authUser: any, id: number | null, body: any) {
        this.assertAdmin(authUser);
        await this.ensureInboundPortalsTable();
        const nama = String(body?.nama_portal || '').trim();
        if (!nama) throw new Error('Nama Portal Integrasi Masuk wajib diisi.');
        const kode = String(body?.kode_portal || nama.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '')).slice(0, 64);
        const instansi = String(body?.instansi_sumber || 'Internal Polri').trim();
        const kategori = String(body?.kategori_data || 'Data Operasional').trim();
        const protokol = String(body?.protokol || 'REST API / JSON').trim();
        const baseUrl = String(body?.base_url || '').trim().replace(/\/+$/, '');
        const authHeader = String(body?.auth_header || 'X-API-KEY').trim();
        const authToken = body?.auth_token !== undefined ? String(body.auth_token).trim() : undefined;
        const deskripsi = String(body?.deskripsi || '').trim();
        const statusAktif = body?.status_aktif !== undefined ? Boolean(body.status_aktif) : true;
        const kapabilitas = Array.isArray(body?.fitur_kapabilitas)
            ? body.fitur_kapabilitas.map((x: any) => String(x).trim()).filter(Boolean)
            : String(body?.fitur_kapabilitas || 'Tarik Data Manual, Penjadwalan Otomatis, Audit Log & Mitigasi')
                  .split(',')
                  .map((x) => x.trim())
                  .filter(Boolean);

        if (id) {
            const existing = await this.dataSource.query(`select * from bdb_inbound_integration_portal where id = $1`, [id]);
            if (!existing.length) throw new Error('Portal tidak ditemukan.');
            const row = existing[0];
            await this.dataSource.query(
                `update bdb_inbound_integration_portal
                 set nama_portal=$1, kode_portal=$2, instansi_sumber=$3, kategori_data=$4, protokol=$5,
                     base_url=$6, auth_header=$7, auth_token=coalesce($8, auth_token),
                     fitur_kapabilitas=$9::jsonb, deskripsi=$10, status_aktif=$11, updated_at=now()
                 where id=$12`,
                [nama, kode, instansi, kategori, protokol, baseUrl, authHeader, authToken && authToken !== '***TERKONFIGURASI***' ? authToken : null, JSON.stringify(kapabilitas), deskripsi, statusAktif, id]
            );
            if (row.is_engine_linked && baseUrl) {
                await this.saveConfig(authUser, {
                    base_url: baseUrl,
                    client_header: authHeader,
                    ...(authToken && authToken !== '***TERKONFIGURASI***' ? { client_id: authToken } : {})
                });
            }
            return { status: 1, message: 'Portal Integrasi Masuk berhasil diperbarui.' };
        } else {
            const ins = await this.dataSource.query(
                `insert into bdb_inbound_integration_portal
                    (nama_portal, kode_portal, instansi_sumber, kategori_data, protokol, base_url, auth_header, auth_token, fitur_kapabilitas, deskripsi, is_engine_linked, status_aktif)
                 values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,false,$11)
                 returning id`,
                [nama, kode, instansi, kategori, protokol, baseUrl, authHeader, authToken || '', JSON.stringify(kapabilitas), deskripsi, statusAktif]
            );
            return { status: 1, id: ins[0]?.id, message: 'Portal Integrasi Masuk baru berhasil ditambahkan.' };
        }
    }

    async toggleInboundPortalStatus(authUser: any, id: number, statusAktif?: boolean) {
        this.assertAdmin(authUser);
        await this.ensureInboundPortalsTable();
        const rows = await this.dataSource.query(`select id, status_aktif, is_engine_linked from bdb_inbound_integration_portal where id=$1`, [id]);
        if (!rows.length) throw new Error('Portal tidak ditemukan.');
        const nextStatus = statusAktif !== undefined ? Boolean(statusAktif) : !Boolean(rows[0].status_aktif);
        await this.dataSource.query(`update bdb_inbound_integration_portal set status_aktif=$1, updated_at=now() where id=$2`, [nextStatus, id]);
        if (rows[0].is_engine_linked && !nextStatus) {
            await this.saveConfig(authUser, { sync_enabled: false });
        }
        return { status: 1, status_aktif: nextStatus, message: `Portal berhasil ${nextStatus ? 'diaktifkan' : 'dinonaktifkan'}.` };
    }

    async deleteInboundPortal(authUser: any, id: number) {
        this.assertAdmin(authUser);
        await this.ensureInboundPortalsTable();
        const rows = await this.dataSource.query(`select id, is_engine_linked from bdb_inbound_integration_portal where id=$1`, [id]);
        if (!rows.length) throw new Error('Portal tidak ditemukan.');
        if (rows[0].is_engine_linked) {
            throw new Error('Portal sinkronisasi utama yang sedang terhubung dengan engine utama tidak dapat dihapus (hanya dapat dikonfigurasi atau dinonaktifkan).');
        }
        await this.dataSource.query(`delete from bdb_inbound_integration_portal where id=$1`, [id]);
        return { status: 1, message: 'Portal Integrasi Masuk berhasil dihapus.' };
    }

    // ============ DATA HASIL TARIKAN (menu terpisah) ============

    /** Ringkasan jumlah data tersimpan per model + waktu sync terakhir. */
    
    private static STATS_CACHE: { data: any; expiresAt: number } | null = null;
    private static COUNT_CACHE: Map<string, { total: number; expiresAt: number }> = new Map();

    public static invalidateCache() {
        DorsService.STATS_CACHE = null;
        DorsService.COUNT_CACHE.clear();
    }

    /** Ringkasan jumlah data tersimpan per model + waktu sync terakhir. */
    async dataStats(authUser: any, from?: string, to?: string) {
        this.assertAdmin(authUser);
        await this.ensureConfigTable();

        const now = Date.now();
        if (!from && !to && DorsService.STATS_CACHE && now < DorsService.STATS_CACHE.expiresAt) {
            return DorsService.STATS_CACHE.data;
        }

        const where: string[] = [];
        const params: any[] = [];
        if (from && to) {
            params.push(from);
            const fromIdx = params.length;
            params.push(to);
            const toIdx = params.length;
            where.push(`(
                (synced_at >= $${fromIdx}::timestamp and synced_at <= ($${toIdx}::date + time '23:59:59'))
                or
                (parse_tgl_laporan(payload_json->>'tgl_laporan') >= $${fromIdx}::date and parse_tgl_laporan(payload_json->>'tgl_laporan') <= $${toIdx}::date)
            )`);
        } else if (from) {
            params.push(from);
            where.push(`(synced_at >= $${params.length}::timestamp or parse_tgl_laporan(payload_json->>'tgl_laporan') >= $${params.length}::date)`);
        } else if (to) {
            params.push(to);
            where.push(`(synced_at <= ($${params.length}::date + time '23:59:59') or parse_tgl_laporan(payload_json->>'tgl_laporan') <= $${params.length}::date)`);
        }
        const whereSql = where.length ? 'where ' + where.join(' and ') : '';

        const perModel = await this.dataSource.query(
            `select model_lp, count(*)::int as jumlah, max(synced_at) as terakhir_sync
             from bdb_dors_raw_lp ${whereSql} group by model_lp order by model_lp`,
            params
        );
        const total = perModel.reduce((acc: number, r: any) => acc + (Number(r.jumlah) || 0), 0);
        let maxSync: any = null;
        for (const r of perModel) {
            if (r.terakhir_sync && (!maxSync || new Date(r.terakhir_sync) > new Date(maxSync))) {
                maxSync = r.terakhir_sync;
            }
        }

        const perLevelRow = await this.dataSource.query(
            `select
                count(*) filter (where id_polsek is not null and id_polsek != '')::int as polsek,
                count(*) filter (where id_polres is not null and id_polres != '' and (id_polsek is null or id_polsek = ''))::int as polres,
                count(*) filter (where id_polda is not null and id_polda != '' and (id_polres is null or id_polres = '') and (id_polsek is null or id_polsek = ''))::int as polda,
                count(*) filter (where (id_polda is null or id_polda = '') and (id_polres is null or id_polres = '') and (id_polsek is null or id_polsek = ''))::int as mabes
             from bdb_dors_lp ${whereSql}`,
            params
        );

        const srcMap = new Map(this.sources().map((s) => [s.kategori || s.key, s.label]));
        const result = {
            status: 1,
            data: {
                total,
                terakhir_sync: maxSync,
                per_model: perModel.map((r: any) => ({
                    model_lp: r.model_lp,
                    label: srcMap.get(r.model_lp) || r.model_lp,
                    jumlah: r.jumlah,
                    terakhir_sync: r.terakhir_sync
                })),
                per_level: {
                    Mabes: perLevelRow[0]?.mabes || 0,
                    Polda: perLevelRow[0]?.polda || 0,
                    Polres: perLevelRow[0]?.polres || 0,
                    Polsek: perLevelRow[0]?.polsek || 0
                }
            }
        };

        if (!from && !to) {
            DorsService.STATS_CACHE = { data: result, expiresAt: now + 10 * 60 * 1000 };
        }
        return result;
    }

    /** Daftar data LP hasil tarikan (paginasi + filter model & pencarian no laporan). */
    async listData(authUser: any, opts: { model?: string; search?: string; level?: string; from?: string; to?: string; page?: number; row?: number }) {
        this.assertAdmin(authUser);
        await this.ensureConfigTable();
        const page = Math.max(1, Number(opts.page) || 1);
        const row = Math.max(1, Math.min(1000, Number(opts.row) || 25));
        const offset = (page - 1) * row;
        const where: string[] = [];
        const params: any[] = [];
        if (opts.model) {
            params.push(opts.model);
            where.push(`model_lp = $${params.length}`);
        }
        if (opts.search) {
            params.push(`%${opts.search}%`);
            where.push(`no_laporan ilike $${params.length}`);
        }
        if (opts.from && opts.to) {
            params.push(opts.from);
            const fromIdx = params.length;
            params.push(opts.to);
            const toIdx = params.length;
            where.push(`(
                (synced_at >= $${fromIdx}::timestamp and synced_at <= ($${toIdx}::date + time '23:59:59'))
                or
                (parse_tgl_laporan(payload_json->>'tgl_laporan') >= $${fromIdx}::date and parse_tgl_laporan(payload_json->>'tgl_laporan') <= $${toIdx}::date)
            )`);
        } else if (opts.from) {
            params.push(opts.from);
            where.push(`(synced_at >= $${params.length}::timestamp or parse_tgl_laporan(payload_json->>'tgl_laporan') >= $${params.length}::date)`);
        } else if (opts.to) {
            params.push(opts.to);
            where.push(`(synced_at <= ($${params.length}::date + time '23:59:59') or parse_tgl_laporan(payload_json->>'tgl_laporan') <= $${params.length}::date)`);
        }
        // filter level satker penanganan (terdalam yang terisi)
        const hasPolsek = `jsonb_typeof(payload_json->'polsek')='object'`;
        const hasPolres = `jsonb_typeof(payload_json->'polres')='object'`;
        const hasPolda = `jsonb_typeof(payload_json->'polda')='object'`;
        const noPolsek = `jsonb_typeof(payload_json->'polsek') is distinct from 'object'`;
        const noPolres = `jsonb_typeof(payload_json->'polres') is distinct from 'object'`;
        const noPolda = `jsonb_typeof(payload_json->'polda') is distinct from 'object'`;
        const isMabes = `payload_json->'polda'->>'nama' ilike '%mabes%'`;
        const levelCond: Record<string, string> = {
            Polsek: hasPolsek,
            Polres: `${hasPolres} and ${noPolsek}`,
            Polda: `${hasPolda} and ${noPolres} and ${noPolsek} and (${isMabes}) is not true`,
            Mabes: `(${hasPolda} and ${noPolres} and ${noPolsek} and ${isMabes}) or (${noPolda} and ${noPolres} and ${noPolsek})`
        };
        if (opts.level && levelCond[opts.level]) {
            where.push(`(${levelCond[opts.level]})`);
        }
        const whereSql = where.length ? 'where ' + where.join(' and ') : '';

        // Cached count lookup (TTL 5 menit)
        const countKey = whereSql + '::' + JSON.stringify(params);
        const cached = DorsService.COUNT_CACHE.get(countKey);
        let total = 0;
        if (cached && Date.now() < cached.expiresAt) {
            total = cached.total;
        } else {
            const totalRow = await this.dataSource.query(`select count(*)::int as c from bdb_dors_raw_lp ${whereSql}`, params);
            total = totalRow[0]?.c || 0;
            DorsService.COUNT_CACHE.set(countKey, { total, expiresAt: Date.now() + 5 * 60 * 1000 });
        }

        params.push(row, offset);
        const rows = await this.dataSource.query(
            `select id, dors_lp_id, model_lp, no_laporan, data_scope, import_batch, synced_at, payload_json,
                -- Satker penanganan = terdalam yang terisi (polsek > polres > polda)
                case
                    when jsonb_typeof(payload_json->'polsek')='object' then 'Polsek'
                    when jsonb_typeof(payload_json->'polres')='object' then 'Polres'
                    when jsonb_typeof(payload_json->'polda')='object' and payload_json->'polda'->>'nama' ilike '%mabes%' then 'Mabes'
                    when jsonb_typeof(payload_json->'polda')='object' then 'Polda'
                    else 'Mabes'
                end as penanganan_level,
                case
                    when jsonb_typeof(payload_json->'polsek')='object' then payload_json->'polsek'->>'nama'
                    when jsonb_typeof(payload_json->'polres')='object' then payload_json->'polres'->>'nama'
                    when jsonb_typeof(payload_json->'polda')='object' then payload_json->'polda'->>'nama'
                end as penanganan_nama,
                case
                    when jsonb_typeof(payload_json->'polsek')='object' then payload_json->'polsek'->>'kode_pusiknas'
                    when jsonb_typeof(payload_json->'polres')='object' then payload_json->'polres'->>'kode_pusiknas'
                    when jsonb_typeof(payload_json->'polda')='object' then payload_json->'polda'->>'kode_pusiknas'
                end as penanganan_kode_pusiknas,
                payload_json->'polda'->>'nama' as polda_nama,
                payload_json->'polres'->>'nama' as polres_nama,
                payload_json->'polsek'->>'nama' as polsek_nama,
                payload_json->'unit'->>'unit' as unit_nama,
                payload_json->'unit'->>'level' as unit_level,
                (select string_agg(x.txt, '; ') from (
                    select distinct coalesce(nullif(tp->>'nama_kategori_kejahatan',''),'(tanpa kategori)')
                        || case when coalesce(nullif(tp->>'pasal_mapping',''), nullif(tp->>'pasal','')) is not null
                                then ' — ' || coalesce(nullif(tp->>'pasal_mapping',''), nullif(tp->>'pasal','')) else '' end as txt
                    from jsonb_array_elements(case when jsonb_typeof(payload_json->'tindak_pidana')='array' then payload_json->'tindak_pidana' else '[]'::jsonb end) tp
                ) x) as dugaan_tindak_pidana
             from bdb_dors_raw_lp ${whereSql}
             order by synced_at desc, id desc
             limit $${params.length - 1} offset $${params.length}`,
            params
        );
        return { status: 1, data: rows, total, page, row, total_page: Math.ceil(total / row) };
    }


    /** Batalkan sinkronisasi DORS yang sedang berjalan (cluster-safe lintas bdb-api & bdb-api-2). */
    async cancelSync(authUser: any, logId?: number) {
        this.assertAdmin(authUser);
        this.stopRequested = true;

        let targetLogId = logId;
        if (!targetLogId) {
            const running = await this.syncLogs.query(
                `select id from bdb_dors_sync_log where status='running' order by id desc limit 1`
            );
            if (running.length) targetLogId = running[0].id;
        }

        if (targetLogId) {
            await this.syncLogs.terminal(
                `update bdb_dors_sync_log set status='stopped', stopped_reason='Dibatalkan manual oleh pengguna.', error='Dibatalkan manual.', finished_at=now(), updated_at=now() where id=$1 and status='running'`,
                [targetLogId]
            );
        } else {
            // Tidak ada baris running di DB — pastikan flag memori lokal ikut bersih.
            this.syncing = false;
        }
        return { status: 1, message: 'Proses sinkronisasi DORS berhasil dihentikan.' };
    }

    /** Metrik terpadu DORS (total ditarik per model, unmapped, history delete, dan status scheduler). */
    async getDorsMetrics(authUser: any) {
        this.assertAdmin(authUser);
        const cfg = await this.getConfig();

        // 1. Raw DORS count per model
        const rawRows = await this.dataSource.query(
            `select model_lp, count(*)::int as count, max(synced_at) as last_sync 
             from bdb_dors_raw_lp group by model_lp order by model_lp`
        );
        const rawTotal = rawRows.reduce((a: number, b: any) => a + (Number(b.count) || 0), 0);

        // 2. Total LP aktif & terhapus di CAS
        const lpCountRow = await this.dataSource.query(
            `select count(*)::int as total,
                    count(*) filter (where deleted_at is null)::int as aktif,
                    count(*) filter (where deleted_at is not null)::int as soft_deleted
             from bdb_laporan_polisi`
        );

        // 3. Unmapped count
        const unmappedRow = await this.dataSource.query(
            `select count(*)::int as unmapped
             from bdb_dors_raw_lp r
             where not exists (
                 select 1 from bdb_laporan_polisi lp 
                 where lp.dors_lp_id = r.dors_lp_id and lp.model_lp = r.model_lp
             )`
        );

        // 4. History delete stats
        const hdRow = await this.dataSource.query(
            `select count(*)::int as total,
                    count(*) filter (where applied = true)::int as applied,
                    count(*) filter (where applied = false)::int as pending,
                    max(created_at) as last_fetched
             from bdb_dors_history_delete`
        );

        // 5. Last sync log
        const lastLog = await this.syncLogs.query(
            `select id, trigger, from_date, to_date, status, total_fetched, total_upserted, started_at, finished_at, duration_ms, error, stopped_reason
             from bdb_dors_sync_log 
             order by id desc limit 1`
        );

        // 6. Auto-Mapping Probe status
        let mappingProbe: any = null;
        try {
            const mp = await this.getMappingProbeStatus(authUser, { skipRoleCheck: true });
            mappingProbe = mp?.data || null;
        } catch {
            mappingProbe = null;
        }

        return {
            status: 1,
            data: {
                raw_dors: {
                    total: rawTotal,
                    per_model: rawRows,
                },
                laporan_polisi: {
                    total: lpCountRow[0]?.total || 0,
                    aktif: lpCountRow[0]?.aktif || 0,
                    soft_deleted: lpCountRow[0]?.soft_deleted || 0,
                },
                unmapped_count: unmappedRow[0]?.unmapped || 0,
                mapping_probe: mappingProbe,
                history_delete: {
                    total: hdRow[0]?.total || 0,
                    applied: hdRow[0]?.applied || 0,
                    pending: hdRow[0]?.pending || 0,
                    last_fetched: hdRow[0]?.last_fetched || null,
                },
                current_sync: {
                    is_running: Boolean(this.syncing || lastLog?.[0]?.status === 'running'),
                    last_job: lastLog[0] || null,
                },
                scheduler: {
                    enabled: cfg.sync_enabled,
                    mode: cfg.sync_mode,
                    interval_minutes: cfg.sync_interval_minutes,
                    cron: cfg.sync_cron,
                    days_back: cfg.sync_days_back,
                    data_scope: cfg.data_scope,
                    next_run: this.nextRun(cfg)
                }
            }
        };
    }

    /** Tarik riwayat LP dihapus dari endpoint DORS gk_history_delete. */
    async syncHistoryDelete(authUser: any, from?: string, to?: string) {
        this.assertAdmin(authUser);
        const cfg = await this.getConfig();
        if (!cfg.client_id) {
            return { status: 0, message: 'Client ID DORS belum dikonfigurasi.' };
        }
        const today = this.ymd(new Date());
        const t = to || today;
        const f = from || this.daysAgo(30);

        this.logger.log(`Memulai penarikan DORS gk_history_delete (${f} s/d ${t})...`);
        let page = 1;
        let lastPage = 1;
        let totalFetched = 0;
        let totalUpserted = 0;

        while (page <= lastPage) {
            const url = `${cfg.base_url}/gk_history_delete?from=${f}&to=${t}&from_hour=00:00:00&to_hour=23:59:59&page=${page}&showby=updated_at&orderbyid=desc`;
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), cfg.timeout_ms);
            let resData: any = null;
            try {
                const res = await fetch(url, {
                    signal: ctrl.signal,
                    headers: { [cfg.client_header]: cfg.client_id, Accept: 'application/json' }
                });
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status} halaman ${page}`);
                }
                resData = await res.json();
            } finally {
                clearTimeout(timer);
            }

            if (!resData || resData.status === false) {
                throw new Error(resData?.msg || 'Ditolak oleh server DORS');
            }

            lastPage = Number(resData.last_page) || 1;
            const rows = Array.isArray(resData.data) ? resData.data : [];
            totalFetched += rows.length;

            for (const row of rows) {
                if (!row || !row.id) continue;
                const dorsHistoryId = Number(row.id);
                const idLaporan = row.id_laporan ? Number(row.id_laporan) : null;
                const noLaporan = row.no_laporan ? String(row.no_laporan).trim() : null;
                const tglLaporan = row.tgl_laporan ? String(row.tgl_laporan) : null;
                const kategori = row.kategori ? String(row.kategori) : null;
                const action = row.action ? String(row.action) : null;
                const actionDate = row.action_date ? String(row.action_date) : null;

                const q = await this.dataSource.query(
                    `INSERT INTO bdb_dors_history_delete 
                     (dors_history_id, id_laporan, no_laporan, tgl_laporan, kategori, action, action_date, updated_at)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, now())
                     ON CONFLICT (dors_history_id) DO UPDATE SET
                       id_laporan = EXCLUDED.id_laporan,
                       no_laporan = EXCLUDED.no_laporan,
                       tgl_laporan = EXCLUDED.tgl_laporan,
                       kategori = EXCLUDED.kategori,
                       action = EXCLUDED.action,
                       action_date = EXCLUDED.action_date,
                       updated_at = now()
                     RETURNING id`,
                    [dorsHistoryId, idLaporan, noLaporan, tglLaporan, kategori, action, actionDate]
                );
                if (q.length) totalUpserted++;
            }
            page++;
        }

        // Otomatis terapkan soft-delete ke bdb_laporan_polisi
        const appliedResult = await this.applyPendingHistoryDelete(authUser);

        return {
            status: 1,
            data: {
                from: f,
                to: t,
                total_fetched: totalFetched,
                total_upserted: totalUpserted,
                applied_lp_count: appliedResult.data?.applied_count || 0
            },
            message: `Berhasil menarik ${totalFetched} data riwayat hapus DORS (${totalUpserted} baru/diperbarui). ${appliedResult.data?.applied_count || 0} Laporan Polisi disinkronkan ke status terhapus (soft-delete).`
        };
    }

    /** Terapkan record riwayat hapus yang pending ke bdb_laporan_polisi (soft-delete). */
    async applyPendingHistoryDelete(authUser: any) {
        this.assertAdmin(authUser);
        const countPending = await this.dataSource.query(
            `SELECT count(*)::int as c FROM bdb_dors_history_delete WHERE applied = false`
        );
        const totalPending = Number(countPending[0]?.c || 0);
        if (!totalPending) {
            return {
                status: 1,
                data: { pending_checked: 0, applied_count: 0 },
                message: 'Tidak ada data riwayat hapus pending.'
            };
        }

        // 1. Update batch via dors_lp_id
        const resId = await this.dataSource.query(`
            WITH matched AS (
                SELECT hd.id as hd_id, hd.action_date, lp.id as lp_id
                FROM bdb_dors_history_delete hd
                JOIN bdb_laporan_polisi lp ON lp.dors_lp_id = hd.id_laporan
                WHERE hd.applied = false AND hd.id_laporan IS NOT NULL AND lp.deleted_at IS NULL
            ),
            upd_lp AS (
                UPDATE bdb_laporan_polisi lp
                SET deleted_at = COALESCE(nullif(m.action_date,'')::timestamp, now()),
                    delete_reason = 'Dihapus dari DORS (gk_history_delete)',
                    updated_at = now()
                FROM matched m
                WHERE lp.id = m.lp_id
                RETURNING lp.id
            )
            SELECT count(*)::int as c FROM upd_lp
        `);
        const countById = Number(resId[0]?.c || 0);

        // 2. Update batch via no_laporan (menggunakan index bdb_lp_lower_trim_nolap_idx)
        const resNo = await this.dataSource.query(`
            WITH matched AS (
                SELECT hd.id as hd_id, hd.action_date, lp.id as lp_id
                FROM bdb_dors_history_delete hd
                JOIN bdb_laporan_polisi lp ON lower(trim(lp.no_laporan)) = lower(trim(hd.no_laporan))
                WHERE hd.applied = false AND hd.no_laporan IS NOT NULL AND trim(hd.no_laporan) <> '' AND lp.deleted_at IS NULL
            ),
            upd_lp AS (
                UPDATE bdb_laporan_polisi lp
                SET deleted_at = COALESCE(nullif(m.action_date,'')::timestamp, now()),
                    delete_reason = 'Dihapus dari DORS (gk_history_delete)',
                    updated_at = now()
                FROM matched m
                WHERE lp.id = m.lp_id
                RETURNING lp.id
            )
            SELECT count(*)::int as c FROM upd_lp
        `);
        const countByNo = Number(resNo[0]?.c || 0);
        const appliedCount = countById + countByNo;

        // 3. Tandai semua riwayat hapus pending sebagai applied = true
        await this.dataSource.query(`
            UPDATE bdb_dors_history_delete 
            SET applied = true, applied_at = now(), updated_at = now() 
            WHERE applied = false
        `);

        // 4. Bersihkan snapshot kinerja perkara untuk LP yang terhapus secara efisien
        await this.dataSource.query(`
            DELETE FROM bdb_kinerja_perkara_snapshot s
            USING bdb_laporan_polisi lp
            WHERE s.lp_id = lp.id AND lp.deleted_at IS NOT NULL
        `);

        return {
            status: 1,
            data: {
                pending_checked: totalPending,
                applied_count: appliedCount
            },
            message: `${appliedCount} Laporan Polisi berhasil disinkronkan ke status terhapus (soft-delete).`
        };
    }

    /** Daftar riwayat LP dihapus dari DORS dengan pagination & filter. */
    async listHistoryDelete(authUser: any, opts: { page?: number; row?: number; search?: string; applied?: string; from?: string; to?: string }) {
        this.assertAdmin(authUser);
        const page = Math.max(1, Number(opts.page) || 1);
        const row = Math.max(1, Math.min(100, Number(opts.row) || 25));
        const offset = (page - 1) * row;

        const where: string[] = [];
        const params: any[] = [];

        if (opts.search) {
            params.push(`%${opts.search}%`);
            where.push(`(no_laporan ILIKE $${params.length} OR CAST(id_laporan AS TEXT) ILIKE $${params.length})`);
        }
        if (opts.applied !== undefined && opts.applied !== '' && opts.applied !== 'all') {
            const isApplied = opts.applied === 'true' || opts.applied === '1';
            params.push(isApplied);
            where.push(`applied = $${params.length}`);
        }
        if (opts.from) {
            params.push(opts.from);
            where.push(`created_at >= $${params.length}::timestamp`);
        }
        if (opts.to) {
            params.push(opts.to);
            where.push(`created_at <= ($${params.length}::date + time '23:59:59')`);
        }

        const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

        const countRow = await this.dataSource.query(
            `SELECT count(*)::int as c FROM bdb_dors_history_delete ${whereSql}`,
            params
        );
        const total = countRow[0]?.c || 0;

        params.push(row, offset);
        const rows = await this.dataSource.query(
            `SELECT id, dors_history_id, id_laporan, no_laporan, tgl_laporan, kategori, action, action_date, applied, applied_at, created_at, updated_at
             FROM bdb_dors_history_delete
             ${whereSql}
             ORDER BY dors_history_id DESC
             LIMIT $${params.length - 1} OFFSET $${params.length}`,
            params
        );

        return {
            status: 1,
            data: rows,
            total,
            page,
            row,
            total_page: Math.ceil(total / row)
        };
    }

    // ===== DORS GAP SCANNER & TIME-WINDOW BISECTION AUTO-RESCUE =====

    private secToHms(sec: number): string {
        const clamped = Math.max(0, Math.min(86399, Math.floor(sec)));
        const hh = String(Math.floor(clamped / 3600)).padStart(2, '0');
        const mm = String(Math.floor((clamped % 3600) / 60)).padStart(2, '0');
        const ss = String(clamped % 60).padStart(2, '0');
        return `${hh}:${mm}:${ss}`;
    }

    private enumerateDates(from: string, to: string, maxDays = 62): string[] {
        const out: string[] = [];
        const cur = new Date(`${from}T00:00:00`);
        const end = new Date(`${to}T00:00:00`);
        while (cur.getTime() <= end.getTime() && out.length < maxDays) {
            out.push(this.ymd(cur));
            cur.setDate(cur.getDate() + 1);
        }
        return out;
    }

    /**
     * Memindai GAP per tanggal antara jumlah LP di API DORS (showby=tgl_laporan) vs DB CAS (bdb_laporan_polisi).
     * Juga mendeteksi halaman rusak (HTTP 501 Trailing data) yang menyebabkan ~50 LP/halaman terlewati saat sync rutin.
     */
    async scanDorsDateGaps(
        authUser: any,
        from?: string,
        to?: string,
        opts?: { skipRoleCheck?: boolean }
    ) {
        if (!opts?.skipRoleCheck) {
            this.assertAdmin(authUser);
        }
        const cfg = await this.getConfig();
        const today = this.ymd(new Date());
        const dTo = to && /^\d{4}-\d{2}-\d{2}$/.test(to) ? to : today;
        const defaultFromDate = new Date(`${dTo}T00:00:00`);
        defaultFromDate.setDate(defaultFromDate.getDate() - 13);
        const dFrom = from && /^\d{4}-\d{2}-\d{2}$/.test(from) ? from : this.ymd(defaultFromDate);
        if (dFrom > dTo) {
            throw new BadRequestException(`Tanggal awal (${dFrom}) tidak boleh melebihi tanggal akhir (${dTo}).`);
        }

        const dates = this.enumerateDates(dFrom, dTo, 62);
        const srcs = this.sources();
        const srcA = srcs.find((s) => s.key === 'lp_a');
        const srcB = srcs.find((s) => s.key === 'lp_b');

        // 1. Hitung jumlah LP di DB CAS per tanggal & model (termasuk cek format DD-MM-YYYY dan YYYY-MM-DD)
        const casRows: any[] = await this.dataSource.query(
            `WITH parsed AS (
                SELECT
                    CASE
                        WHEN tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}' THEN to_date(left(tgl_laporan, 10), 'DD-MM-YYYY')
                        WHEN tgl_laporan ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN left(tgl_laporan, 10)::date
                        ELSE NULL
                    END AS d,
                    model_lp
                FROM bdb_laporan_polisi
                WHERE deleted_at IS NULL
                  AND tgl_laporan IS NOT NULL
             )
             SELECT d::text AS tanggal,
                    count(*) filter (where model_lp = 'lp_model_a')::int AS cas_a,
                    count(*) filter (where model_lp = 'lp_model_b')::int AS cas_b,
                    count(*)::int AS cas_total
             FROM parsed
             WHERE d >= $1::date AND d <= $2::date
             GROUP BY 1`,
            [dates[0], dates[dates.length - 1]]
        );
        const casMap = new Map<string, { cas_a: number; cas_b: number; cas_total: number }>();
        for (const r of casRows || []) {
            casMap.set(String(r.tanggal), {
                cas_a: Number(r.cas_a || 0),
                cas_b: Number(r.cas_b || 0),
                cas_total: Number(r.cas_total || 0)
            });
        }

        // 2. Hitung LP yang memang dihapus di DORS (bdb_dors_history_delete) agar tidak dianggap hilang palsu
        const delMap = new Map<string, number>();
        try {
            const delRows: any[] = await this.dataSource.query(
                `WITH parsed AS (
                    SELECT CASE
                        WHEN tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}' THEN to_date(left(tgl_laporan, 10), 'DD-MM-YYYY')
                        WHEN tgl_laporan ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN left(tgl_laporan, 10)::date
                        ELSE NULL
                    END AS d
                    FROM bdb_dors_history_delete
                    WHERE tgl_laporan IS NOT NULL
                 )
                 SELECT d::text AS tanggal, count(*)::int AS cnt
                 FROM parsed
                 WHERE d >= $1::date AND d <= $2::date
                 GROUP BY 1`,
                [dates[0], dates[dates.length - 1]]
            );
            for (const r of delRows || []) delMap.set(String(r.tanggal), Number(r.cnt || 0));
        } catch {
            // ignore if table empty/unavailable
        }

        const probeSourceDay = async (src: DorsSource | undefined, d: string): Promise<{ total: number | null; poisoned: boolean; error: string | null }> => {
            if (!src) return { total: 0, poisoned: false, error: null };
            try {
                const j = await this.fetchPageWithRetry(cfg, src, d, d, 1, 1, 'tgl_laporan');
                return { total: typeof j?.total === 'number' ? j.total : (Array.isArray(j?.data) ? j.data.length : 0), poisoned: false, error: null };
            } catch (err: any) {
                const msg = String(err?.message || '');
                if (/HTTP 501\b|Trailing data/i.test(msg)) {
                    // Coba estimasi total dari 2 paruh hari bila halaman 1 kena poisoned record
                    let sum = 0;
                    let anyOk = false;
                    for (const [fh, th] of [['00:00:00', '11:59:59'], ['12:00:00', '23:59:59']]) {
                        try {
                            const half = await this.fetchPage(cfg, src, d, d, 1, 'tgl_laporan', fh, th);
                            if (typeof half?.total === 'number') {
                                sum += half.total;
                                anyOk = true;
                            }
                        } catch {
                            // half also poisoned
                        }
                    }
                    return { total: anyOk ? sum : null, poisoned: true, error: 'HTTP 501 Trailing data' };
                }
                return { total: null, poisoned: false, error: msg.slice(0, 120) };
            }
        };

        // 3. Probe per tanggal secara terkontrol (concurrency 3)
        const results: any[] = [];
        for (let i = 0; i < dates.length; i += 3) {
            const slice = dates.slice(i, i + 3);
            const batchRes = await Promise.all(
                slice.map(async (d) => {
                    const [pA, pB] = await Promise.all([probeSourceDay(srcA, d), probeSourceDay(srcB, d)]);
                    const cas = casMap.get(d) || { cas_a: 0, cas_b: 0, cas_total: 0 };
                    const deletedInDors = delMap.get(d) || 0;
                    const gapA = pA.total !== null ? Math.max(0, pA.total - cas.cas_a) : 0;
                    const gapB = pB.total !== null ? Math.max(0, pB.total - cas.cas_b) : 0;
                    const rawGap = gapA + gapB;
                    const netGap = Math.max(0, rawGap - deletedInDors);
                    const hasPoison = pA.poisoned || pB.poisoned;
                    const status =
                        (pA.total === null && !pA.poisoned) || (pB.total === null && !pB.poisoned)
                            ? 'DORS_ERROR'
                            : netGap > 0 || hasPoison
                              ? 'GAP'
                              : 'SYNCED';
                    return {
                        tanggal: d,
                        lp_a_dors: pA.total,
                        lp_a_cas: cas.cas_a,
                        lp_a_gap: gapA,
                        lp_a_poisoned: pA.poisoned,
                        lp_b_dors: pB.total,
                        lp_b_cas: cas.cas_b,
                        lp_b_gap: gapB,
                        lp_b_poisoned: pB.poisoned,
                        deleted_in_dors: deletedInDors,
                        total_gap: netGap,
                        status,
                        note: [pA.error ? `LP-A: ${pA.error}` : null, pB.error ? `LP-B: ${pB.error}` : null]
                            .filter(Boolean)
                            .join('; ') || null
                    };
                })
            );
            results.push(...batchRes);
        }

        const gapRows = results.filter((r) => r.status === 'GAP');
        const totalMissing = results.reduce((acc, r) => acc + Number(r.total_gap || 0), 0);
        const totalDors = results.reduce((acc, r) => acc + Number(r.lp_a_dors || 0) + Number(r.lp_b_dors || 0), 0);
        const totalCas = results.reduce((acc, r) => acc + Number(r.lp_a_cas || 0) + Number(r.lp_b_cas || 0), 0);

        return {
            status: 1,
            from: dates[0],
            to: dates[dates.length - 1],
            days_scanned: results.length,
            gap_days_count: gapRows.length,
            total_missing_lp: totalMissing,
            total_dors_lp: totalDors,
            total_cas_lp: totalCas,
            rows: results
        };
    }

    /**
     * Rekursif Time-Window Bisection:
     * Jika penarikan suatu rentang jam di tanggal tertentu kena HTTP 501 (Trailing data),
     * rentang jam otomatis dibelah 2 (24j -> 12j -> 6j -> 3j -> 1j -> 30m -> 10m -> 2m -> 1m)
     * sehingga ~98% LP sehat di halaman yang tadinya dilewati tetap terselamatkan ke DB CAS.
     */
    private async rescueTimeSliceWithBisection(params: {
        cfg: DorsConfig;
        src: DorsSource;
        model: string;
        dateStr: string;
        scope: string;
        batch: string;
        fromSec: number;
        toSec: number;
        depth: number;
        stats: { fetched: number; upserted: number; bisections: number; isolated: Array<{ date: string; source: string; window: string; error: string }> };
    }): Promise<void> {
        const { cfg, src, model, dateStr, scope, batch, fromSec, toSec, depth, stats } = params;
        const fromHour = this.secToHms(fromSec);
        const toHour = this.secToHms(toSec);

        const splitAndRecurse = async (errMsg: string) => {
            if (toSec - fromSec >= 120 && depth < 9) {
                stats.bisections++;
                const mid = Math.floor((fromSec + toSec) / 2);
                await this.rescueTimeSliceWithBisection({ ...params, fromSec, toSec: mid, depth: depth + 1 });
                await this.rescueTimeSliceWithBisection({ ...params, fromSec: mid + 1, toSec, depth: depth + 1 });
            } else {
                stats.isolated.push({
                    date: dateStr,
                    source: src.key,
                    window: `${fromHour}..${toHour}`,
                    error: errMsg.slice(0, 180)
                });
                this.logger.warn(`[DORS-Rescue] Isolasi 1 record corrupt pada ${src.key} ${dateStr} (${fromHour}..${toHour}): ${errMsg.slice(0, 140)}`);
            }
        };

        let first: any;
        try {
            first = await this.fetchPageWithRetry(cfg, src, dateStr, dateStr, 1, 1, 'tgl_laporan', fromHour, toHour);
        } catch (err: any) {
            const msg = String(err?.message || '');
            if (/HTTP 501\b|Trailing data/i.test(msg)) {
                await splitAndRecurse(msg);
                return;
            }
            throw err;
        }

        const lastPage = Number(first?.last_page) || 1;
        const firstRows = Array.isArray(first?.data) ? first.data : [];
        if (firstRows.length) {
            stats.upserted += await this.insertNewRows(firstRows, model, scope, batch);
            stats.fetched += firstRows.length;
        }

        let hitPoisonInMiddle = false;
        let poisonErrMsg = '';
        for (let p = 2; p <= lastPage; p++) {
            try {
                const j = await this.fetchPageWithRetry(cfg, src, dateStr, dateStr, p, 1, 'tgl_laporan', fromHour, toHour);
                const rows = Array.isArray(j?.data) ? j.data : [];
                if (rows.length) {
                    stats.upserted += await this.insertNewRows(rows, model, scope, batch);
                    stats.fetched += rows.length;
                }
            } catch (err: any) {
                const msg = String(err?.message || '');
                if (/HTTP 501\b|Trailing data/i.test(msg)) {
                    hitPoisonInMiddle = true;
                    poisonErrMsg = msg;
                    break;
                }
                throw err;
            }
        }

        if (hitPoisonInMiddle) {
            // Belah rentang jam ini agar semua halaman yang melewati/kena 501 tetap terselamatkan secara idempotent
            await splitAndRecurse(poisonErrMsg);
        }
    }

    /**
     * Menyelamatkan & menarik ulang LP yang bolong pada tanggal/rentang tertentu
     * memakai showby=tgl_laporan + Time-Window Bisection otomatis terhadap halaman HTTP 501.
     */
    async rescueDorsGaps(
        authUser: any,
        opts: {
            from?: string;
            to?: string;
            date?: string;
            max_days?: number;
            skipRoleCheck?: boolean;
            nestedInSync?: boolean;
            onProgress?: (msg: string) => void;
        }
    ) {
        if (!opts?.skipRoleCheck) {
            this.assertAdmin(authUser);
        }
        await this.ensureConfigTable();
        const rescueStarted = Date.now();
        const cfg = await this.getConfig();
        const scope = cfg.data_scope || 'OPERASIONAL';
        const batch = `gap_rescue_${Date.now()}`;
        const srcs = this.sources();
        const srcA = srcs.find((s) => s.key === 'lp_a');
        const srcB = srcs.find((s) => s.key === 'lp_b');
        const maxDays = Math.max(1, Math.min(31, Number(opts?.max_days || 10)));

        let targets: Array<{ tanggal: string; doA: boolean; doB: boolean }> = [];
        let scanReport: any = null;

        if (opts?.date && /^\d{4}-\d{2}-\d{2}$/.test(opts.date)) {
            targets = [{ tanggal: opts.date, doA: true, doB: true }];
        } else {
            opts?.onProgress?.(`Memindai selisih LP DORS vs CAS (${opts?.from || 'auto'} s.d. ${opts?.to || 'hari ini'})...`);
            scanReport = await this.scanDorsDateGaps(authUser, opts?.from, opts?.to, { skipRoleCheck: true });
            targets = (scanReport.rows || [])
                .filter((r: any) => r.status === 'GAP')
                .slice(0, maxDays)
                .map((r: any) => ({
                    tanggal: r.tanggal,
                    doA: Number(r.lp_a_gap || 0) > 0 || Boolean(r.lp_a_poisoned),
                    doB: Number(r.lp_b_gap || 0) > 0 || Boolean(r.lp_b_poisoned)
                }));
        }

        // Catat eksekusi Gap Rescue mandiri ke Riwayat Penarikan (bdb_dors_sync_log) agar selalu terlihat di UI.
        let rescueLogId: number | null = null;
        const fromLogDate = opts?.date || targets[0]?.tanggal || opts?.from || this.ymd(new Date());
        const toLogDate = opts?.date || targets[targets.length - 1]?.tanggal || opts?.to || fromLogDate;
        if (!opts?.nestedInSync && targets.length > 0) {
            try {
                const ins = await this.syncLogs.query(
                    `insert into bdb_dors_sync_log (trigger, from_date, to_date, status, current_source, current_page, current_last_page, chunks_done, chunks_total, sources_json, started_at, updated_at)
                     values ('gap_rescue', $1::date, $2::date, 'running', 'gap_rescue', 0, $3, 0, $3, $4::jsonb, now(), now())
                     returning id`,
                    [
                        fromLogDate,
                        toLogDate,
                        targets.length,
                        JSON.stringify([{ key: 'gap_rescue', label: 'Gap Rescue (Time-Window Bisection)', model: 'gap_rescue', status: 'running', fetched: 0, upserted: 0 }])
                    ],
                    false
                );
                rescueLogId = Number(ins?.[0]?.id || 0) || null;
            } catch (logErr: any) {
                this.logger.warn(`[DORS-Rescue] Gagal tulis log awal gap_rescue: ${logErr?.message || logErr}`);
            }
        }

        const details: any[] = [];
        let totalFetched = 0;
        let totalUpserted = 0;
        let totalBisections = 0;
        const allIsolated: Array<{ date: string; source: string; window: string; error: string }> = [];

        try {
        for (const t of targets) {
            opts?.onProgress?.(`Menyelamatkan LP tanggal ${t.tanggal} (Time-Window Bisection)...`);
            const stats = { fetched: 0, upserted: 0, bisections: 0, isolated: [] as Array<{ date: string; source: string; window: string; error: string }> };
            if (t.doA && srcA) {
                await this.rescueTimeSliceWithBisection({
                    cfg,
                    src: srcA,
                    model: 'lp_model_a',
                    dateStr: t.tanggal,
                    scope,
                    batch,
                    fromSec: 0,
                    toSec: 86399,
                    depth: 0,
                    stats
                });
            }
            if (t.doB && srcB) {
                await this.rescueTimeSliceWithBisection({
                    cfg,
                    src: srcB,
                    model: 'lp_model_b',
                    dateStr: t.tanggal,
                    scope,
                    batch,
                    fromSec: 0,
                    toSec: 86399,
                    depth: 0,
                    stats
                });
            }
            totalFetched += stats.fetched;
            totalUpserted += stats.upserted;
            totalBisections += stats.bisections;
            allIsolated.push(...stats.isolated);
            details.push({
                tanggal: t.tanggal,
                fetched: stats.fetched,
                upserted_new: stats.upserted,
                bisections: stats.bisections,
                isolated_corrupt_count: stats.isolated.length
            });
            if (rescueLogId) {
                await this.syncLogs.progress(
                    `update bdb_dors_sync_log set total_fetched=$2, total_upserted=$3, current_page=$4, chunks_done=$4, updated_at=now() where id=$1`,
                    [rescueLogId, totalFetched, totalUpserted, details.length]
                ).catch(() => {});
            }
        }

        let mappingProbeRes: any = null;
        if (totalUpserted > 0) {
            opts?.onProgress?.(`Memetakan ${totalUpserted} LP baru dari staging DORS ke CAS...`);
            try {
                mappingProbeRes = await this.runMappingProbeOnce('gap_rescue', true);
            } catch (e: any) {
                this.logger.warn(`[DORS-Rescue] Auto-mapping pasca rescue gagal: ${e?.message || e}`);
            }
        }

        if (rescueLogId) {
            const ms = Date.now() - rescueStarted;
            const summaryJson = JSON.stringify([
                {
                    key: 'gap_rescue',
                    label: 'Gap Rescue (Time-Window Bisection)',
                    model: 'gap_rescue',
                    status: 'done',
                    fetched: totalFetched,
                    upserted: totalUpserted,
                    mapped_to_cas: Number(mappingProbeRes?.mapped_baru || 0),
                    bisections: totalBisections,
                    isolated_corrupt: allIsolated.length,
                    ms
                }
            ]);
            await this.syncLogs.terminal(
                `update bdb_dors_sync_log set status='success', total_fetched=$2, total_upserted=$3, current_page=$4, chunks_done=$4, sources_json=$5::jsonb, finished_at=now(), updated_at=now(), duration_ms=$6 where id=$1`,
                [rescueLogId, totalFetched, totalUpserted, details.length, summaryJson, ms]
            ).catch(() => {});
        }

        return {
            status: 1,
            from: opts?.date || scanReport?.from || opts?.from,
            to: opts?.date || scanReport?.to || opts?.to,
            rescued_days: details.length,
            total_fetched: totalFetched,
            total_upserted_new: totalUpserted,
            mapped_to_cas: Number(mappingProbeRes?.mapped_baru || 0),
            unmapped_remaining: mappingProbeRes?.unmapped_after ?? null,
            total_bisections: totalBisections,
            isolated_corrupt_slices: allIsolated,
            details
        };
        } catch (err: any) {
            if (rescueLogId) {
                const msg = String(err?.message || err).slice(0, 400);
                await this.syncLogs.terminal(
                    `update bdb_dors_sync_log set status='error', error=$2, stopped_reason=$2, finished_at=now(), updated_at=now(), duration_ms=$3 where id=$1`,
                    [rescueLogId, msg, Date.now() - rescueStarted]
                ).catch(() => {});
            }
            throw err;
        }
    }

    // ===== PERSISTENT RESUMABLE BACKWARDS GAP BACKFILL WORKER (2026 -> 2002) =====

    private async ensureGapBackfillTables(): Promise<void> {
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS bdb_dors_gap_backfill_meta (
                id INT PRIMARY KEY DEFAULT 1,
                running BOOLEAN NOT NULL DEFAULT FALSE,
                from_date DATE NOT NULL DEFAULT '2002-01-01',
                to_date DATE NOT NULL DEFAULT CURRENT_DATE,
                updated_by TEXT,
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
        `);
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS bdb_dors_gap_backfill_state (
                chunk_key TEXT PRIMARY KEY,
                from_date DATE NOT NULL,
                to_date DATE NOT NULL,
                granularity TEXT NOT NULL DEFAULT 'WEEK',
                status TEXT NOT NULL DEFAULT 'PENDING',
                dors_total INT NOT NULL DEFAULT 0,
                cas_total INT NOT NULL DEFAULT 0,
                gap_detected INT NOT NULL DEFAULT 0,
                upserted_new INT NOT NULL DEFAULT 0,
                bisections INT NOT NULL DEFAULT 0,
                isolated_corrupt INT NOT NULL DEFAULT 0,
                error_msg TEXT,
                started_at TIMESTAMPTZ,
                finished_at TIMESTAMPTZ
            );
        `);
        await this.dataSource.query(`
            CREATE INDEX IF NOT EXISTS idx_dors_gap_backfill_status_to
            ON bdb_dors_gap_backfill_state (status, to_date DESC);
        `);
    }

    /**
     * Pecah mundur dari toDate ke fromDate:
     * - 2021..2026: per minggu (7 hari) agar granular & cepat rescue.
     * - 2002..2020: per bulan kalender (<= 31 hari, sesuai batas DORS API) agar efisien.
     */
    private generateBackwardsAdaptiveChunks(fromStr: string, toStr: string): Array<{ key: string; from: string; to: string; granularity: string }> {
        const out: Array<{ key: string; from: string; to: string; granularity: string }> = [];
        const minDate = new Date(`${fromStr}T00:00:00`);
        let curEnd = new Date(`${toStr}T00:00:00`);
        while (curEnd.getTime() >= minDate.getTime()) {
            const yr = curEnd.getFullYear();
            let curStart: Date;
            let gran: string;
            if (yr >= 2021) {
                curStart = new Date(curEnd);
                curStart.setDate(curStart.getDate() - 6);
                gran = 'WEEK';
            } else {
                curStart = new Date(yr, curEnd.getMonth(), 1);
                gran = 'MONTH';
            }
            if (curStart.getTime() < minDate.getTime()) {
                curStart = new Date(minDate);
            }
            const f = this.ymd(curStart);
            const t = this.ymd(curEnd);
            out.push({ key: `${f}..${t}`, from: f, to: t, granularity: gran });
            curEnd = new Date(curStart);
            curEnd.setDate(curEnd.getDate() - 1);
        }
        return out;
    }

    async startGapBackfill(
        authUser: any,
        opts?: { from?: string; to?: string; reset_errors?: boolean; skipRoleCheck?: boolean }
    ) {
        if (!opts?.skipRoleCheck) {
            this.assertAdmin(authUser);
        }
        await this.ensureGapBackfillTables();
        const today = this.ymd(new Date());
        const fromStr = opts?.from && /^\d{4}-\d{2}-\d{2}$/.test(opts.from) ? opts.from : '2002-01-01';
        const toStr = opts?.to && /^\d{4}-\d{2}-\d{2}$/.test(opts.to) ? opts.to : today;
        const chunks = this.generateBackwardsAdaptiveChunks(fromStr, toStr);

        // Seed chunks idempotently (chunk yang sudah DONE tidak diulang)
        for (let i = 0; i < chunks.length; i += 100) {
            const slice = chunks.slice(i, i + 100);
            const params: any[] = [];
            const vals = slice
                .map((c) => {
                    const p1 = params.push(c.key);
                    const p2 = params.push(c.from);
                    const p3 = params.push(c.to);
                    const p4 = params.push(c.granularity);
                    return `($${p1}, $${p2}::date, $${p3}::date, $${p4}, 'PENDING')`;
                })
                .join(', ');
            await this.dataSource.query(
                `INSERT INTO bdb_dors_gap_backfill_state (chunk_key, from_date, to_date, granularity, status)
                 VALUES ${vals}
                 ON CONFLICT (chunk_key) DO NOTHING`,
                params
            );
        }

        if (opts?.reset_errors) {
            await this.dataSource.query(
                `UPDATE bdb_dors_gap_backfill_state SET status = 'PENDING', error_msg = NULL WHERE status = 'ERROR'`
            );
        }

        const actorName = String(authUser?.username || authUser?.email || 'system');
        await this.dataSource.query(
            `INSERT INTO bdb_dors_gap_backfill_meta (id, running, from_date, to_date, updated_by, updated_at)
             VALUES (1, TRUE, $1::date, $2::date, $3, NOW())
             ON CONFLICT (id) DO UPDATE
             SET running = TRUE, from_date = EXCLUDED.from_date, to_date = EXCLUDED.to_date, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
            [fromStr, toStr, actorName]
        );

        this.spawnGapBackfillLoop();
        return this.getGapBackfillStatus(authUser, { skipRoleCheck: true });
    }

    async pauseGapBackfill(authUser: any, opts?: { skipRoleCheck?: boolean }) {
        if (!opts?.skipRoleCheck) {
            this.assertAdmin(authUser);
        }
        await this.ensureGapBackfillTables();
        const actorName = String(authUser?.username || authUser?.email || 'system');
        await this.dataSource.query(
            `INSERT INTO bdb_dors_gap_backfill_meta (id, running, updated_by, updated_at)
             VALUES (1, FALSE, $1, NOW())
             ON CONFLICT (id) DO UPDATE SET running = FALSE, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
            [actorName]
        );
        return this.getGapBackfillStatus(authUser, { skipRoleCheck: true });
    }

    async getGapBackfillStatus(authUser: any, opts?: { skipRoleCheck?: boolean }) {
        if (!opts?.skipRoleCheck) {
            this.assertAdmin(authUser);
        }
        await this.ensureGapBackfillTables();
        const [metaRows, aggRows, activeRows, recentRows] = await Promise.all([
            this.dataSource.query(`SELECT running, from_date::text, to_date::text, updated_by, updated_at FROM bdb_dors_gap_backfill_meta WHERE id = 1`),
            this.dataSource.query(`
                SELECT
                    count(*)::int AS total_chunks,
                    count(*) filter (where status = 'DONE')::int AS done_chunks,
                    count(*) filter (where status = 'EMPTY_DORS')::int AS empty_chunks,
                    count(*) filter (where status = 'PENDING')::int AS pending_chunks,
                    count(*) filter (where status IN ('SCANNING', 'RESCUING'))::int AS active_chunks,
                    count(*) filter (where status = 'ERROR')::int AS error_chunks,
                    coalesce(sum(gap_detected), 0)::int AS total_gap_detected,
                    coalesce(sum(upserted_new), 0)::int AS total_upserted_new,
                    coalesce(sum(bisections), 0)::int AS total_bisections,
                    coalesce(sum(isolated_corrupt), 0)::int AS total_isolated_corrupt
                FROM bdb_dors_gap_backfill_state
            `),
            this.dataSource.query(`SELECT chunk_key, status, started_at FROM bdb_dors_gap_backfill_state WHERE status IN ('SCANNING', 'RESCUING') ORDER BY started_at DESC LIMIT 2`),
            this.dataSource.query(`
                SELECT chunk_key, granularity, status, dors_total, cas_total, gap_detected, upserted_new, bisections, isolated_corrupt, error_msg, finished_at
                FROM bdb_dors_gap_backfill_state
                WHERE status IN ('DONE', 'EMPTY_DORS', 'ERROR')
                ORDER BY finished_at DESC NULLS LAST, to_date DESC
                LIMIT 10
            `)
        ]);
        const meta = metaRows?.[0] || { running: false, from_date: '2002-01-01', to_date: this.ymd(new Date()) };
        const agg = aggRows?.[0] || {};
        const completed = Number(agg.done_chunks || 0) + Number(agg.empty_chunks || 0);
        const total = Number(agg.total_chunks || 0);
        const pct = total > 0 ? Math.round((completed / total) * 1000) / 10 : 0;

        return {
            status: 1,
            running: Boolean(meta.running),
            worker_active_here: this.gapBackfillLoopRunning,
            from_date: meta.from_date,
            to_date: meta.to_date,
            progress_pct: pct,
            total_chunks: total,
            completed_chunks: completed,
            done_chunks: Number(agg.done_chunks || 0),
            empty_chunks: Number(agg.empty_chunks || 0),
            pending_chunks: Number(agg.pending_chunks || 0),
            error_chunks: Number(agg.error_chunks || 0),
            total_gap_detected: Number(agg.total_gap_detected || 0),
            total_upserted_new: Number(agg.total_upserted_new || 0),
            total_bisections: Number(agg.total_bisections || 0),
            total_isolated_corrupt: Number(agg.total_isolated_corrupt || 0),
            active_chunks: activeRows || [],
            recent_chunks: recentRows || []
        };
    }

    private async autoResumeGapBackfillIfEnabled(): Promise<void> {
        await this.ensureGapBackfillTables();
        // Reset any stale active chunks from crashed/restarted worker (> 15 min)
        await this.dataSource.query(`
            UPDATE bdb_dors_gap_backfill_state
               SET status = 'PENDING', error_msg = NULL
             WHERE status IN ('SCANNING', 'RESCUING')
               AND (started_at IS NULL OR started_at < NOW() - INTERVAL '15 minutes')
        `);
        const meta = await this.dataSource.query(`SELECT running FROM bdb_dors_gap_backfill_meta WHERE id = 1`);
        if (meta?.[0]?.running) {
            this.logger.log('[DORS-Backfill] Melanjutkan antrean penarikan mundur GAP DORS secara otomatis...');
            this.spawnGapBackfillLoop();
        }
    }

    private spawnGapBackfillLoop(): void {
        if (this.gapBackfillLoopRunning) return;
        this.gapBackfillLoopRunning = true;
        this.runGapBackfillLoop()
            .catch((e: any) => this.logger.error(`[DORS-Backfill] Loop error: ${e?.message || e}`))
            .finally(() => {
                this.gapBackfillLoopRunning = false;
            });
    }

    private async runGapBackfillLoop(): Promise<void> {
        const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
        while (true) {
            const meta = await this.dataSource.query(`SELECT running FROM bdb_dors_gap_backfill_meta WHERE id = 1`);
            if (!meta?.[0]?.running) {
                this.logger.log('[DORS-Backfill] Dijeda (running=false).');
                break;
            }
            // Hormati Emergency Read-Only Kill-Switch jika diaktifkan Superadmin
            try {
                const ks = await this.dataSource.query(`SELECT value_json FROM coserse_system_policy WHERE key = 'emergency_read_only' LIMIT 1`);
                if (ks?.[0]?.value_json?.enabled) {
                    await sleep(10_000);
                    continue;
                }
            } catch {
                // ignore if policy table not yet initialized
            }
            // Hormati scheduled cron sync agar tidak bentrok
            if (this.syncing) {
                await sleep(5_000);
                continue;
            }

            // Auto-heal: reset chunk SCANNING/RESCUING yang nyangkut > 15 menit (akibat restart/crash container)
            try {
                await this.dataSource.query(`
                    UPDATE bdb_dors_gap_backfill_state
                       SET status = 'PENDING', error_msg = 'auto-reset: worker timeout/restart'
                     WHERE status IN ('SCANNING', 'RESCUING')
                       AND (started_at IS NULL OR started_at < NOW() - INTERVAL '15 minutes')
                `);
            } catch {
                // ignore transient lock contention
            }

            // Klaim 1 chunk PENDING terbaru (mundur dari 2026 -> 2002) secara atomik lintas container
            const claimedRaw = await this.dataSource.query(`
                WITH next_chunk AS (
                    SELECT chunk_key
                      FROM bdb_dors_gap_backfill_state
                     WHERE status = 'PENDING'
                     ORDER BY to_date DESC
                     LIMIT 1
                     FOR UPDATE SKIP LOCKED
                )
                UPDATE bdb_dors_gap_backfill_state s
                   SET status = 'SCANNING', started_at = NOW(), error_msg = NULL
                  FROM next_chunk nc
                 WHERE s.chunk_key = nc.chunk_key
                 RETURNING s.chunk_key, s.from_date::text, s.to_date::text, s.granularity
            `);
            const claimedRows = Array.isArray(claimedRaw?.[0]) ? claimedRaw[0] : claimedRaw;
            const chunk = claimedRows?.[0];

            if (!chunk || !chunk.chunk_key) {
                await this.dataSource.query(`UPDATE bdb_dors_gap_backfill_meta SET running = FALSE, updated_at = NOW() WHERE id = 1`);
                this.logger.log('[DORS-Backfill] SELURUH chunk 2026..2002 selesai diproses!');
                break;
            }
            try {
                const cfg = await this.getConfig();
                const srcs = this.sources();
                const srcA = srcs.find((s) => s.key === 'lp_a');
                const srcB = srcs.find((s) => s.key === 'lp_b');

                // 1. Cek cepat level-chunk (hanya 2 request ke DORS) + hitung CAS
                const probeChunk = async (src: DorsSource | undefined) => {
                    if (!src) return { total: 0, poisoned: false };
                    try {
                        const j = await this.fetchPageWithRetry(cfg, src, chunk.from_date, chunk.to_date, 1, 1, 'tgl_laporan');
                        return { total: typeof j?.total === 'number' ? j.total : (Array.isArray(j?.data) ? j.data.length : 0), poisoned: false };
                    } catch (err: any) {
                        if (/HTTP 501\b|Trailing data/i.test(String(err?.message || ''))) {
                            return { total: -1, poisoned: true };
                        }
                        throw err;
                    }
                };

                const [pA, pB, casAgg] = await Promise.all([
                    probeChunk(srcA),
                    probeChunk(srcB),
                    this.dataSource.query(
                        `WITH parsed AS (
                            SELECT CASE
                                WHEN tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}' THEN to_date(left(tgl_laporan, 10), 'DD-MM-YYYY')
                                WHEN tgl_laporan ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN left(tgl_laporan, 10)::date
                                ELSE NULL
                            END AS d, model_lp
                            FROM bdb_laporan_polisi
                            WHERE deleted_at IS NULL AND tgl_laporan IS NOT NULL
                         )
                         SELECT count(*) filter (where model_lp = 'lp_model_a')::int AS cas_a,
                                count(*) filter (where model_lp = 'lp_model_b')::int AS cas_b,
                                count(*)::int AS cas_tot
                         FROM parsed
                         WHERE d >= $1::date AND d <= $2::date`,
                        [chunk.from_date, chunk.to_date]
                    )
                ]);

                const casA = Number(casAgg?.[0]?.cas_a || 0);
                const casB = Number(casAgg?.[0]?.cas_b || 0);
                const casTot = Number(casAgg?.[0]?.cas_tot || 0);
                const poisoned = pA.poisoned || pB.poisoned;
                const dorsA = pA.total >= 0 ? pA.total : 0;
                const dorsB = pB.total >= 0 ? pB.total : 0;
                const dorsTot = dorsA + dorsB;

                if (!poisoned && dorsTot === 0) {
                    await this.dataSource.query(
                        `UPDATE bdb_dors_gap_backfill_state
                            SET status = 'EMPTY_DORS', dors_total = 0, cas_total = $2, gap_detected = 0, finished_at = NOW()
                          WHERE chunk_key = $1`,
                        [chunk.chunk_key, casTot]
                    );
                    await sleep(400);
                    continue;
                }

                const gapEst = Math.max(0, dorsA - casA) + Math.max(0, dorsB - casB);
                if (!poisoned && gapEst === 0) {
                    await this.dataSource.query(
                        `UPDATE bdb_dors_gap_backfill_state
                            SET status = 'DONE', dors_total = $2, cas_total = $3, gap_detected = 0, upserted_new = 0, finished_at = NOW()
                          WHERE chunk_key = $1`,
                        [chunk.chunk_key, dorsTot, casTot]
                    );
                    this.logger.log(`[DORS-Backfill] ${chunk.chunk_key} SYNCED (${dorsTot} DORS vs ${casTot} CAS)`);
                    await sleep(500);
                    continue;
                }

                // 2. Ada GAP nyata atau halaman poisoned -> jalankan Rescue dengan Time-Window Bisection!
                await this.dataSource.query(
                    `UPDATE bdb_dors_gap_backfill_state SET status = 'RESCUING', started_at = NOW(), dors_total = $2, cas_total = $3, gap_detected = $4 WHERE chunk_key = $1`,
                    [chunk.chunk_key, dorsTot, casTot, gapEst]
                );
                const rescued = await this.rescueDorsGaps(null, {
                    from: chunk.from_date,
                    to: chunk.to_date,
                    max_days: 31,
                    skipRoleCheck: true,
                    onProgress: () => {
                        this.dataSource
                            .query(`UPDATE bdb_dors_gap_backfill_state SET started_at = NOW() WHERE chunk_key = $1 AND status = 'RESCUING'`, [chunk.chunk_key])
                            .catch(() => {});
                    }
                });

                await this.dataSource.query(
                    `UPDATE bdb_dors_gap_backfill_state
                        SET status = 'DONE',
                            dors_total = $2,
                            cas_total = $3,
                            gap_detected = $4,
                            upserted_new = $5,
                            bisections = $6,
                            isolated_corrupt = $7,
                            finished_at = NOW()
                      WHERE chunk_key = $1`,
                    [
                        chunk.chunk_key,
                        dorsTot,
                        casTot + Number(rescued.total_upserted_new || 0),
                        gapEst,
                        Number(rescued.total_upserted_new || 0),
                        Number(rescued.total_bisections || 0),
                        Array.isArray(rescued.isolated_corrupt_slices) ? rescued.isolated_corrupt_slices.length : 0
                    ]
                );
                this.logger.log(
                    `[DORS-Backfill] ${chunk.chunk_key} RESCUED: +${rescued.total_upserted_new} LP baru (gap=${gapEst}, bisections=${rescued.total_bisections}, isolated=${rescued.isolated_corrupt_slices?.length || 0})`
                );
                await sleep(1000);
            } catch (err: any) {
                const msg = String(err?.message || err).slice(0, 300);
                await this.dataSource.query(
                    `UPDATE bdb_dors_gap_backfill_state SET status = 'ERROR', error_msg = $2, finished_at = NOW() WHERE chunk_key = $1`,
                    [chunk.chunk_key, msg]
                );
                this.logger.warn(`[DORS-Backfill] ${chunk.chunk_key} ERROR: ${msg}`);
                await sleep(2000);
            }
        }
    }

    // ===== CLUSTER-SAFE AUTO-MAPPING PROBE (bdb_dors_raw_lp -> bdb_laporan_polisi) =====

    private async ensureMappingProbeTable(): Promise<void> {
        await this.dataSource.query(`
            CREATE TABLE IF NOT EXISTS bdb_dors_mapping_probe_state (
                id INT PRIMARY KEY DEFAULT 1,
                enabled BOOLEAN NOT NULL DEFAULT TRUE,
                running BOOLEAN NOT NULL DEFAULT FALSE,
                locked_by TEXT,
                locked_until TIMESTAMPTZ,
                interval_seconds INT NOT NULL DEFAULT 300,
                last_trigger TEXT,
                last_checked_at TIMESTAMPTZ,
                last_started_at TIMESTAMPTZ,
                last_finished_at TIMESTAMPTZ,
                last_duration_ms INT NOT NULL DEFAULT 0,
                last_unmapped_before INT NOT NULL DEFAULT 0,
                last_unmapped_after INT NOT NULL DEFAULT 0,
                last_mapped_baru INT NOT NULL DEFAULT 0,
                last_raw_max_id BIGINT NOT NULL DEFAULT 0,
                last_master_ts TIMESTAMPTZ,
                total_mapped_lifetime BIGINT NOT NULL DEFAULT 0,
                runs_count INT NOT NULL DEFAULT 0,
                last_error TEXT
            );
        `);
        await this.dataSource.query(`
            INSERT INTO bdb_dors_mapping_probe_state (id) VALUES (1) ON CONFLICT (id) DO NOTHING
        `);
    }

    private startMappingProbeScheduler(): void {
        if (String(process.env.DISABLE_CRON || '').toLowerCase() === 'true') return;
        const idx = process.env.NODE_APP_INSTANCE;
        if (idx !== undefined && idx !== '0') return;
        if (this.mappingProbeTimer) return;

        // Sapuan perdana 25 detik pasca boot (langsung bersihkan antrean staging bila ada)
        setTimeout(() => {
            this.runMappingProbeOnce('startup', false).catch((e: any) =>
                this.logger.warn(`[DORS-MappingProbe] Startup check gagal: ${e?.message || e}`)
            );
        }, 25_000);

        this.mappingProbeTimer = setInterval(() => {
            this.runMappingProbeOnce('timer', false).catch((e: any) =>
                this.logger.warn(`[DORS-MappingProbe] Timer check gagal: ${e?.message || e}`)
            );
        }, DorsService.MAPPING_PROBE_INTERVAL_MS);
        if (typeof (this.mappingProbeTimer as any)?.unref === 'function') {
            (this.mappingProbeTimer as any).unref();
        }
        this.logger.log(`[DORS-MappingProbe] Probe auto-mapping LP aktif (interval ${DorsService.MAPPING_PROBE_INTERVAL_MS / 1000}s, cluster-safe via DB lease).`);
    }

    private async getMappingChangeSignals(): Promise<{ rawMaxId: string; masterTs: string }> {
        const rows = await this.dataSource.query(`
            SELECT
                COALESCE((SELECT MAX(id) FROM bdb_dors_raw_lp), 0)::bigint::text AS raw_max_id,
                GREATEST(
                    COALESCE((SELECT MAX(updated_at) FROM bdb_satker), '1970-01-01'::timestamp),
                    COALESCE((SELECT MAX(updated_at) FROM bdb_dors_satker_map), '1970-01-01'::timestamp)
                ) AS master_ts
        `);
        const rawMaxId = String(rows?.[0]?.raw_max_id || '0');
        const masterTs = rows?.[0]?.master_ts ? new Date(rows[0].master_ts).toISOString() : '1970-01-01T00:00:00.000Z';
        return { rawMaxId, masterTs };
    }

    async runMappingProbeOnce(trigger: 'timer' | 'startup' | 'gap_rescue' | 'manual' = 'timer', force = false) {
        await this.ensureMappingProbeTable();

        // Hormati Emergency Read-Only Kill-Switch jika aktif
        if (!force) {
            try {
                const ks = await this.dataSource.query(`SELECT value_json FROM coserse_system_policy WHERE key = 'emergency_read_only' LIMIT 1`);
                if (ks?.[0]?.value_json?.enabled) {
                    return { status: 0, skipped: true, reason: 'emergency_read_only', mapped_baru: 0, unmapped_after: null };
                }
            } catch {
                // ignore if policy table not initialized
            }
        }

        if (trigger === 'timer') {
            if (this.syncing && (!this.lastSyncActivityAt || Date.now() - this.lastSyncActivityAt <= 50 * 60_000)) {
                return { status: 1, skipped: true, reason: 'sync_in_progress', mapped_baru: 0, unmapped_after: null };
            }
            try {
                const activeSync = await this.syncLogs.query(
                    `select id from bdb_dors_sync_log
                     where status = 'running'
                       and trigger in ('cron', 'manual', 'gap_rescue')
                       and coalesce(updated_at, started_at) > now() - interval '45 minutes'
                     limit 1`
                );
                if (activeSync.length) {
                    return { status: 1, skipped: true, reason: 'sync_in_progress', mapped_baru: 0, unmapped_after: null };
                }
            } catch {}
        }

        const stateRows = await this.dataSource.query(`SELECT * FROM bdb_dors_mapping_probe_state WHERE id = 1`);
        const state = stateRows?.[0];
        if (trigger === 'timer' && state && state.enabled === false) {
            return { status: 1, skipped: true, reason: 'probe_disabled', mapped_baru: 0, unmapped_after: null };
        }

        // Pre-check cepat sebelum klaim lease (hemat lock DB saat antrean bersih / residu tidak berubah)
        if (!force) {
            const preUnmapped = await this.laporanPolisi.unmappedCount();
            if (preUnmapped === 0) {
                await this.dataSource.query(
                    `UPDATE bdb_dors_mapping_probe_state SET last_checked_at = NOW(), last_unmapped_before = 0, last_unmapped_after = 0, last_error = NULL WHERE id = 1 AND running = FALSE`
                );
                return { status: 1, skipped: true, reason: 'no_unmapped', mapped_baru: 0, unmapped_before: 0, unmapped_after: 0 };
            }
            if (trigger === 'timer' && state) {
                const { rawMaxId, masterTs } = await this.getMappingChangeSignals();
                const prevRawMax = BigInt(String(state.last_raw_max_id || '0'));
                const curRawMax = BigInt(rawMaxId);
                const prevMasterMs = state.last_master_ts ? new Date(state.last_master_ts).getTime() : 0;
                const curMasterMs = new Date(masterTs).getTime();
                const lastFinishMs = state.last_finished_at ? new Date(state.last_finished_at).getTime() : 0;
                const ageMs = Date.now() - lastFinishMs;
                if (
                    Number(state.last_mapped_baru || 0) === 0 &&
                    curRawMax <= prevRawMax &&
                    curMasterMs <= prevMasterMs &&
                    ageMs < 60 * 60_000
                ) {
                    await this.dataSource.query(
                        `UPDATE bdb_dors_mapping_probe_state SET last_checked_at = NOW(), last_unmapped_after = $1 WHERE id = 1 AND running = FALSE`,
                        [preUnmapped]
                    );
                    return {
                        status: 1,
                        skipped: true,
                        reason: 'unchanged_residual_backoff',
                        mapped_baru: 0,
                        unmapped_before: preUnmapped,
                        unmapped_after: preUnmapped
                    };
                }
            }
        }

        // Klaim lease atomik lintas container (45 menit agar tidak overlap dengan mapFromDors yg butuh ~20-26 menit)
        const claimRaw = await this.dataSource.query(
            `UPDATE bdb_dors_mapping_probe_state
                SET running = TRUE,
                    locked_by = $1,
                    locked_until = NOW() + INTERVAL '45 minutes',
                    last_trigger = $2,
                    last_started_at = NOW(),
                    last_checked_at = NOW(),
                    last_error = NULL
              WHERE id = 1
                AND (running = FALSE OR locked_until IS NULL OR locked_until < NOW())
             RETURNING id`,
            [this.workerInstanceId, trigger]
        );
        const claimed = Array.isArray(claimRaw?.[0]) ? claimRaw[0] : claimRaw;
        if (!claimed || !claimed.length) {
            return { status: 1, skipped: true, reason: 'locked_by_another_worker', mapped_baru: 0, unmapped_after: null };
        }

        const started = Date.now();
        let probeLogId: number | null = null;
        try {
            const unmappedBefore = await this.laporanPolisi.unmappedCount();
            const { rawMaxId, masterTs } = await this.getMappingChangeSignals();
            if (unmappedBefore === 0) {
                const ms = Date.now() - started;
                await this.dataSource.query(
                    `UPDATE bdb_dors_mapping_probe_state
                        SET running = FALSE, locked_until = NULL, last_finished_at = NOW(),
                            last_duration_ms = $1, last_unmapped_before = 0, last_unmapped_after = 0,
                            last_mapped_baru = 0, last_raw_max_id = $2::bigint, last_master_ts = $3::timestamptz,
                            last_error = NULL
                      WHERE id = 1`,
                    [ms, rawMaxId, masterTs]
                );
                if (trigger === 'manual') {
                    await this.ensureConfigTable();
                    await this.syncLogs.query(
                        `insert into bdb_dors_sync_log (trigger, from_date, to_date, status, total_fetched, total_upserted, current_source, current_page, current_last_page, chunks_done, chunks_total, sources_json, started_at, finished_at, updated_at, duration_ms)
                         values ('mapping_probe', current_date, current_date, 'success', 0, 0, 'mapping_probe', 0, 0, 1, 1, $1::jsonb, now(), now(), now(), $2)`,
                        [JSON.stringify([{ key: 'mapping_probe', label: 'Auto-Mapping Probe (DORS -> CAS)', model: 'mapping_probe', trigger_source: trigger, status: 'done', fetched: 0, upserted: 0, unmapped_before: 0, unmapped_after: 0, ms }]), ms],
                        false
                    ).catch(() => {});
                }
                return { status: 1, skipped: true, reason: 'no_unmapped', mapped_baru: 0, unmapped_before: 0, unmapped_after: 0, duration_ms: ms };
            }

            // Catat eksekusi Auto-Mapping Probe ke Riwayat Penarikan (bdb_dors_sync_log) agar terpantau transparan.
            try {
                await this.ensureConfigTable();
                const insLog = await this.syncLogs.query(
                    `insert into bdb_dors_sync_log (trigger, from_date, to_date, status, total_fetched, total_upserted, current_source, current_page, current_last_page, chunks_done, chunks_total, sources_json, started_at, updated_at)
                     values ('mapping_probe', current_date, current_date, 'running', $1, 0, 'mapping_probe', 0, $1, 0, 1, $2::jsonb, now(), now())
                     returning id`,
                    [
                        unmappedBefore,
                        JSON.stringify([{ key: 'mapping_probe', label: 'Auto-Mapping Probe (DORS -> CAS)', model: 'mapping_probe', trigger_source: trigger, status: 'running', fetched: unmappedBefore, upserted: 0 }])
                    ],
                    false
                );
                probeLogId = Number(insLog?.[0]?.id || 0) || null;
            } catch (logErr: any) {
                this.logger.warn(`[DORS-MappingProbe] Gagal tulis log awal ke bdb_dors_sync_log: ${logErr?.message || logErr}`);
            }

            const mapRes = await this.laporanPolisi.mapFromDors();
            const mappedBaru = Number(mapRes?.data?.mapped_baru || 0);
            const unmappedAfter =
                typeof mapRes?.data?.belum_termapping === 'number'
                    ? mapRes.data.belum_termapping
                    : await this.laporanPolisi.unmappedCount();
            const ms = Date.now() - started;

            await this.dataSource.query(
                `UPDATE bdb_dors_mapping_probe_state
                    SET running = FALSE,
                        locked_until = NULL,
                        last_finished_at = NOW(),
                        last_duration_ms = $1::int,
                        last_unmapped_before = $2::int,
                        last_unmapped_after = $3::int,
                        last_mapped_baru = $4::int,
                        last_raw_max_id = $5::bigint,
                        last_master_ts = $6::timestamptz,
                        total_mapped_lifetime = total_mapped_lifetime + $7::bigint,
                        runs_count = runs_count + 1,
                        last_error = NULL
                  WHERE id = 1`,
                [ms, unmappedBefore, unmappedAfter, mappedBaru, rawMaxId, masterTs, mappedBaru]
            );
            if (probeLogId) {
                await this.syncLogs.terminal(
                    `update bdb_dors_sync_log
                        set status='success', total_fetched=$2, total_upserted=$3,
                            current_page=$3, current_last_page=$2, chunks_done=1, chunks_total=1,
                            sources_json=$4::jsonb, finished_at=now(), updated_at=now(), duration_ms=$5
                      where id=$1`,
                    [
                        probeLogId,
                        unmappedBefore,
                        mappedBaru,
                        JSON.stringify([{ key: 'mapping_probe', label: 'Auto-Mapping Probe (DORS -> CAS)', model: 'mapping_probe', trigger_source: trigger, status: 'done', fetched: unmappedBefore, upserted: mappedBaru, unmapped_before: unmappedBefore, unmapped_after: unmappedAfter, ms }]),
                        ms
                    ]
                ).catch(() => {});
            }
            this.logger.log(
                `[DORS-MappingProbe] (${trigger}) ${unmappedBefore} -> ${unmappedAfter} unmapped (+${mappedBaru} dipetakan ke CAS dalam ${ms}ms)`
            );
            return {
                status: 1,
                skipped: false,
                trigger,
                log_id: probeLogId,
                mapped_baru: mappedBaru,
                unmapped_before: unmappedBefore,
                unmapped_after: unmappedAfter,
                duration_ms: ms,
                detail: mapRes?.data || null
            };
        } catch (err: any) {
            const msg = String(err?.message || err).slice(0, 400);
            const ms = Date.now() - started;
            await this.dataSource
                .query(
                    `UPDATE bdb_dors_mapping_probe_state
                        SET running = FALSE, locked_until = NULL, last_finished_at = NOW(),
                            last_duration_ms = $1, last_error = $2
                      WHERE id = 1`,
                    [ms, msg]
                )
                .catch(() => {});
            if (probeLogId) {
                await this.syncLogs.terminal(
                    `update bdb_dors_sync_log set status='error', error=$2, stopped_reason=$2, finished_at=now(), updated_at=now(), duration_ms=$3 where id=$1`,
                    [probeLogId, msg, ms]
                ).catch(() => {});
            }
            this.logger.warn(`[DORS-MappingProbe] (${trigger}) gagal: ${msg}`);
            return { status: 0, skipped: false, trigger, log_id: probeLogId, error: msg, mapped_baru: 0, unmapped_after: null, duration_ms: ms };
        }
    }

    async getMappingProbeStatus(authUser: any, opts?: { skipRoleCheck?: boolean }) {
        if (!opts?.skipRoleCheck) {
            this.assertAdmin(authUser);
        }
        await this.ensureMappingProbeTable();
        const [rows, liveUnmapped] = await Promise.all([
            this.dataSource.query(`SELECT * FROM bdb_dors_mapping_probe_state WHERE id = 1`),
            this.laporanPolisi.unmappedCount()
        ]);
        const s = rows?.[0] || {};
        return {
            status: 1,
            data: {
                enabled: s.enabled !== false,
                running: Boolean(s.running),
                locked_by: s.locked_by || null,
                locked_until: s.locked_until || null,
                interval_seconds: Number(s.interval_seconds || 300),
                live_unmapped_count: liveUnmapped,
                last_trigger: s.last_trigger || null,
                last_checked_at: s.last_checked_at || null,
                last_started_at: s.last_started_at || null,
                last_finished_at: s.last_finished_at || null,
                last_duration_ms: Number(s.last_duration_ms || 0),
                last_unmapped_before: Number(s.last_unmapped_before || 0),
                last_unmapped_after: Number(s.last_unmapped_after || 0),
                last_mapped_baru: Number(s.last_mapped_baru || 0),
                total_mapped_lifetime: Number(s.total_mapped_lifetime || 0),
                runs_count: Number(s.runs_count || 0),
                last_error: s.last_error || null
            }
        };
    }

    async triggerMappingProbe(authUser: any, opts?: { force?: boolean; enabled?: boolean; skipRoleCheck?: boolean }) {
        if (!opts?.skipRoleCheck) {
            this.assertAdmin(authUser);
        }
        await this.ensureMappingProbeTable();
        if (typeof opts?.enabled === 'boolean') {
            await this.dataSource.query(`UPDATE bdb_dors_mapping_probe_state SET enabled = $1 WHERE id = 1`, [opts.enabled]);
        }
        return this.runMappingProbeOnce('manual', opts?.force !== false);
    }

}
