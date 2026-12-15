import { createHash } from "node:crypto"
import type { FastifyInstance } from "fastify"
import { adminMutationPreHandlers, rateLimit } from "../security.js"
import { requirePermission } from "../permissions.js"

const bodySchema = {
  type: "object",
  additionalProperties: false,
  required: ["folder"],
  properties: { folder: { type: "string", minLength: 1, maxLength: 300 } },
} as const

export async function registerMediaRoutes(app: FastifyInstance) {
  app.post<{ Body: { folder: string } }>(
    "/api/media/signature",
    { schema: { body: bodySchema }, preHandler: [...adminMutationPreHandlers, requirePermission("manageMedia")] },
    async (request, reply) => {
      if (!(await rateLimit(request, reply, "media-signature", 30, 60))) return

      const cloudName = process.env.CLOUDINARY_CLOUD_NAME
      const apiKey = process.env.CLOUDINARY_API_KEY
      const apiSecret = process.env.CLOUDINARY_API_SECRET
      if (!cloudName || !apiKey || !apiSecret) {
        return reply.code(503).send({ error: "Media uploads are not configured." })
      }

      const folder = request.body.folder.trim()
      if (!/^xb_cloud_tech\/[a-z0-9_-]+(?:\/[a-z0-9_-]+){0,4}$/i.test(folder)) {
        return reply.code(400).send({ error: "Invalid media folder." })
      }

      const timestamp = Math.floor(Date.now() / 1000).toString()
      const signature = createHash("sha1")
        .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
        .digest("hex")

      return { cloudName, apiKey, folder, timestamp, signature }
    },
  )
}
