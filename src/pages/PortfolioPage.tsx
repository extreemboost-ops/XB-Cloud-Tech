import { Link, Navigate } from "react-router-dom"
import { ArrowRight, BriefcaseBusiness } from "lucide-react"
import { siteConfig } from "../data/siteConfig"

export default function PortfolioPage() {
  return (
    <main className="min-h-screen bg-light-base font-sans text-neutral-900">
      <header className="bg-dark-base text-white py-24">
        <div className="container-custom max-w-5xl text-center">
          <p className="text-sm uppercase tracking-widest text-secondary font-bold mb-4">Our work</p>
          <h1 className="text-h1 mb-6">ERP products and custom software</h1>
          <p className="text-body-lg text-neutral-300 max-w-3xl mx-auto">We are preparing customer case studies for publication. In the meantime, explore the product workflows and capabilities available in our ERP systems.</p>
        </div>
      </header>
      <section className="py-16">
        <div className="container-custom max-w-4xl">
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 md:p-12 text-center shadow-sm">
            <BriefcaseBusiness className="w-10 h-10 text-primary mx-auto mb-5" />
            <h2 className="text-2xl font-bold mb-3">Customer stories are being prepared</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">We will publish client names, project details, and outcomes after those details are approved for public use.</p>
          </div>
          <div className="mt-8 rounded-2xl bg-dark-base p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
            <div><p className="text-3xl font-bold">{siteConfig.metrics.deployments}+</p><p className="text-neutral-400 mt-1">Owner-confirmed deployments</p></div>
            <Link to="/products" className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold">Explore products <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export function PortfolioDetailPage() {
  return <Navigate to="/portfolio" replace />
}
