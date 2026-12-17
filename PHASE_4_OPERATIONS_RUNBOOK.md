# Phase 4 production operations runbook

This runbook is the checklist for activating the repository's security and operations controls on the hosted Render API and PostgreSQL database. The application changes can be deployed from the repository; provider configuration and a real restore drill must be completed by an operator with access to the production Render account.

## Pre-deploy checks

1. Confirm Render's service points to this repository's intended branch and `backend` root directory, and that `/readyz` is the service health check.
2. Confirm `DATABASE_URL`, `SESSION_SECRET`, `MFA_ENCRYPTION_KEY`, `FRONTEND_ORIGINS`, `PUBLIC_APP_URL`, `MAIL_FROM`, and `RESEND_API_KEY` are present in Render. Keep credentials in Render's secret environment fields.
3. Keep `MFA_ENCRYPTION_KEY` stable and make a protected offline copy. It must be 32 bytes encoded as base64 or 64 hexadecimal characters. Losing it makes enrolled TOTP secrets unreadable.
4. Back up the database before applying migrations. Run `npm run migrate` from the backend service environment. Confirm migration 004 appears in the migration ledger and `/readyz` is healthy.
5. Deploy the API and verify login, CSRF-protected admin mutations, an MFA enrollment/challenge/recovery/disable lifecycle, draft preview, publishing, and lead capture on the production domains before requiring MFA for accounts.

## Monitoring

- Configure Render notifications for deploy failures, service crashes, and sustained resource saturation; send them to the team's monitored channel/email.
- Monitor `/healthz` for process liveness and `/readyz` for database readiness from an external uptime checker. Alert on repeated failures, not a single transient probe.
- Review Render logs after each deploy for database connection errors, migration failures, rejected origin/cookie behavior, mail delivery errors, and elevated 4xx/5xx responses.
- Check lead capture and password reset/invitation mail delivery as business-critical synthetic checks. Do not log passwords, session cookies, MFA secrets, recovery codes, or full lead payloads.
- Assign an on-call owner to acknowledge alerts and document incidents and recovery actions.

## Database backup and retention

- Enable automated backups for the production PostgreSQL instance in Render and verify the configured retention window and point-in-time recovery options available on the selected plan.
- Keep a separate encrypted logical backup at least daily if the selected plan does not provide a suitable retained backup. Store it outside the production database account and restrict access.
- Before schema changes or bulk content operations, take an on-demand backup and record its timestamp and target commit.
- Review backup job success at least weekly. A configured backup without a verified successful restore is not a verified recovery plan.

## Restore drill

Run quarterly, and after material database or backup changes:

1. Restore the latest backup into a separate, access-restricted staging database; never overwrite production during a drill.
2. Apply only the documented recovery steps. Check migration state and confirm admin users, CMS content, audit activity, and leads are present and internally consistent.
3. Point a staging API at the restored database and verify `/readyz`, admin login, read-only lead access, content preview/publication reads, and a controlled lead submission.
4. Record backup timestamp, restore duration, data-loss window, issues, and remediation owner. Remove the temporary database securely after evidence is retained.

## Audit review and access

- The administrator audit screen reads `activity_logs` from the API and is restricted to roles with `manageUsers`.
- Review privileged activity weekly and after an incident. Investigate unexpected user, MFA, publishing, archive, and permission changes.
- Preserve database backups under the retention configured for the production database. Before shortening retention, confirm legal, contractual, and operational requirements with the data owner; audit history may contain administrator identifiers and operational metadata.

## Phase 4 completion evidence

Record the production deployment commit, migration 004 result, MFA flow results, alert destination, backup policy/retention, and restore drill record in `PHASE_4_BACKEND_REPORT.md`. The phase is operationally complete only after those hosted checks have been performed; repository code alone cannot prove that Render secrets, database backups, alerts, or recovery work in production.
