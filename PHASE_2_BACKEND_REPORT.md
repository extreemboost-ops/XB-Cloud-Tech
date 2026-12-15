# Phase 2 — Secure admin authentication and access control

**Status:** Implemented and type-checked in the repository; hosted services are not configured.

## Delivered

- Email/password sign-in with generic credential errors, per-IP and per-account rate limits, and Node scrypt password hashes.
- Server-managed opaque sessions stored as token hashes, eight-hour expiry, HttpOnly cookies, credentialed CORS, CSRF checks for authenticated writes, session limit, logout, and revoke-all-sessions action.
- Email-based administrator invitations with one-use hashed tokens, 48-hour expiry, verified role assignment, and explicit cancellation/reissue controls.
- Email-based password reset with one-use hashed tokens, 30-minute expiry, generic account lookup responses, and revocation of active sessions after a password reset.
- Server-side role-to-permission checks for administrator management, lead access, and media signing. User administration is limited to super administrators; the last active super administrator cannot be demoted, suspended, or removed.
- Protected admin routes, role-filtered sidebar/dashboard actions, a password-reset/invitation completion page, and an API-backed user/invitation screen.
- Transactional mail delivery through Resend's HTTPS email API. Keys, sender, and website origin are read from server environment variables.

## Verification

- Frontend TypeScript check: passed.
- Frontend Vite production build: passed (Vite reports the existing large main bundle warning).
- Backend TypeScript check: passed using the locked dependencies.
- Backend TypeScript compilation and migration-copy step: passed; all three SQL migrations were copied into `dist/migrations`.

## Deployment requirements and limits

Set `RESEND_API_KEY`, `MAIL_FROM`, and `PUBLIC_APP_URL` in Render and verify the sender domain before invitations or password resets can deliver. Run migrations 001–003 against the production PostgreSQL database before starting user-management endpoints. This environment has no configured Render database or email account, so live session, invitation, password-reset, and role-denial flows were not exercised.

Multi-factor authentication is not included. CMS content CRUD/publishing endpoints have not been implemented; permission middleware must be applied as those endpoints are added. The Viewer role currently sees the dashboard summary only. This phase is code-complete but is not a production deployment sign-off.
