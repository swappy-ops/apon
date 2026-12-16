# Frontend audit — Apon storefront after catalogue integration

Date: 2026-12-16
Scope: React storefront (`/`, `/saree/:id` ×10, `/bag`, `/checkout`, `/confirm`, `/policies`, 404), `catalogue.html`, `catalogue.csv`, and a read-only review of `shopify/`.
Viewports: 1440×900, 768×1024, 390×844. Keyboard-only, `prefers-reduced-motion: reduce`, `forced-colors: active`.
Tooling: Playwright 1.66 (Chromium 160) driven by `artifacts/audit/*.mjs`, `npm test`, `npm run typecheck`, `npm run build`, `shopify theme check`, `node shopify/scripts/check-structure.mjs`.

## Summary

Status after the post-fix verification pass (see [Post-fix verification](#post-fix-verification)):

| Severity | Found | Fixed | Reported only |
| --- | --- | --- | --- |
| High | 3 | 3 | 0 |
| Medium | 9 | 8 | 1 |
| Low | 22 | 19 | 3 |
| **Total** | **34** | **30** | **4** |

The 31 findings from the first pass are listed below with their original status; the follow-up pass fixed 17 of the 19 that were reported, and added three new findings (N1–N3). Only M5 (WhatsApp contact link), L19 (indexability), N2 and N3 remain open.

No horizontal overflow, no broken images, no console errors, no failed requests, and no WCAG AA contrast failures were found on any audited route at any audited viewport. The palette holds up: 179 sampled text/background pairs across home, product, bag and catalogue all pass, including every muted-on-ivory pair (4.98:1) and the 9–11px labels. Gold is used only as a rule, border or gradient — never as text — which is what `src/README.md` requires.

The two React defects that mattered were structural rather than visual: the skip link was unreachable as the first tab stop, and every route shared one `<title>`/description with no canonical or social tags. The third High finding is in the Shopify theme and is reported, not fixed.

## Findings

### High

**H1 — Skip link was not the first tab stop (fixed).**
`src/main.tsx` focused `#main-content` on mount. React 19 StrictMode runs effects twice on mount, so the `isFirstRender` ref guard was already `false` on the second run and `main.focus()` fired on first paint. The browser's sequential focus starting point moved into `<main>`, so the first Tab landed on the hero CTA and the skip link plus the whole header nav were skipped. Measured before: first Tab → `a.button.hero-collection-link`. After: first Tab → `a.skip-link` ("Skip to content"), then wordmark → Sarees → Policies → Bag → hero CTA.
Fix: track the rendered pathname in a ref and only move focus when it actually changes.

**H2 — No per-route metadata (fixed).**
Every route served the same `<title>Apon (আপন) — Sarees, considered</title>` and the same description, with no `rel="canonical"`, no Open Graph and no Twitter card. All ten product pages were indistinguishable to search engines and to link previews.
Fix: `src/lib/meta.ts` (`useDocumentMeta`) upserts title, description, canonical, `og:*` and `twitter:*` per route. Product routes get the product name, a description built from group/colour, `og:type=product` and the product image as `og:image`. Bag, checkout, confirm and 404 get their own titles and no canonical (they are session-specific or non-existent pages). No structured data is emitted on purpose: publishing `Product`/`Offer` markup for demo amounts would misrepresent the catalogue.

**H3 — Shopify theme can collect payment at demo prices (reported, not fixed).**
`shopify/sections/main-product.liquid` posts to `/cart/add` and `shopify/sections/main-cart.liquid` submits `name="checkout"` to Shopify's hosted checkout, with `small_note` defaulting to "Secure checkout is handled by Shopify." The React storefront deliberately disables purchasing until inventory and seller details are verified (`AGENTS.md`, `src/data/README.md`). Today the risk is contained only by `Variant Inventory Qty = 0` + `Variant Inventory Policy = deny` in `shopify/products.csv`, which makes every product "Sold out". The moment a merchant adds inventory before verifying prices, the theme will take real money for prototype items at demo amounts. This needs an explicit decision from the Shopify child (for example: keep inventory at 0, or gate checkout behind a password-protected store) rather than relying on an import default.
**Fixed in the follow-up pass:** `settings.prototype_mode` (default `true` in `config/settings_schema.json` and `config/settings_data.json`) replaces the add-to-cart form and both checkout buttons with a disabled "Checkout disabled" control plus a prototype note. Verified in the static reconstruction below.

### Medium

**M1 — Product detail LCP image was lazy-loaded (fixed).**
`src/components/ProductArt.tsx` hard-coded `loading="lazy"`, including the product page's main image, which is the largest contentful paint on `/saree/:id`. Added a `priority` prop (`loading="eager"`, `fetchPriority="high"`) used by `src/pages/Product.tsx`. Verified: `{loading: "eager", fetchPriority: "high"}` on the detail image; grid and bag thumbnails stay lazy.

**M2 — Hero CTA focus ring was 2.1:1 (fixed).**
The global `:focus-visible` ring is sindoor `#A8232F`. On the indigo `#1B2350` hero the ring sits on indigo, giving 2.10:1 — below the 3:1 that WCAG 2.4.11 asks for. Added `.shantipur-hero :focus-visible { outline-color: var(--ivory) }` (14.01:1). Verified: computed `outlineColor: rgb(250, 247, 242)`.

**M3 — Toast covered the primary action and swallowed clicks (fixed).**
`.store-toast` is `position: fixed` with no `pointer-events` rule. On `/bag` at 390 it sat directly over "Continue to details"; on `/checkout` it covered the PIN field; on `/confirm` it covered the message preview. It also intercepted clicks for its 2.4s lifetime.
Fix: `pointer-events: none`, and on ≤640px the toast now enters at the top of the viewport instead of above the fixed bottom bars. Trade-off: it now briefly covers the page title instead of the CTA, which is the lesser obstruction.

**M4 — `catalogue.csv` omits the tags the Shopify theme reads (reported, not fixed).**
`shopify/snippets/product-art.liquid` reads `colour:<name>` and `swatch:<hex>` from product tags to build the alt text and the placeholder colour. `shopify/products.csv` writes them (`Everyday, colour:Lavender, swatch:#B9A6D9, …`); `catalogue.csv` writes `Everyday, Lavender, Prototype, …` with no `colour:`/`swatch:` prefix and no swatch at all. Importing `catalogue.csv` therefore yields empty colour references and the default `#E7DDC9` placeholder. `shopify/README.md` also claims `products.csv` "matches `catalogue.csv` at the repository root", which is not true today.
Not hand-edited because `catalogue.csv` is generated by `scripts/build-catalogue-csv.mjs` (line 93) and a manual edit would be silently reverted on the next run. The generator needs:

```js
[product.group, `colour:${product.colour}`, `swatch:${product.swatch}`, "Prototype", "Illustrative styling", "Demo amount"].join(", ")
```

`scripts/` is outside the file surface this audit was allowed to change.
**Fixed in the follow-up pass:** `catalogue.csv` now writes `Everyday, colour:Lavender, swatch:#B9A6D9, prototype, illustrative styling, demo amount`, identical to `shopify/products.csv`.

**M5 — Policies promises WhatsApp contact but offers no way to contact (reported, not fixed).**
`src/pages/Policies.tsx` "Contact" says "Contact the seller through WhatsApp", and the page lede says details are "confirmed with you on WhatsApp", but no route except `/confirm` exposes a WhatsApp link. Adding one would publish `VITE_SELLER_WHATSAPP`, which is currently a personal test number in local `.env` — `AGENTS.md` forbids presenting that as the seller's business contact. Needs the verified seller number first.

**M6 — Google Fonts is loaded through a render-blocking `@import` (reported, not fixed).**
`src/styles.css:1` starts with `@import url("https://fonts.googleapis.com/css2?…")`. That chains three blocking round trips (HTML → CSS → Google CSS → font files) before first paint, and it cannot be made non-blocking from inside CSS. The Shopify theme already does this correctly (`shopify/layout/theme.liquid:15-28`: `preconnect` + `media="print" onload="this.media='all'"` + `<noscript>` fallback).
The fix belongs in `index.html`, which is outside the file surface this audit was allowed to change:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;500&display=swap" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="…same URL…"></noscript>
```

then delete the `@import` from `src/styles.css`.
**Fixed in the follow-up pass:** `index.html` now carries the `preconnect` pair, the `media="print" onload` stylesheet and the `<noscript>` fallback; the `@import` is gone from `src/styles.css`. Verified: the link's `media` is `all` after load and both preconnects are present.

**M7 — No responsive images; 1.85 MB of photography for a 390px screen (reported, not fixed).**
The ten files in `public/images/apon/` are 1200×1800 (one 1440×1800) WebP, 111–357 KB each, 1.85 MB total. `ProductArt` renders a single `src` with no `srcset`/`sizes`, so a 390px viewport downloads the full 1200px file for a ~175px-wide card slot. Home ships 10 of them (lazy, so the first row only). Fixing this needs generated width variants (600/900/1200) plus `srcset`/`sizes`; that means new files under `public/images/`, outside the allowed surface. Measured weights are in the table below.
**Fixed in the follow-up pass:** every photo now ships as 600/900/1200-wide WebP variants, and `ProductArt` emits `srcset` + `sizes`. A 390px viewport fetches the 600w file (58 KB for `c01` instead of 216 KB); the home page's ten cards now transfer ~554 KB instead of ~1.85 MB. See N1 for the `sizes` correction this pass needed.

**M8 — Shopify cart drawer declares `aria-modal` without a focus trap (reported).**
`shopify/sections/cart-drawer.liquid:4` sets `role="dialog" aria-modal="true"`, and `shopify/assets/theme.js:41-49` moves focus to the close button on open and restores it on close, but nothing traps Tab inside the panel and the rest of the page is not `inert`. Keyboard users can tab into the page behind the "modal" dialog.
**Fixed in the follow-up pass:** `theme.js` now has a `FOCUSABLE` selector, a `trap()` handler wired to `keydown`, and `setBackgroundInert()` which marks every sibling of the drawer's section `inert` while it is open. `replace()` also restores focus after a section refresh.

**M9 — Shopify hero has the same 2.1:1 focus ring (reported).**
`shopify/assets/base.css:152-155` sets the global sindoor ring; `shopify/assets/base.css:486-493` styles `.hero-collection-link` but adds no focus override, and `shopify/sections/hero.liquid:39` puts that button on the indigo hero. Same defect as M2, same one-line fix.
**Fixed in the follow-up pass:** `shopify/assets/theme.css:504-507` adds `.shantipur-hero :focus-visible { outline-color: var(--ivory) }`.

### Low

| ID | Finding | Status |
| --- | --- | --- |
| L1 | `.product-card-group` was meant to be indigo but rendered muted: `.product-card-copy p` (0,1,1) beat `.product-card-group` (0,1,0). The "EVERYDAY · PROTOTYPE" label lost its accent on every card. | Fixed — `.product-card-copy p.product-card-group`; verified `rgb(27, 35, 80)` |
| L2 | "1 items" grammar in two places: `src/pages/Confirm.tsx` reference summary and the bag link's `aria-label` in `src/components/Header.tsx`. | Fixed — verified "1 item · subtotal" and `Bag, 1 item` |
| L3 | 404 route was a bare `<h1>` + link with no explanation, and shared the home `<title>`. | Fixed — `src/pages/NotFound.tsx` with kicker, note and title |
| L4 | `QtyStepper` put `aria-label` on a plain `<div>`, which assistive tech ignores. | Fixed — `role="group"` |
| L5 | `catalogue.html` declared `height="1500"` for files that are 1800 tall (and `width="1200"` for the 1440-wide Benki par). | Fixed — real intrinsic dimensions |
| L6 | `catalogue.html` group filter: `role="group"` + `aria-label="Filter by group"` wrapped the visible "Group" text, so the visible label was not the accessible name. | Fixed — `aria-labelledby` on the segmented control |
| L7 | `catalogue.html` search only matched the `data-search` blob, so "705" (a price) found nothing. | Fixed — haystack now includes card text; "705" → 2 of 10 |
| L8 | Shopify `shopify/snippets/product-card.liquid:31` uses `<h3>` for product titles. On collection and search pages the order is h1 → h3, skipping h2. | Fixed — `heading_level` param; collection and search pass 2 |
| L9 | Shopify `shopify/assets/theme.js:104` sets `aria-disabled` but not `disabled` during add-to-cart, so the button stays clickable and can double-submit. | Fixed — sets both, restores the previous `disabled` state |
| L10 | Shopify `shopify/assets/theme.js:14` falls back to a hardcoded `'₹{{amount}}'` because `data-money-format` is never set on `<html>`; `window.AponTheme.money` is exported but never called. Dead code with a hardcoded currency. | Fixed — helper removed; `AponTheme` exports `drawer` and `showToast` only |
| L11 | Shopify `shopify/snippets/meta-tags.liquid:26-29` emits `og:image:width/height` from the original image while the URL is `image_url: width: 1200`. | Fixed — `og_width`/`og_height` describe the resized file |
| L12 | Shopify `shopify/layout/theme.liquid:32-36` loads five separate render-blocking stylesheets, and no product image is preloaded for the LCP. | Fixed — one `theme.css`; product LCP image preloaded with `imagesrcset` |
| L13 | Shopify `shopify/sections/main-collection.liquid:31` sets `aria-controls="FacetSidebar"`, but `shopify/snippets/facets.liquid:58` only renders that element when `enable_filtering` is on. | Fixed — `show_facets` gates the toggle and the sidebar together |
| L14 | Shopify cart remove and quantity buttons are `type="button"` with JS-only handlers, despite `theme.js:4` claiming "Everything degrades to plain forms without JS". | Fixed — remove is a submit button for a per-line hidden form |
| L15 | Unknown routes return HTTP 200 (SPA fallback via `public/_redirects`), so `/nope` is a soft 404. | Fixed — `noindex` on unknown routes and unknown saree ids |
| L16 | At 768 the product page keeps two columns: the image is 330px wide and the copy column 310px, leaving a large empty area under the image and wrapping the facts awkwardly. Usable, but the weakest composition in the set. | Fixed — single column at ≤900px, image capped at 440px and centred |
| L17 | `public/images/c01-photo.webp` … `c10-photo.webp` are documented originals kept "for reference" (`public/images/SOURCES.md`) but still ship in `dist/` — ~1.85 MB of unreferenced files. | Fixed — moved to `docs/originals/`, `SOURCES.md` updated |
| L18 | The Bag nav link never gets `aria-current`, so no nav item marks the current page on `/bag`. | Fixed — `aria-current="page"` when `pathname === "/bag"` |
| L19 | The prototype is fully indexable (no `robots` meta, no `noindex`). For a demo storefront with demo amounts that is a product decision, not a bug. | Reported — still open |

## Fixes applied

Only `src/`, `catalogue.html` and `catalogue.csv` were in scope. `shopify/` was not edited. No commerce behaviour, product data, price or order-flow code was changed.

| File | Change |
| --- | --- |
| `src/main.tsx` | Focus `#main-content` only on real route changes (H1); call `useDocumentMeta` (H2); route `*` to `NotFound` (L3) |
| `src/lib/meta.ts` | New. Per-route title, description, canonical, `og:*`, `twitter:*` (H2) |
| `src/pages/NotFound.tsx` | New. 404 with kicker, explanatory note and return link (L3) |
| `src/pages/Product.tsx` | Pass `priority` to the detail image (M1) |
| `src/components/ProductArt.tsx` | `priority` prop → `loading="eager"` + `fetchPriority="high"` (M1) |
| `src/pages/Confirm.tsx` | Singular/plural item count (L2) |
| `src/components/Header.tsx` | Singular/plural bag `aria-label` (L2) |
| `src/components/QtyStepper.tsx` | `role="group"` on the stepper (L4) |
| `src/styles.css` | Hero focus ring (M2); toast `pointer-events` + mobile top placement (M3); card-group specificity (L1); `.state-page-note` (L3) |
| `catalogue.html` | Real image dimensions (L5); group filter labelling (L6); search haystack (L7); `og:*`/`twitter:*` tags |

`catalogue.csv` was reviewed but not edited — see M4.

## Verification

```
npm test        → 1 file, 10 tests passed
npm run typecheck → clean (tsc --noEmit -p tsconfig.app.json)
npm run build   → 65 modules, built in 980ms, catalogue.html copied to dist/
```

Build output (after):

```
dist/index.html                 0.72 kB │ gzip:  0.43 kB
dist/assets/index-B_X4FM70.css 27.00 kB │ gzip:  6.48 kB
dist/assets/index-CUdBitTM.js 302.48 kB │ gzip: 94.78 kB
```

Before the fixes: CSS 26.76 kB (6.44 kB gzip), JS 299.37 kB (93.94 kB gzip). The +3.1 kB JS is the metadata module.

Built-site checks against `vite preview` (port 5200):

```
/               200  title "Apon (আপন) — Sarees, considered"   11 images, 0 broken
/saree/c05      200  title "Nilambari — Apon (আপন)"             1 image,  0 broken
/saree/c10      200  title "Apon Edit 10 — Apon (আপন)"          1 image,  0 broken
/bag            200  title "Your bag — Apon (আপন)"
/policies       200  title "Policies & contact — Apon (আপন)"
/catalogue.html 200  10 images, all loaded from /images/apon/…
/nope           200  title "Page not found — Apon (আপন)"
console errors: none
```

`catalogue.html` in `dist/` rewrites `public/images/…` to `images/…` (`scripts/copy-catalogue.mjs`), so the served copy loads all ten photos; the repo-root copy still opens from disk.

Shopify theme (read-only):

```
cd shopify && shopify theme check        → 43 files, 0 errors, 8 warnings (all RemoteAsset for Google Fonts)
cd shopify && node scripts/check-structure.mjs → OK — 12 JSON, 31 Liquid, 19 sections, 10 snippets, 18 assets
```

Automated checks per viewport (1440 / 768 / 390), all routes:

- horizontal overflow: none
- broken images: none
- console errors / page errors / failed requests / HTTP ≥400: none
- heading-level jumps: none
- duplicate `id`s: none
- exactly one `<h1>` per route: yes
- images without `alt`: none
- contrast: 179 samples, 0 failures
- reduced motion: `body::before` and hero border animations both `none`, `scroll-behavior: auto`
- forced colors: hero text and controls remain legible; no content lost

## Post-fix verification

Re-verified on 2026-12-16 after both follow-up builds landed (React `ses_d8264fedcffebKsT6czWBmU5w6`, Shopify `ses_d8264fed6ffeQNtz1F2cxrPEzX`). Nothing was redone from scratch: the same harness was re-run against the new build, and each claimed fix was checked in the built site or the theme source.

### Commands

```
npm test         → 1 file, 10 tests passed
npm run typecheck → clean (tsc --noEmit -p tsconfig.app.json)
npm run build    → 65 modules, 909ms, catalogue.html copied to dist/
                   index.html 1.38 kB (0.61 gzip)
                   CSS 27.00 kB (6.42 gzip) · JS 302.87 kB (94.95 gzip)

cd shopify && shopify theme check
                 → 44 files inspected, 0 errors, 8 warnings (all RemoteAsset, Google Fonts)
cd shopify && node scripts/check-structure.mjs
                 → OK — 12 JSON files, 32 Liquid files, 19 sections, 11 snippets, 14 assets
```

### Spot-checks

| Item | Method | Result |
| --- | --- | --- |
| M4 `catalogue.csv` tags | parsed both CSVs | **PASS** — `Everyday, colour:Lavender, swatch:#B9A6D9, prototype, illustrative styling, demo amount`, identical to `shopify/products.csv` |
| M6 font loading | computed `media` on the stylesheet link | **PASS** — `media="all"` after load, 2 preconnects, `<noscript>` fallback present |
| M7 `srcset` at 390 | `currentSrc` on a home card | **PASS** — `plain-ground-santipuri-600.webp`, `sizes` present, 600/900/1200 candidates |
| M7 `srcset` at 1440 | `currentSrc` on a home card | **PASS** — 600w (correct for a 234px slot at 1×) |
| L15 `noindex` | `meta[name=robots]` | **PASS** — `noindex` on `/nope` and `/saree/missing`; absent on `/saree/c01` |
| L16 768 product | grid columns + geometry | **PASS** — one column (`675.844px`), image 440px wide, copy starts 26px below the image, no overflow |
| L18 `aria-current` | attribute on `.bag-link` at `/bag` | **PASS** — `aria-current="page"` |
| L2 item count | confirm page text | **PASS** — "1 item · subtotal" |
| H3 `prototype_mode` | `config/settings_schema.json`, `config/settings_data.json` | **PASS** — `"default": true`, `"prototype_mode": true` in both `current` and the preset |
| H3 rendered branch | static reconstruction at 1440 and 390 | **PASS** — disabled "Checkout disabled" button, prototype note visible, no add-to-cart form |
| M8 focus trap | `theme.js` source | **PASS** — `FOCUSABLE`, `trap()` on `keydown` Tab, `setBackgroundInert()` marks siblings `inert`, focus restored on close and after `replace()` |
| M9 hero focus ring | `theme.css` | **PASS** — `.shantipur-hero :focus-visible { outline-color: var(--ivory) }` |
| L8 heading levels | `product-card.liquid` + callers | **PASS** — `heading_level` param, default 3; collection and search pass 2 |
| L9 disabled state | `theme.js` | **PASS** — sets `aria-disabled` and `disabled`, restores the previous value |
| L10 money helper | `theme.js` export | **PASS** — `window.AponTheme = { drawer, showToast }`; no `money()` |
| L11 `og:image` dims | `meta-tags.liquid` | **PASS** — `og_width`/`og_height` derived from the resized width |
| L12 merged CSS + preload | `theme.liquid`, `assets/` | **PASS** — one `theme.css` (52 KB), product LCP image preloaded with `imagesrcset` |
| L13 `aria-controls` | `main-collection.liquid` | **PASS** — `show_facets` gates the toggle and the sidebar together |
| L14 no-JS cart | `main-cart.liquid` | **PASS** — remove is `type="submit" form="CartRemove-N"` backed by a hidden per-line form |
| L17 originals | `dist/` vs `docs/originals/` | **PASS** — 10 originals in `docs/originals/`, none in `dist/`; `SOURCES.md` updated |
| Regression sweep | 1440/390 home, product, policies, catalogue | **PASS** — 0 overflow, 0 broken images, 0 console errors |

19/19 automated checks passed (`artifacts/audit/final-check.mjs`).

### Regressions found and fixed

**N1 — Product hero image lost sharpness on 2× displays (fixed).**
The new `srcset` used one `sizes` value for both the 5-column grid card (~234px) and the product detail image (~588px). `sizes="… 30vw"` under-declared the detail slot, so a 2× desktop picked the 900w file for a 588px slot (1.53× density) where the pre-`srcset` build always served 1200w (2.04×).
Fix: `src/components/ProductArt.tsx` now takes a `sizes` prop; `src/pages/Product.tsx` passes `DETAIL_IMAGE_SIZES = "(min-width: 901px) 45vw, 90vw"`. Verified: 1440@1× → 900w, 1440@2× → 1200w, 390@2× → 900w.

No other regression was found. The `dist/` payload grew from 4.28 MB to 5.12 MB because each photo now ships four files, but the bytes a visitor downloads fell: the home page's ten cards transfer ~554 KB instead of ~1.85 MB.

### New findings

**N2 — Shopify prototype note repeats its own badge (reported, not fixed).**
`shopify/sections/main-product.liquid:74-76` renders `<strong>{{ 'prototype.badge' | t }}.</strong> {{ 'prototype.product_note' | t }}`, and `shopify/locales/en.default.json:53-56` makes the note start with "Prototype —". The page reads "**Prototype.** Prototype — checkout is disabled…". Either drop the badge or drop the leading word from `prototype.product_note` / `prototype.cart_note`.

**N3 — Shopify disabled checkout button is hard to read (reported, not fixed).**
`shopify/assets/theme.css:557-561` renders `[disabled]` buttons at `opacity: 0.55`, which puts white on sindoor at roughly 1.9:1. Disabled controls are exempt from WCAG 1.4.3, but in prototype mode this button is the only action on the page and it carries the message, so it should stay legible — for example a solid `--paper` background with `--muted` text instead of a faded primary.

### Remaining issues after this pass

See [Remaining issues](#remaining-issues) for the consolidated list. In short: M5 (WhatsApp link), L19 (indexability), N2 and N3 (Shopify copy and disabled-button contrast), the Shopify direct-`/checkout` edge case, and the grid `sizes` over-declaration.

## Screenshots

`artifacts/screenshots/audit/before/` (44 files) and `artifacts/screenshots/audit/after/` (45 files), full-page unless noted. Both folders cover every audited route at 1440, 768 and 390.

| Screen | 1440 | 390 |
| --- | --- | --- |
| Home | `before/home-1440.png` → `after/home-1440.png` | `before/home-390.png` → `after/home-390.png` |
| Product (`c01`) | `before/product-c01-1440.png` → `after/product-c01-1440.png` | `before/product-c01-390.png` → `after/product-c01-390.png` |
| Bag (filled) | `before/bag-filled-1440.png` → `after/bag-filled-1440.png` | `before/bag-filled-390.png` → `after/bag-filled-390.png` |
| Checkout | `before/checkout-1440.png` → `after/checkout-1440.png` | `before/checkout-390.png` → `after/checkout-390.png` |
| Confirm | `before/confirm-1440.png` → `after/confirm-1440.png` | `before/confirm-390.png` → `after/confirm-390.png` |
| `catalogue.html` | `before/catalogue-1440.png` → `after/catalogue-1440.png` | `before/catalogue-390.png` → `after/catalogue-390.png` |

Also captured: `product-c05`, `product-c10`, `product-missing`, `bag-empty`, `policies`, `404` at all three widths; `checkout-validation-*`; `home-forced-colors-*`; `focus-skip-link-1440.png` and `focus-hero-cta-1440.png` (after only).

`artifacts/screenshots/audit/final/` holds the post-fix set, taken against the final build:

| Screen | 1440 | 390 |
| --- | --- | --- |
| Home | `final/home-1440.png` | `final/home-390.png` |
| Product (`c01`) | `final/product-1440.png` | `final/product-390.png` |
| Bag (filled) | `final/bag-1440.png` | `final/bag-390.png` |
| Checkout | `final/checkout-1440.png` | `final/checkout-390.png` |
| Confirm | `final/confirm-1440.png` | `final/confirm-390.png` |
| `catalogue.html` | `final/catalogue-1440.png` | `final/catalogue-390.png` |
| Policies | `final/policies-1440.png` | `final/policies-390.png` |

Plus `final/product-768.png` (the single-column tablet layout) and `final/shopify-prototype-product-1440.png` / `-390.png` — a **static reconstruction** of the Shopify prototype-mode product page, not a Shopify render: no store was available, so `artifacts/audit/shopify-static.mjs` inlines the theme's real `theme.css`, the real `:root` tokens from `config/settings_data.json`, the real locale strings and the `prototype_mode` branch of `sections/main-product.liquid`. The generated page is `final/shopify-prototype-product.html`.

Harness scripts (local only — `artifacts/` is gitignored): `artifacts/audit/audit.mjs` (full sweep), `verify.mjs` (fix verification), `dist-check.mjs` (built site), `final-check.mjs` (post-fix spot-checks), `shopify-static.mjs` (theme reconstruction), `dpr.mjs` (srcset density), `weight.mjs`, `dims.mjs`, `probe.mjs`, `skip.mjs`, `skip2.mjs`, `csv.mjs`. Raw results: `artifacts/screenshots/audit/before.json` and `after.json`.

## Remaining issues

Open after the post-fix pass:

1. **M5** Policies has no WhatsApp contact link — blocked on a verified seller number.
2. **L19** Prototype is indexable — a product decision.
3. **N2** Shopify prototype note repeats its own badge (`shopify/sections/main-product.liquid:74-76`, `shopify/locales/en.default.json:53-56`).
4. **N3** Shopify disabled checkout button at `opacity: 0.55` is ~1.9:1 (`shopify/assets/theme.css:557-561`).
5. **Shopify direct-`/checkout`** — `prototype_mode` removes the theme's own entry points, but a direct visit to `/checkout` with an existing cart still reaches Shopify's hosted checkout. Needs a store-level control.
6. **`sizes` grid accuracy** — `30vw` over-declares the 5-column card slot at 1440.

Closed in the post-fix pass: M4, M6, M7, L15, L16, L17, L18 (React/catalogue) and H3, M8, M9, L8–L14 (Shopify).

Not verified: real-device rendering, Safari/Firefox, Lighthouse (not installed — bundle sizes and image weights are reported instead), and any live Shopify storefront rendering (no store available; the theme was reviewed statically, with `theme check`, `check-structure.mjs` and the static reconstruction above).

## Shopify theme review (read-only)

Reviewed at 2026-12-16 12:45 local; re-checked at 13:05 after the Shopify follow-up build. `shopify/` was not edited by this audit — it belongs to the Shopify child.

**Structure and parity that is already right:** 19 sections and 11 snippets all resolve; `theme check` reports 0 errors across 44 files; `check-structure.mjs` passes; the locale file covers every key the snippets use (`illustrative_styling_*`, `prototype.*`); fonts load non-blocking with a `<noscript>` fallback; `prefers-reduced-motion` disables all animation; the skip link, `aria-current`, `aria-expanded` disclosures and the `role="status"` toast are present; `product-art.liquid` uses `role="img"` + `aria-label` with an empty inner `alt`, which is the correct pattern; `responsive-image.liquid` emits `srcset`/`sizes`; the honesty labels ("Illustrative styling · prototype", "Demo amount, not a sale price") appear wherever a price or image does.

**Issues, by file** (status as of the post-fix pass):

| File | Issue | Severity | Status |
| --- | --- | --- | --- |
| `shopify/sections/main-product.liquid`, `shopify/sections/main-cart.liquid`, `shopify/sections/cart-drawer.liquid` | Hosted checkout can collect demo amounts once inventory is added (H3) | High | Fixed — `prototype_mode` (default on) |
| `shopify/sections/cart-drawer.liquid:4`, `shopify/assets/theme.js` | `aria-modal="true"` with no focus trap and no `inert` background (M8) | Medium | Fixed — `trap()` + `setBackgroundInert()` |
| `shopify/assets/theme.css:504-507`, `shopify/sections/hero.liquid:39` | Hero focus ring 2.10:1 on indigo (M9) | Medium | Fixed — ivory ring |
| `shopify/products.csv` vs `catalogue.csv` | Tag formats diverge; `shopify/README.md` claims they match (M4) | Medium | Fixed — `catalogue.csv` now matches |
| `shopify/snippets/product-card.liquid` | `<h3>` product titles skip h2 on collection/search pages (L8) | Low | Fixed — `heading_level` param |
| `shopify/assets/theme.js` | `aria-disabled` without `disabled` during add-to-cart (L9) | Low | Fixed |
| `shopify/assets/theme.js` | `data-money-format` never set; `AponTheme.money` unused, hardcoded `₹` (L10) | Low | Fixed — helper removed |
| `shopify/snippets/meta-tags.liquid` | `og:image:width/height` from the original, URL at width 1200 (L11) | Low | Fixed — `og_width`/`og_height` |
| `shopify/layout/theme.liquid` | Five render-blocking stylesheets; no LCP image preload (L12) | Low | Fixed — one `theme.css` + preload |
| `shopify/sections/main-collection.liquid`, `shopify/snippets/facets.liquid` | `aria-controls` can point at a missing `#FacetSidebar` (L13) | Low | Fixed — `show_facets` gates both |
| `shopify/sections/main-cart.liquid`, `shopify/sections/cart-drawer.liquid`, `shopify/assets/theme.js` | Remove/quantity controls need JS despite the "degrades to plain forms" comment (L14) | Low | Fixed — per-line hidden forms |
| `shopify/sections/main-product.liquid:74-76`, `shopify/locales/en.default.json:53-56` | Prototype note repeats its own badge: "**Prototype.** Prototype — checkout is disabled…" (N2) | Low | Open |
| `shopify/assets/theme.css:557-561` | `[disabled]` at `opacity: 0.55` puts the only action on the page at ~1.9:1 (N3) | Low | Open |
| `shopify/sections/main-product.liquid` | Quantity input has no `max`; the React storefront caps at 5 per style | Low | Open |
| `shopify/sections/main-collection.liquid`, `shopify/sections/main-product.liquid` | `data-sort-form` and `data-mobile-add` are never read by `theme.js` | Low | Open |
| `shopify/sections/cart-drawer.liquid` | Inline `style="width: 100%"` on the checkout button | Low | Open |
| `shopify/assets/theme.js:66-73` | `drawer.replace()` swaps `innerHTML` and drops focus if the focused control was inside | Low |

**Design parity notes (not defects):** the theme's cart copy says "Calculated at checkout" / "Taxes and shipping are calculated at checkout" where the React site says "Confirmed on WhatsApp" — correct for a Shopify store, but it means the two storefronts tell customers different things about shipping. The theme's story reveal is a native `<details>` (click only) where the React site also opens on hover and focus; `src/data/README.md` requires hover, focus and tap, so the theme is narrower than the documented rule.

## Follow-up fixes (same day)

Applied after the audit, outside the file surface the audit was allowed to change.

| ID | Fix | Files |
| --- | --- | --- |
| M4 | `catalogue.csv` tags now match the Shopify theme: `Everyday, colour:Lavender, swatch:#B9A6D9, prototype, illustrative styling, demo amount`. Regenerated; 10 rows × 28 columns, every row carries `colour:` and `swatch:`. | `scripts/build-catalogue-csv.mjs`, `catalogue.csv` |
| M6 | Google Fonts moved out of the CSS `@import` into `index.html`: two `preconnect`s, a `media="print" onload="this.media='all'"` stylesheet and a `<noscript>` fallback. Verified: the link's media flips to `all`, all three families load, no console errors. | `index.html`, `src/styles.css` |
| M7 | 600/900/1200-wide WebP variants (quality 80) for all ten photos, wired through `srcset`/`sizes` in `ProductArt` and `catalogue.html`. At 390 the home page now fetches ten `-600.webp` files (23–80 KB) instead of the 111–357 KB originals. | `public/images/apon/*-{600,900,1200}.webp`, `src/components/ProductArt.tsx`, `catalogue.html`, `scripts/copy-catalogue.mjs` |
| L15 | Soft 404s are `noindex`: unknown routes and unknown saree ids emit `<meta name="robots" content="noindex">` through `useDocumentMeta`. The SPA fallback is unchanged. | `src/lib/meta.ts` |
| L16 | Below 900px the product detail is a single column with the image capped at 440px and centred; at 768 the copy is full width and the facts no longer wrap. | `src/styles.css` |
| L17 | The ten Pexels originals moved to `docs/originals/`, so `dist/` no longer ships them. `SOURCES.md` paths updated. | `docs/originals/`, `public/images/SOURCES.md` |
| L18 | The Bag nav link gets `aria-current="page"` on `/bag`. | `src/components/Header.tsx` |

Also fixed while in `catalogue.html`: Anshpar's intrinsic dimensions were declared `1200×1800`; the file is `1800×1200`.

Left as reported at the time: **M5** (no WhatsApp link — needs a verified seller number) and **L19** (the prototype stays indexable; that is the owner's decision). The Shopify items (H3, M8, M9, L8–L14) were fixed in the Shopify child's own follow-up build and are verified in [Post-fix verification](#post-fix-verification).
