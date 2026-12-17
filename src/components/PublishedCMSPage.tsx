import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import type { ReactNode } from "react"
import { apiRequest } from "../services/apiClient"
import type { PageSEO, PageSection } from "../types/adminCms"

interface PublishedPage {
  slug: string
  title: string
  route: string
  published_content?: { content?: { sections?: PageSection[]; seo?: PageSEO } } | null
  draft_content?: { content?: { sections?: PageSection[]; seo?: PageSEO } }
  version?: number
}

function text(value: unknown, fallback = "") {
  return typeof value === "string" || typeof value === "number" ? String(value) : fallback
}

function strings(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []
}

function records(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null && !Array.isArray(item)) : []
}

function Section({ section }: { section: PageSection }) {
  if (!section.visible) return null
  const content = section.content || {}
  const heading = text(content.headline || content.title, section.title)
  const description = text(content.subheadline || content.description || content.body)
  const sectionStyle = {
    backgroundColor: section.styles?.bgColor,
    color: section.styles?.textColor,
  }
  const sectionClass = "mx-auto w-full max-w-7xl px-6 py-16 md:py-24"

  switch (section.type) {
    case "hero":
    case "cta_banner":
      return <section style={sectionStyle} className="bg-slate-950 text-white"><div className={`${sectionClass} text-center`}>
        {text(content.badge) && <p className="mb-4 text-sm font-bold uppercase tracking-widest text-blue-400">{text(content.badge)}</p>}
        <h1 className="mx-auto max-w-4xl text-4xl font-black tracking-tight md:text-6xl">{heading}</h1>
        {description && <p className="mx-auto mt-6 max-w-3xl text-lg text-slate-300">{description}</p>}
        {text(content.primaryCta) && <Link className="mt-8 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-bold text-white" to={safeInternalPath(content.primaryLink)}>{text(content.primaryCta)}</Link>}
      </div></section>
    case "feature_grid":
    case "benefits_list":
      { const items = Array.isArray(content.features) ? content.features : Array.isArray(content.items) ? content.items : strings(content.benefits).map((title) => ({ title }))
        return <section style={sectionStyle} className={sectionClass}><h2 className="text-3xl font-bold">{heading}</h2>{description && <p className="mt-3 max-w-3xl text-slate-600">{description}</p>}<div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{items.map((item: unknown, index: number) => { const feature = typeof item === "object" && item !== null ? item as Record<string, unknown> : { title: item }; return <article key={index} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="font-bold">{text(feature.title, `Feature ${index + 1}`)}</h3>{text(feature.description || feature.desc) && <p className="mt-2 text-sm leading-6 text-slate-600">{text(feature.description || feature.desc)}</p>}</article> })}</div></section> }
    case "stats_counter":
      { const items = records(content.stats)
        return <section style={sectionStyle} className="bg-slate-50"><div className={sectionClass}><h2 className="text-center text-3xl font-bold">{heading}</h2><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.map((item: Record<string, unknown>, index: number) => <div key={index} className="rounded-2xl bg-white p-6 text-center shadow-sm"><strong className="block text-3xl text-blue-700">{text(item.value)}</strong><span className="mt-2 block text-sm text-slate-600">{text(item.label)}</span></div>)}</div></div></section> }
    case "faq_accordion":
      { const items = records(content.items || content.faqs)
        return <section style={sectionStyle} className={sectionClass}><h2 className="text-3xl font-bold">{heading}</h2><div className="mt-8 space-y-4">{items.map((item: Record<string, unknown>, index: number) => <details key={index} className="rounded-xl border border-slate-200 bg-white p-5"><summary className="cursor-pointer font-semibold">{text(item.question, `Question ${index + 1}`)}</summary><p className="mt-3 text-sm leading-6 text-slate-600">{text(item.answer)}</p></details>)}</div></section> }
    case "media_gallery":
      { const images = Array.isArray(content.images) ? content.images : []
        return <section style={sectionStyle} className={sectionClass}><h2 className="text-3xl font-bold">{heading}</h2><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{images.map((item: unknown, index: number) => { const image = typeof item === "string" ? item : text((item as Record<string, unknown>)?.url); return image.startsWith("https://") || image.startsWith("/") ? <img key={index} src={image} alt={text((item as Record<string, unknown>)?.alt, section.title)} loading="lazy" className="aspect-video w-full rounded-xl object-cover" /> : null })}</div></section> }
    case "rich_text":
      { const paragraphs = strings(content.paragraphs || content.text ? (content.paragraphs || [content.text]) : [])
        return <section style={sectionStyle} className={sectionClass}><h2 className="text-3xl font-bold">{heading}</h2><div className="mt-5 max-w-4xl space-y-4 text-base leading-7 text-slate-700">{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div></section> }
    case "product_showcase":
    case "interactive_demo":
      { const items = records(content.items || content.products || content.features)
        return <section style={sectionStyle} className={sectionClass}><h2 className="text-3xl font-bold">{heading}</h2>{description && <p className="mt-4 max-w-3xl text-slate-600">{description}</p>}<div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{items.map((item, index) => <article key={index} className="rounded-2xl border border-slate-200 bg-white p-6"><h3 className="font-bold">{text(item.title || item.name, `Item ${index + 1}`)}</h3>{text(item.description || item.desc) && <p className="mt-2 text-sm leading-6 text-slate-600">{text(item.description || item.desc)}</p>}</article>)}</div></section> }
    case "pricing_cards":
      { const plans = records(content.plans || content.items || content.pricing)
        return <section style={sectionStyle} className={sectionClass}><h2 className="text-center text-3xl font-bold">{heading}</h2>{description && <p className="mx-auto mt-3 max-w-3xl text-center text-slate-600">{description}</p>}<div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{plans.map((plan, index) => <article key={index} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-xl font-bold">{text(plan.name || plan.title, `Plan ${index + 1}`)}</h3><p className="mt-3 text-3xl font-black text-blue-700">{text(plan.price)}</p><ul className="mt-4 space-y-2">{strings(plan.features).map((feature, featureIndex) => <li key={featureIndex} className="text-sm text-slate-600">• {feature}</li>)}</ul><Link to={safeInternalPath(plan.href)} className="mt-6 inline-flex rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">{text(plan.cta, "Contact us")}</Link></article>)}</div></section> }
    case "testimonials":
      { const quotes = records(content.testimonials || content.items)
        return <section style={sectionStyle} className="bg-slate-50"><div className={sectionClass}><h2 className="text-center text-3xl font-bold">{heading}</h2><div className="mt-8 grid gap-5 md:grid-cols-2">{quotes.map((quote, index) => <figure key={index} className="rounded-2xl bg-white p-6 shadow-sm"><blockquote className="leading-7 text-slate-700">“{text(quote.quote || quote.text)}”</blockquote><figcaption className="mt-4 text-sm font-semibold">{text(quote.author || quote.name)}{text(quote.role) && <span className="font-normal text-slate-500"> · {text(quote.role)}</span>}</figcaption></figure>)}</div></div></section> }
    case "contact_form":
      return <section style={sectionStyle} className={`${sectionClass} text-center`}><h2 className="text-3xl font-bold">{heading}</h2>{description && <p className="mt-4 text-slate-600">{description}</p>}<Link to="/contact" className="mt-7 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-bold text-white">{text(content.buttonText, "Contact our team")}</Link></section>
    default:
      return null
  }
}

export default function PublishedCMSPage({ fallback, previewSlug }: { fallback?: ReactNode; previewSlug?: string }) {
  const location = useLocation()
  const [page, setPage] = useState<PublishedPage | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true
    setPage(null)
    setLoaded(false)
    const endpoint = previewSlug
      ? `/api/admin/content/pages/${encodeURIComponent(previewSlug)}/preview`
      : `/api/public/content/pages?route=${encodeURIComponent(location.pathname)}`
    apiRequest<{ item: PublishedPage }>(endpoint)
      .then(({ item }) => {
        if (active && (previewSlug ? item.slug === previewSlug : item.route === location.pathname)) setPage(item)
      })
      .catch(() => { /* Use the built-in page or the site's not-found view. */ })
      .finally(() => { if (active) setLoaded(true) })
    return () => { active = false }
  }, [location.pathname, previewSlug])

  useEffect(() => {
    const seo = (previewSlug ? page?.draft_content?.content?.seo : page?.published_content?.content?.seo)
    if (!page || !seo) return
    document.title = seo.metaTitle || page.title
    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!description) { description = document.createElement("meta"); description.name = "description"; document.head.append(description) }
    description.content = seo.metaDescription || ""
  }, [page, previewSlug])

  if (!page) return loaded ? <>{fallback ?? <main className="mx-auto max-w-3xl px-6 py-24 text-center"><h1 className="text-4xl font-bold">Page not found</h1><p className="mt-4 text-slate-600">This page is unavailable or has not been published.</p><Link to="/" className="mt-8 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-bold text-white">Go to homepage</Link></main>}</> : <div className="min-h-[50vh]" aria-label="Loading page" />
  const sections = (previewSlug ? page.draft_content?.content?.sections : page.published_content?.content?.sections) || []
  return <>
    {previewSlug && <div className="sticky top-0 z-50 flex items-center justify-between gap-4 bg-amber-300 px-5 py-3 text-sm font-semibold text-amber-950"><span>Draft preview · v{page.version}</span><Link to="/admin/pages" className="rounded-lg bg-amber-950 px-3 py-1.5 text-white">Back to pages</Link></div>}
    <main>{[...sections].sort((a, b) => a.order - b.order).map((section) => <Section key={section.id} section={section} />)}</main>
  </>
}

function safeInternalPath(value: unknown) {
  const path = text(value, "/contact")
  return path.startsWith("/") && !path.startsWith("//") ? path : "/contact"
}
