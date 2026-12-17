import type { FastifyInstance } from "fastify"
import { db } from "../db.js"
import { hasPermission, requirePermission } from "../permissions.js"
import { adminMutationPreHandlers, requireAdmin } from "../security.js"

const types = {
  pages: { table: "content_pages", label: "page", titleField: "title", permission: "managePages", publicPath: "/api/public/content/pages", metadata: "", routePrefix: "/", routeField: true },
  products: { table: "content_products", label: "product", titleField: "name", permission: "manageProducts", publicPath: "/api/public/content/products", metadata: "category" },
  campaigns: { table: "campaign_pages", label: "campaign", titleField: "name", permission: "manageLandingPages", publicPath: "/api/public/content/campaigns", metadata: "", routePrefix: "/lp/", routeField: true },
  blog: { table: "blog_posts", label: "blog_post", titleField: "title", permission: "manageBlog", publicPath: "/api/public/content/blog", metadata: "category, excerpt" },
} as const

type ContentType = keyof typeof types
const typeSchema = { type: "string", enum: Object.keys(types) }
const slugSchema = { type: "string", minLength: 1, maxLength: 180, pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" }
const contentSchema = {
  type: "object", additionalProperties: false, required: ["title", "content"],
  properties: {
    title: { type: "string", minLength: 1, maxLength: 300 },
    route: { type: "string", minLength: 1, maxLength: 500 },
    content: { type: "object", maxProperties: 100 },
    category: { type: "string", maxLength: 160 },
    excerpt: { type: "string", maxLength: 2000 },
    summary: { type: "string", maxLength: 500 },
  },
} as const

export async function registerContentRoutes(app: FastifyInstance) {
  app.get<{ Params: { slug: string } }>("/api/admin/content/pages/:slug/preview", {
    schema: { params: { type: "object", required: ["slug"], properties: { slug: slugSchema } } },
    preHandler: [requireAdmin, requirePermission("managePages")],
  }, async (request, reply) => {
    const result = await db.query(
      `SELECT slug, title, route, draft_content, version, updated_at
         FROM content_pages WHERE slug = $1`,
      [request.params.slug],
    )
    if (!result.rowCount) return reply.code(404).send({ error: "Draft page not found." })
    return { item: result.rows[0] }
  })

  app.get<{ Params: { type: ContentType } }>("/api/admin/content/:type", {
    schema: { params: { type: "object", required: ["type"], properties: { type: typeSchema } } },
    preHandler: [requireAdmin],
  }, async (request, reply) => {
    const config = types[request.params.type]
    if (!config) return reply.code(404).send({ error: "Content type not found." })
    if (!hasPermission(request.admin!.role, config.permission)) return reply.code(403).send({ error: "You do not have permission to manage this content." })
    const result = await db.query(
        `SELECT id, slug, ${config.titleField} AS title${"routeField" in config ? ", route" : ""}${config.metadata ? `, ${config.metadata}` : ""}, status, draft_content, published_content,
              version, published_at, updated_at
         FROM ${config.table} ORDER BY updated_at DESC LIMIT 500`,
    )
    return { items: result.rows }
  })

  app.put<{ Params: { type: ContentType; slug: string }; Body: { title: string; route?: string; content: Record<string, unknown>; category?: string; excerpt?: string; summary?: string } }>(
    "/api/admin/content/:type/:slug",
    { schema: { params: { type: "object", required: ["type", "slug"], properties: { type: typeSchema, slug: slugSchema } }, body: contentSchema }, preHandler: [...adminMutationPreHandlers, requireAdmin] },
    async (request, reply) => {
      const config = types[request.params.type]
      if (!config) return reply.code(404).send({ error: "Content type not found." })
      if (!hasPermission(request.admin!.role, config.permission)) return reply.code(403).send({ error: "You do not have permission to manage this content." })
      const { title, route, content, category, excerpt, summary } = request.body
      const resolvedRoute = "routePrefix" in config ? (route || `${config.routePrefix}${request.params.slug}`) : undefined
      const snapshot = { title, ...(resolvedRoute ? { route: resolvedRoute } : {}), content, ...(category ? { category } : {}), ...(excerpt ? { excerpt } : {}), ...(summary ? { summary } : {}) }
      const metadataColumns = config.metadata.split(", ").filter(Boolean)
      const columns = ["slug", config.titleField, ...(resolvedRoute ? ["route"] : []), ...metadataColumns, "draft_content", "updated_by"]
      const params: unknown[] = [request.params.slug, title]
      if (resolvedRoute) params.push(resolvedRoute)
      for (const column of metadataColumns) params.push(column === "category" ? category ?? null : excerpt ?? null)
      params.push(JSON.stringify(snapshot), request.admin?.id)
      const values = params.map((_, index) => `$${index + 1}${index === columns.length - 2 ? "::jsonb" : ""}`).join(", ")
      const assignments = [`${config.titleField} = EXCLUDED.${config.titleField}`]
      if (resolvedRoute) assignments.push("route = EXCLUDED.route")
      assignments.push(...metadataColumns.map((column) => `${column} = EXCLUDED.${column}`))
      assignments.push(`draft_content = EXCLUDED.draft_content`, `version = ${config.table}.version + 1`, "updated_by = EXCLUDED.updated_by", "updated_at = now()")
      const client = await db.connect()
      try {
        await client.query("BEGIN")
        const result = await client.query(
          `INSERT INTO ${config.table} (${columns.join(", ")})
           VALUES (${values})
           ON CONFLICT (slug) DO UPDATE SET ${assignments.join(", ")}
           RETURNING id, slug, ${config.titleField} AS title, status, version, updated_at`,
          params,
        )
        await client.query(
          `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary, details)
           VALUES ($1, 'save_draft', $2, $3, $4, jsonb_build_object('version', $5::int))`,
          [request.admin?.id, config.label, result.rows[0].id, `Saved ${config.label} draft: ${title}`, result.rows[0].version],
        )
        await client.query("COMMIT")
        return { item: result.rows[0] }
      } catch (error) { await client.query("ROLLBACK"); throw error } finally { client.release() }
    },
  )

  app.post<{ Params: { type: ContentType; slug: string } }>(
    "/api/admin/content/:type/:slug/publish",
    { schema: { params: { type: "object", required: ["type", "slug"], properties: { type: typeSchema, slug: slugSchema } } }, preHandler: [...adminMutationPreHandlers, requireAdmin, requirePermission("publishContent")] },
    async (request, reply) => {
      const config = types[request.params.type]
      if (!config) return reply.code(404).send({ error: "Content type not found." })
      if (!hasPermission(request.admin!.role, config.permission)) return reply.code(403).send({ error: "You do not have permission to manage this content." })
      const client = await db.connect()
      try {
        await client.query("BEGIN")
        const updated = await client.query(
          `UPDATE ${config.table} SET status = 'published', published_content = draft_content,
             published_at = now(), updated_by = $2, updated_at = now()
           WHERE slug = $1 RETURNING id, slug, ${config.titleField} AS title, version, published_at`,
          [request.params.slug, request.admin?.id],
        )
        if (!updated.rowCount) { await client.query("ROLLBACK"); return reply.code(404).send({ error: "Draft not found." }) }
        const item = updated.rows[0]
        const snap = await client.query(`SELECT * FROM ${config.table} WHERE id = $1`, [item.id])
        const row = snap.rows[0]
        await client.query(
          `INSERT INTO content_versions (entity_type, entity_id, version_number, change_summary, snapshot, created_by)
           VALUES ($1, $2, $3, 'Published content', $4::jsonb, $5)
           ON CONFLICT (entity_type, entity_id, version_number) DO NOTHING`,
          [config.label, item.id, item.version, JSON.stringify({ slug: row.slug, title: row[config.titleField], content: row.published_content }), request.admin?.id],
        )
        await client.query(
          `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
           VALUES ($1, 'publish_content', $2, $3, $4)`,
          [request.admin?.id, config.label, item.id, `Published ${config.label}: ${item.title}`],
        )
        await client.query("COMMIT")
        return { item }
      } catch (error) { await client.query("ROLLBACK"); throw error } finally { client.release() }
    },
  )

  app.patch<{ Params: { type: ContentType; slug: string }; Body: { status: "draft" | "archived" } }>(
    "/api/admin/content/:type/:slug/status",
    {
      schema: {
        params: { type: "object", required: ["type", "slug"], properties: { type: typeSchema, slug: slugSchema } },
        body: { type: "object", additionalProperties: false, required: ["status"], properties: { status: { type: "string", enum: ["draft", "archived"] } } },
      },
      preHandler: [...adminMutationPreHandlers, requireAdmin],
    },
    async (request, reply) => {
      const config = types[request.params.type]
      if (!config) return reply.code(404).send({ error: "Content type not found." })
      if (!hasPermission(request.admin!.role, config.permission)) return reply.code(403).send({ error: "You do not have permission to manage this content." })
      const client = await db.connect()
      try {
        await client.query("BEGIN")
        const result = await client.query(
          `UPDATE ${config.table} SET status = $2, updated_by = $3, updated_at = now()
           WHERE slug = $1 RETURNING id, slug, ${config.titleField} AS title, status, version, updated_at`,
          [request.params.slug, request.body.status, request.admin?.id],
        )
        if (!result.rowCount) { await client.query("ROLLBACK"); return reply.code(404).send({ error: "Content not found." }) }
        await client.query(
          `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
           VALUES ($1, $2, $3, $4, $5)`,
          [request.admin?.id, request.body.status === "archived" ? "archive_content" : "unpublish_content", config.label, result.rows[0].id, `${request.body.status === "archived" ? "Archived" : "Moved to draft"} ${config.label}: ${result.rows[0].title}`],
        )
        await client.query("COMMIT")
        return { item: result.rows[0] }
      } catch (error) { await client.query("ROLLBACK"); throw error } finally { client.release() }
    },
  )

  for (const [, config] of Object.entries(types) as [ContentType, (typeof types)[ContentType]][]) {
    app.get<{ Params: { slug?: string }; Querystring: { route?: string } }>(`${config.publicPath}/:slug?`, {
      schema: {
        params: { type: "object", properties: { slug: slugSchema } },
        querystring: { type: "object", additionalProperties: false, properties: { route: { type: "string", minLength: 1, maxLength: 500 } } },
      },
    }, async (request, reply) => {
      const slug = request.params.slug
      const route = request.query.route
      if (route && !("routeField" in config)) return reply.code(400).send({ error: "Route lookup is not supported for this content type." })
      const result = await db.query(
        `SELECT slug, ${config.titleField} AS title${"routeField" in config ? ", route" : ""}, published_content, published_at
         FROM ${config.table} WHERE status = 'published'
           AND ($1::text IS NULL OR slug = $1)
           ${"routeField" in config ? "AND ($2::text IS NULL OR route = $2)" : ""}
         ORDER BY published_at DESC LIMIT 500`, "routeField" in config ? [slug ?? null, route ?? null] : [slug ?? null],
      )
      if ((slug || route) && !result.rowCount) return reply.code(404).send({ error: "Published content not found." })
      return slug || route ? { item: result.rows[0] } : { items: result.rows }
    })
  }
}
