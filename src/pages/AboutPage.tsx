import { Link } from "react-router-dom"
import { ArrowRight, Check, GraduationCap, Pill, ShoppingBag, Factory } from "lucide-react"
import { siteConfig } from "../data/siteConfig"

const AboutPage = () => (
  <main className="min-h-screen bg-light-base font-sans text-neutral-900">
    <header className="bg-dark-base text-white py-24">
      <div className="container-custom max-w-5xl">
        <p className="text-sm uppercase tracking-widest text-secondary font-bold mb-5">About XB Cloud Tech</p>
        <h1 className="text-h1 max-w-4xl mb-6">ERP and custom software built around business operations.</h1>
        <p className="text-body-lg text-neutral-300 max-w-3xl">We build practical systems for teams managing sales, inventory, school administration, pharmacy stock, manufacturing, and instalment workflows.</p>
        <Link to="/products" className="inline-flex items-center gap-2 mt-8 rounded-xl bg-primary px-6 py-3 font-semibold text-white hover:bg-primary/90">Explore ERP products <ArrowRight className="w-4 h-4" /></Link>
      </div>
    </header>

    <section className="py-20 bg-white">
      <div className="container-custom max-w-5xl grid gap-12 md:grid-cols-[1.2fr_.8fr] items-center">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary font-bold mb-3">What we do</p>
          <h2 className="text-h2 mb-5">Software for the work businesses do every day.</h2>
          <p className="text-body text-neutral-600 mb-4">Our ERP products bring day-to-day records and processes into connected workflows. We also develop custom software for requirements that need a purpose-built system.</p>
          <p className="text-body text-neutral-600">The product details focus on operational needs such as offline POS, Khata/Udhar ledgers, weight-based inventory, fee challans, batch and expiry tracking, bills of materials, and instalment recovery.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            [ShoppingBag, "Retail & POS"], [GraduationCap, "Education"],
            [Pill, "Pharmacy"], [Factory, "Manufacturing"],
          ].map(([Icon, label]: any) => <div key={label} className="rounded-2xl border border-neutral-200 bg-light-base p-5"><Icon className="w-6 h-6 text-primary mb-4" /><p className="font-semibold">{label}</p></div>)}
        </div>
      </div>
    </section>

    <section className="py-20 bg-light-base">
      <div className="container-custom max-w-5xl">
        <div className="text-center mb-12"><p className="text-sm uppercase tracking-widest text-primary font-bold mb-3">Our approach</p><h2 className="text-h2">Clear workflows, useful software</h2></div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["Understand the operation", "We start with the process, records, and decisions the system needs to support."],
            ["Configure or build", "Choose a ready ERP product or discuss a custom software requirement with our team."],
            ["Plan the rollout", "Discuss product fit, migration, training, and implementation details before proceeding."],
          ].map(([title, text]) => <article key={title} className="rounded-2xl bg-white border border-neutral-200 p-7"><Check className="w-6 h-6 text-primary mb-5" /><h3 className="font-bold text-lg mb-3">{title}</h3><p className="text-sm leading-6 text-neutral-600">{text}</p></article>)}
        </div>
      </div>
    </section>

    <section className="py-16 bg-dark-base text-white">
      <div className="container-custom max-w-5xl grid gap-8 md:grid-cols-3 text-center">
        <div><p className="text-4xl font-bold">{siteConfig.metrics.yearsInBusiness}</p><p className="text-neutral-400 mt-2">Years in business</p></div>
        <div><p className="text-4xl font-bold">{siteConfig.metrics.deployments}+</p><p className="text-neutral-400 mt-2">Deployments</p></div>
        <div><p className="text-4xl font-bold">{siteConfig.metrics.teamSize}</p><p className="text-neutral-400 mt-2">Team members</p></div>
      </div>
    </section>

    <section className="py-20 bg-white">
      <div className="container-custom max-w-5xl rounded-3xl bg-primary p-10 md:p-14 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div><p className="text-sm uppercase tracking-widest text-white/75 font-bold mb-3">Talk to our team</p><h2 className="text-3xl font-bold">Have an ERP or software requirement?</h2></div>
        <Link to="/contact?intent=request-demo" className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-primary">Request a demo <ArrowRight className="w-4 h-4" /></Link>
      </div>
    </section>
  </main>
)

export default AboutPage
