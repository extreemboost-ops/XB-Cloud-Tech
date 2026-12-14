import { randomBytes } from "node:crypto"
import type { FastifyInstance } from "fastify"
import { db } from "../db.js"
import {
  adminMutationPreHandlers,
  clearSessionCookie,
  csrfTokenForSession,
  hashPassword,
  hashToken,
  parseSessionToken,
  rateLimit,
  requireAdmin,
  sessionTtlSeconds,
  setSessionCookie,
  verifyPassword,
} from "../security.js"

const loginSchema = {
  type: "object",
  additionalProperties: false,
  required: ["email", "password"],
  properties: {
    email: { type: "string", minLength: 3, maxLength: 254 },
    password: { type: "string", minLength: 1, maxLength: 256 },
  },
} as const

const unknownAccountHash = await hashPassword(randomBytes(32).toString("hex"))

export async function registerAuthRoutes(app: FastifyInstance) {
  app.post<{ Body: { email: string; password: string } }>(
    "/api/auth/login",
    { schema: { body: loginSchema } },
    async (request, reply) => {
      if (!(await rateLimit(request, reply, "auth-login", 8, 15 * 60))) return

      const email = request.body.email.trim().toLowerCase()
      const result = await db.query(
        `SELECT id, name, email, role, password_hash, status, created_at
           FROM admin_users
          WHERE lower(email) = $1`,
        [email],
      )
      const user = result.rows[0]
      const passwordValid = await verifyPassword(
        request.body.password,
        user?.password_hash || unknownAccountHash,
      )

      if (!user || user.status !== "active" || !passwordValid) {
        return reply.code(401).send({ error: "Invalid email or password." })
      }

      const token = randomBytes(32).toString("base64url")
      const tokenHash = hashToken(token)
      const csrfToken = csrfTokenForSession(tokenHash)
      await db.query(
        `INSERT INTO admin_sessions (token_hash, admin_user_id, expires_at)
         VALUES ($1, $2, now() + ($3 * interval '1 second'))`,
        [tokenHash, user.id, sessionTtlSeconds],
      )
      await db.query("UPDATE admin_users SET last_login_at = now() WHERE id = $1", [user.id])
      await db.query(
        `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
         VALUES ($1, 'login', 'auth', $1, 'Administrator signed in')`,
        [user.id],
      )

      setSessionCookie(reply, token)
      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          createdAt: user.created_at,
          lastLogin: new Date().toISOString(),
        },
        csrfToken,
      }
    },
  )

  app.get("/api/auth/me", { preHandler: requireAdmin }, async (request) => {
    const { csrfToken, ...user } = request.admin!
    return { user, csrfToken }
  })

  app.get("/api/auth/csrf", { preHandler: requireAdmin }, async (request) => ({
    csrfToken: request.admin?.csrfToken,
  }))

  app.post("/api/auth/logout", { preHandler: adminMutationPreHandlers }, async (request, reply) => {
    const token = parseSessionToken(request)
    if (token) {
      await db.query("DELETE FROM admin_sessions WHERE token_hash = $1", [hashToken(token)])
    }
    await db.query(
      `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
       VALUES ($1, 'logout', 'auth', $1, 'Administrator signed out')`,
      [request.admin?.id],
    )
    clearSessionCookie(reply)
    return reply.code(204).send()
  })
}
