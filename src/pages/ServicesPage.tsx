import { Link } from "react-router-dom"
import { ArrowRight, Workflow, Code2, Boxes, RefreshCw, BrainCircuit, PlugZap } from "lucide-react"

const offerings = [
  { title: "Custom software development", desc: "Purpose-built web applications and business systems based on your workflows.", path: "/services/custom-software-development", icon: Code2 },
  { title: "ERP development", desc: "ERP products and tailored modules for business operations, records, and reporting.", path: "/services/enterprise-erp", icon: Boxes },
  { title: "SaaS development", desc: "Plan and build software products with the features and roles your service requires.", path: "/services/saas-development", icon: Workflow },
  { title: "Business process automation", desc: "Connect repetitive tasks and system steps into clearer workflows.", path: "/services/business-process-automation", icon: RefreshCw },
  { title: "AI integration", desc: "Assess and integrate AI capabilities where they support a defined business use case.", path: "/services/ai-integration", icon: BrainCircuit },
  { title: "API and system integration", desc: "Connect existing systems and data flows through documented interfaces.", path: "/services/api-system-integration", icon: PlugZap },
]

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-light-base font-sans text-neutral-900">
      <header className="bg-dark-base text-white py-24">
        <div className="container-custom max-w-5xl text-center">
          <p className="text-sm uppercase tracking-widest text-secondary font-bold mb-4">ERP and software services</p>
          <h1 className="text-h1 mb-6">Software engineering for business workflows</h1>
          <p className="text-body-lg text-neutral-300 max-w-3xl mx-auto">Discuss an ERP rollout, custom system, or integration with our team. We will review your requirements and outline a suitable next step.</p>
          <Link to="/contact?intent=custom-software" className="inline-flex items-center gap-2 mt-8 rounded-xl bg-primary px-6 py-3 font-semibold text-white">Discuss your project <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </header>
      <section className="py-16">
        <div className="container-custom max-w-6xl grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {offerings.map(({ title, desc, path, icon: Icon }) => <Link key={path} to={path} className="group rounded-2xl border border-neutral-200 bg-white p-7 hover:border-primary/40 hover:shadow-lg transition-all"><Icon className="w-7 h-7 text-primary mb-5" /><h2 className="font-bold text-xl mb-3">{title}</h2><p className="text-sm leading-6 text-neutral-600">{desc}</p><span className="inline-flex items-center gap-2 text-primary font-semibold mt-5">Explore service <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span></Link>)}
        </div>
      </section>
    </main>
  )
}
