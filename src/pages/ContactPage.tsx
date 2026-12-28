/* eslint-disable */

import React, { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { apiRequest } from "../services/apiClient"
import { getLeadAttribution } from "../services/leadAttribution"
import { formatBusinessAddress, siteConfig } from "../data/siteConfig"
import { PRODUCTS_DATA } from "../data/products"
import { Link } from "react-router-dom"
import {
  ChevronDown,
  ChevronRight,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  Plus,
  Minus,
  AlertCircle,
  CheckCircle2,
} from "lucide-react"

// --- Contact Page ---

const ContactPage = () => {
  const [searchParams] = useSearchParams()
  const [activeFAQ, setActiveFAQ] = useState<number | null>(0)

  const [formState, setFormState] = useState<"idle" | "submitting" | "success">(
    "idle",
  )
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    service: searchParams.get("product") || "storex-erp",
    package: searchParams.get("package") || "",
    intent: searchParams.get("intent") || "",
    message: "",
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [consent, setConsent] = useState(false)
  const [submitError, setSubmitError] = useState("")

  useEffect(() => {
    const prod = searchParams.get("product")
    const intent = searchParams.get("intent") || ""
    const packageId = searchParams.get("package") || ""
    setFormData((prev) => ({ ...prev, ...(prod ? { service: prod } : {}), package: packageId, intent }))
  }, [searchParams])

  const faqs = [
    {
      q: "How can I request a product demonstration?",
      a: `Send us your requirements using this form, email ${siteConfig.contact.email}, or message us on WhatsApp. Our team will follow up to discuss a suitable time.`,
    },

    {
      q: "How is ERP pricing determined?",
      a: "Pricing depends on the product and rollout requirements. Contact us with your branch, user, and implementation needs for a quote.",
    },

    {
      q: "Can I contact the team by phone or WhatsApp?",
      a: `Yes. Call or message ${siteConfig.contact.phoneDisplay}. Support hours and response times are confirmed with customers directly.`,
    },

    {
      q: "Where is XB Cloud Tech based?",
      a: formatBusinessAddress(),
    },
  ]

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
      ...(e.target.id === "service" ? { package: "" } : {}),
    }))
    if (formErrors[e.target.id]) {
      setFormErrors((prev) => ({ ...prev, [e.target.id]: "" }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Simple validation
    const errors: Record<string, string> = {}
    if (!formData.name) errors.name = "Name is required"
    if (!formData.email) errors.email = "Email is required"
    else if (!/^\S+@\S+\.\S+$/.test(formData.email))
      errors.email = "Invalid email format"
    if (formData.phone && !/^\+?[0-9\s\-\(\)]+$/.test(formData.phone))
      errors.phone = "Invalid phone number"
    if (!formData.message) errors.message = "Message is required"
    if (!consent) errors.consent = "Please agree before sending your inquiry."

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setFormState("submitting")

    setSubmitError("")
    try {
      const attribution = getLeadAttribution(window.location.pathname, window.location.search)
      const selectedProduct = Object.prototype.hasOwnProperty.call(PRODUCTS_DATA, formData.service)
        ? formData.service
        : undefined
      await apiRequest("/api/public/leads", {
        method: "POST",
        body: JSON.stringify({
          formId: "form_contact", name: formData.name, email: formData.email,
          company: formData.company, phone: formData.phone,
          product: selectedProduct,
          package: formData.service === "storex-erp" ? formData.package || undefined : undefined,
          service: formData.service, intent: attribution.intent || formData.intent || undefined,
          message: formData.message, sourcePath: attribution.sourcePath, consent: true,
        }),
      })
      setFormState("success")
      setConsent(false)
      setFormData({
        name: "",
        email: "",
        company: "",
        phone: "",
        service: "sales",
        package: "",
        intent: "",
        message: "",
      })
    } catch (error) {
      setFormState("idle")
      setSubmitError(error instanceof Error ? error.message : "Could not send your inquiry.")
    }
  }

  return (
    <div className="bg-light-base flex flex-col font-sans text-neutral-900 selection:bg-primary/20">
      {/* Header */}
      <header className="bg-dark-base text-white pt-20 pb-40 relative overflow-hidden">
        {/* Subtle Illustration background */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] pointer-events-none opacity-20 -mt-32 -mr-32">
          <svg
            viewBox="0 0 200 200"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            <path
              fill="#0B5FFF"
              d="M47.7,-60.8C61.4,-51.7,71.7,-37.2,77.3,-21.3C82.8,-5.4,83.7,11.8,77.4,26.9C71.1,42,57.7,55,42.4,62.3C27.1,69.5,9.8,70.9,-6.2,68.7C-22.1,66.4,-36.8,60.5,-49.2,50.7C-61.6,40.9,-71.8,27.2,-76.3,11.5C-80.9,-4.1,-79.8,-21.7,-71.3,-35.5C-62.8,-49.3,-47.1,-59.4,-31.6,-66.1C-16.1,-72.7,-0.8,-76.1,15.1,-71.9C31,-67.7,46.3,-55.8,47.7,-60.8Z"
              transform="translate(100 100)"
            />
          </svg>
        </div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>

        <div className="container-custom relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-h1 mb-6 text-white leading-tight">
              Let's discuss your ERP or software requirements.
            </h1>
            <p className="text-body-lg text-neutral-400 mb-0">
              Tell us about your business workflow, the product you are considering, or the custom system you need.
            </p>
          </div>
        </div>
      </header>

      {/* Split Layout Section */}
      <section className="-mt-24 relative z-20 pb-24">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Contact Form */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-8 md:p-12 border border-neutral-200 shadow-xl">
              {formState === "success" ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-20 animate-fade-in">
                  <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center text-success mb-6">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-h2 mb-4">Message Sent!</h3>
                  <p className="text-neutral-500 mb-8 max-w-md">
                    Thank you for reaching out. Your inquiry has been received.
                  </p>
                  <button
                    onClick={() => setFormState("idle")}
                    className="px-6 py-3 bg-neutral-100 text-neutral-900 rounded-lg font-semibold hover:bg-neutral-200 transition-colors"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="text-h3 mb-8">Send us a message</h3>
                  <form className="space-y-6" onSubmit={handleSubmit}>
                    {submitError && <p role="alert" className="text-sm text-rose-600">{submitError}</p>}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="relative">
                        <input
                          type="text"
                          id="name"
                          value={formData.name}
                          onChange={handleChange}
                          className={`peer w-full px-4 pt-6 pb-2 bg-light-base border ${
                            formErrors.name
                              ? "border-rose-500 focus:ring-rose-500"
                              : "border-neutral-200 focus:border-primary focus:ring-primary"
                          } rounded-xl text-neutral-900 focus:outline-none focus:bg-white focus:ring-1 transition-all placeholder-transparent`}
                          placeholder="Jane Doe"
                        />
                        <label
                          htmlFor="name"
                          className={`absolute left-4 top-2 text-xs font-semibold transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:font-normal peer-placeholder-shown:text-neutral-400 peer-focus:top-2 peer-focus:text-xs peer-focus:font-semibold pointer-events-none ${
                            formErrors.name
                              ? "text-rose-500 peer-focus:text-rose-500"
                              : "text-neutral-500 peer-focus:text-primary"
                          }`}
                        >
                          Full Name
                        </label>
                        {formErrors.name && (
                          <span className="text-xs text-rose-500 absolute -bottom-5 left-2">
                            {formErrors.name}
                          </span>
                        )}
                      </div>

                      <div className="relative">
                        <input
                          type="email"
                          id="email"
                          value={formData.email}
                          onChange={handleChange}
                          className={`peer w-full px-4 pt-6 pb-2 bg-light-base border ${
                            formErrors.email
                              ? "border-rose-500 focus:ring-rose-500"
                              : formData.email && !formErrors.email
                                ? "border-success focus:ring-success"
                                : "border-neutral-200 focus:border-primary focus:ring-primary"
                          } rounded-xl text-neutral-900 focus:outline-none focus:bg-white focus:ring-1 transition-all placeholder-transparent ${
                            formData.email && !formErrors.email ? "pr-10" : ""
                          }`}
                          placeholder="jane@company.com"
                        />
                        <label
                          htmlFor="email"
                          className={`absolute left-4 top-2 text-xs font-semibold transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:font-normal peer-placeholder-shown:text-neutral-400 peer-focus:top-2 peer-focus:text-xs peer-focus:font-semibold pointer-events-none ${
                            formErrors.email
                              ? "text-rose-500 peer-focus:text-rose-500"
                              : formData.email && !formErrors.email
                                ? "text-success peer-focus:text-success"
                                : "text-neutral-500 peer-focus:text-primary"
                          }`}
                        >
                          Work Email
                        </label>
                        {formData.email && !formErrors.email && (
                          <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-success pointer-events-none" />
                        )}
                        {formErrors.email && (
                          <span className="text-xs text-rose-500 absolute -bottom-5 left-2">
                            {formErrors.email}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="relative">
                        <input
                          type="text"
                          id="company"
                          value={formData.company}
                          onChange={handleChange}
                          className="peer w-full px-4 pt-6 pb-2 bg-light-base border border-neutral-200 rounded-xl text-neutral-900 focus:outline-none focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder-transparent"
                          placeholder="Acme Corp"
                        />
                        <label
                          htmlFor="company"
                          className="absolute left-4 top-2 text-xs font-semibold text-neutral-500 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:font-normal peer-placeholder-shown:text-neutral-400 peer-focus:top-2 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-primary pointer-events-none"
                        >
                          Company Name (Optional)
                        </label>
                      </div>

                      <div className="relative">
                        <input
                          type="tel"
                          id="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className={`peer w-full px-4 pt-6 pb-2 bg-light-base border ${
                            formErrors.phone
                              ? "border-rose-500 focus:ring-rose-500"
                              : "border-neutral-200 focus:border-primary focus:ring-primary"
                          } rounded-xl text-neutral-900 focus:outline-none focus:bg-white focus:ring-1 transition-all placeholder-transparent ${
                            formErrors.phone ? "pr-10" : ""
                          }`}
                          placeholder="Your phone number"
                        />
                        <label
                          htmlFor="phone"
                          className={`absolute left-4 top-2 text-xs font-semibold transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:font-normal peer-placeholder-shown:text-neutral-400 peer-focus:top-2 peer-focus:text-xs peer-focus:font-semibold pointer-events-none ${
                            formErrors.phone
                              ? "text-rose-500 peer-focus:text-rose-500"
                              : "text-neutral-500 peer-focus:text-primary"
                          }`}
                        >
                          Phone Number
                        </label>
                        {formErrors.phone && (
                          <>
                            <AlertCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-500 pointer-events-none" />
                            <span className="text-xs text-rose-500 absolute -bottom-5 left-2">
                              {formErrors.phone}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="relative pt-2">
                      <select
                        id="service"
                        value={formData.service}
                        onChange={handleChange}
                        className="peer w-full px-4 pt-6 pb-2 bg-light-base border border-neutral-200 rounded-xl text-neutral-900 focus:outline-none focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none font-medium text-sm"
                      >
                        <optgroup label="Software Product Demonstrations">
                          <option value="storex-erp">
                            Demo: Storex ERP (Retail POS & Inventory)
                          </option>
                          <option value="purchoon-erp">
                            Demo: Purchoon ERP (Grocery & Wholesale POS)
                          </option>
                          <option value="cambridgedesk">
                            Demo: CambridgeDesk (School Management)
                          </option>
                          <option value="pharmacy-erp">
                            Demo: Pharmacy ERP (Batch & Expiry POS)
                          </option>
                          <option value="industrial-erp">
                            Demo: Industrial ERP (Manufacturing & BOM)
                          </option>
                          <option value="qistmarket-erp">
                            Demo: Qistmarket ERP (Installment Ledger)
                          </option>
                        </optgroup>
                        <optgroup label="Enterprise Engineering & Services">
                          <option value="custom-software">
                            Custom Software Engineering
                          </option>
                          <option value="enterprise-erp">
                            Custom Enterprise ERP Development
                          </option>
                          <option value="saas-development">
                            SaaS & Web Application Development
                          </option>
                          <option value="automation">
                            Workflow Automation & System Integration
                          </option>
                          <option value="other">
                            General Sales & Consultation
                          </option>
                        </optgroup>
                      </select>
                      <label
                        htmlFor="service"
                        className="absolute left-4 top-4 text-xs font-semibold text-neutral-500 pointer-events-none"
                      >
                        Topic
                      </label>
                      <ChevronDown className="absolute right-4 top-1/2 w-5 h-5 text-neutral-500 pointer-events-none" />
                    </div>

                    {formData.service === "storex-erp" && (
                      <div className="relative">
                        <select
                          id="package"
                          value={formData.package}
                          onChange={handleChange}
                          className="w-full appearance-none rounded-xl border border-neutral-200 bg-light-base px-4 py-4 pr-11 text-sm font-medium text-neutral-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          <option value="">Select a Storex package</option>
                          {siteConfig.pricing.packages.map((plan) => (
                            <option key={plan.id} value={plan.id}>
                              {plan.name}{plan.availability === "custom-quote" ? " — Custom quote" : ` — Rs ${plan.monthlyPrice.toLocaleString("en-PK")}/month`}
                            </option>
                          ))}
                        </select>
                        <label htmlFor="package" className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-semibold uppercase tracking-wide text-neutral-500">Selected package</label>
                        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" />
                      </div>
                    )}

                    <div className="relative">
                      <textarea
                        id="message"
                        rows={4}
                        value={formData.message}
                        onChange={handleChange}
                        className={`peer w-full px-4 pt-6 pb-2 bg-light-base border ${
                          formErrors.message
                            ? "border-rose-500 focus:ring-rose-500"
                            : "border-neutral-200 focus:border-primary focus:ring-primary"
                        } rounded-xl text-neutral-900 focus:outline-none focus:bg-white focus:ring-1 transition-all placeholder-transparent resize-none`}
                        placeholder="How can we help?"
                      ></textarea>
                      <label
                        htmlFor="message"
                        className={`absolute left-4 top-2 text-xs font-semibold transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-4 peer-placeholder-shown:font-normal peer-placeholder-shown:text-neutral-400 peer-focus:top-2 peer-focus:text-xs peer-focus:font-semibold pointer-events-none ${
                          formErrors.message
                            ? "text-rose-500 peer-focus:text-rose-500"
                            : "text-neutral-500 peer-focus:text-primary"
                        }`}
                      >
                        Message
                      </label>
                      {formErrors.message && (
                        <span className="text-xs text-rose-500 absolute -bottom-5 left-2">
                          {formErrors.message}
                        </span>
                      )}
                    </div>

                    <label className="flex items-start gap-2 text-xs text-neutral-600">
                      <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
                      <span>I agree that XB Cloud Tech may use my details to respond to this inquiry. See our <Link to="/privacy" className="text-primary underline">Privacy Policy</Link>.</span>
                    </label>
                    {formErrors.consent && <p className="text-xs text-rose-500">{formErrors.consent}</p>}
                    <button
                      type="submit"
                      disabled={formState === "submitting"}
                      className={`w-full px-6 py-4 bg-primary text-white rounded-xl font-bold text-base transition-all flex items-center justify-center gap-2 ${
                        formState === "submitting"
                          ? "opacity-70 cursor-not-allowed"
                          : "hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 active:scale-95"
                      }`}
                    >
                      {formState === "submitting"
                        ? "Sending..."
                        : "Send Message"}
                      {formState !== "submitting" && (
                        <ArrowRight className="w-5 h-5" />
                      )}
                    </button>

                  </form>
                </>
              )}
            </div>

            {/* Right: Contact Info & Map */}
            <div className="lg:col-span-5 space-y-6 pt-4 lg:pt-10">
              <div className="bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm hover:shadow-md transition-all flex gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-neutral-900 mb-1">Email Us</h4>
                  <p className="text-sm text-neutral-500 mb-2">
                    For general queries, including partnership opportunities.
                  </p>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="text-primary font-semibold hover:underline"
                  >
                    {siteConfig.contact.email}
                  </a>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm hover:shadow-md transition-all flex gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-neutral-900 mb-1">Call Us</h4>
                  <p className="text-sm text-neutral-500 mb-2">
                    Call or message us using the confirmed contact number.
                  </p>
                  <a
                    href={`tel:${siteConfig.contact.phone}`}
                    className="text-primary font-semibold hover:underline"
                  >
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-neutral-200 p-8 shadow-sm hover:shadow-md transition-all flex gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-neutral-900 mb-1">
                    WhatsApp
                  </h4>
                  <a
                    href={`https://wa.me/${siteConfig.contact.whatsappNumber}`}
                    className="text-primary font-semibold hover:underline flex items-center gap-1"
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp us <ChevronRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-y border-neutral-200">
        <div className="container-custom max-w-3xl text-center">
          <MapPin className="w-8 h-8 text-primary mx-auto mb-4" />
          <h2 className="text-h2 mb-4">Our office</h2>
          <p className="text-neutral-600 leading-7">{formatBusinessAddress()}</p>
        </div>
      </section>

      {/* FAQ Mini Section */}
      <section className="py-24 bg-white">
        <div className="container-custom max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-h2 mb-4">Contact FAQs</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-light-base border border-neutral-200 rounded-xl overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => setActiveFAQ(activeFAQ === idx ? null : idx)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between focus:outline-none hover:bg-neutral-100 transition-colors"
                >
                  <span className="font-semibold text-neutral-900 pr-8">
                    {faq.q}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      activeFAQ === idx
                        ? "bg-primary/10 text-primary"
                        : "bg-white border border-neutral-200 text-neutral-500"
                    }`}
                  >
                    {activeFAQ === idx ? (
                      <Minus className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </div>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    activeFAQ === idx
                      ? "max-h-96 opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="px-6 pb-6 pt-0 text-neutral-600 text-sm leading-relaxed border-t border-neutral-200 mt-2 pt-4 bg-white">
                    {faq.a}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default ContactPage
