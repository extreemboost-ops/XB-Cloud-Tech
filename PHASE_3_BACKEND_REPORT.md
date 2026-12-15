# Phase 3 — CMS persistence and publishing

**Status:** Implemented in the repository; production database rollout and live browser verification remain pending.

## Delivered

- PostgreSQL API for draft listing and saving, publishing, unpublishing, and archiving pages, products, campaigns, and blog posts.
- Per-content-type authorization for reads and writes, CSRF checks on mutations, parameterized values, transactional activity logging, publish snapshots, and public reads restricted to published records.
- Admin editors load server records when available. Save and publish actions persist to PostgreSQL; archive actions remove pages and articles from public reads.
- Public products, campaigns, and blog listings/details load published records and retain the existing static content as a fallback.
- Published CMS pages render registered section types through React text and elements. Rich text is rendered as plain text; CMS HTML is never executed. The homepage can use its published CMS page while preserving the built-in page as fallback.
- Legacy browser copies of CMS pages, products, campaigns, and articles are removed. Other admin data domains remain outside this phase.

## Verification

- Frontend TypeScript check: passed.
- Backend TypeScript check: passed.
- Vite production build: passed. The existing main bundle size warning remains.
- Database/API integration could not run in this workspace because no PostgreSQL service is configured.

## Deployment requirements and limits

Apply migrations 001–003 to the hosted database before enabling the CMS API. Verify each role's list/edit/publish/archive permissions, draft/public separation, custom page routing, and publish version history against the deployed API and website domains. Static content remains the fallback until a matching published database record exists. Navigation, settings, media catalog, forms, and submissions remain outside the CMS persistence migration.
