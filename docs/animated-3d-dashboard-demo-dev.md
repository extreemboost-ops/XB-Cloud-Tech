Read animated-3d-dashboard-demo-dev.md and system-gaps-dev.md in full before writing code.

Development is already in progress. Do NOT rebuild the site from scratch and do NOT
discard existing work. First inspect the repo: framework, styling system, animation
libraries already installed, homepage/product page structure, and how images/screenshots
are currently handled. Report that map briefly, then implement this spec in phases.

Build ONE reusable component: an auto-playing animated dashboard demo inside a 3D-tilted
browser screen, with a product switcher (Storex POS, Pharmacy, CambridgeDesk, Qistmarket).
Each product runs its own 6-step scripted story (Section 4). The demo must:
- auto-play on view, loop, pause when off-screen or tab hidden, and have Pause/Replay controls
- move a fake cursor, type into search, click, animate items into a bill/record,
  update KPI numbers, show a success toast, then slide in an owner WhatsApp-style report
- tilt in 3D with pointer movement on desktop; stay flat and light on mobile
- respect prefers-reduced-motion (static final state + step captions, no cursor motion)
- use ONLY owner-confirmed facts (Section 3). Never invent clients, prices, FBR status,
  trial/SLA terms, certifications, or metrics. Demo numbers inside the fake dashboard must
  be clearly illustrative sample data, not presented as real customer results.
- replace the public "ADMIN PLACEHOLDER / Set Image" screenshot slots on the Storex page
  with this component (or real screenshots when the owner supplies them) — placeholders
  must never ship.

Performance is a hard requirement, not a nice-to-have: no heavy 3D engine for this
component, lazy-load it below the fold logic where applicable, keep animation on
transform/opacity only, and verify mobile smoothness + Lighthouse impact before finishing.
Follow the acceptance criteria (Section 7) and report in the format in Section 8.
If anything in Section 3/4 is missing (real screenshots, exact copy approval), ask the
owner instead of guessing.


2. What the owner asked for (in his words, paraphrased)
Interactive UI workflow on the website: animation, icons, dramatic 3D scenes to attract users.
Then: a more dramatic 3D version (draggable scene, rotating cube, product colour worlds, workflow packet).
Then the deciding direction: "animation dashboard ke features screen pe chalen jese 3d view of screen hota he like branded softwares demo" — the dashboard features should play on screen, like the 3D screen view in branded software demos.
So the priority is the auto-playing dashboard screen (this spec). The dramatic 3D scene (cube/orbit/particles) is an optional hero background layer (Section 6), only if performance budget allows. Do not let background drama slow the demo or the page.
3. Owner-confirmed facts (use only these)
Primary business: ERP / custom software. Cloud hosting is secondary or to be removed.
Office: Office 402, Plot 31-C, Street 5, Badar Commercial, DHA Phase 5, Karachi 75500, Pakistan.
Phone / WhatsApp: 03081445547 (demo booking via email or WhatsApp).
Scale: 6 years, 200 deployments/clients, team of 10.
Target customer: businesses that already understand ERP/software (system-ready buyers).
Products: Storex ERP (retail/multi-branch POS), Purchoon ERP (grocery/wholesale), CambridgeDesk (school), Pharmacy ERP, Industrial ERP (manufacturing), Qistmarket ERP (installment).
Not confirmed — do not publish until owner confirms: ERP pricing unit/fees (only "$15" starting point given), FBR integration status, trial/money-back/SLA terms, support hours/languages, HIPAA evidence, real client names, screenshot asset location, official email spelling (sales@extreemboost.com — confirm before use in new UI).
4. The demo component
4.1 Layout
Left/top: eyebrow ("BRANDED SOFTWARE DEMO • AUTO-PLAYING SCREEN"), headline, one-line subcopy, product switcher pills (Storex POS / Pharmacy / CambridgeDesk / Qistmarket), Pause/Play + Replay, WhatsApp demo CTA.
Right/centre: browser-chrome frame (traffic dots + fake URL like app.xbcloudtech.com/storex/pos) containing the dashboard, tilted in 3D (perspective + rotateX/rotateY, pointer parallax, max ~8–10deg so text stays readable).
Floating chips around the screen (e.g. "Offline POS — internet jaye, sale na rukay", "Stock auto-update", "Owner report") with gentle float animation; hide/reduce on mobile.
Caption bar under the screen: "STEP n / 6 — <what is happening>" updating each step, plus progress dots/bar.
4.2 Dashboard mock (inside the screen)
Sidebar: XB logo mark, product name, branch/counter/cashier line, LIVE badge.
Top: search box (cursor types into it), KPI cards (today's sale, bills today, khata due — sample data).
Main: current bill/record panel — items appear one by one, total counts up.
Payment/action button turns green on completion; success toast; stock/ledger update note.
Final step: WhatsApp-style owner report card slides in over the corner.
This is a mock UI built in code, not a screenshot, until the owner supplies real screenshots. If real screenshots arrive, keep the same choreography and swap panels for cropped real screens where it stays legible.
4.3 Six-step story per product (script the timeline; ~1.2–1.8s per step, loop with a short hold)
Step
Storex POS
Pharmacy
CambridgeDesk
Qistmarket
1
Cursor to search, types "atta 10kg"
Search medicine by name
Search student / class
Search customer account
2
Click — item drops into bill
Batch + expiry shown
Fee challan opens
Due installment shown
3
Second item, total counts up
Expired batch blocked with warning
Challan amount + dues clear
Payment entered
4
Payment button → green, success toast
Valid batch dispensed, stock updates
Receipt generated
Recovery receipt generated
5
KPIs update (sale, bills, khata)
Low-stock alert appears
Class/fee KPIs update
Ledger + remaining balance update
6
WhatsApp owner report slides in
Owner report: sales + expiry alerts
Owner report: fees collected
Owner report: recovery today
Each product has its own accent colour; switching product recolours the whole scene (screen glow, pills, chips, caption) and restarts that product's story. Copy inside the demo: Roman Urdu/English mix as in the approved concept, short and concrete. No unconfirmed claims (no FBR, price, trial, HIPAA) inside demo copy.
4.4 Choreography rules
One timeline per product, defined as data (steps: target element, action, caption, duration) so adding Purchoon/Industrial later is adding data, not new code.
Cursor: smooth eased movement, click ripple/pulse on target, typing effect in search.
Items animate in (slide/fade), numbers count (not jump), toast slides, report card slides — transform/opacity only.
Switching product mid-play cleanly cancels the running timeline (no orphaned timers).
Pause freezes in place; Replay restarts from step 1; auto-pause off-screen (IntersectionObserver) and on visibilitychange.
5. Technical guidance (adapt to the existing stack — inspect first)
Prefer what the repo already has. If nothing: CSS 3D transforms + a small timeline (GSAP if already present or acceptable; otherwise vanilla rAF/setTimeout state machine). Do not add Three.js for this component.
Component must be self-contained and reusable on homepage hero + each product page (product prop preselects the story).
No layout shift: fixed aspect ratio for the screen; reserve space before JS runs; meaningful static fallback (final-state dashboard + caption) for no-JS / reduced-motion / slow devices.
Accessibility: Pause control reachable by keyboard, switcher as real buttons with aria-pressed, captions in aria-live="polite" (throttled — step text only), decorative cursor/chips aria-hidden, colour contrast kept readable at tilt.
Mobile: no pointer tilt, smaller/no floating chips, caption + switcher remain, timeline still plays; test on a mid-range Android viewport, not only desktop resize.
6. Optional dramatic layer (only after Section 4 ships within budget)
Owner also liked: draggable 3D scene, rotating cube (POS / Stock / Khata / Report faces), orbit rings, particle background, moving floor grid, "Workflow Chalao" glowing packet (Sale → Stock → Khata → Owner Report), per-product colour worlds.
Implement as a desktop-only, lazy-loaded hero background with a strict budget (pause off-screen, cap particle count, disable on mobile/reduced-motion/low-power). If it costs measurable LCP/INP, cut it — the dashboard demo is the conversion asset, the drama is decoration.
7. Acceptance criteria
Demo auto-plays the 6-step story for all 4 products, loops, captions stay in sync.
Cursor typing/clicking, bill build-up, total count, green payment, toast, KPI change, WhatsApp report all visible and smooth (no jank) on desktop and mid-range mobile.
Product switch recolours scene + restarts correct story; rapid switching never breaks state.
Pause/Replay work; off-screen/hidden tab pauses; reduced-motion shows static final state with captions.
Storex page no longer shows any "ADMIN PLACEHOLDER / Set Image" slot.
Only Section 3 facts appear; sample dashboard numbers are not framed as real results; no FBR/price/trial/HIPAA/client claims added.
WhatsApp CTA uses 03081445547 and preselects the correct product intent (no generic/wrong-topic landing like the old pricing CTA bug).
No CLS from the component; Lighthouse mobile performance not regressed vs. before (report before/after).
Keyboard + screen-reader pass for switcher, pause, captions.
8. Report back after each phase
Repo map found (framework, animation libs, where component will live).
What was built, files changed, how to preview (route/URL).
Before/after performance numbers (mobile) and devices/viewports tested.
Anything blocked on owner input (real screenshots, copy approval, email confirmation) — listed, not guessed.
Next phase proposal.
9. Suggested phases
Phase A: Component skeleton + Storex story + tilt + captions + pause/replay + reduced-motion/mobile fallback. Replace Storex placeholder slots.
Phase B: Pharmacy, CambridgeDesk, Qistmarket stories + colour worlds + homepage placement.
Phase C (optional): Dramatic hero background layer within performance budget; Purchoon/Industrial stories if owner wants all six.