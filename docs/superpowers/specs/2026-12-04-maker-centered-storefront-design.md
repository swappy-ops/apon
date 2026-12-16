# Apon marketplace redesign (working name)

## Approval
The user approved the core redesign brief on 2026-12-04. Subsequent refinements—West Bengal references instead of literal Easter eggs, demo-only WhatsApp/payment, and the static content pipeline—were recorded in ADRs 0023–0025. Ticket publishing and implementation remain gated on configuring the Matt POC workflow; the required setup skill was not found in the installed skill paths.

## Intent
Shift the current Cott identity from a saree-only boutique toward a reusable marketplace for loom-floor and handmade goods, including a new brand name. Put maker dignity at the center while preserving the buyer's pleasure in dressing up in something lovely and homegrown.

## Goals
- Give the storefront a distinct, maker-centered cultural point of view.
- Reduce competing decoration and make product discovery easier.
- Establish reusable category tokens and visual patterns for future goods.
- Add only a whisper of rhythmic background motion; no audio.
- Replace generic saree imagery with a concept collection grounded in researched Bengal/Shantipur saree traditions, grouped into **Everyday** and **Festive** shopping sections.
- Give each saree a source-backed history/etymology story accessible on hover, keyboard focus, and tap.
- Make the storefront functional, elegant, and memorable with subtle, accurate West Bengal references woven into visual details and motion.
- Add a restrained spatial/technical layer inspired by Bengal's textile geometry: clear grids, deliberate depth, and a few precise annotations, without a complicated or futuristic-looking interface.
- Blend low-opacity ambient thread motion across all routes as a visual whisper; use interactive regional references on home, product, and story surfaces, not transactional screens.
- Let the research show through short, plain-English stories and visual details—not dense blocks of specialist language.
- Use a static, reviewed product-content pipeline so one approved product record drives catalog presentation, story/source reveal, image mapping, WhatsApp message, and simulated payment status.

## Non-goals and anti-goals
- No real-payment integration or real customer orders. The eight generated products are prototype items, not verified stock; the cart, curated WhatsApp summary, and payment status are demo-only.
- No admin CMS or backend; the automation is build-time generation from reviewed static content, not a live editing service.
- No invented maker stories, provenance, or handmade claims; use only verified product data.
- The new saree imagery is illustrative concept art, not confirmed stock; do not imply availability or that a generated image depicts a real product.
- Do not conflate Shantipur traditions with nearby Bengal weaving centers or present uncertain word origins as fact.
- “Everyday” and “Festive” are merchandising groups, not claims that these are formal or mutually exclusive historical weave types.
- Avoid luxury-boutique signaling as the dominant voice, factory grit, romanticized hardship, or cultural cliché.
- Avoid loud/pervasive motion, new animation dependencies, and ornamental clutter.
- References must come from researched Bengal/Shantipur culture, not literal egg icons, random “ethnic” decoration, or generic pan-Indian motifs. They must never hide essential content or obscure commerce controls.

## Constraints
- Existing React + Vite + CSS storefront; static catalog and WhatsApp order flow remain intact.
- Existing inline SVG weave components may be reused; prefer CSS for the ambient motif.
- Respect keyboard access, responsive layouts, visible focus, contrast, and `prefers-reduced-motion`.
- The existing polish-pass decision (ADR 0001) is superseded by ADR 0002.

## Approaches
1. **Workroom editorial — selected.** Warm cotton-paper, ink, indigo and a restrained gold finishing accent. Spacious editorial composition; maker/product imagery leads. Replace the star-field hero with a clear, quiet typographic statement. Reduce the weave medallion to a small reusable category mark and the woven border to a fine rule. Use a barely perceptible thread texture across routes, with static reduced-motion alternatives. Chosen because it joins everyday craft to the user's “dressing up, but homegrown” attitude without making the interface feel utilitarian.
2. **Maker's ledger — not selected.** A more systematic catalog grid with paper, dark ink, category colors and restrained gold numbering. Highly scalable and practical, but risks making the storefront feel like inventory rather than a place to celebrate makers and dress beautifully.

## User decisions
- “Working class” describes the maker, not the buyer.
- Gold may return as a restrained accent.
- Background rhythm should be felt, not heard: whisper-level and silent.
- The marketplace should support future handmade categories, not only sarees.
- User selected **Workroom editorial**.
- User wants a new brand name instead of **Cott**; the naming territory is Bengal-rooted, especially Shantipur. **Apon (আপন)** is the leading working name; final name and availability checks remain open.
- User wants a researched proof-of-concept collection split into Everyday and Festive groups, with accurate names, generated images, and source-backed etymology/history on interaction.
- User confirmed **eight total concept images: four per group**.
- User approved the proposed eight concept names for image generation.
- User chose to show the eight generated prototype items in the main catalog with a working demo cart and WhatsApp test flow.
- User chose to create a new Figma file for the Apon design library.
- User approved reusing current price amounts as clearly labelled demo prices.
- User chose to keep the new WhatsApp curation/payment flow demo-only, with no real charges or customer orders.
- User approved unifying the palette to cotton/ivory, ink, indigo, sindoor action accents, and restrained Cott gold.
- User chose **Everyday** as the public group label; “folk” is not used as a formal category.
- User chose whisper-level ambient thread motion across routes, with West Bengal references on home/product/story surfaces and no decorative flourish on bag/checkout/confirmation.
- User chose a static content pipeline: reviewed product records drive the website, curated WhatsApp summary, and simulated payment flow without a backend.

## Builder calls
- Retain Cott's existing Cormorant Garamond display face and Inter interface/body face; retain Noto Serif Bengali where needed.
- Consolidate colors into semantic roles: ivory `#FAF7F2`, paper `#F3EEE6`, ink `#1F1B18`, muted `#716A63`, indigo `#1B2350`, sindoor `#A8232F` for primary actions, restrained gold `#B08D57` for decoration, and border `#D9D0C4`. Do not use gold for small text/icons on pale surfaces.
- Use low-opacity ambient thread motion across all routes, implemented with CSS/inline SVG and a static reduced-motion alternative.
- Keep existing commerce behavior and product data honest; do not imply maker/provenance details absent from the source.
- Research and cite each tradition and word origin; clearly label generated sarees as prototype concept art without implying verified stock.
- Keep each story concise and distinct from a generic tooltip; make it accessible on hover, focus, and touch.
- Use a small story reveal with the name meaning, one useful history fact, and a visible source link; explain specialist textile words in everyday language and offer deeper reading only on request.
- Keep “Santipuri tradition” and each named design/variation as separate semantic fields; use the approved research brief as the source for all eight concepts.
- With the eight names and content research agreed, make a detailed implementation plan for the existing MVP; preserve its working commerce flow for the demo while making the product clearer, more polished, and distinctively Apon.
- Generate original concept imagery for the eight products; do not reuse the existing generic saree photos as final assets.
- Show the eight generated items as a proof-of-concept catalog with a clear prototype/demo status. Keep cart interactions, generate a curated WhatsApp summary for the user's test recipient, and simulate payment status without charging or claiming real stock. Keep the test number in private local configuration, never source control.
- Reuse existing product amounts only as demo values, label them as such, and map eight of them to the eight concepts; do not imply they are actual sale prices.
- Model any payment step as a visible demo simulation; do not add a real gateway or collect payment credentials.
- Keep approved product facts and sources in structured static records; generate image assets offline and review them before inclusion. Build the WhatsApp summary from the same product/cart data used for displayed demo totals.
- Create a new Figma library file after the design scope is approved; inspect subscribed libraries before building tokens/components.
- Build optional, craft-grounded West Bengal references into motion on home, product, and story surfaces. Keep bag, checkout, and confirmation free of decorative motion; preserve immediate feedback and reduced-motion support.
- Keep ambient regional motion low-opacity and integrated with documented textile geometry; do not lower text/control contrast or hide essential information.
- Use CSS grid and small inline-SVG details rather than 3D/WebGL; let negative space and a few layered textile lines carry the spatial idea.
- Treat the images as source-grounded visual interpretations, not exact archival reproductions where no pattern diagrams exist; clearly label them concept art.

## Approved eight-product concept set
These are concept names, not confirmed stock. “Everyday” and “Festive” are merchandising groups; the source material does not establish them as formal historic occasions.

**Everyday**
1. **Plain-ground Santipuri** — editorial label for the documented plain-body/plain-border option; not a historic variety name.
2. **Dure** — a Santipur product/type name; official material records ten coloured threads but not their exact placement.
3. **Bhomra par** — named border motif; the Directorate glosses *bhomra* as “bumble bee”; no canonical motif diagram found.
4. **Benki par** — named border motif; the Directorate glosses *benki* as “spiral”; no canonical motif diagram found.

**Festive**
5. **Nilambari** — named sari variety; glossed as “blue sky,” with a deep-blue body and pallu stripes; silver-coloured star details occur only on some examples.
6. **Ganga-Jamuna** — named border/design arrangement; two contrasting sides are documented, but no fixed colour pairing or symbolic story is assumed.
7. **Chandmala** — named border motif, glossed as “garland of moons”; exact historical pattern layout is not documented in the sources reviewed.
8. **Anshpar** — named border motif associated with fish-scale forms; exact historical pattern layout is not documented in the sources reviewed.

## Research basis
- [West Bengal Directorate of Textiles — Santipuri Saree](https://textilesdirectorate.wb.gov.in/h_santipuri): tradition, materials, border varieties, and documented term glosses.
- [GI Registry of India — Santipore Saree](https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/138): registered GI identity and geographic scope.
- [GI Journal 29 (2009), application 138](https://www.ipindia.gov.in/writereaddata/Portal/Images/pdf/Journal_29.pdf): official registration material.
- [Incredible India — Santipore Saree](https://www.incredibleindia.gov.in/en/west-bengal/santipore-saree): historical overview and Nilambari description; historical dates are to be attributed and phrased cautiously.
- Apply the visual redesign consistently to home, product, bag, checkout, and confirmation screens; preserve their existing behavior.

## Remaining for implementation
Get explicit approval of this brief. Then write the detailed implementation plan, generate the eight images, and implement the prototype without implying real inventory; verify desktop/mobile, keyboard flow, reduced motion, contrast, demo cart/WhatsApp flow, and existing tests/build.
