# Storex Pricing Research + Website Update Spec

Prepared: 2026-12-20
Basis: read-only check of https://storex-19a54.web.app/ (DEMO tenant, PRO label) + published Pakistani competitor pricing checked Dec 2026.
Status: OWNER APPROVED packages on 2026-12-20 (Starter Rs 2,999 / Business Rs 4,999 / Multi-Branch Rs 7,999 per month with Section 4 terms). Open questions in Section 7 (FBR, offline, support hours, taxes, payment methods, email spelling) still must not be guessed or claimed until owner confirms.

---

## 1. What Storex actually has (verified in-app)

Modules seen live: POS Terminal, Orders, Products, Master Medicines, Customers,
Categories, Suppliers, Analytics, Payments, Transactions, Accounting, Reports, Settings.

Verified strengths (sell these):
- POS billing with barcode-scan search, category filter, product grid, hold/cancel order
- Inventory: bulk Excel import + sample file, low-stock and expiring-soon KPIs,
  batch/expiry fields, buying/selling price, tax-exempt flag
- Weight/package variants and loose-sale breakup quantity/price (strong local retail fit)
- Customers/khata: market debt (udhaar) column, opening debt + due date, party ledger
- Suppliers/purchases: payable balances, purchase invoice updates stock/cost/price, Excel import
- Payments (advanced): Payment In/Out, Settle Sales, Owner Draw, bank accounts,
  Cash & Bank, party ledger, Cash/Bank/Easypaisa methods
- Accounting: P&L, Balance Position, AR/AP status, sales/COGS/gross profit
- Analytics: net profit, market debt, average receipt, revenue-vs-profit chart,
  best sellers, hourly traffic
- Reports hub with CSV exports; partial refunds synced to customer ledger
- Staff with node-specific permissions; branding; invoice prefix/footer;
  WhatsApp catalogue URL + QR; detailed barcode label settings (incl. Zebra profiles)
- Pharmacy: Master Medicines catalog (generic/salt, strength, form) — empty in DEMO

## 2. Gaps that affect price (do not claim until proven)

- No FBR digital invoicing integration seen (only generic Sales Tax % setting).
  Competitors advertise FBR built in — this is the single biggest pricing handicap.
- Offline billing + auto-sync: claimed on website, NOT verified in-app.
- Multi-branch: Store Node selector + node permissions imply it; branch switching,
  transfers and consolidated reporting NOT verified (only 1 DEMO node visible).
- POS cart: no visible customer selector, discount, tax line, split tender or
  payment-method choice in cart panel; tender modal unverified.
- No qist/installment plans in Storex (separate Qistmarket ERP), no WhatsApp
  message sending/reminders (only catalogue QR), no backup/restore UI,
  no shift/Z-report, PO/GRN, credit limits or receivables aging seen.
- Data/reporting consistency flags in DEMO: P&L Rs 0 despite orders, inventory
  value differs across screens, duplicate customers, negative cash from test data,
  visible developer note (receipt upload not implemented), date defaulting to yesterday.
- Contact mismatch: app login shows WhatsApp +92 3163264834; owner-confirmed
  number is 03081445547. Fix everywhere to one number.

Pricing implication: feature breadth is mid-to-advanced POS + lite ERP (broader than
basic billing/khata apps, especially payments/accounting/analytics), but evidence
quality is demo-grade and FBR/offline are unproven. Price in the middle of the
market, sell implementation + training + support as the differentiator, and do not
price above competitors who include verified FBR until FBR/offline are proven live.

## 3. Market anchors (published prices, Dec 2026)

| Competitor | Published price | Includes / notes |
|---|---|---|
| HisaabPOS Starter | Rs 1,000/mo | 1 branch, 3 users, POS+stock+khata+accounting, FBR built in, 1-month trial |
| HisaabPOS Growth | Rs 2,500/mo | 3 branches, 10 users |
| HisaabPOS Business | Rs 5,000/mo | 5 branches, 10 users |
| HisaabPOS Pro | Rs 20,000/mo | Unlimited branches/users |
| AmalERP (1 shop, 1 counter) | Rs 5,200/mo billed annually | Basic + POS/offline + inventory; +Rs 1,000 FBR module = Rs 6,200; extra branch Rs 2,000, extra counter Rs 1,500, extra user Rs 1,000 |
| EZ Pharma Hub Core | PKR 2,999/mo | Pharmacy, 1 branch, 3 users; Growth PKR 7,999 (3 branches), Chain PKR 14,999 (10 branches) |
| Nimbus RMS | $19/mo per store | Cloud POS, offline mode; extra register/user/accounting paid add-ons; free limited plan |
| CISePOS | Rs 2,500/mo | Tax add-on Rs 2,000/outlet |
| Mint POS | From Rs 2,499/mo | FBR invoices, offline |
| Oscar POS / Candela RMS | Quoted on request | FBR/SRB advertised |

Sources: hisaabpos.com pricing/pos pages; amalerp.com/pos and ERP cost guide
(checked Nov-Dec 2026); ezpharmahub.com pharmacy price guide (checked 11-18 Dec 2026);
productlisto.com POS guides (Dec 2026). Prices change often — re-check before publishing comparisons.

Owner's earlier "$15" starting point ≈ Rs 4,200. As a bare number without a unit it
confuses buyers and sits above HisaabPOS Growth. Replace dollar pricing with PKR
packages below; keep USD only if selling outside Pakistan.

## 4. Proposed Storex packages (owner to approve)

Positioning: not the cheapest; "chalta hua system" — migration, training and
WhatsApp support included, priced mid-market.

| Package | Price | For | Includes |
|---|---|---|---|
| Starter | Rs 2,999/mo | 1 branch, up to 3 users, 1 counter | POS billing, stock, khata/udhaar, customers/suppliers, basic reports, barcode labels |
| Business (Most Popular) | Rs 4,999/mo | 1 branch, up to 10 users, 2 counters | Everything in Starter + Payments/Cash & Bank, party ledger, accounting (P&L/balance/AR-AP), analytics, WhatsApp catalogue QR, bulk import |
| Multi-Branch | Rs 7,999/mo | Up to 3 branches, up to 15 users | Everything in Business + multi-branch stock/reporting*, node staff permissions, priority support |

Add-ons: extra branch Rs 2,000/mo; extra counter Rs 1,000/mo; extra user Rs 500/mo;
Pharmacy pack (Master Medicines + batch/expiry focus) +Rs 1,000/mo.
*Multi-branch line only after branch switching/transfers/consolidated reports are
demonstrated live; until then sell Multi-Branch as "custom quote".

Terms to publish with prices:
- 14-day free trial, no card (match market; HisaabPOS gives up to 30 days)
- Annual billing: 2 months free (pay 10, get 12)
- One-time setup: Rs 15,000 (data migration from Excel/old software + staff training
  + go-live) — waived on annual Business/Multi-Branch. Owner to confirm cost basis.
- Prices in PKR, taxes stated clearly (inclusive/exclusive — owner to confirm)
- Payment methods: bank transfer, Easypaisa/JazzCash (owner to confirm)
- Support: WhatsApp 03081445547, hours + response time (owner to confirm, then publish)
- FBR line: publish honest status only — "FBR integration: in progress / on request"
  until live; never claim built-in before it is demonstrated.

Why these numbers: Starter undercuts AmalERP's Rs 5,200 shop setup and matches
EZ Pharma/Nimbus entry while staying above HisaabPOS's Rs 1,000 loss-leader;
Business at Rs 4,999 matches HisaabPOS Business but for 1 branch with deeper
payments/accounting — justified only with migration+training+support included;
Multi-Branch Rs 7,999 sits under EZ Pharma Growth/Chain and AmalERP 4-branch
Rs 11,200. If FBR + verified offline ship, Business can move to Rs 5,999-6,499.

## 5. Website update instructions for Codex (after owner approves Section 4)

1. Replace the generic cloud $15/$49/$199 pricing confusion: /pricing leads with
   ERP packages in PKR (Starter/Business/Multi-Branch), annual toggle showing
   "2 months free" math correctly on every amount.
2. Every product page shows its starting price + what drives the quote + WhatsApp
   demo CTA preselecting that product/package (03081445547).
3. Publish setup fee, trial, payment methods, support hours and FBR status exactly
   as owner confirms — no invented terms.
4. Fix app + website contact number to 03081445547 everywhere (app login currently
   shows +92 3163264834).
5. Do not publish offline/multi-branch/FBR claims until demonstrated in a live
   tenant; label demo numbers as sample.
6. Add comparison section: "Sasta software vs Storex" on total cost (migration,
   training, support, khata/expiry loss), without naming competitors' prices
   unless re-checked that week.

## 6. Before premium pricing — prove these live

Offline billing + sync, split tender (cash/card/khata), branch transfer +
consolidated report, Z-report/shift closing, backup restore, consistent
P&L/inventory numbers, FBR invoice flow. Each proven item raises the price ceiling.

## 7. Owner decisions needed

1. Approve/adjust package prices, user/branch/counter limits and add-on rates.
2. Setup fee amount and annual waiver — yes/no.
3. Trial length (14 or 30 days).
4. FBR status and timeline; offline mode — real hai ya roadmap?
5. Support hours, languages, response-time promise.
6. Taxes included or extra; payment methods accepted.
7. Confirm 03081445547 is the only public WhatsApp (app shows another number).
