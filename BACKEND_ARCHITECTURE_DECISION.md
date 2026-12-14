# Backend Architecture Decision

**Status:** Phase 1 code and schema are implemented; hosted services and credential rotation remain pending  
**Scope:** XB Cloud Tech website CMS, administrator authentication, media signing, and lead capture

## Current state

The public application is a React/Vite SPA deployed through Vercel. The repository contains no active backend service or database migrations. CMS records and administrator session state currently live in browser storage. Contact/demo form handlers do not persist leads to a shared server database.

The current website blueprint explicitly left CRM/backend automation outside its frontend delivery scope and requires the form UI to avoid claiming success until a real endpoint confirms receipt. The separate CMS requirements specify server-side authorization, structured content, draft/publish/version history, activity logs, media management, and secure lead submission.

## Decision

- Keep the public frontend on Vercel.
- Add an isolated `backend/` Node.js + TypeScript service using Fastify.
- Host the API and managed PostgreSQL database on Render.
- Connect the frontend to the API through `VITE_API_BASE_URL`; do not put server secrets in Vite variables.
- Use PostgreSQL migrations and explicit schemas. Store page-section data as validated, versioned JSON; render only registered frontend component types.
- Implement invite-only administrator accounts with server-managed sessions and server-side role checks.
- Store leads centrally in PostgreSQL. Public submission endpoints may insert validated leads but cannot read or update them.
- Generate Cloudinary upload signatures on the backend after checking the administrator session and upload permissions.
- Keep static frontend data as the safe fallback while public CMS integration rolls out page by page.

## Initial data domains

- `admin_users`, `admin_sessions`, and password-reset tokens
- `leads` and lead status/assignment history
- `pages`, `products`, `campaign_pages`, and `blog_posts`
- `site_settings`, navigation, footer, and SEO data
- `content_versions`, `media_assets`, and `activity_logs`

## Security requirements

- Keep database credentials, password/session secrets, and Cloudinary API secret in Render-managed environment variables.
- Use HTTPS, exact-origin CORS, schema validation, parameterized SQL, rate limits, CSRF protection for cookie-authenticated writes, and audit events for privileged changes.
- Disable public administrator registration. Provision the first super administrator through a one-time server-side setup command.
- Define lead consent, access, retention, export, and deletion rules before production lead collection.

## Deployment boundaries

The backend folder is isolated so Vercel can continue building the existing frontend from the repository root. No Render service/database has been provisioned and no production credentials are stored in the repository. The admin cookie uses cross-origin credentials; for reliable browser support, use a same-site custom API hostname (for example, `api.xbcloudtech.com`) and configure exact production origins.

## Rollout order

1. Rotate the exposed Cloudinary secret; it has been removed from the current frontend source.
2. Provision Render PostgreSQL and API, apply migrations, and create the initial super admin.
3. Set Vercel's API base URL and redeploy the frontend.
4. Validate browser cookie/session behavior on the real production domains.
5. Move CMS persistence from browser storage to API/database.
6. Add password reset/MFA, drafts, preview, publishing, version history, and audit review.
7. Complete monitoring, backup/restore drills, and end-to-end release checks.

See [PHASE_1_BACKEND_REPORT.md](PHASE_1_BACKEND_REPORT.md) for the Phase 1 implementation boundary and deployment sequence.
