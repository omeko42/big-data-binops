Production runtime backup — 8 September 2026

Contents:
- bdb-api-app-runtime-no-secrets.tar.gz: backend /usr/src/app runtime, including src, dist, and runtime hotfix backups.
- bdb-web-app-runtime-no-secrets.tar.gz: frontend /usr/src/app runtime, including .next, public assets, and runtime hotfix backup.
- regional-jajaran-hotfix-20260908/: SQL evidence, rollback scripts, exact runtime diffs, and verification logs.
- SHA256SUMS.txt: integrity hashes for every file in this backup.

Deliberately excluded: node_modules, .next/cache, .env files, .npmrc, logs, uploads, tmp, private-key patterns, credential/secret filename patterns.

This is a file-level emergency backup, not a Docker image and not a Git commit. Do not extract directly over production. Backport the exact diffs into the official repository, build a tagged image, and deploy through the normal release procedure. For emergency examination, extract into a new empty directory and verify SHA256SUMS.txt first.