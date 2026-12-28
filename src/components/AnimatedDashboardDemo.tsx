import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { MessageCircle, Pause, Play, RotateCcw, Search, Sparkles } from "lucide-react"
import "./AnimatedDashboardDemo.css"

type DemoProductId = "storex-erp" | "pharmacy-erp" | "cambridgedesk" | "qistmarket-erp"

type DemoProduct = {
  id: DemoProductId
  name: string
  label: string
  accent: string
  accentSoft: string
  path: string
  headline: string
  description: string
  query: string
  steps: [string, string, string, string, string, string]
  rows: [string, string]
  prices: [number, number]
  rowNotes: [string, string]
  billsToday: number
  dueLabel: string
  dueValue: string
  activity: number[]
  action: string
  report: [string, string]
  chips: [string, string]
}

const PRODUCTS: DemoProduct[] = [
  {
    id: "storex-erp",
    name: "Storex ERP",
    label: "Storex POS",
    accent: "#48D7C0",
    accentSoft: "rgba(72, 215, 192, .14)",
    path: "storex/pos",
    headline: "See a sale move through Storex POS",
    description: "A short, illustrative walkthrough of a retail counter workflow.",
    query: "atta 10kg",
    steps: [
      "Search for an item",
      "Add the first item to the bill",
      "Add another item and review the bill",
      "Complete the sample checkout",
      "See the sample dashboard update",
      "View the illustrative owner report",
    ],
    rows: ["Atta 10kg", "Cheeni 1kg"],
    prices: [1450, 200], rowNotes: ["Retail counter stock", "Retail counter stock"],
    billsToday: 8, dueLabel: "Khata due", dueValue: "Rs 3,200", activity: [34, 48, 40, 63, 52, 78, 66],
    action: "Complete sale",
    report: ["Sample counter report", "Bills  ·  Stock  ·  Khata"],
    chips: ["Counter workflow", "Stock view"],
  },
  {
    id: "pharmacy-erp",
    name: "Pharmacy ERP",
    label: "Pharmacy",
    accent: "#70A9FF",
    accentSoft: "rgba(112, 169, 255, .15)",
    path: "pharmacy/dispensing",
    headline: "Follow a pharmacy dispensing workflow",
    description: "An illustrative medicine search, batch check, and dispense flow.",
    query: "Amoxicillin 500mg",
    steps: [
      "Search medicine by name",
      "Review the listed batch",
      "See an expired batch blocked",
      "Dispense from a valid sample batch",
      "See stock and low-stock indicators update",
      "View the illustrative owner report",
    ],
    rows: ["Paracetamol 500 mg - 10 tablets", "Amoxicillin 500 mg - 10 capsules"],
    prices: [120, 250], rowNotes: ["Batch PCM-24A - Expires 11/2027", "Batch AMX-25B - Expires 08/2027"],
    billsToday: 5, dueLabel: "Supplier due", dueValue: "Rs 8,450", activity: [22, 36, 29, 52, 44, 68, 58],
    action: "Dispense medicine",
    report: ["Sample pharmacy report", "Sales  ·  Expiry alerts"],
    chips: ["Batch workflow", "Stock view"],
  },
  {
    id: "cambridgedesk",
    name: "CambridgeDesk",
    label: "CambridgeDesk",
    accent: "#B694FF",
    accentSoft: "rgba(182, 148, 255, .15)",
    path: "cambridgedesk/fees",
    headline: "Watch a school fee record come together",
    description: "A sample student lookup, fee entry, and receipt workflow.",
    query: "Student / class",
    steps: [
      "Search a sample student or class",
      "Open the sample fee challan",
      "Review the challan amount and due",
      "Generate a sample receipt",
      "See the sample fee dashboard update",
      "View the illustrative owner report",
    ],
    rows: ["Sample student - Class 8", "Fee entry - Current term"],
    prices: [1500, 1000], rowNotes: ["Illustrative fee entry", "Illustrative fee entry"],
    billsToday: 12, dueLabel: "Fees due", dueValue: "Rs 12,500", activity: [28, 46, 62, 42, 75, 58, 84],
    action: "Record fee payment",
    report: ["Sample school report", "Fees collected · Sample"],
    chips: ["Fee workflow", "Sample class view"],
  },
  {
    id: "qistmarket-erp",
    name: "Qistmarket ERP",
    label: "Qistmarket",
    accent: "#F6B85B",
    accentSoft: "rgba(246, 184, 91, .15)",
    path: "qistmarket/accounts",
    headline: "Trace an installment through Qistmarket",
    description: "An illustrative account lookup, payment, and recovery record.",
    query: "Account #S-104",
    steps: [
      "Search a sample customer account",
      "Review the due installment",
      "Enter a sample payment",
      "Generate a sample recovery receipt",
      "See the ledger and remaining balance update",
      "View the illustrative owner report",
    ],
    rows: ["Sample account - S-104", "Installment - Current cycle"],
    prices: [1200, 600], rowNotes: ["Illustrative account", "Illustrative cycle"],
    billsToday: 6, dueLabel: "Remaining balance", dueValue: "Rs 9,800", activity: [19, 31, 48, 38, 56, 72, 61],
    action: "Record installment",
    report: ["Sample recovery report", "Collected · Balance · Sample"],
    chips: ["Installment workflow", "Sample ledger view"],
  },
]

const CURSOR_POSITIONS = [
  [32, 17],
  [44, 54],
  [57, 68],
  [82, 82],
  [78, 27],
  [76, 68],
]

const STEP_BEHAVIOR = [
  { target: "search", action: "type", duration: 1500 },
  { target: "results", action: "select", duration: 1500 },
  { target: "bill", action: "add-item", duration: 1500 },
  { target: "payment", action: "complete", duration: 1500 },
  { target: "dashboard", action: "update", duration: 1500 },
  { target: "owner-report", action: "show-report", duration: 2200 },
] as const

const sampleAmount = (product: DemoProduct) => product.prices.reduce((sum, price) => sum + price, 0)

const formatSampleAmount = (value: number) => `Rs ${value.toLocaleString("en-PK")}`

export default function AnimatedDashboardDemo({
  product = "storex-erp",
}: {
  product?: DemoProductId
}) {
  const [activeId, setActiveId] = useState<DemoProductId>(product)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [isVisible, setIsVisible] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [typedQuery, setTypedQuery] = useState("")
  const [animatedAmount, setAnimatedAmount] = useState(0)
  const [kpiAmount, setKpiAmount] = useState(0)
  const [kpiBills, setKpiBills] = useState(0)
  const rootRef = useRef<HTMLElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const productData = useMemo(
    () => PRODUCTS.find((item) => item.id === activeId) || PRODUCTS[0],
    [activeId],
  )
  const isPlaying = playing && isVisible && pageVisible && !reducedMotion
  const completedSteps = reducedMotion ? 6 : step
  const itemCount = completedSteps < 2 ? 0 : completedSteps < 3 ? 1 : 2
  const hasCompleted = completedSteps >= 4
  const hasKpisUpdated = completedSteps >= 5
  const total = hasCompleted ? formatSampleAmount(animatedAmount) : itemCount === 1 ? formatSampleAmount(productData.prices[0]) : itemCount === 2 ? formatSampleAmount(sampleAmount(productData)) : "Rs 0"
  const cursorPosition = CURSOR_POSITIONS[Math.max(0, Math.min(5, step - 1))]

  useEffect(() => {
    setActiveId(product)
  }, [product])

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedMotion(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const onVisibility = () => setPageVisible(document.visibilityState === "visible")
    onVisibility()
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [])

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    if (!("IntersectionObserver" in window)) {
      setIsVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.18 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (reducedMotion) {
      setStep(6)
      return
    }
    setStep(1)
  }, [activeId, reducedMotion])

  useEffect(() => {
    if (!isPlaying) return
    const delay = STEP_BEHAVIOR[Math.max(0, step - 1)].duration
    const timer = window.setTimeout(
      () => setStep((current) => (current >= 6 ? 1 : current + 1)),
      delay,
    )
    return () => window.clearTimeout(timer)
  }, [isPlaying, step])

  useEffect(() => {
    if (reducedMotion || step !== 1) {
      setTypedQuery(step >= 1 ? productData.query : "")
      return
    }
    if (!isPlaying) return
    setTypedQuery("")
    let length = 0
    const timer = window.setInterval(() => {
      length += 1
      setTypedQuery(productData.query.slice(0, length))
      if (length >= productData.query.length) window.clearInterval(timer)
    }, 65)
    return () => window.clearInterval(timer)
  }, [isPlaying, productData.query, reducedMotion, step])

  useEffect(() => {
    if (!hasCompleted) {
      setAnimatedAmount(0)
      return
    }
    const target = sampleAmount(productData)
    if (reducedMotion) {
      setAnimatedAmount(target)
      return
    }
    let current = 0
    const increment = Math.max(1, Math.ceil(target / 18))
    const timer = window.setInterval(() => {
      current = Math.min(target, current + increment)
      setAnimatedAmount(current)
      if (current >= target) window.clearInterval(timer)
    }, 35)
    return () => window.clearInterval(timer)
  }, [activeId, hasCompleted, productData, reducedMotion])

  useEffect(() => {
    if (!hasKpisUpdated) {
      setKpiAmount(0)
      setKpiBills(0)
      return
    }
    if (reducedMotion) {
      setKpiAmount(sampleAmount(productData))
      setKpiBills(productData.billsToday)
      return
    }
    let amount = 0
    let bills = 0
    const target = sampleAmount(productData)
    const targetBills = productData.billsToday
    const timer = window.setInterval(() => {
      amount = Math.min(target, amount + Math.max(1, Math.ceil(target / 16)))
      bills = Math.min(targetBills, bills + 1)
      setKpiAmount(amount)
      setKpiBills(bills)
      if (amount >= target && bills >= targetBills) window.clearInterval(timer)
    }, 45)
    return () => window.clearInterval(timer)
  }, [activeId, hasKpisUpdated, productData, reducedMotion])

  const updateTilt = useCallback((event: React.PointerEvent<HTMLElement>) => {
    const screen = screenRef.current
    if (!screen || window.matchMedia("(max-width: 767px)").matches || reducedMotion) return
    const rect = screen.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    screen.style.setProperty("--tilt-x", `${(-y * 8).toFixed(2)}deg`)
    screen.style.setProperty("--tilt-y", `${(x * 9).toFixed(2)}deg`)
  }, [reducedMotion])

  const resetTilt = useCallback(() => {
    const screen = screenRef.current
    screen?.style.setProperty("--tilt-x", "0deg")
    screen?.style.setProperty("--tilt-y", "0deg")
  }, [])

  const chooseProduct = (id: DemoProductId) => {
    setActiveId(id)
    setStep(reducedMotion ? 6 : 1)
  }

  const replay = () => {
    setStep(reducedMotion ? 6 : 1)
    setPlaying(true)
  }

  const whatsappText = encodeURIComponent(
    `Hi, I would like to request a ${productData.name} demo.`,
  )

  return (
    <section
      ref={rootRef}
      className={`xb-demo ${isVisible ? "is-visible" : ""}`}
      style={{ "--demo-accent": productData.accent, "--demo-accent-soft": productData.accentSoft } as React.CSSProperties}
      onPointerMove={updateTilt}
      onPointerLeave={resetTilt}
      aria-label={`${productData.name} animated product demo`}
    >
      <div className="xb-demo-copy">
        <div className="xb-demo-eyebrow"><Sparkles size={14} aria-hidden="true" /> BRANDED SOFTWARE DEMO · AUTO-PLAYING SCREEN</div>
        <h2>{productData.headline}</h2>
        <p>{productData.description} Dashboard figures are illustrative sample data.</p>

        <div className="xb-demo-switcher" role="group" aria-label="Choose a product demo">
          {PRODUCTS.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={activeId === item.id}
              onClick={() => chooseProduct(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="xb-demo-controls">
          <button type="button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause demo" : "Play demo"}>
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" onClick={replay} aria-label="Replay demo from step one">
            <RotateCcw size={15} aria-hidden="true" /> Replay
          </button>
          <a href={`https://wa.me/923081445547?text=${whatsappText}`} target="_blank" rel="noreferrer">
            <MessageCircle size={15} aria-hidden="true" /> Request a demo
          </a>
        </div>

        <div className="xb-demo-chips" aria-hidden="true">
          <span>{productData.chips[0]}</span>
          <span>{productData.chips[1]}</span>
        </div>
      </div>

      <div className="xb-demo-visual">
        <div
          ref={screenRef}
          className="xb-browser"
          style={{ "--cursor-x": `${cursorPosition[0]}%`, "--cursor-y": `${cursorPosition[1]}%` } as React.CSSProperties}
          data-step={completedSteps}
          data-product={activeId}
          data-target={STEP_BEHAVIOR[Math.max(0, (completedSteps || 1) - 1)].target}
          data-action={STEP_BEHAVIOR[Math.max(0, (completedSteps || 1) - 1)].action}
          role="img"
          aria-label="Illustrative dashboard preview with sample business data"
        >
          <div className="xb-browser-bar">
            <div className="xb-window-dots" aria-hidden="true"><i /><i /><i /></div>
            <div className="xb-address">app.xbcloudtech.com/{productData.path}</div>
                <span className="xb-live"><i /> DEMO</span>
          </div>

          <div className="xb-dashboard">
            <aside className="xb-sidebar" aria-hidden="true">
              <div className="xb-brand-mark">XB</div>
              <span className="xb-side-active">▦</span><span>▤</span><span>◷</span><span>▧</span>
              <div className="xb-avatar">S</div>
            </aside>

            <div className="xb-main">
              <div className="xb-topline">
                <div><b>{productData.name}</b><small>Branch - Counter 01 - Cashier</small></div>
                <span className="xb-sample-tag">SAMPLE DATA</span>
              </div>

              <div className="xb-search"><Search size={13} aria-hidden="true" /><span>{completedSteps >= 1 ? typedQuery : "Search items, accounts, or records"}</span><i /></div>

              <div className="xb-kpis">
                <div><small>{activeId === "cambridgedesk" ? "Fees today" : activeId === "qistmarket-erp" ? "Collected today" : "Today’s total"}</small><b>{hasKpisUpdated ? formatSampleAmount(kpiAmount) : "Rs 0"}</b></div>
                <div><small>{activeId === "cambridgedesk" ? "Receipts" : "Bills today"}</small><b>{hasKpisUpdated ? String(kpiBills).padStart(2, "0") : "00"}</b></div>
                <div><small>{productData.dueLabel}</small><b>{completedSteps >= 5 ? productData.dueValue : "?"}</b></div>
              </div>

              <div className="xb-workspace">
                <div className="xb-bill">
                  <div className="xb-panel-title"><b>{activeId === "cambridgedesk" ? "Fee record" : activeId === "qistmarket-erp" ? "Account record" : activeId === "pharmacy-erp" ? "Dispense record" : "Current bill"}</b><span>{itemCount} items</span></div>
                  <div className={`xb-line ${itemCount >= 1 ? "is-shown" : ""}`}><span><b>{productData.rows[0]}</b><small>{productData.rowNotes[0]}</small></span><strong>{formatSampleAmount(productData.prices[0])}</strong></div>
                  <div className={`xb-line ${itemCount >= 2 ? "is-shown" : ""}`}><span><b>{productData.rows[1]}</b><small>{productData.rowNotes[1]}</small></span><strong>{formatSampleAmount(productData.prices[1])}</strong></div>
                  {activeId === "pharmacy-erp" && completedSteps === 3 && <div className="xb-warning">Expired batch blocked - no sale recorded</div>}
                  {completedSteps >= 5 && activeId === "pharmacy-erp" && <div className="xb-stock-note">Low-stock sample alert updated</div>}
                  <div className="xb-total"><span>Total <small>Illustrative</small></span><b>{total}</b></div>
                  <button type="button" className={`xb-action ${hasCompleted ? "is-complete" : ""}`}>{hasCompleted ? "✓  Complete" : productData.action}</button>
                </div>

                <div className="xb-side-panel">
                  <div className="xb-panel-title"><b>Activity</b></div>
                  <div className="xb-mini-chart" aria-label="Weekly activity, Monday through Sunday">{productData.activity.map((height, index) => <span key={index}><i style={{ height: `${height}%` }} /><small>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}</small></span>)}</div>
                  <small>{completedSteps >= 5 ? "Weekly activity updated" : "Activity by day"}</small>
                  <div className={`xb-toast ${hasCompleted ? "is-shown" : ""}`} role="status">{activeId === "pharmacy-erp" ? "Expired batch blocked - valid batch dispensed" : activeId === "cambridgedesk" ? "Receipt generated" : "Record saved"}</div>
                </div>
              </div>

              <div className={`xb-report ${completedSteps >= 6 ? "is-shown" : ""}`} aria-hidden="true">
                <span className="xb-report-icon"><MessageCircle size={14} /></span>
                <span><b>{productData.report[0]}</b><small>{activeId === "pharmacy-erp" ? "Expiry alerts ? blocked batch reported" : productData.report[1]}</small></span>
                <i>now</i>
              </div>
              <div className="xb-fake-cursor" aria-hidden="true"><span /></div>
            </div>
          </div>
        </div>

        <div className="xb-caption" aria-live="polite" aria-atomic="true">
          <div className="xb-caption-line"><b>STEP {completedSteps || 1} / 6</b><span>{productData.steps[Math.max(0, (completedSteps || 1) - 1)]}</span></div>
          <div className="xb-progress" aria-hidden="true">{productData.steps.map((_, index) => <i key={index} className={index < (completedSteps || 1) ? "is-complete" : ""} />)}</div>
        </div>
      </div>
    </section>
  )
}
