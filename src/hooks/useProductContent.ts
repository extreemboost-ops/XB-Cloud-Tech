import { useState, useEffect, useMemo } from "react"
import { PRODUCTS_DATA, ProductData } from "../data/products"
import { adminCmsStore } from "../services/adminCmsStore"
import { CMSProduct, CMSProductScreenshot } from "../types/adminCms"
import { ScreenshotSlot } from "../components/ProductScreenshotFrame"
import { apiRequest } from "../services/apiClient"

export interface ResolvedProductContent {
  product: ProductData
  cmsProduct?: CMSProduct
  isCustomized: boolean
  getSlotOverride: (
    slotNumber: 1 | 2 | 3 | 4,
    fallback: ScreenshotSlot,
  ) => ScreenshotSlot
}

export function useProductContent(slug: string): ResolvedProductContent {
  const [cmsProduct, setCmsProduct] = useState<CMSProduct | undefined>(() =>
    adminCmsStore.getProductBySlug(slug),
  )

  useEffect(() => {
    let active = true
    const update = () => {
      setCmsProduct(adminCmsStore.getProductBySlug(slug))
    }
    const unsubscribe = adminCmsStore.subscribe(update)
    apiRequest<{ item: { slug: string; title: string; published_content: { content?: CMSProduct } } }>(
      `/api/public/content/products/${encodeURIComponent(slug)}`,
    ).then(({ item }) => {
      if (!active || !item.published_content?.content) return
      setCmsProduct({ ...item.published_content.content, id: item.slug, slug: item.slug, name: item.title, status: "published" })
    }).catch(() => {
      // Static product data remains available when the API has no published override.
    })
    return () => { active = false; unsubscribe() }
  }, [slug])

  const staticProduct = PRODUCTS_DATA[slug] || PRODUCTS_DATA["storex-erp"]

  // Merge static product with CMS overrides if available
  const mergedProduct = useMemo<ProductData>(() => {
    if (!cmsProduct) return staticProduct

    return {
      ...staticProduct,
      name: cmsProduct.name || staticProduct.name,
      tagline: cmsProduct.heroSubheadline || staticProduct.tagline,
      heroSubhead: cmsProduct.description || staticProduct.heroSubhead,
      category: cmsProduct.category || staticProduct.category,
      color: cmsProduct.accentColor || staticProduct.color,
      screenshots: staticProduct.screenshots?.map((fallback, index) => {
        const slotNumber = Number(fallback.slotNumber) as 1 | 2 | 3 | 4
        const override = cmsProduct.screenshots?.find(
          (screenshot) => screenshot.slotNumber === slotNumber,
        )
        return override?.image
          ? {
              ...fallback,
              src: override.image,
              title: override.title || fallback.title,
              caption: override.caption || fallback.caption,
              dimensions: override.recommendedResolution || fallback.dimensions,
            }
          : fallback
      }),
    }
  }, [staticProduct, cmsProduct])

  const getSlotOverride = (
    slotNumber: 1 | 2 | 3 | 4,
    fallback: ScreenshotSlot,
  ): ScreenshotSlot => {
    if (!cmsProduct || !cmsProduct.screenshots) return fallback

    const cmsScreenshot: CMSProductScreenshot | undefined =
      cmsProduct.screenshots.find((s) => s.slotNumber === slotNumber)

    if (!cmsScreenshot || !cmsScreenshot.image) {
      return fallback
    }

    return {
      ...fallback,
      src: cmsScreenshot.image,
      title: cmsScreenshot.title || fallback.title,
      caption: cmsScreenshot.caption || fallback.caption,
      dimensions: cmsScreenshot.recommendedResolution || fallback.dimensions,
    }
  }

  return {
    product: mergedProduct,
    cmsProduct,
    isCustomized: Boolean(cmsProduct && cmsProduct.status === "published"),
    getSlotOverride,
  }
}
