# Changelog & Handover Sinkronisasi — Coserse 1.1.0 + DORS Gap Backfill

> **Tanggal Update:** 2026-12-09  
> **Lingkup:** Backend (`D:\Prototype CAS\EDIT MASTER MASAL\backend\src\bdb\coserse\*` & `dors\*`), Modular Skills (`backend\docs\coserse_skills\*`), Runtime Ollama FE/BE (`coserse:1.0` & `coserse-fast:1.1.0`), serta Frontend Coserse UI (`/var/www/coserse-ui/assets/coserse-chat.bundle.js` & `coserse-chat.css`).  
> **Catatan untuk Agen / Engineer di Chat Lain:** Harap `git pull` / baca daftar perubahan di bawah sebelum mengedit file yang sama agar tidak menimpa perubahan produksi ini.

---

## 1. File Backend Baru (Sudah Di-Deploy ke `bdb-api` & `bdb-api-2`)
1. `backend/src/bdb/coserse/coserse-policy.service.ts`
   - **3-Tier Policy Engine**: Semua role (`superadmin`, `admin_binops`, `operator`, `sharese`, `testing`, `viewer`) dibuka akses penuh untuk fungsi produktif (chat, analisis, drafting, rumus Excel, coding aman). **Hanya aksi berbahaya/destruktif (`TIER_2_DESTRUCTIVE`)** yang ditahan dan dibuatkan tiket persetujuan di `coserse_approval_requests`.
   - **Emergency Read-Only Kill-Switch** (`coserse_system_policy`, key `emergency_read_only`).
   - **Admin Analytics 30 Hari** (sesi, pesan, kepuasan 👍/👎, antrean pending).
2. `backend/src/bdb/coserse/coserse-skill-loader.service.ts` + 6 skill modular di `backend/docs/coserse_skills/*/SKILL.md` (standar `google-labs-code/stitch-skills`):
   - `profiling-perkara`, `konsultasi-hukum-sop`, `analisis-kinerja-cas`, `update-status-lp`, `asisten-produktif-umum`, `dors-gap-sync`.
   - Melakukan *Dynamic Skill Injection* & routing Dual-Model (`coserse-fast:1.1.0` 3B vs `coserse:1.0` 7B).
3. `backend/src/bdb/coserse/coserse-memory.service.ts`
   - **Memori Pribadi (`coserse_user_memory`)** terisolasi per `user_id` (tangkap perintah *"ingat ya..."*).
   - **Antrean Belajar AI (`coserse_learning_queue`)** dengan anonimisasi PII (`anonymizePii`) + promosi ke Mini-RAG khusus Admin/Superadmin.
   - **Proactive Insights** (`getProactiveInsights`) memakai parsing tanggal `DD-MM-YYYY` / `YYYY-MM-DD`.

## 2. File Backend Dimodifikasi (Sudah Di-Deploy ke `bdb-api` & `bdb-api-2`)
1. `backend/src/bdb/coserse/coserse.service.ts`
   - Hapus blokir `PROGRAMMING=FORBIDDEN`, `restricted_superadmin`, dan blokir chat role read-only.
   - Tambah **Gather-First + Zero-Hit Fast-Path** (`buildInstantProfilingReply`) — 0-hit & pencarian mode `Low` langsung tersaji instan (`< 1-2 dtk`) tanpa lewat CPU LLM 7B.
   - Perbaikan `shouldFetchKnowledge` agar tidak menarik 3 chunk Mini-RAG regulasi untuk chat santai/pencarian NIK.
   - Tambah **Redis (`bdb-redis`) + LRU Semantic Response Cache** (`coserse:rcache:v1:*`, TTL 6 jam, auto-skip PII/profiling/memori pribadi, auto-personalisasi `@username`).
   - Tambah live SSE `event: step` untuk *Collapsible Agent Activity Bar*.
   - Tambah handler chat **DORS Gap Scan / Rescue / Backfill Control** (`tryHandleDorsGapChatCommand` via `ModuleRef` — bebas circular dependency), guard anti-LP-dummy, dan konfirmasi batch by chat.
   - Tambah `attachPartyPhotos()` (presigned URL MinIO untuk foto pihak terlibat) & strict multi-token name match (`usedOrFallback = false`).
2. `backend/src/bdb/coserse/coserse-llm.service.ts`
   - Identitas **Coserse 1.1.0**, Dual-Model `resolveModelForEndpoint()` (`coserse-fast:1.1.0` + fallback aman ke `coserse:1.0`), `num_thread: 12`, `COSERSE_NUM_PREDICT_LOW: 512`, perbaikan `repairInlineMarkdownTables()` + pembersihan `<br>` + `\n\n` pembuka sebelum tabel.
3. `backend/src/bdb/coserse/coserse-doc-parser.service.ts`
   - Validasi aturan status resmi CAS (CT vs CC, wajib alasan SP3/SP2_LID, wajib kategori PERMA, anti-mundur CC→CT), normalisasi pola Dittipidter (`HAP II`, `SP. HENTI LIDIK`, `LIMPAH`, newline split, `V//2026`, deteksi Non-LP `LI/`), tone humanis, serta cek **Emergency Kill-Switch**.
4. `backend/src/bdb/coserse/coserse.controller.ts` & `coserse.module.ts`
   - Endpoint baru: `GET /bdb/coserse/insights`, `GET /bdb/coserse/skills`, `GET/POST/DELETE /bdb/coserse/memory`, `GET/POST /bdb/coserse/approvals`, `GET/POST /bdb/coserse/learning`, `GET/POST /bdb/coserse/policy/kill-switch`, `GET /bdb/coserse/admin/analytics`.
5. `backend/src/bdb/coserse/entity-extractor.ts` & `dto/profile-query.dto.ts`
   - Penambahan casual stopwords Indonesia & field opsional `foto_url` pada `CrossEntityMatchRecord`.
6. `backend/src/bdb/dors/dors.service.ts` & `backend/src/bdb/dors/dors.controller.ts`
   - Tambah `fromHour`/`toHour` pada `fetchPage`/`fetchPageWithRetry`.
   - Tambah **DORS Gap Scanner** (`GET /bdb/dors/gap-scan`), **Time-Window Bisection Auto-Rescue** (`POST /bdb/dors/gap-rescue`), dan **Persistent Resumable Backwards Backfill Worker** (`2026-12-09 → 2002-01-01`, 538 chunk adaptif: mingguan 2021–2026, bulanan 2002–2020) beserta endpoint `POST /bdb/dors/gap-backfill/start|pause` & `GET /bdb/dors/gap-backfill/status`.
   - Tambah **Cluster-Safe Auto-Mapping Probe** (`bdb_dors_raw_lp → bdb_laporan_polisi`, interval 5 menit via atomic DB lease `bdb_dors_mapping_probe_state` aman di balik PgBouncer, *smart change-detection backoff* saat residu tidak berubah, hormati Emergency Kill-Switch, cast eksplisit `$4::int` / `$7::bigint` pada update telemetry), otomatis terpanggil di akhir `rescueDorsGaps()` / setiap chunk backfill yang menyedot data baru, serta endpoint `GET /bdb/dors/mapping-probe/status`, `POST /bdb/dors/mapping-probe/run`, dan field `mapping_probe` di `GET /bdb/dors/metrics`.
   - Tambah **auto-heal stale chunk** (`SCANNING`/`RESCUING` > 15 menit otomatis reset ke `PENDING`) + heartbeat `started_at` per tanggal di `runGapBackfillLoop()`.
   - Perbaikan relative import `../../app_core/...` di `dors.controller.ts`.
   - Update `backend/docs/coserse_skills/dors-gap-sync/SKILL.md` agar mencakup Auto-Mapping Probe.

## 3. Tabel PostgreSQL Baru (Auto-Created `CREATE TABLE IF NOT EXISTS`)
- `coserse_approval_requests` (antrean persetujuan Tier 2 Admin)
- `coserse_system_policy` (Emergency Read-Only Kill-Switch)
- `coserse_user_memory` (memori preferensi pribadi per `user_id`)
- `coserse_learning_queue` (kandidat pembelajaran anonim untuk promosi ke Mini-RAG)
- `bdb_dors_gap_backfill_meta` & `bdb_dors_gap_backfill_state` (checkpoint penarikan mundur DORS 2026→2002, sedang berjalan di latar belakang)
- `bdb_dors_mapping_probe_state` (state & atomic lease Auto-Mapping Probe lintas `bdb-api` & `bdb-api-2`)

## 4. Perubahan Frontend & Runtime Ollama (FE `10.200.210.232` & BE `10.200.210.233`)
- **FE `/var/www/coserse-ui/assets/coserse-chat.bundle.js` & `coserse-chat.css` (+ `.gz`)**:
  - Parser tabel Markdown (`|---|---|`, perbaikan tabel 1-baris, pembersihan `<br>`), galeri foto pihak (`.cs-party-photos`), selector **Mode Eksekusi** (`#cs-exec-mode`), kartu konfirmasi interaktif & Batch Review Card modern, **Collapsible Live Agent Steps** (SSE `step`), **Side Canvas Drawer**, **Voice Input Mikrofon (`id-ID`)**, **Proactive Insights Strip**, serta tab pengaturan **Memori & Skills** dan **Kontrol Admin**.
- **Ollama Dual-Model Aktif di KEDUA Server (FE & BE)**:
  - `coserse:1.0` (Deep 7.6B, `num_thread 12`, identitas `Coserse 1.1.0`, digest FE & BE identik: `14885f99e731a6c8c4640aa855c5fc73840ecbe1d831c713a825a632f7f1d7f5`)
  - `coserse-fast:1.1.0` (Fast 3.1B berbasis `qwen2.5:3b`, `num_thread 12`, aktif di FE & BE).

---

## 5. Update 2026-12-15 — Fix Cron DORS HTTP 501 Skip Limit, Cluster-Safe Lock & Probe/Rescue Logging
1. `backend/src/bdb/dors/dors.service.ts` (di-deploy ke `bdb-api` & `bdb-api-2`):
   - `runOneSourceAttempt()`: Naikkan batas skip halaman `HTTP 501 Trailing data` dari statis `10` menjadi dinamis `Math.max(50, Math.ceil((state.pages || 1) * 0.25))` dengan `skipped_pages_count` (sampel `skipped_pages` dibatasi maks 30 entri di JSONB) agar cron 7-hari tidak berhenti di tengah halaman seperti kejadian 10–14 Des 2026.
   - `finishSyncJob()`: Otomatis memanggil `rescueDorsGaps({ from: f, to: t, max_days: spanDays, skipRoleCheck: true, nestedInSync: true })` (Time-Window Bisection) bila ada halaman `HTTP 501 Trailing data` yang terlewati/macet pada rentang `<= 31` hari.
   - **Multi-Worker Cluster Safety (`bdb-api` & `bdb-api-2`):**
     - Hormati `DISABLE_CRON=true` di `reloadSchedule()`, `checkStartupSync()`, `cleanupOrphanedSyncJobs()`, dan `autoResumeGapBackfillIfEnabled()` + tambah `startConfigWatcher()` (30s) di primary agar toggle `sync_enabled` dari worker lain langsung aktif di primary.
     - Tambah kolom heartbeat `updated_at` pada `bdb_dors_sync_log`, perbaiki `recentLogs()` agar tidak lagi memutus status `running` milik container lain (`if (!this.syncing)` diganti cek stale heartbeat > 45 menit), perbaiki `beginSync()` & `cancelSync()` agar sinkron lintas container (cross-container cancel otomatis terdeteksi di `persistProgress`).
     - Naikkan lease `bdb_dors_mapping_probe_state.locked_until` dari 15 menit menjadi 45 menit dan cek sync aktif di DB sebelum probe timer jalan (mencegah double `mapFromDors()` dan lonjakan koneksi DB).
   - **Pencatatan Probe & Gap Rescue di `bdb_dors_sync_log`:**
     - `runMappingProbeOnce()` (saat ada data unmapped atau trigger `manual`) dan `rescueDorsGaps()` (saat dipanggil mandiri di luar `finishSyncJob`) kini otomatis tercatat di `bdb_dors_sync_log` (`trigger = 'mapping_probe'` / `'gap_rescue'`) sehingga tampil transparan di menu Riwayat Penarikan.

---

## 6. Update 2026-12-25 — Deep Training, Hybrid Mini-RAG, Live CAS Intelligence & Bugfix Produksi
1. **Ekspansi Basis Pengetahuan Mini-RAG (8 → 12 Dokumen, 46 → 63 Chunk, +68% konten)** di `docs/coserse_knowledge/` & `backend/docs/coserse_knowledge/` (sudah tersinkron ke `bdb_coserse_knowledge_chunks` di BE):
   - `09_panduan_operasional_cas_lengkap.md` (Dashboard Intelijen Des 2026: Kalender Rawan Kejadian, Skor Dampak Kasus 0–100, Radar Berita TribrataNews; Peta Kejahatan; Impor Excel 3-Tahap; Register Pihak/BB/DPO; Kasus Menonjol/Atensi/Susopsgas/Kerma/Jukrah/Sharese).
   - `10_rumus_kinerja_perkara_dan_status_lp.md` (CT/CC/CP, CR Baru vs CR Lama, PR, Indeks 1,00–5,00, Crime Rate, Crime Clock, mengapa P-21 belum CC, tidak ada Tahap 3, CC Overwrite Guard, SP2_LID badge, real-time snapshot sync).
   - `11_integrasi_dors_mapping_dan_keamanan_cas.md` (Portal Integrasi DORS, penanganan LP nyasar & Pelimpahan LP, Gap Scanner, Time-Window Bisection, Auto-Mapping Probe, 2FA Multi-Metode PIN/TOTP/Email OTP/Passkey + GeoIP Audit, Graceful Maintenance, 3-Tier Policy Coserse).
   - `12_template_administrasi_mindik_dan_persuratan.md` (Kerangka Nota Dinas Polri, Laporan Hasil Gelar Perkara, SP2HP, dan Ringkasan Eksekutif Anev Pimpinan).
2. **Ekspansi Modular Skills (6 → 8 Skill)** di `backend/docs/coserse_skills/*/SKILL.md`:
   - Tambah `panduan-fitur-cas` dan `intelijen-operasional-cas`; perkuat `analisis-kinerja-cas` dan `profiling-perkara`.
3. **Upgrade Mesin Backend Coserse** (sudah di-build & rolling-deploy ke `bdb-api` & `bdb-api-2`, keduanya `healthy`):
   - `backend/src/bdb/coserse/coserse-knowledge.service.ts`: Upgrade ke **Hybrid Retrieval (PostgreSQL Full-Text Search `ts_rank_cd` + `GIN tsvector` `idx_coserse_knowledge_fts` + `pg_trgm` + Title/Heading Boost)**, perluas trigger keyword fitur CAS baru & batas konten chunk `380 → 620` karakter.
   - `backend/src/bdb/coserse/coserse.service.ts`:
     - Tambah **Shorthand LP Lookup (`parseShorthandLpQuery`)** di `lookupAnalyticalCaseEvidence` untuk format natural seperti `"bro LP 37 Bareskrim tahun 2026 statusnya apa"`.
     - Tambah **Live CAS Operational Intelligence Fast-Path (`tryHandleLiveCasIntelligenceCommand`)** scope-aware & instan (`<15ms`): Kuota Memori/Storage akun, Kinerja Perkara live, Kasus Atensi, Kasus Menonjol, Susopsgas, DPO Aktif, dan Top-10 Hotspots Peta Kejahatan.
     - Tambah perintah chat **Auto-Mapping Probe DORS** (`cek status probe mapping DORS`, `jalankan probe mapping DORS`) di `tryHandleDorsGapChatCommand`.
     - Satukan trigger RAG pada `askCoserse` & `askCoserseStream` memakai `knowledgeService.shouldRetrieveKnowledge()` serta perbaiki format field `SUPERADMIN_INSTRUCTIONS` (`doc_title`/`section_title`).
   - `backend/src/bdb/coserse/coserse-llm.service.ts`:
     - Tambah **KV-Cache-Friendly `CORE_STATIC_SYSTEM_PROMPT`** di paling depan `buildSystemPrompt()` (mencegah system prompt Modelfile tertimpa & membuka 93%+ KV-Cache hit lintas pengguna).
     - Tambah **Anti-Placeholder Hallucination Guardrail (`sanitizePlaceholderHallucinations`)** yang otomatis mencegat output seperti `[Status Terakhir dari Database]`, `[Masukkan nilai]`, atau `POLRES DUMMY`.
     - Optimasi token budget CPU (`num_ctx: 4096`, `COSERSE_NUM_PREDICT_LOW: 384`, `COSERSE_NUM_PREDICT_HIGH: 1024`).
   - `backend/src/bdb/coserse/coserse-skill-loader.service.ts`: Tambah fallback 2 skill baru & **CPU-Optimized Dual-Model Routing** (default/Low menggunakan `coserse-fast:1.1.0` 3.1B + Hybrid Mini-RAG; `coserse:1.0` 7.6B aktif untuk mode `High/Deep` atau permintaan analisis mendalam).
   - **Perbaikan 3 Bug Tersembunyi Produksi**:
     - `backend/src/bdb/coserse/coserse-memory.service.ts`: Fix nama tabel promosi Learning Queue (`coserse_knowledge_chunks` → `bdb_coserse_knowledge_chunks` lengkap dengan `source_doc`, `search_text`, `content_hash`), fix unpacking tuple `UPDATE ... RETURNING` TypeORM, dan fix scope satker `getProactiveInsights` (`organisasi` → recursive CTE `bdb_satker`).
     - `backend/src/bdb/coserse/coserse-policy.service.ts`: Fix unpacking tuple `UPDATE ... RETURNING` di `reviewApprovalRequest()`.
4. **Deep Training & Sinkronisasi Model Ollama Identik (BE `172.19.0.1:11435` & FE `127.0.0.1:11434`)**:
   - Tersimpan di `backend/coserse_runtime/Modelfile.coserse-deep` & `Modelfile.coserse-fast`.
   - `coserse:1.0` (7.6B Q4_K_M, digest identik BE & FE: `0550c9d35cfe`, `num_ctx 4096`, `temperature 0.12`, `repeat_penalty 1.12`).
   - `coserse-fast:1.1.0` (3.1B Q4_K_M, digest identik BE & FE: `9beb44336da7`, `num_ctx 4096`, `temperature 0.15`, `repeat_penalty 1.12`).
5. **Verifikasi Evaluasi 20+ Kasus (`backend/coserse_runtime/coserse_eval_dataset.jsonl`)**:
   - Deterministic + Hybrid Mini-RAG + Policy + Shorthand LP + Live CAS Intel: **21/21 PASS (100%)**.
   - Live E2E BE (`coserse-fast:1.1.0` + Hybrid RAG + Live Intel): **7/7 PASS (100%)**.
   - Live E2E FE (`coserse:1.0` 7.6B, 93,5% KV-Cache hit): **1/1 PASS (100%)**.
   - **Total Skor Gabungan: 29/29 PASS (100%)**, Redis cache lama sudah di-flush bersih.

---

## 7. Update 2026-12-25 — DORS Syncing-Lock Watchdog & Satreskrim Polres Ringkasan CT Fix
1. `backend/src/bdb/dors/dors.service.ts` (di-deploy ke `bdb-api` & `bdb-api-2`):
   - Tambah `lastSyncActivityAt` watchdog (diperbarui di `beginSync()` dan `persistProgress()`): jika flag memori `this.syncing` macet > 50 menit tanpa progres dan tidak ada baris `status='running'` aktif di DB, `beginSync()` & timer probe otomatis melepas lock agar cron tidak pernah mati berkepanjangan seperti kejadian 22–25 Des 2026.
2. `backend/src/bdb/kinerja-perkara/kinerja-perkara.service.ts` (di-deploy ke `bdb-api` & `bdb-api-2`):
   - `buildKinerjaRegionalScopePlan()`: exempt akun `SATRESKRIM` tingkat Polres (`isPolresGeneralReskrim`) dari pemaksaan `functionGroup = 'KRIMUM'` pada mode `visibility = 'scoped'` (Ringkasan Dashboard), sehingga perkara Tipidkor/Tipidter/Tipideksus/Siber yang ditangani Satreskrim Polres tetap terhitung penuh pada kartu CT Ringkasan (selaras dengan Daftar LP).
