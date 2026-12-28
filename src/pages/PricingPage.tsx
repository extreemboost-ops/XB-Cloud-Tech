import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Check, MessageCircle } from "lucide-react"
import { PRODUCTS_DATA } from "../data/products"
import { siteConfig } from "../data/siteConfig"
import { annualPrice } from "../data/pricing"

const formatPKR = (amount: number) => `Rs ${amount.toLocaleString("en-PK")}`

const PricingPage = () => {
  const [annual, setAnnual] = useState(false)
  const { pricing, contact } = siteConfig
  const getPrice = (monthlyPrice: number) =>
    annual ? annualPrice(monthlyPrice) : monthlyPrice
  const period = annual ? "year" : pricing.billingPeriod
  const freeMonths = pricing.annualMonthsCovered - pricing.annualMonthsCharged
  const whatsappHref = (message: string) =>
    `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`

  return (
    <main className="min-h-screen bg-light-base font-sans text-neutral-900">
      <header className="bg-dark-base text-white py-20 px-6">
        <div className="container-custom max-w-5xl text-center">
          <p className="text-sm uppercase tracking-widest text-secondary font-bold mb-4">Storex ERP pricing</p>
          <h1 className="text-h1 mb-6">A clear package for your retail operation.</h1>
          <p className="text-body-lg text-neutral-300 max-w-3xl mx-auto">
            Choose a Storex package by branch, users and counters. Data migration, staff training and go-live setup are available as a one-time service.
          </p>
          <div className="mt-8 inline-flex rounded-xl border border-white/15 bg-white/5 p-1" role="group" aria-label="Billing period">
            <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)} className={`rounded-lg px-5 py-2.5 text-sm font-semibold ${!annual ? "bg-white text-neutral-900" : "text-neutral-300 hover:text-white"}`}>Monthly</button>
            <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)} className={`rounded-lg px-5 py-2.5 text-sm font-semibold ${annual ? "bg-white text-neutral-900" : "text-neutral-300 hover:text-white"}`}>Annual · {freeMonths} months free</button>
          </div>
          <p className="mt-3 text-sm text-neutral-400">Annual plan billing: pay for {pricing.annualMonthsCharged} months and get {pricing.annualMonthsCovered} months of service.</p>
        </div>
      </header>

      <section className="py-14 px-6" aria-labelledby="storex-packages-title">
        <div className="container-custom max-w-6xl">
          <div className="mx-auto mb-9 max-w-2xl text-center">
            <h2 id="storex-packages-title" className="text-h2">Storex ERP packages</h2>
            <p className="mt-3 text-neutral-600">{pricing.trialDays}-day free trial, no card required.</p>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {pricing.packages.map((plan) => {
              const quoteOnly = plan.availability === "custom-quote"
              const message = `Hello XB Cloud Tech, I would like to discuss ${plan.name} for Storex ERP.`
              return (
                <article key={plan.id} className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm ${plan.id === "business" ? "border-primary ring-1 ring-primary/20" : "border-neutral-200"}`}>
                  {plan.badge && <span className="absolute -top-3 left-5 rounded-full bg-primary px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">{plan.badge}</span>}
                  <h3 className="text-xl font-bold">{plan.name}</h3>
                  <p className="mt-1 text-sm text-neutral-500">{plan.branchLimit} · {plan.userLimit}{plan.counterLimit ? ` · ${plan.counterLimit}` : ""}</p>
                  {quoteOnly ? (
                    <p className="mt-6 text-2xl font-extrabold">Custom quote</p>
                  ) : (
                    <div className="mt-6">
                      <p className="text-3xl font-extrabold">{formatPKR(getPrice(plan.monthlyPrice))}<span className="ml-1 text-sm font-medium text-neutral-500">/{period}</span></p>
                      {annual && <p className="mt-1 text-xs text-neutral-500">Billed annually · {freeMonths} months free</p>}
                    </div>
                  )}
                  {annual && pricing.setupFeeWaivedOnAnnual.some((id) => id === plan.id) && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">One-time setup fee waived with annual billing.</p>}
                  <ul className="mt-6 flex-1 space-y-3 text-sm text-neutral-700">
                    {plan.features.map((feature) => <li key={feature} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{feature}</span></li>)}
                  </ul>
                  <div className="mt-7 grid gap-2">
                    <Link to={`/contact?product=storex-erp&package=${plan.id}&intent=pricing`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white hover:bg-primary/90">
                      {quoteOnly ? "Request a custom quote" : `Choose ${plan.name}`} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a href={whatsappHref(message)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">
                      <MessageCircle className="h-4 w-4" /> Discuss {plan.name} on WhatsApp
                    </a>
                  </div>
                </article>
              )
            })}
          </div>
          <p className="mt-5 text-center text-xs text-neutral-500">Multi-branch stock transfers and consolidated reports are not yet verified in a live tenant, so Multi-Branch is currently quoted by scope.</p>
        </div>
      </section>

      <section className="border-y border-neutral-200 bg-white px-6 py-14" aria-labelledby="addons-title">
        <div className="container-custom max-w-6xl">
          <h2 id="addons-title" className="text-h2 text-center">Optional add-ons</h2>
          <p className="mt-2 text-center text-sm text-neutral-600">{annual ? `Annual amounts below are ${pricing.annualMonthsCharged} times the monthly rate.` : `Monthly rates; annual billing charges ${pricing.annualMonthsCharged} months for ${pricing.annualMonthsCovered} months of service.`}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pricing.addOns.map((addon) => <div key={addon.id} className="rounded-xl border border-neutral-200 bg-light-base p-5"><h3 className="font-bold">{addon.name}</h3>{addon.detail && <p className="mt-1 text-xs leading-5 text-neutral-600">{addon.detail}</p>}<p className="mt-4 text-lg font-extrabold">{formatPKR(getPrice(addon.monthlyPrice))}<span className="ml-1 text-xs font-medium text-neutral-500">/{period}</span></p></div>)}
          </div>
          <div className="mt-6 rounded-xl bg-neutral-50 p-5 text-sm text-neutral-700">
            <strong>One-time setup: {formatPKR(pricing.setupFee)}</strong> — data migration from Excel or older software, staff training and go-live. Setup is waived for annual Business and Multi-Branch packages.
          </div>
          <p className="mt-4 text-center text-xs text-neutral-500">Taxes, accepted payment methods and support hours are confirmed in your quote. No FBR integration or offline billing claim is made here.</p>
        </div>
      </section>

      <section className="px-6 py-14" aria-labelledby="total-cost-title">
        <div className="container-custom max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="total-cost-title" className="text-h2">Compare the full rollout cost</h2>
            <p className="mt-3 text-sm leading-6 text-neutral-600">A useful software comparison includes the setup and workflows your team needs, alongside the recurring package price.</p>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Monthly package", "Compare branch, user and counter limits."],
              ["Data migration", "Confirm the source files and records included in setup."],
              ["Training and go-live", "Include staff onboarding and rollout scope in the quote."],
              ["Workflow fit", "Review inventory, khata, expiry, analytics and reporting needs."],
            ].map(([title, detail]) => <article key={title} className="rounded-xl border border-neutral-200 bg-white p-5"><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-neutral-600">{detail}</p></article>)}
          </div>
        </div>
      </section>

      <section className="px-6 py-14">
        <div className="container-custom max-w-6xl">
          <h2 className="text-h2 text-center">Other products</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-neutral-600">These products have different rollout scopes. We will confirm their package and implementation price in a tailored quote; Storex prices are not applied to them.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.values(PRODUCTS_DATA).filter((product) => product.slug !== "storex-erp").map((product) => <article key={product.slug} className="rounded-2xl border border-neutral-200 bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-primary">{product.category}</p><h3 className="mt-2 text-lg font-bold">{product.name}</h3><p className="mt-2 text-sm leading-6 text-neutral-600">{product.tagline}</p><p className="mt-3 text-xs text-neutral-500">Quote depends on modules, branches, users, rollout and data migration.</p><Link to={`/contact?product=${encodeURIComponent(product.slug)}&intent=pricing`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">Request a quote <ArrowRight className="h-4 w-4" /></Link></article>)}
          </div>
        </div>
      </section>
    </main>
  )
}

export default PricingPage
