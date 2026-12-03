# Cott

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

The script builds the app and deploys `dist/` to the `cott-prototype` Pages project on the `main` production branch. The first deployment creates the project if it does not exist. Change the project name or branch in `package.json` if needed. The Pages URL is public to anyone who has it.

## Phase 1 boundaries

- Product data lives in `src/data/products.json`; the client imports it through `shared/catalogue.ts`.
- Prices are calculated as source price × 1.01 and rounded to integer paise.
- Shipping, availability and payment are confirmed on WhatsApp; no payment is collected here.
- The bag is stored in `localStorage`; checkout details and the order preview are stored in `sessionStorage`.
- Product imagery uses distinct, colour-matched Pexels stock photos as illustrative styling, not photographs of the listed sarees. The storefront labels them as illustrative; sources and creators are recorded in [`public/images/SOURCES.md`](public/images/SOURCES.md). Replace them with actual product photos only when the owner has permission to use those photos and has confirmed that they accurately represent the items.
- Missing policy details are described on the site as “Confirmed on WhatsApp before payment.”

## Before going live

The owner must confirm:

- Supply/resale permission and that the listed source prices/products are still valid.
- Product availability and final product details.
- Confirm that illustrative stock photography is appropriate for the live storefront; replace it with licensed, accurate product photos when available.
- Shipping destinations, dispatch process, delivery estimates and charges.
- Return, exchange and refund eligibility and process.
- Payment method and timing.
- Legal business identity, support contact and response hours.
- Privacy, retention and deletion practices.
- GST/tax treatment and any required business disclosures.

This MVP does not include a payment gateway, backend, or shipping-carrier integration. A live `PLAN.md` was not present in the project root.

## Shantipur visual layer

- The palette is explicitly a visual interpretation “inspired by Shantipur weaving.” The ten Cott products are not represented as Shantipuri, handloom or GI-certified products.
- The home page keeps the collection and a brief palette note; it does not include a map, map API, or interactive regional guide.
- The woven-border pattern and navigation icons are original project artwork. Bengali type uses [Noto Serif Bengali from Google Fonts](https://fonts.google.com/specimen/Noto+Serif+Bengali).
- The landing-page footer reads “A design tribute to Shantipur, Nadia.”
