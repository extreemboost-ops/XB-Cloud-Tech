import type { FastifyInstance } from "fastify"
import { db } from "../db.js"
import { adminMutationPreHandlers, rateLimit, requireAdmin } from "../security.js"
import { requirePermission } from "../permissions.js"

const leadBodySchema = {
  type: "object",
  additionalProperties: false,
    required: ["formId", "name", "sourcePath", "consent"],
  properties: {
    formId: { type: "string", minLength: 1, maxLength: 100 },
    name: { type: "string", minLength: 2, maxLength: 120 },
    email: { type: "string", maxLength: 254 },
    phone: { type: "string", maxLength: 40 },
    company: { type: "string", maxLength: 160 },
    product: { type: "string", maxLength: 160 },
    package: { type: "string", maxLength: 120 },
    service: { type: "string", maxLength: 160 },
    intent: { type: "string", maxLength: 120 },
    businessType: { type: "string", maxLength: 160 },
    message: { type: "string", maxLength: 5000 },
    sourcePath: { type: "string", minLength: 1, maxLength: 500 },
    campaignSlug: { type: "string", maxLength: 120 },
    utm: {
      type: "object",
      additionalProperties: { type: "string", maxLength: 200 },
      maxProperties: 12,
    },
    adClickIds: {
      type: "object",
      additionalProperties: { type: "string", maxLength: 300 },
      maxProperties: 4,
    },
    consent: { type: "boolean", const: true },
    website: { type: "string", maxLength: 300 },
  },
} as const

const statusSchema = {
  type: "object",
  additionalProperties: false,
  required: ["status"],
  properties: {
    status: { type: "string", enum: ["contacted", "qualified", "unqualified", "spam"] },
  },
} as const

export async function registerLeadRoutes(app: FastifyInstance) {
  app.post<{ Body: Record<string, unknown> }>(
    "/api/public/leads",
    { schema: { body: leadBodySchema } },
    async (request, reply) => {
      if (!(await rateLimit(request, reply, "public-lead", 8, 15 * 60))) return
      const body = request.body as {
        formId: string
        name: string
        email?: string
        phone?: string
        company?: string
        product?: string
        package?: string
        service?: string
        intent?: string
        businessType?: string
        message?: string
        sourcePath: string
        campaignSlug?: string
        utm?: Record<string, string>
        adClickIds?: Record<string, string>
        consent?: boolean
        website?: string
      }

      if (body.website) return reply.code(202).send({ received: true })
      const email = body.email?.trim().toLowerCase() || null
      const phone = body.phone?.trim() || null
      if (!email && !phone) {
        return reply.code(400).send({ error: "Provide an email address or phone number." })
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return reply.code(400).send({ error: "Enter a valid email address." })
      }

      const result = await db.query(
        `INSERT INTO leads
          (form_id, name, email, phone, company, product, product_package, service, intent, business_type,
           message, source_path, campaign_slug, utm, ad_click_ids, consent,
           consented_at, consent_version)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
                 CASE WHEN $16 THEN now() ELSE NULL END, CASE WHEN $16 THEN 'website-inquiry-v1' ELSE NULL END)
         RETURNING id, created_at`,
        [
          body.formId.trim(),
          body.name.trim(),
          email,
          phone,
          body.company?.trim() || null,
          body.product?.trim() || null,
          body.package?.trim() || null,
          body.service?.trim() || null,
          body.intent?.trim() || null,
          body.businessType?.trim() || null,
          body.message?.trim() || null,
          body.sourcePath,
          body.campaignSlug || null,
          JSON.stringify(body.utm || {}),
          JSON.stringify(body.adClickIds || {}),
          Boolean(body.consent),
        ],
      )
      return reply.code(201).send({ received: true, id: result.rows[0].id })
    },
  )

  app.get<{ Querystring: { page?: string; pageSize?: string; status?: string; search?: string } }>(
    "/api/admin/leads",
    { preHandler: [requireAdmin, requirePermission("viewSubmissions")] },
    async (request) => {
      const page = Math.max(1, Number(request.query.page || 1))
      const pageSize = Math.min(100, Math.max(1, Number(request.query.pageSize || 25)))
      const offset = (page - 1) * pageSize
      const status = request.query.status || null
      const search = request.query.search?.trim() || null
      const result = await db.query(
        `SELECT id, form_id, name, email, phone, company, product, service,
                product_package AS package, intent, business_type, message, source_path, campaign_slug, utm,
                ad_click_ids, consent, status, assigned_to, created_at, updated_at
           FROM leads
          WHERE ($1::text IS NULL OR status = $1)
            AND ($2::text IS NULL OR name ILIKE '%' || $2 || '%' OR email ILIKE '%' || $2 || '%' OR phone ILIKE '%' || $2 || '%' OR company ILIKE '%' || $2 || '%')
          ORDER BY created_at DESC
          LIMIT $3 OFFSET $4`,
        [status, search, pageSize, offset],
      )
      const count = await db.query(
        `SELECT count(*)::int AS total FROM leads
          WHERE ($1::text IS NULL OR status = $1)
            AND ($2::text IS NULL OR name ILIKE '%' || $2 || '%' OR email ILIKE '%' || $2 || '%' OR phone ILIKE '%' || $2 || '%' OR company ILIKE '%' || $2 || '%')`,
        [status, search],
      )
      return { items: result.rows, page, pageSize, total: count.rows[0].total }
    },
  )

  app.patch<{ Params: { id: string }; Body: { status: string } }>(
    "/api/admin/leads/:id/status",
    { schema: { body: statusSchema }, preHandler: [...adminMutationPreHandlers, requirePermission("viewSubmissions")] },
    async (request, reply) => {
      const client = await db.connect()
      try {
        await client.query("BEGIN")
        const updated = await client.query(
          `UPDATE leads SET status = $1, updated_at = now() WHERE id = $2
           RETURNING id, status`,
          [request.body.status, request.params.id],
        )
        if (!updated.rowCount) {
          await client.query("ROLLBACK")
          return reply.code(404).send({ error: "Lead not found." })
        }
        await client.query(
          `INSERT INTO lead_events (lead_id, actor_admin_user_id, event_type, details)
           VALUES ($1, $2, 'status_changed', jsonb_build_object('status', $3))`,
          [request.params.id, request.admin?.id, request.body.status],
        )
        await client.query(
          `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
           VALUES ($1, 'update_lead_status', 'lead', $2, $3)`,
          [request.admin?.id, request.params.id, `Lead status set to ${request.body.status}`],
        )
        await client.query("COMMIT")
        return { lead: updated.rows[0] }
      } catch (error) {
        await client.query("ROLLBACK")
        throw error
      } finally {
        client.release()
      }
    },
  )
}
