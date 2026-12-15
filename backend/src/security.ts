import {
  createHmac,
  createHash,
  randomBytes,
  scrypt as nodeScrypt,
  timingSafeEqual,
} from "node:crypto"
import type { FastifyReply, FastifyRequest, preHandlerHookHandler } from "fastify"
import { db } from "./db.js"

function scrypt(
  password: string,
  salt: Buffer,
  keyLength: number,
  options: { N: number; r: number; p: number; maxmem: number },
) {
  return new Promise<Buffer>((resolve, reject) => {
    nodeScrypt(password, salt, keyLength, options, (error, derivedKey) => {
      if (error) reject(error)
      else resolve(derivedKey)
    })
  })
}
const SESSION_COOKIE = "xb_admin_session"
const SESSION_TTL_SECONDS = 60 * 60 * 8
const scryptOptions = { N: 1 << 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 }

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export function csrfTokenForSession(tokenHash: string): string {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.")
  }
  return createHmac("sha256", secret).update(tokenHash).digest("base64url")
}

export async function hashPassword(password: string): Promise<string> {
  if (password.length < 14 || password.length > 256) {
    throw new Error("Password must be between 14 and 256 characters.")
  }
  const salt = randomBytes(16)
  const key = await scrypt(password, salt, 64, scryptOptions)
  return `scrypt$${scryptOptions.N}$${scryptOptions.r}$${scryptOptions.p}$${salt.toString("hex")}$${key.toString("hex")}`
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const [algorithm, n, r, p, saltHex, keyHex] = storedHash.split("$")
  if (
    algorithm !== "scrypt" || Number(n) !== scryptOptions.N ||
    Number(r) !== scryptOptions.r || Number(p) !== scryptOptions.p ||
    !saltHex || !/^[a-f0-9]{32}$/i.test(saltHex) ||
    !keyHex || !/^[a-f0-9]{128}$/i.test(keyHex)
  ) {
    return false
  }

  const expected = Buffer.from(keyHex, "hex")
  if (expected.length !== 64) return false
  const actual = await scrypt(password, Buffer.from(saltHex, "hex"), 64, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 256 * 1024 * 1024,
  })
  return timingSafeEqual(actual, expected)
}

function readCookie(request: FastifyRequest, name: string): string | undefined {
  const header = request.headers.cookie
  if (!header) return undefined
  const pair = header.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
  if (!pair) return undefined
  try { return decodeURIComponent(pair.slice(name.length + 1)) } catch { return undefined }
}

export function setSessionCookie(reply: FastifyReply, token: string) {
  const production = process.env.NODE_ENV === "production"
  const secure = production ? "; Secure; SameSite=None" : "; SameSite=Lax"
  reply.header(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Max-Age=${SESSION_TTL_SECONDS}${secure}`,
  )
}

export function clearSessionCookie(reply: FastifyReply) {
  const production = process.env.NODE_ENV === "production"
  const secure = production ? "; Secure; SameSite=None" : "; SameSite=Lax"
  reply.header(
    "Set-Cookie",
    `${SESSION_COOKIE}=; Path=/; HttpOnly; Max-Age=0${secure}`,
  )
}

export const requireAdmin: preHandlerHookHandler = async (request, reply) => {
  const token = readCookie(request, SESSION_COOKIE)
  if (!token) return reply.code(401).send({ error: "Authentication required." })

  const tokenHash = hashToken(token)
  const result = await db.query(
    `SELECT u.id, u.name, u.email, u.role, u.status, u.created_at, u.last_login_at,
            s.expires_at
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.admin_user_id
      WHERE s.token_hash = $1
        AND s.expires_at > now()
        AND u.status = 'active'`,
    [tokenHash],
  )

  const user = result.rows[0]
  if (!user) {
    clearSessionCookie(reply)
    return reply.code(401).send({ error: "Session expired. Please sign in again." })
  }

  request.admin = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.created_at,
    lastLogin: user.last_login_at,
    expiresAt: user.expires_at.toISOString(),
    csrfToken: csrfTokenForSession(tokenHash),
  }
  request.sessionTokenHash = tokenHash
}

export const requireCsrf: preHandlerHookHandler = async (request, reply) => {
  if (!request.admin) {
    return reply.code(401).send({ error: "Authentication required." })
  }
  const supplied = request.headers["x-csrf-token"]
  const expected = csrfTokenForSession(request.sessionTokenHash || "")
  const suppliedBuffer = typeof supplied === "string" ? Buffer.from(supplied) : Buffer.alloc(0)
  const expectedBuffer = Buffer.from(expected)
  if (
    suppliedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(suppliedBuffer, expectedBuffer)
  ) {
    return reply.code(403).send({ error: "Invalid request token." })
  }
}

export function requireRoles(...roles: Array<NonNullable<FastifyRequest["admin"]>["role"]>): preHandlerHookHandler {
  return async (request, reply) => {
    if (!request.admin) {
      return reply.code(401).send({ error: "Authentication required." })
    }
    if (!roles.includes(request.admin.role)) {
      return reply.code(403).send({ error: "You do not have permission to perform this action." })
    }
  }
}

export const adminMutationPreHandlers: preHandlerHookHandler[] = [
  requireAdmin,
  requireCsrf,
]

export async function rateLimit(
  request: FastifyRequest,
  reply: FastifyReply,
  routeKey: string,
  limit: number,
  windowSeconds: number,
  bucketValue = request.ip,
) {
  const sessionSecret = process.env.SESSION_SECRET
  if (!sessionSecret) throw new Error("SESSION_SECRET is required.")
  const bucketHash = createHmac("sha256", sessionSecret)
    .update(bucketValue)
    .digest("hex")
  const windowStart = new Date(
    Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000,
  )
  const result = await db.query(
    `INSERT INTO api_rate_limits (route_key, bucket_hash, window_start, hits)
     VALUES ($1, $2, $3, 1)
     ON CONFLICT (route_key, bucket_hash, window_start)
     DO UPDATE SET hits = api_rate_limits.hits + 1
     RETURNING hits`,
    [routeKey, bucketHash, windowStart],
  )
  if (Math.random() < 0.01) {
    void db.query("DELETE FROM api_rate_limits WHERE window_start < now() - interval '1 day'").catch(() => {})
  }
  if (Number(result.rows[0]?.hits) > limit) {
    reply.header("Retry-After", String(windowSeconds))
    reply.code(429).send({ error: "Too many requests. Please try again shortly." })
    return false
  }
  return true
}

export function parseSessionToken(request: FastifyRequest) {
  return readCookie(request, SESSION_COOKIE)
}

export const sessionTtlSeconds = SESSION_TTL_SECONDS
