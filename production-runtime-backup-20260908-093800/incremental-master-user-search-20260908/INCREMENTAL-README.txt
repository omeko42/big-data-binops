Incremental production backup — Master Data Pengguna — 8 September 2026

This incremental package updates the earlier full runtime snapshot in the parent directory.

Contents:
- bdb-api-master-user-exact-files.tar.gz: current and pre-hotfix backend user.service source/dist files.
- bdb-web-master-user-exact-files.tar.gz: current and pre-hotfix Master Pengguna frontend chunk.
- bdb-web-master-user-cache-bust-v9-exact-files.tar.gz: v9 asset plus five current/pre-cache-bust route artifacts.
- master-user-search-hotfix-20260908/: guarded patch scripts, database evidence, full-row backup/rollback SQL, exact runtime diffs, hashes, and verification output.

The database correction itself remains in PostgreSQL and is represented here by its apply evidence, postflight evidence, audit id, and executable rollback SQL. No database dump containing unrelated user data is included.

Use the SHA256SUMS.txt manifest in the parent backup directory to verify integrity. Do not extract these files directly over production without checking the exact runtime hashes and following the documented rollback procedure.
