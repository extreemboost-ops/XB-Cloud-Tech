import { randomBytes } from "node:crypto"
import type { FastifyInstance, FastifyReply } from "fastify"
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
import { mailIsConfigured, publicActionUrl, sendActionEmail } from "../mailer.js"
import {
  createRecoveryCodes,
  createTotpSecret,
  decryptTotpSecret,
  encryptTotpSecret,
  normalizeRecoveryCode,
  totpProvisioningUri,
  verifyTotp,
} from "../mfa.js"

const loginSchema = {
  type: "object", additionalProperties: false, required: ["email", "password"],
  properties: { email: { type: "string", minLength: 3, maxLength: 254 }, password: { type: "string", minLength: 1, maxLength: 256 } },
} as const
const resetRequestSchema = {
  type: "object", additionalProperties: false, required: ["email"],
  properties: { email: { type: "string", minLength: 3, maxLength: 254 } },
} as const
const tokenPasswordSchema = {
  type: "object", additionalProperties: false, required: ["token", "password"],
  properties: {
    token: { type: "string", minLength: 40, maxLength: 100 },
    password: { type: "string", minLength: 14, maxLength: 256 },
  },
} as const
const mfaChallengeSchema = {
  type: "object", additionalProperties: false, required: ["challengeToken", "code"],
  properties: {
    challengeToken: { type: "string", minLength: 40, maxLength: 100 },
    code: { type: "string", minLength: 6, maxLength: 24, pattern: "^[A-Za-z0-9-]+$" },
  },
} as const
const passwordSchema = {
  type: "object", additionalProperties: false, required: ["password"],
  properties: { password: { type: "string", minLength: 1, maxLength: 256 } },
} as const
const mfaCodeSchema = {
  type: "object", additionalProperties: false, required: ["code"],
  properties: { code: { type: "string", minLength: 6, maxLength: 24, pattern: "^[A-Za-z0-9-]+$" } },
} as const

const unknownAccountHash = await hashPassword(randomBytes(32).toString("hex"))

async function createSession(user: Record<string, any>, reply: FastifyReply) {
  const token = randomBytes(32).toString("base64url")
  const tokenHash = hashToken(token)
  const csrfToken = csrfTokenForSession(tokenHash)
  await db.query(
    `INSERT INTO admin_sessions (token_hash, admin_user_id, expires_at)
     VALUES ($1, $2, now() + ($3 * interval '1 second'))`,
    [tokenHash, user.id, sessionTtlSeconds],
  )
  await db.query("DELETE FROM admin_sessions WHERE expires_at <= now()")
  await db.query(
    `DELETE FROM admin_sessions WHERE token_hash IN (
       SELECT token_hash FROM admin_sessions WHERE admin_user_id = $1
       ORDER BY created_at DESC OFFSET 10
     )`,
    [user.id],
  )
  setSessionCookie(reply, token)
  return {
    user: {
      id: user.id, name: user.name, email: user.email, role: user.role,
      status: user.status || "active", createdAt: user.created_at,
      lastLogin: user.last_login_at || new Date().toISOString(),
    },
    csrfToken,
    expiresAt: new Date(Date.now() + sessionTtlSeconds * 1000).toISOString(),
  }
}

async function logAuthEvent(userId: string, action: string, summary: string) {
  await db.query(
    `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
     VALUES ($1, $2, 'auth', $1, $3)`,
    [userId, action, summary],
  )
}

export async function registerAuthRoutes(app: FastifyInstance) {
  app.post<{ Body: { email: string; password: string } }>(
    "/api/auth/login", { schema: { body: loginSchema } },
    async (request, reply) => {
      if (!(await rateLimit(request, reply, "auth-login-ip", 20, 15 * 60))) return
      const email = request.body.email.trim().toLowerCase()
      if (!(await rateLimit(request, reply, "auth-login-account", 8, 15 * 60, email))) return
      const result = await db.query(
        `SELECT id, name, email, role, password_hash, status, created_at, last_login_at,
                mfa_enabled, mfa_secret_enc
           FROM admin_users WHERE lower(email) = $1`, [email],
      )
      const user = result.rows[0]
      const passwordValid = await verifyPassword(request.body.password, user?.password_hash || unknownAccountHash)
      if (!user || user.status !== "active" || !passwordValid) {
        return reply.code(401).send({ error: "Invalid email or password." })
      }
      if (user.mfa_enabled) {
        if (!user.mfa_secret_enc) {
          request.log.error({ adminId: user.id }, "MFA is enabled but the encrypted secret is missing")
          return reply.code(503).send({ error: "Multi-factor verification is unavailable. Contact your administrator." })
        }
        const challengeToken = randomBytes(32).toString("base64url")
        await db.query("DELETE FROM admin_mfa_challenges WHERE admin_user_id = $1 AND (expires_at <= now() OR consumed_at IS NOT NULL OR created_at < now() - interval '15 minutes')", [user.id])
        await db.query(
          `INSERT INTO admin_mfa_challenges (token_hash, admin_user_id, expires_at)
           VALUES ($1, $2, now() + interval '5 minutes')`,
          [hashToken(challengeToken), user.id],
        )
        return { mfaRequired: true, challengeToken }
      }
      await db.query("UPDATE admin_users SET last_login_at = now() WHERE id = $1", [user.id])
      await logAuthEvent(user.id, "login", "Administrator signed in")
      return createSession({ ...user, last_login_at: new Date().toISOString() }, reply)
    },
  )

  app.post<{ Body: { challengeToken: string; code: string } }>(
    "/api/auth/mfa/verify", { schema: { body: mfaChallengeSchema } },
    async (request, reply) => {
      if (!(await rateLimit(request, reply, "mfa-challenge", 12, 15 * 60))) return
      const challengeHash = hashToken(request.body.challengeToken)
      const client = await db.connect()
      let user: Record<string, any> | undefined
      let recoveryUsed = false
      let validCode = false
      try {
        await client.query("BEGIN")
        const result = await client.query(
          `SELECT c.admin_user_id, c.expires_at, c.attempts, c.consumed_at,
                  u.id, u.name, u.email, u.role, u.status, u.created_at, u.last_login_at, u.mfa_secret_enc
             FROM admin_mfa_challenges c JOIN admin_users u ON u.id = c.admin_user_id
            WHERE c.token_hash = $1 AND u.mfa_enabled = true FOR UPDATE OF c, u`, [challengeHash],
        )
        const row = result.rows[0]
        if (!row || row.consumed_at || new Date(row.expires_at).getTime() <= Date.now() || row.attempts >= 5 || row.status !== "active") {
          await client.query("ROLLBACK")
          return reply.code(401).send({ error: "The verification request is invalid or expired. Sign in again." })
        }
        await client.query("UPDATE admin_mfa_challenges SET attempts = attempts + 1 WHERE token_hash = $1", [challengeHash])
        const code = request.body.code
        if (/^\d{6}$/.test(code)) {
          validCode = verifyTotp(decryptTotpSecret(row.mfa_secret_enc), code)
        } else {
          const recoveryHash = hashToken(normalizeRecoveryCode(code))
          const consumed = await client.query(
            `UPDATE admin_mfa_recovery_codes SET used_at = now()
              WHERE admin_user_id = $1 AND code_hash = $2 AND used_at IS NULL RETURNING id`,
            [row.id, recoveryHash],
          )
          validCode = Boolean(consumed.rowCount)
          recoveryUsed = validCode
        }
        if (!validCode) {
          await client.query("COMMIT")
          return reply.code(401).send({ error: "The verification code is invalid." })
        }
        await client.query("UPDATE admin_mfa_challenges SET consumed_at = now() WHERE token_hash = $1", [challengeHash])
        await client.query("UPDATE admin_users SET last_login_at = now() WHERE id = $1", [row.id])
        await client.query(
          `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
           VALUES ($1, $2, 'auth', $1, $3)`,
          [row.id, recoveryUsed ? "login_with_recovery_code" : "login", recoveryUsed ? "Administrator signed in with an MFA recovery code" : "Administrator signed in with MFA"],
        )
        await client.query("COMMIT")
        user = { ...row, last_login_at: new Date().toISOString() }
      } catch (error) {
        await client.query("ROLLBACK")
        throw error
      } finally { client.release() }
      return createSession(user!, reply)
    },
  )

  app.get("/api/auth/mfa/status", { preHandler: requireAdmin }, async (request) => {
    const result = await db.query("SELECT mfa_enabled FROM admin_users WHERE id = $1", [request.admin!.id])
    return { enabled: Boolean(result.rows[0]?.mfa_enabled) }
  })

  app.post<{ Body: { password: string } }>("/api/auth/mfa/enroll", {
    schema: { body: passwordSchema }, preHandler: adminMutationPreHandlers,
  }, async (request, reply) => {
    if (!(await rateLimit(request, reply, "mfa-enrollment", 5, 60 * 60, request.admin!.id))) return
    const account = await db.query("SELECT password_hash, mfa_enabled FROM admin_users WHERE id = $1", [request.admin!.id])
    if (!account.rows[0] || account.rows[0].mfa_enabled || !(await verifyPassword(request.body.password, account.rows[0].password_hash))) {
      return reply.code(403).send({ error: "Password verification failed or MFA is already enabled." })
    }
    const secret = createTotpSecret()
    const encryptedSecret = encryptTotpSecret(secret)
    await db.query("UPDATE admin_users SET mfa_secret_enc = $1 WHERE id = $2 AND mfa_enabled = false", [encryptedSecret, request.admin!.id])
    await logAuthEvent(request.admin!.id, "mfa_enrollment_started", "Administrator started MFA enrollment")
    return { secret, provisioningUri: totpProvisioningUri(secret, request.admin!.email) }
  })

  app.post<{ Body: { code: string } }>("/api/auth/mfa/confirm", {
    schema: { body: mfaCodeSchema }, preHandler: adminMutationPreHandlers,
  }, async (request, reply) => {
    if (!(await rateLimit(request, reply, "mfa-confirm", 10, 15 * 60, request.admin!.id))) return
    const account = await db.query("SELECT mfa_enabled, mfa_secret_enc FROM admin_users WHERE id = $1", [request.admin!.id])
    if (!account.rows[0]?.mfa_secret_enc || account.rows[0].mfa_enabled) return reply.code(400).send({ error: "Start MFA enrollment before confirming a code." })
    if (!/^\d{6}$/.test(request.body.code) || !verifyTotp(decryptTotpSecret(account.rows[0].mfa_secret_enc), request.body.code)) {
      return reply.code(400).send({ error: "That verification code is invalid. Check your authenticator app and try again." })
    }
    const recoveryCodes = createRecoveryCodes()
    const client = await db.connect()
    try {
      await client.query("BEGIN")
      const enabled = await client.query(
        `UPDATE admin_users SET mfa_enabled = true, mfa_enabled_at = now(), updated_at = now()
          WHERE id = $1 AND mfa_enabled = false RETURNING id`, [request.admin!.id],
      )
      if (!enabled.rowCount) { await client.query("ROLLBACK"); return reply.code(409).send({ error: "MFA is already enabled." }) }
      for (const code of recoveryCodes) {
        await client.query("INSERT INTO admin_mfa_recovery_codes (admin_user_id, code_hash) VALUES ($1, $2)", [request.admin!.id, hashToken(normalizeRecoveryCode(code))])
      }
      await client.query(
        `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
         VALUES ($1, 'enable_mfa', 'admin_user', $1, 'Administrator enabled multi-factor authentication')`, [request.admin!.id],
      )
      await client.query("COMMIT")
    } catch (error) { await client.query("ROLLBACK"); throw error } finally { client.release() }
    return { enabled: true, recoveryCodes }
  })

  app.post<{ Body: { password: string; code: string } }>("/api/auth/mfa/disable", {
    schema: { body: { type: "object", additionalProperties: false, required: ["password", "code"], properties: { password: passwordSchema.properties.password, code: mfaCodeSchema.properties.code } } },
    preHandler: adminMutationPreHandlers,
  }, async (request, reply) => {
    if (!(await rateLimit(request, reply, "mfa-disable", 8, 60 * 60, request.admin!.id))) return
    const client = await db.connect()
    try {
      await client.query("BEGIN")
      const account = await client.query("SELECT password_hash, mfa_enabled, mfa_secret_enc FROM admin_users WHERE id = $1 FOR UPDATE", [request.admin!.id])
      const user = account.rows[0]
      if (!user || !user.mfa_enabled || !(await verifyPassword(request.body.password, user.password_hash))) {
        await client.query("ROLLBACK")
        return reply.code(403).send({ error: "Password verification failed." })
      }
      let valid = /^\d{6}$/.test(request.body.code) && verifyTotp(decryptTotpSecret(user.mfa_secret_enc), request.body.code)
      if (!valid) {
        const result = await client.query(
          `UPDATE admin_mfa_recovery_codes SET used_at = now()
            WHERE admin_user_id = $1 AND code_hash = $2 AND used_at IS NULL RETURNING id`,
          [request.admin!.id, hashToken(normalizeRecoveryCode(request.body.code))],
        )
        valid = Boolean(result.rowCount)
      }
      if (!valid) {
        await client.query("ROLLBACK")
        return reply.code(403).send({ error: "The MFA verification code is invalid." })
      }
      await client.query("UPDATE admin_users SET mfa_enabled = false, mfa_secret_enc = NULL, mfa_enabled_at = NULL, updated_at = now() WHERE id = $1", [request.admin!.id])
      await client.query("DELETE FROM admin_mfa_recovery_codes WHERE admin_user_id = $1", [request.admin!.id])
      await client.query(
        `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
         VALUES ($1, 'disable_mfa', 'admin_user', $1, 'Administrator disabled multi-factor authentication')`, [request.admin!.id],
      )
      await client.query("COMMIT")
    } catch (error) { await client.query("ROLLBACK"); throw error } finally { client.release() }
    return { enabled: false }
  })

  app.post<{ Body: { token: string; password: string } }>(
    "/api/auth/accept-invitation", { schema: { body: tokenPasswordSchema } },
    async (request, reply) => {
      if (!(await rateLimit(request, reply, "accept-admin-invite", 8, 15 * 60))) return
      const tokenHash = hashToken(request.body.token)
      const invitation = await db.query(
        `SELECT token_hash, name, email, role FROM admin_invitations
          WHERE token_hash = $1 AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > now()`,
        [tokenHash],
      )
      if (!invitation.rowCount) return reply.code(400).send({ error: "This invitation is invalid or expired. Ask an administrator for a new invitation." })
      const item = invitation.rows[0]
      const passwordHash = await hashPassword(request.body.password)
      const client = await db.connect()
      let user: Record<string, any>
      try {
        await client.query("BEGIN")
        const accepted = await client.query(
          `UPDATE admin_invitations SET accepted_at = now()
            WHERE token_hash = $1 AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > now()
            RETURNING name, email, role`, [tokenHash],
        )
        if (!accepted.rowCount) {
          await client.query("ROLLBACK")
          return reply.code(400).send({ error: "This invitation is invalid or expired. Ask an administrator for a new invitation." })
        }
        const inserted = await client.query(
          `INSERT INTO admin_users (name, email, role, password_hash)
           VALUES ($1, $2, $3, $4)
           RETURNING id, name, email, role, status, created_at, last_login_at`,
          [item.name, item.email, item.role, passwordHash],
        )
        user = inserted.rows[0]
        await client.query(
          `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
           VALUES ($1, 'accept_admin_invitation', 'admin_user', $1, 'Administrator accepted an invitation')`,
          [user.id],
        )
        await client.query("COMMIT")
      } catch (error) {
        await client.query("ROLLBACK")
        if ((error as { code?: string }).code === "23505") {
          return reply.code(409).send({ error: "An administrator account with this email already exists." })
        }
        throw error
      } finally { client.release() }
      clearSessionCookie(reply)
      return reply.code(201).send({ accepted: true, message: "Invitation accepted. Sign in with your new password." })
    },
  )

  app.post<{ Body: { email: string } }>(
    "/api/auth/password-reset", { schema: { body: resetRequestSchema } },
    async (request, reply) => {
      if (!(await rateLimit(request, reply, "password-reset-ip", 6, 60 * 60))) return
      const email = request.body.email.trim().toLowerCase()
      if (!(await rateLimit(request, reply, "password-reset-email", 3, 60 * 60, email))) return
      if (!mailIsConfigured()) {
        request.log.error("Password reset requested while transactional email is not configured")
        return reply.code(503).send({ error: "Password reset is temporarily unavailable. Contact your administrator." })
      }
      const result = await db.query(
        "SELECT id, email FROM admin_users WHERE lower(email) = $1 AND status = 'active'", [email],
      )
      const user = result.rows[0]
      if (user) {
        const token = randomBytes(32).toString("base64url")
        const tokenHash = hashToken(token)
        await db.query(
          `INSERT INTO admin_password_reset_tokens (token_hash, admin_user_id, expires_at)
           VALUES ($1, $2, now() + interval '30 minutes')`, [tokenHash, user.id],
        )
        try {
          await sendActionEmail({
            to: user.email, subject: "Reset your XB Cloud Tech CMS password",
            intro: "A password reset was requested for your XB Cloud Tech CMS account. This link expires in 30 minutes.",
            actionLabel: "Reset password",
            actionUrl: publicActionUrl(`/admin/password-action?mode=reset#token=${encodeURIComponent(token)}`),
            idempotencyKey: `password-reset/${tokenHash}`,
          })
        } catch (error) {
          await db.query("DELETE FROM admin_password_reset_tokens WHERE token_hash = $1", [tokenHash])
          request.log.error({ err: error }, "Password reset email could not be delivered")
        }
      }
      return reply.code(202).send({ received: true, message: "If an active account matches that email, password reset instructions will be sent." })
    },
  )

  app.post<{ Body: { token: string; password: string } }>(
    "/api/auth/password-reset/confirm", { schema: { body: tokenPasswordSchema } },
    async (request, reply) => {
      if (!(await rateLimit(request, reply, "password-reset-confirm", 8, 15 * 60))) return
      const tokenHash = hashToken(request.body.token)
      const tokenRow = await db.query(
        `SELECT admin_user_id FROM admin_password_reset_tokens
          WHERE token_hash = $1 AND consumed_at IS NULL AND expires_at > now()`, [tokenHash],
      )
      if (!tokenRow.rowCount) return reply.code(400).send({ error: "This password reset link is invalid or expired." })
      const passwordHash = await hashPassword(request.body.password)
      const client = await db.connect()
      try {
        await client.query("BEGIN")
        const consumed = await client.query(
          `UPDATE admin_password_reset_tokens SET consumed_at = now()
            WHERE token_hash = $1 AND consumed_at IS NULL AND expires_at > now()
            RETURNING admin_user_id`, [tokenHash],
        )
        if (!consumed.rowCount) {
          await client.query("ROLLBACK")
          return reply.code(400).send({ error: "This password reset link is invalid or expired." })
        }
        const adminId = consumed.rows[0].admin_user_id
        await client.query("UPDATE admin_users SET password_hash = $1, updated_at = now() WHERE id = $2", [passwordHash, adminId])
        await client.query("DELETE FROM admin_sessions WHERE admin_user_id = $1", [adminId])
        await client.query("DELETE FROM admin_password_reset_tokens WHERE admin_user_id = $1 AND token_hash <> $2", [adminId, tokenHash])
        await client.query(
          `INSERT INTO activity_logs (actor_admin_user_id, action, entity_type, entity_id, summary)
           VALUES ($1, 'reset_password', 'admin_user', $1, 'Administrator password was reset')`, [adminId],
        )
        await client.query("COMMIT")
      } catch (error) {
        await client.query("ROLLBACK")
        throw error
      } finally { client.release() }
      clearSessionCookie(reply)
      return { reset: true, message: "Password updated. Sign in with your new password." }
    },
  )

  app.get("/api/auth/me", { preHandler: requireAdmin }, async (request) => {
    const { csrfToken, expiresAt, ...user } = request.admin!
    return { user, csrfToken, expiresAt }
  })

  app.get("/api/auth/csrf", { preHandler: requireAdmin }, async (request) => ({ csrfToken: request.admin?.csrfToken }))

  app.post("/api/auth/logout", { preHandler: adminMutationPreHandlers }, async (request, reply) => {
    const token = parseSessionToken(request)
    if (token) await db.query("DELETE FROM admin_sessions WHERE token_hash = $1", [hashToken(token)])
    await logAuthEvent(request.admin!.id, "logout", "Administrator signed out")
    clearSessionCookie(reply)
    return reply.code(204).send()
  })

  app.post("/api/auth/logout-all", { preHandler: adminMutationPreHandlers }, async (request, reply) => {
    await db.query("DELETE FROM admin_sessions WHERE admin_user_id = $1", [request.admin!.id])
    await logAuthEvent(request.admin!.id, "logout_all", "Administrator revoked all sessions")
    clearSessionCookie(reply)
    return reply.code(204).send()
  })
}
