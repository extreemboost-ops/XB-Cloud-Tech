You are working on the existing XB Cloud Tech website project (xbcloudtech.com).
Development is already in progress in this repo. Do NOT rebuild the site from
scratch, do NOT change the tech stack, and do NOT discard existing work.

First, read the file `system-gaps-dev.md` in full. It contains a completed
public-website audit (20 Dec 2026) with prioritized gaps (GAP-01 to GAP-20),
evidence URLs, required fixes, and acceptance criteria.

OWNER-CONFIRMED DECISIONS (20 Dec 2026 — use these exact values, do not ask
again for these; see Section 3 for details and open clarifications):
- D1 Primary business: ERP / custom software is PRIMARY. Cloud hosting is
  secondary or to be removed/demoted. The site must lead with ERP.
- D2 HQ/office: Office 402, Plot 31-C, Street 5, Badar Commercial, DHA
  Phase 5, Karachi 75500, Pakistan. Remove San Francisco/London/Singapore
  hub claims unless the owner separately confirms them.
- D3 Official email: sales@extreemboost.com
- D4 Phone and WhatsApp: 03081445547 (international format +92 308 1445547).
  Use this everywhere; remove all 555 numbers.
- D11 Target customer: businesses that understand ERP/software and are
  literate/ready for a system. Not customers with no awareness of what
  software is. (Exact segment split still to be refined with owner.)
- D5 Scale: 6 years, 200 deployments/clients, team of 10. Replace ALL other
  numbers (500+, 10,000+, 450+, regions, funding claims) with these or remove.
- D7 Case studies: owner said yes to real clients, but no client names were
  provided yet — do NOT publish invented names; ask owner for the list.
- D8 Certifications: owner stated "HIPAA" only. Do NOT publish a HIPAA/
  SOC 2/ISO/GDPR/PCI claim until owner provides evidence; remove other
  certification claims.
- D12 Screenshots: owner said yes, real screenshots are available, but asset
  location was not provided — ask owner where they are; until received,
  remove placeholder slots cleanly.
- D6 ERP pricing: owner stated "$15" starting point. Pricing unit (per
  user/branch/month), implementation fee, and support cost were NOT stated —
  ask owner before publishing a full pricing table; do not invent the rest.
- D9 Trial/money-back/SLA: owner said yes, details NOT stated — ask owner
  for exact terms before publishing; align Terms with whatever is confirmed.
- D10 Support: owner said yes, hours/languages/response time NOT stated —
  ask owner; do not publish invented hours or SLA promises.
- D13 Demo process: via email or WhatsApp (no calendar tool). Label the CTA
  honestly as requesting a demo via email/WhatsApp, with the confirmed
  contact details above.
- D14 Live chat: no existing provider. Owner wants an original/in-house
  chat system built. Until it works end-to-end, remove the dead
  "Start Live Chat" button and any "team is online" claim.

Your job:
1. Inspect the current codebase first. Map each GAP item to the actual files,
   components, routes, and data/config sources that control it. Report this map
   before making large changes.
2. Work in the phase order defined in the file:
   Phase 1 = trust/credibility fixes, Phase 2 = conversion fixes,
   Phase 3 = content/SEO fixes. Complete and verify one phase before starting
   the next, unless I tell you otherwise.
3. Create a single source of truth for business facts (see Section 5 of the
   file): contact email, phone, WhatsApp, address/HQ, support hours, metrics
   (deployments, customers, team size, regions), pricing, trial/SLA terms, and
   social links. Every page, header, footer, and form must read from it.
   No hard-coded duplicates.
4. NEVER invent business facts. Do not fabricate clients, testimonials,
   metrics, certifications (SOC 2, ISO, HIPAA, GDPR, PCI), office locations,
   prices, SLAs, or guarantees. Where a fact is missing or contradictory, use
   the owner-decision placeholders in Section 3, list the question for me, and
   in the meantime REMOVE or HIDE the unverified claim from the public UI
   rather than leaving a false/placeholder claim live.
5. Remove all placeholder/admin content from production UI (e.g. "ADMIN
   PLACEHOLDER", "Set Image", 555 phone numbers, blank image slots). Replace
   with real assets if they exist in the repo; otherwise remove the section
   cleanly or use a clearly finished design element — never a broken slot.
6. Fix conversion paths end-to-end: pricing CTAs must preselect the exact
   plan/product in the contact/demo form; "Book a Demo" must either be real
   scheduling (date, time, timezone) or be renamed "Request a Demo";
   live chat must actually open a working chat or be removed.
7. Preserve the existing design system and the strong ERP product content
   (offline POS, Khata/Udhar, weight-based inventory, fee challans,
   batch/expiry, BOM, installment recovery). Improve clarity; do not delete
   differentiating product detail.
8. After each phase: run the project's build/lint/tests, check all routes in
   Section 7, search the codebase for the banned placeholder strings listed
   there, and report using the reporting format in Section 8 — what changed
   (files), what was verified, what is blocked on my decisions, and what
   remains.

Constraints:
- Do not submit forms, send emails, or contact anyone while testing.
- Do not commit secrets. Do not change deployment/DNS settings.
- Keep changes reviewable: small, logical commits grouped by GAP ID, with the
  GAP ID in the commit message (e.g. "GAP-04: remove Storex admin placeholders").
- If a GAP item is already fixed in the current code, prove it (file + route)
  and mark it done instead of redoing it.
- If two instructions conflict, the rule "never publish an unverified claim"
  wins.

Start with: (a) your codebase map for GAP-01 to GAP-20, (b) only the open
clarifications listed in Section 3 (confirmed decisions are already given
above — do not re-ask them), and (c) your Phase 1 plan. Then implement
Phase 1 using the owner-confirmed values.


2. Executive audit summary
The site looks polished and the ERP product content is genuinely detailed, but it presents two different businesses under one brand:
ERP / custom-software house — six ready-to-deploy ERPs (Storex retail/POS, Purchoon grocery/wholesale, CambridgeDesk schools, Pharmacy ERP, Industrial ERP, Qistmarket installment) plus custom software, SaaS/web apps, automation, AI integration, legacy modernization.
Global cloud-infrastructure provider — compute/VPS-style plans (Starter $15, Growth $49, Business $99, Enterprise $199/month), free credits, regions, Kubernetes content.
That split, plus placeholder/admin elements and contradictory contact, scale, pricing, and proof claims, is the main conversion and credibility problem. A buyer cannot quickly tell what XB Cloud Tech primarily sells, where it is based, what the ERP costs, or which proof to believe.
Strongest signals of the real market (inference, owner to confirm): PKR pricing toggle, "Rs." amounts, GST, Khata/Udhar ledgers, bori/weight-based inventory, fee challans, Qist — i.e. Pakistan / South Asia SMBs (single outlets, multi-branch retail, schools, pharmacies), not San Francisco/London/Singapore Fortune 500 buyers as currently claimed.
Bottom line: Do not drive more traffic yet. First make the site tell one believable story: who it serves, where, which offer is flagship, what it costs to start, and what proof backs the claims.
Strengths to preserve
Homepage headline "Technology That Runs Businesses." is clear at category level.
Product differentiation is specific and real: offline POS, Khata/Udhar, bori/weight inventory, fee challans, batch/expiry quarantine, BOM/job cards, guarantor/recovery workflows, hardware compatibility, "Days, Not Months" implementation, comparison table.
Sampled service page has substantive deliverables, stack, process, timeline, FAQs.
Most main page titles/headings are descriptive; product/service pages have real depth.
Modern, consistent dark design in header/footer.

3. Owner decisions — ANSWERED 20 Dec 2026 (with open clarifications)
The owner filled the owner-decisions sheet on 20 December 2026. Codex must use these exact values in the single source of truth (Section 5) and must not re-ask for confirmed items. Items marked "clarification still needed" are the only remaining questions; until clarified, hide/remove the related claim rather than guessing.
#
Owner-confirmed answer
Status / clarification still needed
D1
ERP / custom software is the primary business; cloud hosting secondary or remove
Confirmed. Demote/remove cloud-infrastructure positioning sitewide (GAP-01).
D2
Office 402, Plot 31-C, Street 5, Badar Commercial, DHA Phase 5, Karachi 75500, Pakistan
Confirmed. Remove SF/London/Singapore hub claims unless separately confirmed.
D3
sales@extreemboost.com
Confirmed as given. Note: domain differs from xbcloudtech.com — owner to confirm spelling is intentional; update LinkedIn/Google listing to match.
D4
Phone & WhatsApp: 03081445547 (+92 308 1445547)
Confirmed as given. Note: LinkedIn/social posts show a different +92 number — owner to update those profiles to this number for entity consistency.
D11
Target customer: businesses with ERP/software knowledge, literate and system-ready. Not customers unaware of what software is
Partially confirmed. Segment split (retail chains vs schools vs pharmacies vs enterprise) still to be refined with owner.
D5
6 years, 200 deployments/clients, team of 10
Confirmed. Replace 500+/10,000+/450+/regions/funding claims everywhere.
D7
Yes to real client case studies
Clarification needed: no client names/details provided yet. Do not publish invented case studies.
D8
"HIPAA" stated by owner
Clarification needed: evidence/documentation not provided. Do not publish HIPAA or any other certification claim until evidenced.
D12
Yes, real screenshots available
Clarification needed: asset location not provided. Remove placeholder slots until assets are received.
D6
ERP pricing starting point: $15
Clarification needed: unit (per user/branch/month), implementation fee, support/AMC, taxes, payment methods not stated.
D9
Yes to trial/money-back/SLA
Clarification needed: exact trial length, refund terms, credits, SLA % not stated.
D10
Yes to support
Clarification needed: hours, timezone, languages, response-time promise not stated.
D13
Demo via email or WhatsApp
Confirmed. No calendar booking tool; CTA copy must say request-a-demo honestly.
D14
No existing live-chat provider; owner wants an original/in-house system built
Confirmed direction. Remove dead chat button/online claim until the in-house chat works end-to-end.
Original audit contradictions that these answers resolve (kept for evidence):
#
Decision needed
Current contradiction on site
D1
Primary business: ERP/custom software, cloud hosting, or both (and if both, how are they separated)?
Homepage = ERP; About/Pricing/Portfolio/Blog = cloud infrastructure
D2
Real HQ / office location(s) and address(es)
Claims San Francisco (HQ), London, Singapore; product signals suggest Pakistan/South Asia; no Pakistan office stated
D3
One official contact email + domain
hello@xbcloud.tech (contact) vs contact@xbcloudtech.com (footer)
D4
Real phone number + WhatsApp number/link
+1 (800) 555-0199 vs +1 (555) 019-2834 — both look like placeholders
D5
True scale numbers: deployments, customers, team size, regions, years
500+ deployments vs 10,000+ customers vs 450+ team vs 12 regions vs 32 regions
D6
ERP pricing model: starting price/range, per-branch/per-user, implementation fee, support/AMC, licence/hosting, taxes, payment methods
No ERP price anywhere; only cloud plan prices
D7
Real clients/case studies that may be named publicly (or confirm anonymized examples)
Homepage cases ≠ portfolio cases; generic detail pages, no dates/links
D8
Certifications/compliance actually held (SOC 2, ISO, HIPAA, GDPR, PCI) with evidence links
Claimed without linked certificates/status page
D9
Trial, money-back, free-credit, refund, and SLA terms that are actually honoured
30-day trial/money-back + $100 credits vs different Terms language; 99.99% vs 99.9%
D10
Support hours, timezone, languages, response-time promise
"2-4 hours during business days" buried in contact FAQ
D11
Target customer definition (SMB single outlet? multi-branch chains? enterprise?) and who it is NOT for
"Single Outlet" and "Fortune 500" claimed simultaneously
D12
Real product screenshots/video assets for Storex (and other ERPs)
Public "ADMIN PLACEHOLDER / Set Image" slots
D13
Demo process: real scheduling tool/calendar, demo length, who runs it
"Confirm Demo Booking" modal with no date/time
D14
Live chat: real provider + staffing hours, or remove it
"Start Live Chat" did not open anything in audit test

4. Prioritized gaps, required fixes, acceptance criteria
PHASE 1 — Trust & credibility (P0, do first)
GAP-01 — Two businesses under one brand (positioning split)
Evidence: https://xbcloudtech.com/ (ERP) vs /about ("building the cloud infrastructure…", $100 free credits) vs /pricing (cloud servers) vs /contact ("Let's talk about your infrastructure." but form topics are ERP demos) vs /portfolio and /blog (cloud/Kubernetes).
Fix: Owner decision D1 is confirmed (20 Dec 2026): ERP/custom software is primary. Homepage, nav, about, portfolio, blog, contact, and pricing must lead with ERP/custom software; cloud hosting is removed or demoted to a clearly labelled secondary page/section. One primary CTA per page.
Acceptance: A first-time visitor can answer in 10 seconds: what is sold, to whom, and what to click next. No page mixes ERP demo topics with cloud-infrastructure headlines. Competing CTAs (Book a Demo / Discuss Project / Explore Products / Get Started / Start Free Trial / Explore Compute / Talk to Sales / Schedule a Demo / $100 credits / Start Live Chat) are reduced to one primary + one secondary per page.
GAP-02 — Contact truth (email, phone, WhatsApp, address, hours)
Evidence: /contact: hello@xbcloud.tech, +1 (800) 555-0199, SF "GLOBAL HEADQUARTERS" + London + Singapore street addresses. Footer sitewide: contact@xbcloudtech.com, +1 (555) 019-2834, "WhatsApp Available" as plain text, "Global Hubs: San Francisco, CA • London • Singapore", "99.99% Systems Operational".
Fix: Single source of truth (Section 5) for email, phone, WhatsApp (real https://wa.me/… link), address(es), support hours/timezone. Use owner answers D2–D4, D10. Remove 555 numbers and any address that is not real. Make phone/WhatsApp/email clickable everywhere.
Acceptance: Identical contact details in header, footer, contact page, and legal pages; zero "555" numbers in codebase/UI; WhatsApp link opens a chat to the real number; no unverified office claims.
GAP-03 — No ERP pricing transparency
Evidence: /products/storex-erp and sampled service page: no price, range, per-branch/per-user model, implementation fee, support cost, or licence terms. /pricing titled "Transparent Pricing & Software Licensing" actually prices cloud servers only.
Fix: Publish ERP commercial terms from D6: starting-at price or range per product (or per category), pricing unit (branch/user/outlet), one-time implementation/data-migration fee, support/AMC, hosting/licence terms, taxes, accepted payment methods (incl. local methods if offered). If exact pricing is quote-based, publish the range + what drives the quote + a pricing-guide lead magnet. Retitle/rebuild /pricing so ERP and cloud pricing are not confused.
Acceptance: Every product page shows starting price/range and cost components, or an explicit "from PKR/USD X" with next step. /pricing title matches its contents.
GAP-04 — Public admin placeholders & blank media
Evidence: /products/storex-erp shows "SLOT 01 • ADMIN PLACEHOLDER", "Set Image", slots 02–04, duplicated simulator (hero + below), "Click to Inspect High-Resolution Screenshot" around placeholder slots. Blank/pending image areas observed on /about, /portfolio, /blog/detail.
Fix: Replace with real screenshots/video (D12) with descriptive alt text; deduplicate the simulator (keep one, best placement); remove any media slot that has no real asset. Add a build/CI or pre-release check that fails if placeholder strings ship.
Acceptance: Zero occurrences of "ADMIN PLACEHOLDER", "Set Image", "SLOT 0" in production UI and codebase strings; no blank image boxes on any main route; simulator appears once per page.
GAP-05 — Contradictory scale/proof claims
Evidence: Homepage: "8+ Years", "500+ Business Deployments", "3 Hubs", "99.99% Production Reliability". About: "10,000+ customers", "450+ team members", "12 regions" and timeline "32 regions", "startups to Fortune 500". Pricing/blog: "hundreds" vs "thousands" of companies. SOC 2/ISO/HIPAA/GDPR/PCI-type claims without linked evidence, named leadership, or status page.
Fix: Use only owner-confirmed numbers (D5, D8) from the single source of truth. Remove every metric/certification that cannot be evidenced. If a status/reliability claim stays, link a real status page. Add named leadership/team only if real and approved.
Acceptance: Each metric appears with one consistent value sitewide; no certification badge/claim without a verifiable link/document; grep for old values (500+, 10,000+, 450+, 99.99%) returns only approved, consistent usages.
GAP-06 — Social proof does not line up
Evidence: Homepage cases: ShopGlobal Enterprise, MediCore Health Network, FinEdge Capital Platform. Portfolio: RetailHub, HealthFirst, FinancePro, EduLearn, LogiTrack, MediaStream — mostly cloud outcomes, not ERP. Generic URL /portfolio/detail, no date, location, product, scope, or client link. Testimonials are generic first-name/role style.
Fix: Align homepage and portfolio to the same real cases (D7). Each case study gets its own slug URL, date, industry, location (if approved), product used, scope, and measurable outcome. If clients must stay anonymous, label them honestly ("Multi-branch retail chain, Punjab — name withheld") with specific operational detail instead of invented brand names. Testimonials need full attribution or honest anonymization.
Acceptance: No invented company names; homepage proof = portfolio proof; every case has a unique URL and ERP-relevant outcome (if ERP is primary).
GAP-07 — Absolute/risky claims without backing
Evidence: "100% Resilient", "Zero STOCK RECONCILIATION DRIFT", "100% HIPAA & Batch Compliance", "zero vendor lock-in", "99.99%" reliability/SLA language across /, /products, /products/storex-erp, /terms.
Fix: Replace absolutes with specific, defensible wording (what is actually guaranteed, measured how, over what period), consistent with Terms. Define "zero vendor lock-in" concretely (data export formats, self-hosting, exit process) or soften it.
Acceptance: No "100%"/"zero" claim without a definition and legal consistency; marketing claims and Terms say the same thing.
PHASE 2 — Conversion (P1)
GAP-08 — Pricing CTA loses visitor intent
Evidence: Clicking Starter "Get Started" on /pricing landed on generic /contact with Topic preselected "Demo: Storex ERP" — wrong product entirely.
Fix: Every CTA carries context (query param / state): product, plan, source page. Contact/demo form preselects the exact topic (e.g. "Cloud: Starter plan" or "Demo: Storex ERP"), shows the selected item visibly, and includes it in the submitted payload/notification. Test every CTA on pricing, products, services, industries, homepage.
Acceptance: Clicking any plan/product CTA opens the form with that exact plan/product preselected; submitted lead data includes product/plan + source page.
GAP-09 — "Book a Demo" is not a booking
Evidence: Demo modal (observed from /industries) says "Confirm Demo Booking" but has no date, time, timezone, duration, calendar invite, company size, branch count, or current-system qualifier.
Fix: Either integrate real scheduling (D13: date/time/timezone picker, duration, confirmation + calendar invite, reminder) or rename to "Request a Demo" with honest copy ("We'll reply within X business hours to schedule"). Add qualifier fields: branches/outlets, users, current system, timeline.
Acceptance: Button label matches what actually happens; if booking, user receives a confirmed slot + invite; if request, confirmation message states response time and next steps.
GAP-10 — Live chat does not work
Evidence: "Start Live Chat" on /contact produced no chat window/navigation in audit test, despite copy "Our sales engineering team is online and ready to chat."
Fix: Wire a real chat provider with staffing hours and offline fallback (form/WhatsApp), or remove the button and the "online" claim (D14). Never show "online" when nobody is staffing it.
Acceptance: Chat opens and reaches a human/bot with stated hours, or the element is gone.
GAP-11 — Trial / guarantee / SLA / credit contradictions
Evidence: /pricing: 30-day trial/money-back. /about: $100 free credits. /terms: different credit/refund/SLA terms, 99.9% (not 99.99%), non-refundable-style language. Storex: no ERP pilot, migration guarantee, go-live guarantee, or support SLA.
Fix: One approved set of terms (D9) used identically on pricing, about, product pages, and Terms. Add an ERP-appropriate risk reducer if true (pilot branch, data-migration support, go-live timeline, support SLA by plan).
Acceptance: Trial/refund/SLA numbers match everywhere; Terms and marketing do not contradict; each product page states its pilot/guarantee or none.
GAP-12 — Pricing math & currency inconsistencies
Evidence: /pricing annual "Save 20%" vs FAQ "pay for 10 months, get 2 free" (different effective discount); backups shown as included / add-on / $5 / 20% in different places; PKR toggle changes plan prices while add-ons remain in dollars; FAQ mentions Pakistani Rupees and local payment context.
Fix: Reconcile discount math, backup inclusion/pricing, and currency conversion (single conversion rule, all line items convert, rounding defined). State taxes/fees clearly.
Acceptance: Annual discount % = actual math; every price on the page converts with the toggle; backup terms stated once, consistently.
GAP-13 — Forms under-qualify; reassurance buried
Evidence: /contact form: name/email/company/phone/topic/message + consent; no budget, timeline, branches/users, preferred channel. Response promise ("2-4 hours during business days") only in FAQ, not beside form/CTA.
Fix: Add light qualification (branches/users, timeline, optional budget range, preferred contact channel incl. WhatsApp), inline validation, spam protection, success state with next steps, and reassurance beside the form: response time, demo length, privacy/data handling, no-spam promise. Keep required fields minimal.
Acceptance: Form captures qualification data; response-time promise visible before submit; success/error states tested; lead notification contains all fields + source.
GAP-14 — No low-friction lead capture for not-ready buyers
Evidence: No ERP pricing guide, ROI calculator, checklist, webinar, sample report, or brochure observed on main pages. Blog newsletter exists but is cloud/engineering-led.
Fix: Add at least one buyer asset per flagship vertical (e.g. Storex pricing guide, "POS buying checklist", pharmacy expiry checklist, school fee-collection guide) with email/WhatsApp capture, plus a newsletter segmented by interest (ERP vs cloud, if both remain).
Acceptance: Each product page has a secondary, low-friction CTA; asset delivery works end-to-end; leads are tagged by product/vertical.
GAP-15 — Audience/geography mismatch ("enterprise" vs SMB reality)
Evidence: "Enterprise" used everywhere while products target single outlets/small shops/schools/pharmacies; SF/London/Singapore + Fortune 500 framing vs PKR/Rs/Khata/GST/challan/Qist product reality (/, /about, /contact vs /pricing, /products/storex-erp).
Fix: Implement D2/D11 honestly. If Pakistan/South Asia SMBs are the market: say so proudly, localize currency, tax (GST/FBR where applicable), support language/hours, payment methods, and local proof; use "enterprise-grade" only where justified; explain local terms (Khata/Udhar/challan/bori/Qist) briefly for wider audiences. Remove global-hub/Fortune 500 claims unless evidenced.
Acceptance: Target customer and geography are stated consistently; copy does not intimidate the actual buyer; locale (spelling, currency, date format) is consistent — pick UK or US English and apply sitewide.
PHASE 3 — Content, SEO & polish (P2)
GAP-16 — Blog attracts the wrong buyer; weak blog architecture
Evidence: /blog topics: Kubernetes, cloud cost, APIs, DevOps, infrastructure; little/no buyer content for retail POS, school fees, pharmacy expiry, grocery Udhar, manufacturing BOM, installment recovery. Category counts imply 100+ posts; listing shows a handful. Generic title "Detail | XB Cloud Tech Engineering Blog", generic URL /blog/detail, static-looking comments ("2 days ago").
Fix: Publish buyer content per ERP vertical (buying guides, pricing/implementation explainers, workflow pain-point articles) mapped to product pages with internal links. Give every article a descriptive slug + title + meta description; make category counts real; remove fake/static comments or implement real ones; add author + date.
Acceptance: Blog index counts match real posts; no /blog/detail or /portfolio/detail generic URLs (redirect old ones); each ERP vertical has ≥2 buyer articles linked from its product page.
GAP-17 — Visible SEO basics & local landing content
Evidence: Main titles/headings are generally descriptive (strength). Weak: generic detail URLs/titles, duplicate breadcrumbs ("Home > Home > Products"), cloud-vs-ERP keyword mismatch, no Pakistan/local-market landing content despite local signals. Technical SEO (meta, schema, sitemap, indexing, speed) was not verified in this audit.
Fix: Unique title/meta/canonical per page; fix breadcrumbs; add structured data where truthful (Organization, Product, FAQ, BreadcrumbList); verify sitemap.xml/robots.txt; create local landing content if D2/D11 confirm local market (e.g. POS software for retail in Pakistan) without keyword stuffing; check Core Web Vitals on key templates.
Acceptance: SEO checklist in Section 7 passes; no duplicate breadcrumb labels; sitemap lists only real, canonical URLs.
GAP-18 — FAQ / objection-handling gaps
Evidence: Good FAQs exist on Storex, Pricing, Contact, sampled service page. Homepage/products catalogue do not answer: price, implementation cost, data ownership/exit, support hours, languages, tax/local compliance, who it is not for.
Fix: Add objection FAQs to homepage, products catalogue, and each product page (cost, implementation time, data migration, data ownership/export, offline behaviour, hardware, support, training, exit terms).
Acceptance: Top buyer objections answered on-page before the demo CTA; FAQ content matches Terms/pricing exactly.
GAP-19 — Navigation duplication & CTA fatigue
Evidence: Products/Solutions/Services/Company/Contact plus two header CTAs; long pages repeat similar cards/CTAs; menus can cover hero content; cloud pages make ERP feel secondary.
Fix: Simplify nav to the D1 structure; one primary header CTA; ensure dropdowns don't obscure hero content (z-index/overlay behaviour); vary or trim repeated card/CTA blocks on long pages.
Acceptance: Nav reflects the primary business; no menu/hero overlap on desktop or mobile; each page has a clear single next step.
GAP-20 — Legal pages, accessibility & small polish
Evidence: /privacy and /terms exist but read as cloud-service oriented, not ERP licence/support oriented. Small grey footer/helper text; icon-only social links without accessible names; mixed UK/US spelling ("Catalogue" vs "customized/utilization").
Fix: Align Privacy/Terms with actual offers (ERP licence, support, data processing, hosting, refunds per D9). Fix contrast/font sizes, add aria-labels to icon links, keyboard-focus states, alt text; apply one spelling locale sitewide; verify mobile layout on all main templates (not verified in audit).
Acceptance: Legal pages match what is sold; accessibility checks in Section 7 pass; spelling locale consistent; mobile QA signed off per template.

5. Single source of truth (required implementation)
Create one central config/data module (name per existing codebase conventions, e.g. siteConfig) and refactor all pages/components to read from it. Minimum fields:
company:        legalName, brandName, tagline, primaryBusiness (D1)
contact:        email, phone, whatsappNumber + wa.me link, address(es), map links
support:        hours, timezone, languages, responseTimePromise
metrics:        yearsInBusiness, deployments, customers, teamSize, regions
                (each nullable — if null, the UI must not render the claim)
social:         linkedin, facebook, instagram, x, youtube (real URLs only)
pricing:        currency rules, ERP products (from-price, unit, implementation,
                support), cloud plans (if retained), discount rules, tax note
terms:          trialDays, moneyBack, freeCredits, slaPercent, refundSummary
proof:          caseStudies[], testimonials[] (attribution or honest anonymization)
certifications: [] (name + evidence URL; empty = render nothing)
Rule: If a value is null/unconfirmed, render nothing — never a placeholder, never a guessed number.

6. Content rules (non-negotiable)
No invented clients, testimonials, metrics, certifications, offices, prices, or guarantees.
No placeholder text, placeholder phone numbers, or empty media slots in production.
Marketing claims must match Terms/Privacy exactly (trial, refund, SLA, credits).
One spelling locale, one currency-conversion rule, one set of contact details.
Local differentiators (Khata/Udhar, challan, bori, Qist, offline POS) are strengths — keep and explain them; do not delete them to sound "global".
Every claim that stays must be provable on request (evidence link, document, or owner confirmation recorded in the repo).

7. QA & verification checklist (run after every phase)
Routes to check: /, /products, /products/storex-erp (+ every product detail), /services, /services/custom-software-development (+ every service detail), /industries, /pricing, /about, /portfolio, every case-study slug, /blog, every article slug, /contact, /privacy, /terms.
Build, lint, and existing tests pass; no new console errors on main routes.
Codebase/UI search returns zero: ADMIN PLACEHOLDER, Set Image, SLOT 0, 555-01, 555 019, lorem, TODO in user-facing strings.
Contact email/phone/WhatsApp/address identical in header, footer, contact, legal pages; all clickable and correct.
Every CTA tested: correct destination + correct preselected product/plan/topic + source captured.
Demo flow tested end-to-end (booking confirmation/invite OR honest request flow); live chat opens or is removed.
Forms: validation, spam protection, success/error states, lead notification contents (do not send real emails to customers during testing).
Pricing: discount math, currency toggle on ALL amounts, backup terms, ERP from-prices present.
Metrics/certifications: single consistent values, evidence links work, unconfirmed claims absent.
No blank images; alt text present; simulator not duplicated.
Unique title/meta/canonical per page; breadcrumbs correct; sitemap/robots valid; old generic detail URLs redirect to slugs.
Mobile layout checked per template; menus don't cover hero; tap targets usable.
Accessibility: contrast, aria-labels on icon links, focus states, heading order.
Spelling locale consistent; absolute claims ("100%", "zero") only where defined and legally consistent.

8. Codex reporting format (after each phase)
PHASE: [1/2/3] — [name]
DONE: GAP-xx, GAP-xx (one line each: what changed + key files)
VERIFIED: build/lint/tests result; routes checked; searches run (placeholder strings = 0)
BLOCKED ON OWNER: D-x questions still unanswered; claims currently hidden because unconfirmed
REMAINING: GAP-xx ... with reason
RISKS/NOTES: anything that could break production, SEO, or lead flow
NEXT: proposed next phase/step awaiting owner approval

9. Definition of done (whole project)
The website tells one believable story