import { useParams, Link } from "react-router-dom"
import { useEffect, useState } from "react"
import CampaignLandingTemplate from "../../components/CampaignLandingTemplate"
import { CAMPAIGNS_DATA, CampaignData } from "../../data/campaigns"
import { AlertTriangle, ArrowRight } from "lucide-react"
import { apiRequest } from "../../services/apiClient"

export default function CampaignRouter() {
  const { slug } = useParams<{ slug: string }>()

  // Map legacy/alternative campaign slugs
  const resolvedSlug =
    slug === "custom-erp-development" ? "custom-enterprise-software" : slug

  const [campaign, setCampaign] = useState<CampaignData | undefined>(() =>
    resolvedSlug ? CAMPAIGNS_DATA[resolvedSlug] : undefined,
  )

  useEffect(() => {
    if (!resolvedSlug) return
    let active = true
    apiRequest<{ item: { title: string; published_content: { content?: Record<string, unknown> } } }>(
      `/api/public/content/campaigns/${encodeURIComponent(resolvedSlug)}`,
    ).then(({ item }) => {
      if (!active) return
      const cms = item.published_content?.content
      if (!cms) return
      const fallback = CAMPAIGNS_DATA[resolvedSlug]
      const productSlug = typeof cms.productSlug === "string" ? cms.productSlug : "storex-erp"
      const simulatorType: CampaignData["simulatorType"] = productSlug.includes("purchoon") ? "purchoon" : productSlug.includes("cambridge") ? "cambridge" : productSlug.includes("pharmacy") ? "pharmacy" : productSlug.includes("industrial") ? "industrial" : productSlug.includes("qistmarket") ? "custom" : "storex"
      setCampaign({
        ...(fallback || {
          id: resolvedSlug, slug: resolvedSlug, name: item.title, targetAudience: "Business owners and operations teams",
          heroHeadline: item.title, heroSubhead: "Explore the solution built for your operation.", primaryCta: "Request a Demo",
          benefits: [], productBadge: "Enterprise Solution", color: "text-blue-500", simulatorType,
          problemSection: { title: "Operational Challenges", desc: "", problems: [] },
          solutionSection: { title: "How We Help", desc: "", features: [] }, objectionFaqs: [],
          whatsappNumber: "", whatsappPreFill: `I am interested in ${item.title}.`,
        }),
        name: typeof cms.title === "string" ? cms.title : item.title,
        heroHeadline: typeof cms.headline === "string" ? cms.headline : fallback?.heroHeadline || item.title,
        heroSubhead: typeof cms.subheadline === "string" ? cms.subheadline : fallback?.heroSubhead || "",
        primaryCta: typeof cms.primaryCtaText === "string" ? cms.primaryCtaText : fallback?.primaryCta || "Request a Demo",
        benefits: Array.isArray(cms.benefits) ? cms.benefits.filter((benefit): benefit is string => typeof benefit === "string") : fallback?.benefits || [],
        productBadge: typeof cms.badge === "string" ? cms.badge : fallback?.productBadge || "Enterprise Solution",
        whatsappNumber: typeof cms.whatsappNumber === "string" ? cms.whatsappNumber : fallback?.whatsappNumber || "",
        simulatorType,
      })
    }).catch(() => { /* Static campaign data remains the fallback. */ })
    return () => { active = false }
  }, [resolvedSlug])

  if (!campaign) {
    return (
      <div className="min-h-screen bg-dark-base text-white flex flex-col items-center justify-center text-center px-6 py-20">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 mb-6">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-3">
          Campaign Landing Page Not Found
        </h1>
        <p className="text-neutral-400 max-w-md mb-8 text-sm">
          The requested campaign offer may have concluded. Explore our verified
          software platforms and operational products.
        </p>
        <Link
          to="/products"
          className="px-6 py-3 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center gap-2"
        >
          View All Products <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  return <CampaignLandingTemplate campaign={campaign} />
}
