import type { FastifyRequest, preHandlerHookHandler } from "fastify"

export type AdminPermission =
  | "manageUsers"
  | "manageDesignTokens"
  | "publishContent"
  | "manageProducts"
  | "managePages"
  | "manageLandingPages"
  | "manageBlog"
  | "manageMedia"
  | "manageNavigation"
  | "manageSEO"
  | "viewSubmissions"
  | "manageSettings"

type Role = NonNullable<FastifyRequest["admin"]>["role"]

export const ROLE_PERMISSIONS: Record<Role, readonly AdminPermission[]> = {
  super_admin: ["manageUsers", "manageDesignTokens", "publishContent", "manageProducts", "managePages", "manageLandingPages", "manageBlog", "manageMedia", "manageNavigation", "manageSEO", "viewSubmissions", "manageSettings"],
  admin: ["manageDesignTokens", "publishContent", "manageProducts", "managePages", "manageLandingPages", "manageBlog", "manageMedia", "manageNavigation", "manageSEO", "viewSubmissions", "manageSettings"],
  editor: ["manageProducts", "managePages", "manageBlog", "manageMedia", "manageSEO"],
  marketing: ["manageLandingPages", "manageBlog", "manageMedia", "manageSEO", "viewSubmissions"],
  viewer: [],
}

export function hasPermission(role: Role, permission: AdminPermission) {
  return ROLE_PERMISSIONS[role].includes(permission)
}

export function requirePermission(permission: AdminPermission): preHandlerHookHandler {
  return async (request, reply) => {
    if (!request.admin) {
      return reply.code(401).send({ error: "Authentication required." })
    }
    if (!hasPermission(request.admin.role, permission)) {
      return reply.code(403).send({ error: "You do not have permission to perform this action." })
    }
  }
}
