# XB Cloud Tech API

Standalone Fastify API for admin sessions, lead capture, and Cloudinary upload signatures. Deploy from the `backend` directory as a Render web service; keep the Vite frontend on Vercel.

## Local setup

Requires Node.js 22 and PostgreSQL. Copy `.env.example` to `.env`, set values locally, then:

```sh
npm ci
npm run build
npm run migrate
npm run create-admin
npm run dev
```

`create-admin` creates one initial `super_admin` with an application hashed password. It never ships a default/demo account. Use a unique password with at least 14 characters. The password prompt disables terminal echo and requires an interactive TTY.

Health endpoints: `/healthz` (process liveness) and `/readyz` (database readiness).

## Render deployment

Create a Render Web Service with root directory `backend`, build command `npm ci && npm run build`, start command `npm start`, and health check `/healthz`. Set Node 22 via `.node-version`. Configure `DATABASE_URL`, `DATABASE_SSL=true` when required by the database connection, `FRONTEND_ORIGINS` with the exact Vercel production origin(s), a random `SESSION_SECRET` of at least 32 characters, and Cloudinary variables only after rotating the previously exposed API secret.

Run `npm run migrate` as a one-off command after provisioning the database and before the first app login. Then create the first admin via `npm run create-admin` in a private Render shell/one-off job. Never seed demo credentials.

Set Vercel's `VITE_API_BASE_URL` to the deployed API origin and redeploy the frontend after changing it. This is a public URL, not a secret.

## Current scope and production prerequisites

Implemented: PostgreSQL schema/migrations (including the CMS content architecture in migration 002), content model types, session-cookie auth, CSRF checks, role-checked lead access, throttled public capture, status changes, and signed Cloudinary upload authorization. The existing CMS content remains frontend/local-storage backed; this API does not yet provide content publishing, password reset, MFA, email notifications, automated backups, or audit review UI. Add monitoring, backup/restore drills, and those workflows before describing the full CMS as production ready.


