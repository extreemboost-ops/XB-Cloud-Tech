import type { FastifyInstance } from "fastify"
import { db } from "../db.js"

export async function registerHealthRoutes(app: FastifyInstance) {
  app.get("/healthz", async () => ({ status: "ok" }))
  app.get("/readyz", async (_request, reply) => {
    try {
      await db.query("SELECT 1")
      return { status: "ready" }
    } catch {
      return reply.code(503).send({ status: "unavailable" })
    }
  })
}
