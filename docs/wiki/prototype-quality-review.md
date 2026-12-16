# Prototype quality review

## 2026-12-04 — Source-only review notes

A frontend-quality review of the uncommitted working tree found several implementation risks for the Apon proof-of-concept. The reviewer did not run the app in a browser; these are source observations and a verification checklist, not claims that the final prototype passes.

### Priority safeguards

1. Keep generated concepts clearly marked as a prototype. Do not imply real stock, GI eligibility, maker provenance, or handmade claims without verification.
2. Keep the WhatsApp test recipient in local, uncommitted configuration. The recipient value is exposed in a client build, so do not ship a build containing the personal test number.
3. Separate demo-price labeling from actual price claims. Current amounts flow into cart totals and the WhatsApp message.
4. The product-story reveal must work with pointer, keyboard, and touch; source links and short content must remain available without animation.
5. Update alt text and disclosures to describe generated prototype images rather than stock photographs.
6. Preserve checkout consent, message preview/copy behavior, and avoid sending actual customer orders in the demo.

### Verification proposed

Check the full demo cart/message flow, route focus and keyboard use, responsive layouts from 320px through desktop and 200–400% zoom, visible focus, contrast, fixed mobile bars, and reduced-motion behavior. This checklist should be re-run against the implemented prototype.

Source reviewed: React pages/components, `src/data/products.json`, and `src/styles.css` in the uncommitted checkout on 2026-12-04.

## 2026-12-04 — Commerce scope

The user chose a demo-only WhatsApp curation and payment flow: generate the message and simulate payment status, but do not collect real payments or enable real customer orders. See ADR `0024` at `C:\Users\swapn\.config\openchamber\guest-data\worktree-decisions\worktrees\cott-76a6786c\0024-demo-whatsapp-payment-flow.md`.
