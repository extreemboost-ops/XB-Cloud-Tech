# Codex Handover — Pricing Update + Visual Fixes + Remaining Cleanup

Owner approved the pricing packages on 2026-12-20. Send this file together with
`storex-pricing-research-update.md` (full research + rationale) and keep both in repo `docs/`.
Homepage placement and commit/push stay on hold until owner screenshots + Lighthouse review.

---

## Copy-paste prompt for Codex

```text
Owner ne pricing packages approve kar diye hain. Is handover ke teen hisse hain:
(A) pricing update, (B) visual fixes, (C) remaining cleanup.
Homepage placement abhi hold par rakho, commit/push abhi nahi karna.
Specs docs/ mein hain: system-gaps-dev.md, animated-3d-dashboard-demo-dev.md,
storex-pricing-research-update.md (is ke sath attach hai, docs/ mein add karo).

(A) PRICING UPDATE — owner-approved, GAP-03/GAP-12 isi se band honge
Purana "$15 starting point" aur cloud-plan pricing confusion khatam karo.
/pricing page ERP packages lead kare, PKR mein, prices siteConfig mein ek jagah
rakho taake baad mein number badalna ek jagah se ho:

- Starter: Rs 2,999/month — 1 branch, up to 3 users, 1 counter.
  POS billing, stock, khata/udhaar, customers/suppliers, basic reports, barcode labels.
- Business (Most Popular): Rs 4,999/month — 1 branch, up to 10 users, 2 counters.
  Starter sab kuch + Payments/Cash & Bank, party ledger, accounting
  (P&L/balance/AR-AP), analytics, WhatsApp catalogue QR, bulk import.
- Multi-Branch: Rs 7,999/month — up to 3 branches, up to 15 users.
  Business sab kuch + multi-branch stock/reporting, node staff permissions,
  priority support.
- Add-ons: extra branch Rs 2,000/mo, extra counter Rs 1,000/mo,
  extra user Rs 500/mo, Pharmacy pack (Master Medicines + batch/expiry) +Rs 1,000/mo.
- Annual billing: 2 months free (pay 10, get 12). Monthly/annual toggle ka math
  har amount par sahi lage, koi purana discount claim na rahe.
- 14-day free trial, no card.
- One-time setup Rs 15,000 (Excel/purane software se data migration + staff
  training + go-live), annual Business/Multi-Branch par waived.
- Har product page par starting price + package CTA; CTA product + package
  preselect kare aur lead payload mein product/package/source jaye.
  WhatsApp CTA 03081445547 par selected product ke sath khule.

Pricing guardrails (lazmi):
- FBR integration aur offline mode ka claim mat likho jab tak owner confirm na
  kare ke live hai. FBR status honest rakho (masalan "FBR integration: on request"
  ya owner ke jawab tak line hi na rakho — jo rakho report mein batao).
- Support hours, response time, taxes inclusive/exclusive aur payment methods
  owner confirm karega; tab tak invent mat karo, null rakho aur render mat karo.
- Competitors ke naam/price comparison mein mat likho jab tak usi week re-check na hon.

(B) VISUAL FIXES — owner screenshots (Storex + Pharmacy desktop) se
1. Header: "XB Cloud Tech" logo/tagline aur "Request a Demo"/"Discuss Project"
   buttons do lines mein toot rahe hain, header bohat ooncha hai.
   Logo ek line, tagline ek line ya chhoti screen par hide, CTA nowrap.
2. 3D tilt wazeh karo: screen flat lagti hai. Desktop par perspective/rotate
   dramatic lekin readable rakho, gehri soft shadow, floating chips screen se
   thoda bahar overlap karke depth do. Mobile flat, reduced-motion static.
3. STEP caption bar (STEP n/6 + progress) pehle viewport mein demo ke sath
   ek hi nazar mein dikhe, scroll kiye baghair.
4. Dashboard ka neeche wala khaali grey hissa khatam karo: screen height content
   ke mutabiq karo ya story se match karti ek aur row add karo
   (stock alert/khata/branch summary). "Activity" bars ko labels do.
   Owner report card ko screen ke andar jagah do, bottom edge par na chipke.
5. "Sample/Illustrative" label ~10 dafa repeat hai. Ek wazeh "Sample data"
   badge + subcopy ki ek line rakho, per-element labels hata do.
6. Sample qeematein bazaar ke qareeb rakho (Atta 10kg Rs 750 ghair-haqeeqi hai),
   totals unhi se calculate hon. Har product story ke KPI/total alag hon —
   Pharmacy aur Storex ke numbers bilkul ek jaise (Rs 1,425/08/Rs 3,200) na hon.
7. Pharmacy story: "Batch check — Rs 675" priced bill item ki tarah hai, ye
   ghalat hai. Dusri asal medicine rakho, batch/expiry uske note mein dikhao.
   "Khata due" ki jagah "Supplier due" ya "Expiry risk" rakho, aur expired
   batch block honay ka asar toast/report mein wazeh karo.

(C) REMAINING CLEANUP
8. GAP-07: raw service/industry data se purane zero/outcome examples data se
   remove karo, empty props se hide karna kaafi nahi. Grep report dobara do:
   ADMIN PLACEHOLDER, Set Image, SLOT 0, 555 numbers, 500+, 10,000+, 450+,
   99.99%, 100% claims — src/ mein sab zero ya owner-approved.
9. GAP-08: pricing/product CTA ka source attribution aur lead payload
   end-to-end test karke evidence do.
10. GAP-09: campaign form ka "Confirm My Demo Walkthrough" badal kar
    request-based label rakho; confirmation message mein response expectation likho.
11. siteConfig ki exact contact values report karo (email, phone, WhatsApp,
    address) taake owner ek nazar mein confirm kar sake.
12. Storex app login par WhatsApp +92 3163264834 dikhta hai jabke confirmed
    number 03081445547 hai — website/app jahan tumhare control mein hai wahan
    ek hi number rakho, jo jagah tumhare control mein nahi report mein batao.

REPORT BACK:
- Har item: kya change kiya, kin files mein, kaise verify kiya.
- Build + tsc --noEmit, demo lazy chunk size, pricing toggle math check.
- GAP-01 se GAP-12 updated status table.
- Jo verify nahi ho saka (mobile smoothness, Lighthouse, live keyboard/
  screen-reader) pending hi likho, verified claim mat karo.
- Commit/push aur homepage placement abhi nahi.
```

---

## Still owner-pending (not Codex's fault, do not guess)

- FBR status/timeline; offline mode asal mein chalta hai ya roadmap hai
- Support hours/timezone/languages/response time (GAP-02)
- Trial ke baad refund/SLA terms (GAP-11) — 14-day trial approved hai, baqi terms pending
- Taxes inclusive/exclusive; payment methods
- Real client names/details for case studies (GAP-06)
- Email spelling: `sales@extreemboost.com` jaan-bujh kar aisi hai?
- Remaining screenshots: mobile demo, below-fold, homepage, contact/footer, pricing
- Demo smoothness + Pause/Replay confirmation; Lighthouse run
