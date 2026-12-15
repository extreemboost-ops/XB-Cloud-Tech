import { randomBytes } from "node:crypto"
import type { FastifyInstance } from "fastify"
import { db } from "../db.js"
import { adminMutationPreHandlers, hashToken, rateLimit, requireAdmin } from "../security.js"
import { requirePermission } from "../permissions.js"
import { publicActionUrl, sendActionEmail } from "../mailer.js"

const invitationSchema = {
  type: "object", additionalProperties: false,
  required: ["name", "email", "role"],
  properties: {
    name: { type: "string", minLength: 2, maxLength: 120 },
    email: { type: "string", minLength: 3, maxLength: 254 },
    role: { type: "string", enum: ["super_admin", "admin", "editor", "marketing", "viewer"] },
  },
} as const
const updateSchema = {
  type: "object", additionalProperties: false, minProperties: 1,
  properties: {
    role: { type: "string", enum: ["super_admin", "admin", "editor", "marketing", "viewer"] },
    status: { type: "string", enum: ["active", "suspended"] },
  },
} as const
const uuidParams = {
  type: "object", additionalProperties: false,
  required: ["id"], properties: { id: { type: "string", format: "uuid" } },
} as const

async function recordActivity(actorId: string, action: string, targetId: string, summary: string) {
  await db.query(
    `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
     VALUES ($1, $2, 'admin_user', $3, $4)`,
    [actorId, action, targetId, summary],
  )
}

export async function registerUserRoutes(app: FastifyInstance) {
  app.get("/api/admin/users", { preHandler: [requireAdmin, requirePermission("manageUsers")] }, async () => {
    const [result, invitations] = await Promise.all([db.query(
      `SELECT id, name, email, role, status, created_at, last_login_at
         FROM admin_users ORDER BY created_at DESC`,
    ), db.query(
      `SELECT id, name, email, role, created_at, expires_at
         FROM admin_invitations
        WHERE accepted_at IS NULL AND revoked_at IS NULL AND expires_at > now()
        ORDER BY created_at DESC`,
    )])
    return { items: result.rows, pendingInvitations: invitations.rows }
  })

  app.post<{ Body: { name: string; email: string; role: string } }>(
    "/api/admin/users/invitations",
    { schema: { body: invitationSchema }, preHandler: [...adminMutationPreHandlers, requirePermission("manageUsers")] },
    async (request, reply) => {
      if (!(await rateLimit(request, reply, "admin-invite", 10, 60 * 60))) return
      const name = request.body.name.trim()
      const email = request.body.email.trim().toLowerCase()
      const role = request.body.role
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return reply.code(400).send({ error: "Enter a valid email address." })
      }
      const exists = await db.query("SELECT 1 FROM admin_users WHERE lower(email) = $1", [email])
      if (exists.rowCount) return reply.code(409).send({ error: "An administrator with this email already exists." })

      const token = randomBytes(32).toString("base64url")
      const tokenHash = hashToken(token)
      let invitationId = ""
      const client = await db.connect()
      try {
        await client.query("BEGIN")
        await client.query("SELECT pg_advisory_xact_lock(21993001)")
        await client.query(
          "UPDATE admin_invitations SET revoked_at = now() WHERE lower(email) = $1 AND accepted_at IS NULL AND revoked_at IS NULL",
          [email],
        )
        const created = await client.query(
          `INSERT INTO admin_invitations (token_hash, name, email, role, invited_by, expires_at)
           VALUES ($1, $2, $3, $4, $5, now() + interval '48 hours') RETURNING id`,
          [tokenHash, name, email, role, request.admin!.id],
        )
        invitationId = created.rows[0].id
        await client.query("COMMIT")
      } catch (error) {
        await client.query("ROLLBACK")
        throw error
      } finally { client.release() }

      try {
        const url = publicActionUrl(`/admin/password-action?mode=invite#token=${encodeURIComponent(token)}`)
        await sendActionEmail({
          to: email,
          subject: "Your XB Cloud Tech CMS invitation",
          intro: `Hello ${name}, you have been invited as ${role.replace("_", " ")} to the XB Cloud Tech CMS. This invitation expires in 48 hours.`,
          actionLabel: "Accept invitation and set password",
          actionUrl: url,
          idempotencyKey: `admin-invite/${tokenHash}`,
        })
      } catch (error) {
        await db.query("DELETE FROM admin_invitations WHERE token_hash = $1", [tokenHash])
        request.log.error({ err: error }, "Administrator invitation email could not be delivered")
        return reply.code(503).send({ error: "Invitation email could not be delivered. Check the email service configuration and retry." })
      }

      await recordActivity(request.admin!.id, "invite_admin", invitationId, `Invited ${email} as ${role}`)
      return reply.code(202).send({ invited: true })
    },
  )

  app.patch<{ Params: { id: string }; Body: { role?: string; status?: string } }>(
    "/api/admin/users/:id",
    { schema: { params: uuidParams, body: updateSchema }, preHandler: [...adminMutationPreHandlers, requirePermission("manageUsers")] },
    async (request, reply) => {
      if (request.params.id === request.admin!.id) {
        return reply.code(400).send({ error: "You cannot change your own role or account status." })
      }
      const client = await db.connect()
      try {
        await client.query("BEGIN")
        await client.query("SELECT pg_advisory_xact_lock(21993001)")
        const current = await client.query("SELECT id, role, status FROM admin_users WHERE id = $1 FOR UPDATE", [request.params.id])
        if (!current.rowCount) {
          await client.query("ROLLBACK")
          return reply.code(404).send({ error: "Administrator not found." })
        }
        const nextRole = request.body.role || current.rows[0].role
        const nextStatus = request.body.status || current.rows[0].status
        const removesActiveSuperAdmin = current.rows[0].role === "super_admin" && current.rows[0].status === "active" && (nextRole !== "super_admin" || nextStatus !== "active")
        if (removesActiveSuperAdmin) {
          const count = await client.query("SELECT count(*)::int AS total FROM admin_users WHERE role = 'super_admin' AND status = 'active'")
          if (count.rows[0].total <= 1) {
            await client.query("ROLLBACK")
            return reply.code(409).send({ error: "At least one active super administrator must remain." })
          }
        }
        const updated = await client.query(
          `UPDATE admin_users SET role = $1, status = $2, updated_at = now() WHERE id = $3
           RETURNING id, name, email, role, status, created_at, last_login_at`,
          [nextRole, nextStatus, request.params.id],
        )
        if (request.body.role || nextStatus === "suspended") {
          await client.query("DELETE FROM admin_sessions WHERE admin_user_id = $1", [request.params.id])
        }
        await client.query(
          `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary, details)
           VALUES ($1, 'update_admin_user', 'admin_user', $2, 'Updated administrator access', $3::jsonb)`,
          [request.admin!.id, request.params.id, JSON.stringify({ role: nextRole, status: nextStatus })],
        )
        await client.query("COMMIT")
        return { user: updated.rows[0] }
      } catch (error) {
        await client.query("ROLLBACK")
        throw error
      } finally { client.release() }
    },
  )

  app.delete<{ Params: { id: string } }>(
    "/api/admin/users/invitations/:id",
    { schema: { params: uuidParams }, preHandler: [...adminMutationPreHandlers, requirePermission("manageUsers")] },
    async (request, reply) => {
      const result = await db.query(
        `UPDATE admin_invitations SET revoked_at = now()
          WHERE id = $1 AND accepted_at IS NULL AND revoked_at IS NULL
          RETURNING email`, [request.params.id],
      )
      if (!result.rowCount) return reply.code(404).send({ error: "Pending invitation not found." })
      await recordActivity(request.admin!.id, "revoke_admin_invitation", request.params.id, `Revoked invitation for ${result.rows[0].email}`)
      return reply.code(204).send()
    },
  )

  app.delete<{ Params: { id: string } }>(
    "/api/admin/users/:id",
    { schema: { params: uuidParams }, preHandler: [...adminMutationPreHandlers, requirePermission("manageUsers")] },
    async (request, reply) => {
      if (request.params.id === request.admin!.id) return reply.code(400).send({ error: "You cannot remove your own administrator account." })
      const client = await db.connect()
      try {
        await client.query("BEGIN")
        await client.query("SELECT pg_advisory_xact_lock(21993001)")
        const target = await client.query("SELECT id, email, role, status FROM admin_users WHERE id = $1 FOR UPDATE", [request.params.id])
        if (!target.rowCount) {
          await client.query("ROLLBACK")
          return reply.code(404).send({ error: "Administrator not found." })
        }
        if (target.rows[0].role === "super_admin" && target.rows[0].status === "active") {
          const count = await client.query("SELECT count(*)::int AS total FROM admin_users WHERE role = 'super_admin' AND status = 'active'")
          if (count.rows[0].total <= 1) {
            await client.query("ROLLBACK")
            return reply.code(409).send({ error: "At least one active super administrator must remain." })
          }
        }
        await client.query(
          `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
           VALUES ($1, 'delete_admin_user', 'admin_user', $2, $3)`,
          [request.admin!.id, target.rows[0].id, `Removed administrator ${target.rows[0].email}`],
        )
        await client.query("DELETE FROM admin_users WHERE id = $1", [request.params.id])
        await client.query("COMMIT")
        return reply.code(204).send()
      } catch (error) {
        await client.query("ROLLBACK")
        throw error
      } finally { client.release() }
    },
  )
}
