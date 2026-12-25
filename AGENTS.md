# Project Agent Guidelines

## Git Workflow
- After completing any code, copy, or asset modification, always run `npm run build` to verify TypeScript and Vite bundling succeed cleanly.
- Once verified, **automatically `git commit`** the changes with a clear, concise commit message (no need to ask the user for permission before committing).
- Only run `git push` when the user asks to push (or explicitly requests commit & push).

## Localization & Copywriting
- All non-`zh-CN` locales (`en`, `ja`, `es`, `fr`, `it`, `zh-TW`) must be **naturally localized** rather than literally translated from Chinese.
- Do not force terse Chinese-style telegraphic abbreviations into English or European languages; write idiomatic, complete phrases for headlines and body copy, and keep only space-constrained UI elements (nav items, badges, tags) concise.
- Whenever adding or updating user-facing copy, keep all 7 locales in sync.

## Media & COS Assets
- Large media assets (such as demo `.mp4` videos and documentation captures) should live under `docs-assets/` and be uploaded to Tencent COS via `scripts/upload_docs_images.sh`, referenced in code via `DOCS_IMAGE_BASE_URL`.
- Convert uploaded `.bmp` assets to optimized `.png` or `.jpg` before placing them in `public/showcase/`.

## Backend API Performance Standards
- **Never block the asyncio event loop**: Never call synchronous network/disk I/O or heavy CPU work directly inside `async def` handlers or middleware (including `celery.send_task`, file writes, hashing, RSA/crypto, or recursive sanitization/serialization of large payloads). Offload to `asyncio.to_thread` / dedicated `ThreadPoolExecutor` or background consumers.
- **Pure ASGI middleware & fast JSON**: Always implement HTTP middleware as pure ASGI middleware rather than Starlette's `@app.middleware("http")` (`BaseHTTPMiddleware`). Prefer `orjson` (`ORJSONResponse` / `orjson.loads` / `orjson.dumps`) on hot paths, and avoid redundant parse/re-serialize cycles on request bodies.
- **Index-backed queries & minimal DB RTTs**: Every new `WHERE`, `JOIN`, or `ORDER BY` pattern on growing tables (`devices`, `device_snapshots`, `device_inspections`, `device_attachments`, `api_request_logs`, `vpp_tasks`, `vpp_licenses`) must be backed by an explicit Alembic index migration (use partial indexes for soft-delete/nullable filters). Never run an expensive CTE/window query twice just to compute `COUNT(*)` — use `COUNT(*) OVER()` or skip total count in cursor mode when appropriate. Eliminate redundant lookups and N+1 loops in batch endpoints.
- **Database connection pool budget**: Keep total theoretical connections `WEB_CONCURRENCY * (DB_POOL_SIZE + DB_MAX_OVERFLOW) + worker_connections` well below PostgreSQL `max_connections` (target ≤ 70%). Celery workers must reuse lightweight engines/pools (`pool_size <= 4` or `NullPool`) rather than creating large default pools per task execution. Keep `pool_pre_ping=False` with `pool_recycle=1800` on low-latency Docker networks to avoid an extra `SELECT 1` RTT per request.
- **Low-overhead logging & caching**: Disable duplicate Uvicorn access logs (`--no-access-log`) when structured middleware logging is enabled. Cache static or rarely-changing read endpoints (e.g. RSA public key, active VPP apps) with short TTLs or pre-serialized responses. Large encrypted payloads (>1 KB) should prefer hybrid `rsa-aes-gcm` over chunked RSA.
