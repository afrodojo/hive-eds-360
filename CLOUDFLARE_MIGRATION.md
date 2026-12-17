# Cloudflare Workers & Pages Migration / Secrets Guide

`hive-eds-360` (`hive.eds-360.com`) runs as a static HTML + Tailwind CSS CDN site backed by Cloudflare Workers (`worker.js` / `wrangler.toml`), Cloudflare Pages Functions (`functions/api/*`), and a mirrored `docs/` directory for GitHub Pages (`.github/workflows/deploy.yml`).

## Required & Optional Secrets

Configure these secrets in Cloudflare Dashboard (**Workers & Pages → Settings → Variables and Secrets**) or via `wrangler secret put <NAME>`:

| Variable / Secret | Required | Used By | Purpose |
| --- | --- | --- | --- |
| `ADMIN_ALERT_EMAIL` | Recommended | `functions/api/member-signup.js`, `functions/api/[[path]].js`, `functions/api/sync-drive.js` | Target admin/alert email address (defaults to `hive@eds-360.com`). |
| `TELEMETRY_API_TOKEN` | Required for token auth | `functions/api/v1/telemetry.js`, `worker/index.js` | Shared Bearer token (`Authorization: Bearer <token>`) required for privileged `X-User-Role` telemetry requests. |
| `SUPABASE_URL` | Optional (JWT auth) | `functions/api/v1/telemetry.js`, `worker/index.js` | Supabase project URL used to verify Bearer JWTs via `/auth/v1/user` when `TELEMETRY_API_TOKEN` is not used. |
| `SUPABASE_ANON_KEY` | Optional (JWT auth) | `functions/api/v1/telemetry.js`, `worker/index.js` | Supabase anon/publishable key sent as `apikey` when verifying user JWTs server-side. |
| `GDRIVE_CLIENT_ID`, `GDRIVE_CLIENT_SECRET`, `GDRIVE_REFRESH_TOKEN` | Optional | `functions/api/member-signup.js`, `functions/api/[[path]].js` | OAuth credentials for uploading member signup manifests to Google Drive. |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | Optional | `functions/api/sync-drive.js` | Service account JSON for Drive sync. |

## Optional Resource Bindings (`wrangler.toml`)

Commented placeholders are provided in `wrangler.toml` for future persistence:
- `DB` (`[[d1_databases]]`) — Cloudflare D1 for account/audit persistence.
- `KV` (`[[kv_namespaces]]`) — Cloudflare KV for newsletter/session cache.
- `R2` (`[[r2_buckets]]`) — Cloudflare R2 for research artifacts & digests.

## Local Verification

```sh
wrangler dev
```

Unauthenticated requests to `/api/v1/telemetry` without privileged `X-User-Role` receive the redacted public operational banner (`200 OK`). Requests claiming `ADMIN`, `SUPER_ADMIN`, or `ACADEMIC_PARTNERSHIP` without a valid Bearer token or verified Supabase JWT receive `401 Unauthorized`.
