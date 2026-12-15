# Phase 4 — Security and operations hardening

**Status:** MFA foundation implemented in the repository; hosted rollout and remaining operations controls are pending.

## Delivered so far

- RFC 6238 TOTP enrollment, encrypted secret storage, login challenges, authenticator-code verification, and one-use recovery codes stored as hashes.
- Authenticated enrollment and disable flows require the current password and CSRF protection. Login challenges expire after five minutes, allow at most five attempts, and are rate-limited.
- Account Security screen is available to every authenticated administrator. Recovery codes are displayed once after enrollment.
- Migration `004_admin_mfa.sql` adds MFA state, recovery-code, and challenge storage.

## Remaining Phase 4 work

- Publish and verify migration 004 and `MFA_ENCRYPTION_KEY` on the hosted backend, then exercise enrollment, challenge, recovery, and disable flows with the real domains.
- Add CMS preview links and preview-only rendering for drafts.
- Add an administrator audit review screen backed by server audit events.
- Configure service monitoring, database backups, retention, and a documented restore drill.
- Run release checks for CORS/cookies, role denials, MFA, content publish/preview, backups, and lead capture.

## Verification and limits

- Backend and frontend TypeScript checks passed in the workspace.
- MFA has not been exercised against a live PostgreSQL instance or authenticator app. Do not enable enrollment until `MFA_ENCRYPTION_KEY` is configured and migration 004 has been applied.
- MFA is currently optional per administrator; it is not yet an organization-wide sign-in requirement.
