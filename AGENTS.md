# AGENTS.md

Standing rules for this repository. Commands, deployment and Phase 1 boundaries: [README.md](README.md). Frontend design system and motion: [src/README.md](src/README.md). Catalog content: [src/data/README.md](src/data/README.md). Research and reviews: [docs/wiki/index.md](docs/wiki/index.md).

## Brand

- The brand is being renamed from Cott. **Apon (আপন)** is the leading working name — provisional, not cleared for legal, domain or trademark use, and never presented as final.
- Do not half-rename: keep the wordmark, page copy, and the WhatsApp order greeting consistent within a single change.

## Commerce honesty

- The catalog is a clickable prototype of generated concept items, not verified stock. Never claim real availability, maker provenance, GI certification, or handmade origin without verification.
- Prototype prices are reused amounts labelled as demo values, never actual sale prices; real purchasing stays disabled until inventory and seller details are verified. Details: [src/data/README.md](src/data/README.md).
- Preserve the order flow: bag in `localStorage`, checkout details in `sessionStorage`, order recorded by the Express API in SQLite, then payment through Cashfree hosted checkout when configured, with a prefilled WhatsApp message as the fallback handoff. The server is the price and stock authority; never trust client-sent prices.
- The seller WhatsApp number lives in server configuration (`SELLER_WHATSAPP_NUMBER` or the admin setting), never in client source or a committed env file.

## Catalogue publishing

- The catalogue is **pattern-first**: a pattern is the parent card, a colourway is the SKU. Never flatten colourways into duplicate pattern cards, and never split one colourway across two patterns.
- Every colourway stays `awaiting-supplier-confirmation` until the supplier confirms availability, price and fabric. Do not invent stock, composition, price or availability.
- Supplier-supplied names, descriptions and claims must be **proofread before publishing, without changing their meaning**. Fix spelling and grammar; never rewrite a claim into a stronger one.
- Imagery is either a genuine supplier photograph or an AI-generated catalogue image. Label each one for what it is, never present generated imagery as a supplier photograph, and never remove a provenance watermark.
- Provisional pattern names describe visible construction only. No historic, regional or motif claim may be attached to a pattern that has no source.
- Regenerate `catalogue.html` and `catalogue.csv` whenever the data changes; `npm run build` does it.

## Visual work

- Typography, palette and motion rules: [src/README.md](src/README.md).
- The current storefront direction is the target. The Figma file `kVokGqXTIVBgTxFZPn5GmB` (Apon — Saree Storefront) is an earlier wireframe reference, not a spec: do not restyle the site to match its nav labels, light hero or collection panels unless the owner asks for that redesign explicitly.
- Apply visual changes to every storefront route — home, product, bag, checkout, confirmation, tracking — so the screens stay consistent, and never change commerce behavior, product data, or the order flow as part of visual work.

## Server and payments

- `server/` is CommonJS (its own `package.json`); the React app is ESM. Do not mix module systems across that boundary.
- `src/data/catalogue.json` is the single source of truth for sellable SKUs. The server seeds `products` from it on every start and refreshes names and prices; only `in_stock` is seller-owned. Never add a second product list.
- Money is integer paise end to end. The server recomputes every total from the catalogue; a client-sent price is ignored.
- Payment state changes only after a signed Cashfree webhook or a server-side Cashfree lookup. A browser redirect never marks an order paid.
- The delivery-protection window is a seller policy record, not escrow. Never describe it as holding or releasing funds.
- Admin writes require the session cookie, a same-origin `Origin`, and `X-Requested-With: XMLHttpRequest`.

## Before finishing

Run `npm test`, `npm run typecheck`, and `npm run build` (details in README).

## Delegation and token budget

Default to one session. Spawn a subagent only for work in a directory no other workstream touches, and give it a compact brief — never "read AGENTS.md, README.md, ...". Run the checks once, at the end, and do one verification pass. Protocol and brief template: [docs/agents/delegation.md](docs/agents/delegation.md).

## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues for `swappy-ops/apon`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default labels `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

This is a single-context repo; see `docs/agents/domain.md`.
