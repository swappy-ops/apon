# Apon Storefront — Implementation Spec

_Synthesized from the approved design brief, research reviews, decisions log, and this conversation (2026-12-04). No interview was conducted.*

## Problem Statement

The storefront under development (working name **Apon**, provisional because it is not cleared for legal, domain or trademark use) is meant to be a maker-centered marketplace **prototype**: a clickable, generated-concept catalogue with a crafted editorial experience.

The approved direction has been agreed in the design brief and stress-tested through research, design and motion reviews, and recorded as decisions ADR-0012 through ADR-0025. What remains is implementation:

- the eight approved saree concepts have not yet been turned into catalogue records;
- generated concept imagery has not yet been produced;
- the Bengal palette and low-opacity "whisper" motion are only partially wired in the codebase;
- the demo commerce flow (bag, checkout, WhatsApp handoff, simulated payment) is not yet exercised against the new catalogue;
- nothing in the codebase has yet been verified with the repo's standing checks.

The build therefore has to land as one coherent piece without trading the commerce-honesty rules the repo already treats as load-bearing.

## Solution

Implement the approved design brief end to end into the existing static storefront:

1. **Static catalogue content.** Eight concept records (four Everyday, four Festive) with name, merchandising group, plain-language story, source attribution and demo price.
2. **Generated imagery.** Eight concept images produced from source-grounded prompts, labelled as prototype concept art, never implying verified stock.
3. **Storefront implementation.** All five customer routes (home, product, bag, checkout, confirmation) rendered from the unified Bengal palette with ambient craft motion and a static reduced-motion fallback; commercial-critical screens stay still.
4. **Demo commerce flow.** Bag persistence, checkout details, curated WhatsApp message, simulated payment status — no real charging, no real stock, no real payment credentials.
5. **Verification.** `npm test`, `npm run typecheck`, `npm run build`, plus design/accessibility/responsive review of each route.

## User Stories

1. As a first-time visitor, I want to browse eight saree concept items grouped into Everyday and Festive, so that I can explore them by shopping intent.
2. As a shopper, I want to understand that Everyday and Festive are storefront groupings rather than historic textile categories, so that merchandising language does not mislead me.
3. As a shopper, I want concept imagery and clear prototype labeling, so that I can appreciate the visual direction without mistaking generated art for verified stock photographs.
4. As a shopper, I want each product page to show the concept's name, useful attributes, demo price and prototype status, so that the item is understandable without implying sale availability.
5. As a curious shopper, I want a short plain-language story explaining the name and one useful history detail, so that I can learn without specialist textile knowledge.
6. As a shopper, I want a source link beside each historical, regional or terminology claim, so that I can check where the information came from.
7. As a shopper, I want the story reveal to work with pointer hover, keyboard focus and touch, so that it is available on desktop and mobile without relying on animation.
8. As a shopper, I want product art described as a source-grounded interpretation when exact archival layouts are undocumented, so that the site does not present invented details as historical fact.
9. As a shopper, I want the listed amounts identified as demo prices and real purchasing disabled, so that I do not mistake prototype values or concepts for available goods.
10. As a visitor, I want the home, product, bag, checkout and confirmation pages to share one visual language, so that the experience feels coherent as I move through it.
11. As a visitor, I want the cotton/ivory, ink, indigo and sindoor palette to keep readable contrast, so that decoration never compromises legibility.
12. As a visitor, I want subtle West Bengal references integrated into the site's spatial and motion details, so that the regional character feels considered rather than like generic ornament.
13. As a visitor, I want ambient motion to be quiet, low-opacity and nonessential, so that it adds atmosphere without distracting from content or actions.
14. As a visitor who prefers reduced motion, I want the same content and functionality in a static presentation, so that motion preference does not hide information.
15. As a shopper, I want bag quantities and totals to update predictably, so that I can inspect the demo order before proceeding.
16. As a shopper, I want my demo bag to survive a page refresh, so that the prototype's existing bag persistence behavior remains useful.
17. As a tester, I want checkout details to remain limited to the current session, so that the prototype does not introduce unnecessary persistent personal data.
18. As a tester, I want a curated WhatsApp message built from the same item and quantity data shown in the bag, so that the handoff summary matches the demo order.
19. As a tester, I want the WhatsApp handoff to open a prefilled message that I choose whether to send, so that the site never sends a message on my behalf.
20. As a tester, I want payment status to be visibly simulated, so that I can demonstrate the full journey without entering payment credentials or moving money.
21. As a developer, I want the product record to be the source for display content, image path, group, demo amount and WhatsApp summary, so that those surfaces cannot silently disagree.
22. As a QA reviewer, I want existing commerce behavior covered through its current pure-function test seams, so that regressions are caught without adding a separate test framework.
23. As a QA reviewer, I want all five routes checked at desktop and mobile sizes, so that the experience remains usable across common viewports.
24. As a keyboard-only visitor, I want links, controls, story reveals and validation states to be reachable and understandable without a pointer, so that the demo is operable with a keyboard.
25. As a maintainer, I want `npm test`, `npm run typecheck` and `npm run build` to pass, so that the completed prototype remains buildable and safe to extend.

## Implementation Decisions

- Content pipeline: structured static records feed the catalogue; generated images and curated WhatsApp summaries derive from the same data.
- Story shape: concept name meaning, one useful history fact, source link — plain language, attributed, short.
- Imagery: original concept art per concept, source-grounded in the researched tradition; clearly labelled prototype art; no reuse of generic stock.
- Palette: unified Bengal palette (cotton/ivory surfaces, ink text, indigo structure, sindoor actions, restrained gold decoration, off-white borders) with documented contrast cautions.
- Motion: low-opacity ambient craft references (never literal ornament/Easter eggs), commerce-critical screens still, reduced-motion fallback preserving content.
- Demo flow: reuse existing price amounts as labelled demo values mapped onto the eight concepts; simulated payment; personal WhatsApp recipient kept only in local, uncommitted configuration.
- Delivery cadence (user-directed): each task has one implementation owner and two independent verification passes; do not duplicate implementations.
- Agent execution (user-directed): each owner and verifier loads relevant installed skills, uses applicable available integrations, and reports skill/tool usage with evidence. If an integration is unavailable, report the blocker rather than simulate use.

## Testing Decisions

- Good tests target external behaviour: cart totals, order composition, demo labelling, availability claims. Not implementation details.
- Modules to test: commerce lib functions and cart behaviour (existing `src/lib/commerce.test.ts` is the prior art), plus typecheck/build gates.
- Seams (locked with the user): existing pure commerce functions and static product records only. No new test seam is added for this build.
- Each task is accepted only after two independent checks. Findings are resolved before moving to dependent work; a second implementation pass is only for a confirmed gap.

## Out of Scope

- Verified stock, real seller onboarding, real payments, CMS/backend, real fulfilment.
- Figma library file creation (dropped from the executed plan).
- Paid image generation (replaced by browser-based generation).
- Real trademark/domain clearance for Apon.

## Further Notes

- Image generation and selection: create one ChatGPT and one Gemini image candidate for each of the eight concepts (16 candidates), using a fresh chat for each image on each platform and available no-cost access only. Compare against the researched facts and approved visual direction; select one final asset per concept. Parent agent orchestrates model use. No paid image-generation tools or Figma MCP.
- Plan feedback: ask ChatGPT and Gemini independently to critique the approved plan, cross-review once, and stop when no material new issue remains; no unbounded loop.
- Execution shape chosen in conversation: staged workflows (audit → content → imagery → build → verify) with per-stage model assignment.
