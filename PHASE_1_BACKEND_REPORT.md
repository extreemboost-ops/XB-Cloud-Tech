# Phase 1 — Backend and content architecture

**Status:** Implemented in the repository; not deployed to hosted services.

## Scope delivered

- Isolated Node.js/TypeScript API and PostgreSQL migration runner.
- Authenticated admin sessions with server-side roles and mutation CSRF checks.
- Shared lead storage, consent capture, status workflow, and lead event/audit records.
- CMS data schema for pages, products, campaign pages, blog posts, navigation, settings, media, configurable forms, version snapshots, password reset token storage, and activity detail records.
- Draft and published JSON payloads are separate. The database only accepts object-shaped JSON; API schema validation must additionally validate each content type. Component identifiers and executable React code remain owned by the frontend.
- Public forms, admin inbox, and Cloudinary upload-signature path connected to the API.

## Boundary

Phase 1 provides the service foundation and data model. It does not provide CMS CRUD/publish endpoints or migrate browser-stored CMS content. Those belong to later phases. No Render service/database was created and no live migration was run.

## Deployment sequence

1. Rotate the Cloudinary API secret exposed by earlier frontend source and store the replacement only in Render environment settings.
2. Provision Render PostgreSQL and the API service. Configure `DATABASE_URL`, `SESSION_SECRET`, exact `FRONTEND_ORIGINS`, and the Cloudinary values.
3. Use a same-site API custom domain (`api.xbcloudtech.com`) and set Vercel `VITE_API_BASE_URL` accordingly.
4. Run `npm run migrate`, then `npm run create-admin` in an interactive private terminal.
5. Confirm login, cookie persistence, lead submission, lead status updates, and media signing on the actual domains before rollout.

The frontend production build completed in the development workspace. A database migration has not been executed here because no PostgreSQL service is configured.
