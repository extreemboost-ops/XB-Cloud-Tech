import Fastify from "fastify"
import { db } from "./db.js"
import { registerAuthRoutes } from "./routes/auth.js"
import { registerHealthRoutes } from "./routes/health.js"
import { registerLeadRoutes } from "./routes/leads.js"
import { registerMediaRoutes } from "./routes/media.js"
import { registerUserRoutes } from "./routes/users.js"
import { registerContentRoutes } from "./routes/content.js"
import { registerActivityRoutes } from "./routes/activity.js"

const trustRenderProxy = (_address: string, hop: number) => hop === 0
const app = Fastify({ logger: true, trustProxy: trustRenderProxy, bodyLimit: 64 * 1024 })
const port = Number(process.env.PORT ?? 10000)
const allowedOrigins = new Set(
  (process.env.FRONTEND_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
)

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error("SESSION_SECRET must contain at least 32 characters.")
}

if (process.env.NODE_ENV === "production") {
  const appUrl = process.env.PUBLIC_APP_URL
  if (appUrl) {
    const parsed = new URL(appUrl)
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
      throw new Error("PUBLIC_APP_URL must be an HTTPS origin in production.")
    }
  }
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port number.")
}

app.addHook("onRequest", async (request, reply) => {
  const origin = request.headers.origin
  if (origin) {
    if (!allowedOrigins.has(origin)) {
      return reply.code(403).send({ error: "Origin is not allowed." })
    }
    reply.header("Access-Control-Allow-Origin", origin)
    reply.header("Access-Control-Allow-Credentials", "true")
    reply.header("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS")
    reply.header("Access-Control-Allow-Headers", "Content-Type,X-CSRF-Token")
    reply.header("Vary", "Origin")
  }

  if (request.method === "OPTIONS") return reply.code(204).send()

  if (
    ["POST", "PUT", "PATCH", "DELETE"].includes(request.method) &&
    (request.url.startsWith("/api/admin/") ||
      request.url.startsWith("/api/auth/") ||
      request.url === "/api/media/signature") &&
    (!origin || !allowedOrigins.has(origin))
  ) {
    return reply.code(403).send({ error: "A valid website origin is required." })
  }
})

await registerHealthRoutes(app)
await registerAuthRoutes(app)
await registerUserRoutes(app)
await registerContentRoutes(app)
await registerActivityRoutes(app)
await registerLeadRoutes(app)
await registerMediaRoutes(app)

app.addHook("onSend", async (_request, reply, payload) => {
  reply.header("X-Content-Type-Options", "nosniff")
  reply.header("Referrer-Policy", "strict-origin-when-cross-origin")
  reply.header("X-Frame-Options", "DENY")
  reply.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
  if (process.env.NODE_ENV === "production") {
    reply.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
  }
  return payload
})

app.addHook("onClose", async () => {
  await db.end()
})

try {
  await app.listen({ host: "0.0.0.0", port })
} catch (error) {
  app.log.error(error)
  process.exit(1)
}
