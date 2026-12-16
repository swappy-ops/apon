# Apon (আপন)

A single-seller saree storefront: a React + Vite storefront served by an Express
API with a SQLite order record, Cashfree hosted checkout, buyer tracking, and an
internal delivery/dispute workflow. This is an operational pilot, not a
marketplace, escrow service, or automated fund-release system.

This repository is the consolidation of three earlier repositories:

| Repository | What happened to it |
| --- | --- |
| `apon` | **Canonical.** The React storefront, catalogue, imagery and design docs live here. |
| `Shantipur` | Its Express/SQLite/Cashfree backend was ported into `server/` and its tracking and admin screens into the React app. Archived. |
| `cott` | Superseded duplicate of the storefront. Archived. |
| `apan` | Empty placeholder. Archived. |

## Architecture

- **React 19 + Vite + TypeScript** renders the storefront (`src/`). The bag lives
  in `localStorage`; checkout details live in `sessionStorage`.
- **Express** (`server/`) serves the built app from `dist/` and the JSON API.
- **SQLite (`better-sqlite3`)** stores the sellable SKUs, order snapshots,
  checkout attempts, Cashfree payment IDs, refunds and an event history.
  Startup migrations are additive.
- **`src/data/catalogue.json` is the single source of truth** for what can be
  sold. The server seeds `products` from it on every start; the seller only
  controls `in_stock`. Prices are integer paise, computed as source price × 1.01.
- **Cashfree PG** creates server-side hosted-checkout orders. The browser
  receives only a `payment_session_id`; app ID and secret stay on the server.
  Payment state changes only after a signed webhook triggers a Cashfree API
  lookup, or the buyer's tracking page asks the server to perform that lookup.
- **WhatsApp** is a user-initiated click-to-chat handoff. The message is prepared
  and URL-encoded; the customer still presses Send.
- **Admin** uses a scrypt password hash, a short-lived HttpOnly/SameSite session
  cookie, same-origin checks for writes, and protected API routes.

## Run locally

Use Node.js 22.12 or newer.

```powershell
npm install
Copy-Item .env.example .env
# Set SELLER_WHATSAPP_NUMBER, STORE_NAME and ADMIN_PASSWORD_HASH in .env
npm run build
npm start
```

Open `http://localhost:3000`. Admin is at `/admin`.

For frontend work with hot reload, run the API and Vite together:

```powershell
npm run dev:server   # Express on :3000
npm run dev          # Vite on :5173, proxies /api to :3000
```

Generate the admin password hash in an interactive terminal (input is not
echoed):

```powershell
npm run admin:hash
```

Copy the resulting `ADMIN_PASSWORD_HASH=...` value into `.env`. Admin sessions
are in-memory, expire after eight hours, and are invalidated on process restart.
Run one app process per SQLite database.

## Environment configuration

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP listen port; defaults to `3000`. |
| `PUBLIC_URL` | Public base URL used for Cashfree return/webhook URLs and order links. Use the actual HTTPS URL outside local development. |
| `DATABASE_PATH` | SQLite file path; defaults to `./data/store.sqlite`. |
| `SESSION_SECRET` | Random local runtime secret created by `npm run host:pc` when `.env` is missing. |
| `CASHFREE_APP_ID` | Cashfree PG app/client ID. |
| `CASHFREE_SECRET_KEY` | Server-only Cashfree PG secret. Never expose it to the browser or commit it. |
| `CASHFREE_ENV` | `sandbox` by default; `production` is explicit and requires an HTTPS `PUBLIC_URL`. |
| `SELLER_WHATSAPP_NUMBER` | Seller WhatsApp number with country code, digits only. |
| `ADMIN_PASSWORD_HASH` | Scrypt hash made with `npm run admin:hash`. Never configure a default password. |
| `PROTECTION_WINDOW_HOURS` | Seller-backed delivery protection window in hours from recorded delivery; default `48`. |
| `STORE_NAME` | Store name shown in the storefront and WhatsApp text. |
| `NODE_ENV` | Set `production` behind HTTPS to enable Secure admin cookies. |

## Order flow

1. The buyer builds a bag and enters name, mobile and address.
2. `POST /api/orders` validates the input, re-reads prices and stock from
   SQLite, and records the order with an `Idempotency-Key`.
3. If Cashfree is configured, the server creates a hosted-checkout session and
   the confirmation page offers **Pay online**. Otherwise the order stays
   unpaid and the buyer coordinates payment on WhatsApp.
4. The confirmation page shows the order ID, the WhatsApp handoff and a link to
   `/track/:id?p=<last 4 digits of phone>`.
5. The tracking page shows payment, shipment and protection state, retries
   checkout, confirms delivery, and opens a dispute inside the window.

## Admin operations

Sign in at `/admin`.

- Review orders and their distinct payment, shipment and buyer-protection states.
- Create/copy a buyer checkout or tracking message, add a courier reference,
  explicitly record delivery, review disputes, request Cashfree refunds, and
  re-check provider refund status.
- Products & stock lists every catalogue SKU and toggles availability. The
  catalogue itself is code-owned: edit `src/data/catalogue.json` and rebuild.
- The event history records order, payment, delivery, buyer confirmation,
  dispute, refund and protection-eligibility events.

## Cashfree Sandbox

1. Create/enable a Cashfree PG Sandbox application and put its **Sandbox** App ID
   and Secret Key in `.env`.
2. Keep `CASHFREE_ENV=sandbox`. The server calls `POST /pg/orders` and the
   client opens Cashfree's hosted checkout with the returned session ID.
3. Set `PUBLIC_URL` to an address Cashfree can reach. `localhost` is not
   reachable from Cashfree; use a secured public tunnel or a deployed pilot.
4. In the Cashfree Sandbox dashboard, configure a webhook URL of
   `https://YOUR_HOST/api/webhooks/cashfree`.
5. The webhook handler verifies `x-webhook-signature` using
   `x-webhook-timestamp + raw body` and HMAC-SHA256, then fetches the
   payment/refund status from Cashfree and checks order ID, amount and currency
   before changing local state.

`npm run host:pc` starts the app on a personal Windows PC, creates a startup
SQLite backup, and opens a temporary Cloudflare tunnel when `cloudflared` is
installed. The tunnel URL changes on restart; update the Cashfree dashboard
webhook when it does.

## Buyer protection, settlement and limitations

Cashfree payment collection is **not automatically escrow**. This application
does not custody funds or provide legal escrow. Standard PG settlement to the
merchant is governed by the merchant account and Cashfree's policies. The app
only records the seller's delivery-protection workflow.

`payment_status`, `shipment_status`, `protection_status` and
`settlement_status` are separate fields and never change each other implicitly.
`settlement_status` cannot become `settled` without a stored settlement ID/UTR
or an explicit manual reference (enforced by a SQLite trigger).

## Catalogue and imagery

- Product data lives in `src/data/catalogue.json`: sixteen patterns, each
  holding its colourways. A colourway is the purchasable SKU.
- Every colourway starts as `awaiting-supplier-confirmation`. Nothing is
  presented as in stock.
- Product imagery is either a genuine supplier catalogue photograph or an
  AI-generated catalogue image; neither is a verified photograph of the listed
  saree. The storefront labels each image with its kind, and the source archive
  and per-colourway mapping are recorded in
  [`public/images/SOURCES.md`](public/images/SOURCES.md).
- `catalogue.html` and `catalogue.csv` are generated from the JSON by
  `npm run build`, so the exports cannot drift from the data.
- `shopify/` holds a separate Shopify theme export of the same catalogue. It is
  not part of the Node app.

## Verify and build

```powershell
npm test          # vitest + build + 67 server integration checks
npm run typecheck
npm run build
npm audit
```

The server suite uses a temporary SQLite database and mocked Cashfree HTTP
calls. A passing mock suite is not proof that live Sandbox keys and the webhook
URL are configured correctly.

## Deployment

Use a Node host with a **persistent writable disk** (a small VPS or a managed
Node service with an attached persistent volume). Set `DATABASE_PATH` to that
mounted disk, `PUBLIC_URL` to the public HTTPS URL, `NODE_ENV=production`, and
keep `CASHFREE_ENV=sandbox` until the Sandbox end-to-end check is complete.
Ephemeral/serverless filesystems can lose the SQLite database.

Back up the SQLite database and its WAL state with a SQLite-aware method (the
startup backup uses SQLite's online backup API). Keep a single process per
database and test restores.

## Before going live

The owner must confirm:

- Supply/resale permission and that the listed source prices are still valid.
- Product availability and final product details for every colourway.
- That AI-generated catalogue imagery is appropriate for the live storefront;
  replace it with licensed, accurate product photos when available.
- Shipping destinations, dispatch process, delivery estimates and charges.
- Return, exchange and refund eligibility and process.
- Payment method and timing, legal business identity, support contact and hours.
- Privacy, retention and deletion practices, and GST/tax treatment.

## Shantipur visual layer

- The palette is a visual interpretation "inspired by Shantipur weaving." The
  Apon products are not represented as Shantipuri, handloom or GI-certified.
- The woven-border pattern and navigation icons are original project artwork.
  Bengali type uses Noto Serif Bengali from Google Fonts.
- The footer reads "A design tribute to Shantipur, Nadia."
