import type { FastifyInstance } from "fastify"
import { db } from "../db.js"
import { requirePermission } from "../permissions.js"
import { requireAdmin } from "../security.js"

export async function registerActivityRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { limit?: number; offset?: number; search?: string } }>(
    "/api/admin/activity",
    {
      schema: {
        querystring: {
          type: "object",
          additionalProperties: false,
          properties: {
            limit: { type: "integer", minimum: 1, maximum: 100, default: 50 },
            offset: { type: "integer", minimum: 0, maximum: 100000, default: 0 },
            search: { type: "string", maxLength: 160 },
          },
        },
      },
      preHandler: [requireAdmin, requirePermission("manageUsers")],
    },
    async (request) => {
      const limit = request.query.limit ?? 50
      const offset = request.query.offset ?? 0
      const search = request.query.search?.trim() || null
      const result = await db.query(
        `SELECT l.id, l.actor_admin_user_id AS user_id,
                COALESCE(u.name, 'Removed administrator') AS user_name,
                l.action, l.entity_type, l.entity_id, l.summary,
                l.details, l.created_at
           FROM activity_logs l
           LEFT JOIN admin_users u ON u.id = l.actor_admin_user_id
          WHERE $1::text IS NULL OR concat_ws(' ', l.action, l.entity_type,
                l.entity_id, l.summary, u.name, u.email, l.details::text) ILIKE '%' || $1 || '%'
          ORDER BY l.created_at DESC, l.id DESC
          LIMIT $2 OFFSET $3`,
        [search, limit, offset],
      )
      return { items: result.rows, limit, offset }
    },
  )
}
