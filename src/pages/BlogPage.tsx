import { Link, Navigate, useParams } from "react-router-dom"
import { ArrowRight, BookOpen } from "lucide-react"

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-light-base font-sans text-neutral-900">
      <header className="bg-dark-base text-white py-24">
        <div className="container-custom max-w-5xl text-center">
          <p className="text-sm uppercase tracking-widest text-secondary font-bold mb-4">ERP & software insights</p>
          <h1 className="text-h1 mb-6">Practical guidance for business systems</h1>
          <p className="text-body-lg text-neutral-300 max-w-3xl mx-auto">We are preparing useful buyer resources around ERP selection, implementation, and day-to-day workflows.</p>
        </div>
      </header>
      <section className="py-16">
        <div className="container-custom max-w-4xl text-center">
          <div className="rounded-3xl border border-neutral-200 bg-white p-10 md:p-14 shadow-sm">
            <BookOpen className="w-10 h-10 text-primary mx-auto mb-5" />
            <h2 className="text-2xl font-bold mb-3">Guides are in preparation</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">Explore the product pages for current workflow details, or contact the team to discuss a system for your business.</p>
            <Link to="/products" className="inline-flex items-center gap-2 mt-6 rounded-xl bg-primary px-6 py-3 font-semibold text-white">Explore ERP products <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export function BlogPostDetailPage() {
  const { slug } = useParams()
  return <Navigate to={slug ? "/blog" : "/blog"} replace />
}
