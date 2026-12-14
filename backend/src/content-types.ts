export type ContentStatus = "draft" | "published" | "archived"
export type SectionType =
  | "hero"
  | "feature_grid"
  | "stats_counter"
  | "product_showcase"
  | "interactive_demo"
  | "benefits_list"
  | "pricing_cards"
  | "testimonials"
  | "cta_banner"
  | "faq_accordion"
  | "media_gallery"
  | "contact_form"
  | "rich_text"

export interface PageSection {
  id: string
  type: SectionType
  title: string
  order: number
  visible: boolean
  content: Record<string, unknown>
  styles: {
    bgColor?: string
    textColor?: string
    paddingY?: "none" | "small" | "medium" | "large" | "xlarge"
    containerWidth?: "narrow" | "default" | "wide" | "full"
    hasBorderBottom?: boolean
  }
}

export interface PageContent {
  sections: PageSection[]
  seo: {
    metaTitle: string
    metaDescription: string
    canonicalUrl?: string
    ogTitle?: string
    ogDescription?: string
    ogImage?: string
    noIndex?: boolean
    keywords?: string[]
  }
}

export interface ProductContent {
  tagline: string
  description: string
  modules: Array<{ id: string; title: string; description: string; icon?: string }>
  screenshots: Array<{ id: string; src: string; alt: string; caption?: string }>
  faqs: Array<{ question: string; answer: string }>
  seo: PageContent["seo"]
}

export interface CampaignContent {
  headline: string
  subheadline: string
  formId: string
  sections: PageSection[]
  seo: PageContent["seo"]
}

export interface BlogPostContent {
  body: Array<{ type: "paragraph" | "heading" | "image" | "quote"; text?: string; assetId?: string; level?: 2 | 3 }>
  seo: PageContent["seo"]
}

export interface VersionedContent<T> {
  id: string
  slug: string
  status: ContentStatus
  draftContent: T
  publishedContent: T | null
  version: number
  publishedAt: string | null
  updatedAt: string
}
