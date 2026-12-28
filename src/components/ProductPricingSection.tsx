import { ArrowRight, MessageCircle } from "lucide-react"
import { Link } from "react-router-dom"
import { ProductData } from "../data/products"
import { siteConfig } from "../data/siteConfig"

export default function ProductPricingSection({ product }: { product: ProductData }) {
  const plans = product.slug === "storex-erp" ? siteConfig.pricing.packages : []
  const startingPrice = plans.length > 0 ? Math.min(...plans.map((plan) => plan.monthlyPrice)) : null
  const whatsapp = (message: string) =>
    `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(message)}`

  return (
    <section className="border-b border-neutral-200 bg-white px-6 py-14" aria-labelledby={`${product.slug}-pricing-title`}>
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">Pricing and rollout</p>
            <h2 id={`${product.slug}-pricing-title`} className="mt-2 text-2xl font-bold text-neutral-900">{startingPrice !== null ? `${product.name} packages start at ${siteConfig.pricing.currencyDisplay} ${startingPrice.toLocaleString("en-PK")}/${siteConfig.pricing.billingPeriod}.` : `Get a quote for ${product.name}.`}</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">Your quote depends on the modules, branch and user count, data migration, training and rollout scope. No unverified support, tax or payment terms are assumed.</p>
          </div>
          <a href={whatsapp(`Hello XB Cloud Tech, I would like to discuss ${product.name} pricing.`)} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-5 py-3 text-sm font-bold text-neutral-800 hover:bg-neutral-50">
            <MessageCircle className="h-4 w-4" /> WhatsApp about this product
          </a>
        </div>
        {plans.length > 0 && <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {plans.map((plan) => <div key={plan.id} className="rounded-xl border border-neutral-200 bg-light-base p-4">
            <h3 className="font-bold">{plan.name}</h3>
            <p className="mt-1 text-xs text-neutral-600">{plan.availability === "custom-quote" ? "Custom quote until live multi-branch workflows are verified." : `${plan.branchLimit} · ${plan.userLimit}`}</p>
            <Link to={`/contact?product=${product.slug}&package=${plan.id}&intent=pricing`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary">{plan.availability === "custom-quote" ? "Request custom quote" : "Choose package"}<ArrowRight className="h-4 w-4" /></Link>
            <a href={whatsapp(`Hello XB Cloud Tech, I would like to discuss the ${plan.name} package for ${product.name}.`)} target="_blank" rel="noreferrer" className="mt-2 block text-xs font-semibold text-neutral-600 hover:text-primary">Ask on WhatsApp</a>
          </div>)}
        </div>}
      </div>
    </section>
  )
}
