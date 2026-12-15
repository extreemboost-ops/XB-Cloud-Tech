import "fastify"

declare module "fastify" {
  interface FastifyRequest {
    admin?: {
      id: string
      name: string
      email: string
      role: "super_admin" | "admin" | "editor" | "marketing" | "viewer"
      status: "active" | "suspended"
      createdAt: string
      lastLogin: string | null
      expiresAt: string
      csrfToken: string
    }
    sessionTokenHash?: string
  }
}
