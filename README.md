# Apon (আপন)

Phase 1 storefront MVP for a single-seller saree store. The app is static: no database, accounts, payment collection or server functions. Customers build a bag, enter fulfilment details and choose whether to send a prefilled WhatsApp message. An order is not placed until the customer presses Send in WhatsApp.

## Run locally

Use Node.js 22.12 or newer.

```powershell
npm install
Copy-Item .env.example .env
# Set VITE_SELLER_WHATSAPP to the seller's India number in international digits-only format.
npm run dev
```

The seller number must be `91` followed by a valid 10-digit Indian mobile number. It is a public contact value, not a secret. Builds fail when it is missing or malformed. Do not put payment credentials or other secrets in `VITE_` variables.

## Verify and build

```powershell
npm test
npm run typecheck
npm run build
npm run preview
npm audit
```

The build output is `dist/`. Cloudflare Pages should use `npm run build` and `dist` as its build output directory. `public/_redirects` keeps client-side deep links working.

## Cloudflare Pages

This project is configured for a direct Pages upload. Authenticate Wrangler with `npx wrangler login`, then run:

```powershell
npm run deploy:pages
```

The script builds the app and deploys `dist/` to the `apon-prototype` Pages project on the `main` production branch. The first deployment creates the project if it does not exist. Change the project name or branch in `package.json` if needed. The Pages URL is public to anyone who has it.

## GitHub Pages

Every push to `main` runs `.github/workflows/deploy.yml`, which builds with `VITE_BASE=/apon/` and publishes `dist/` to GitHub Pages at <https://swappy-ops.github.io/apon/>. The workflow copies `dist/index.html` to `dist/404.html` so deep links such as `/apon/saree/c01` still load the app.

The seller number is compiled into the client, so it is a public contact value rather than a secret. The workflow falls back to the placeholder `919999999999` until the owner adds the repository secret `VITE_SELLER_WHATSAPP` (Settings → Secrets and variables → Actions) with the verified number; the next run picks it up. Never commit `.env`.

To build the same sub-path output locally:

```powershell
$env:VITE_BASE="/apon/"; $env:VITE_SELLER_WHATSAPP="919999999999"; npm run build
```

## Phase 1 boundaries

- Product data lives in `src/data/catalogue.json`: sixteen patterns, each holding its colourways. The client flattens it through `shared/catalogue.ts`, where a colourway is the purchasable SKU.
- Prices are calculated as source price × 1.01 and rounded to integer paise.
- Shipping, availability and payment are confirmed on WhatsApp; no payment is collected here.
- The bag is stored in `localStorage`; checkout details and the order preview are stored in `sessionStorage`.
- Product imagery is either a genuine supplier catalogue photograph or an AI-generated catalogue image; neither is a verified photograph of the listed saree. The storefront labels each image with its kind, and the source archive and the per-colourway mapping are recorded in [`public/images/SOURCES.md`](public/images/SOURCES.md). Each image ships as 600/900/1200-wide WebP variants used through `srcset`/`sizes`; the untouched originals live in `docs/originals/` and are not part of the build. Replace the imagery with actual product photos only when the owner has permission to use those photos and has confirmed that they accurately represent the items.
- Every colourway starts as `awaiting-supplier-confirmation`. Nothing is presented as in stock.
- Missing policy details are described on the site as “Confirmed on WhatsApp before payment.”

## Catalogue exports

- `catalogue.html` at the repo root is a standalone, self-contained catalogue of every pattern and colourway with search, a group filter and a print layout. It is generated from `src/data/catalogue.json` with `node scripts/build-catalogue-html.mjs`, opens directly from disk (images resolve through `public/images/...`) and is copied to `dist/catalogue.html` at build time, so it is also served at `/catalogue.html`.
- `catalogue.csv` uses Shopify's product-import columns and is generated from `src/data/catalogue.json` with `node scripts/build-catalogue-csv.mjs`, one row per colourway. Rows are drafts (`Published = FALSE`, `Status = draft`) and `Image Src` holds a site-relative path; replace it with a public URL before importing images.
- Both generators run as part of `npm run build`, so the exports cannot drift from the data.

## Before going live

The owner must confirm:

- Supply/resale permission and that the listed source prices/products are still valid.
- Product availability and final product details.
- Confirm that AI-generated catalogue imagery is appropriate for the live storefront; replace it with licensed, accurate product photos when available.
- Confirm each colourway's supplier availability, price and fabric details before any colourway leaves `awaiting-supplier-confirmation`.
- Proofread every supplier-supplied name, description and claim before publishing, without changing its meaning.
- Shipping destinations, dispatch process, delivery estimates and charges.
- Return, exchange and refund eligibility and process.
- Payment method and timing.
- Legal business identity, support contact and response hours.
- Privacy, retention and deletion practices.
- GST/tax treatment and any required business disclosures.

This MVP does not include a payment gateway, backend, or shipping-carrier integration. A live `PLAN.md` was not present in the project root.

## Shantipur visual layer

- The palette is explicitly a visual interpretation “inspired by Shantipur weaving.” The ten Apon products are not represented as Shantipuri, handloom or GI-certified products.
- The home page keeps the collection and a brief palette note; it does not include a map, map API, or interactive regional guide.
- The woven-border pattern and navigation icons are original project artwork. Bengali type uses [Noto Serif Bengali from Google Fonts](https://fonts.google.com/specimen/Noto+Serif+Bengali).
- The landing-page footer reads “A design tribute to Shantipur, Nadia.”
