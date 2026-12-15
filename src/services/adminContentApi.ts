import { apiRequest } from "./apiClient"

export type AdminContentType = "pages" | "products" | "campaigns" | "blog"

export interface AdminContentRecord {
  id: string
  slug: string
  title: string
  route?: string
  category?: string | null
  excerpt?: string | null
  status: "draft" | "published" | "archived"
  draft_content: { title?: string; route?: string; content?: Record<string, unknown> }
  published_content: { title?: string; route?: string; content?: Record<string, unknown> } | null
  version: number
  published_at: string | null
  updated_at: string
}

export async function loadAdminContent(type: AdminContentType) {
  const response = await apiRequest<{ items: AdminContentRecord[] }>(`/api/admin/content/${type}`)
  return response.items
}
