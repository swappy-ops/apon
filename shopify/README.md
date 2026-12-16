# Apon — Shopify Online Store 2.0 theme

A design-only Shopify theme that carries the Apon storefront design: ivory and paper
surfaces, ink text, indigo structure, sindoor primary actions, restrained gold
decoration, Cormorant Garamond display type, Inter body type and a Noto Serif Bengali
accent, with the woven-border and medallion motifs and quiet motion that falls back
under `prefers-reduced-motion`.

It uses Shopify's native commerce objects only: products, variants, collections,
cart, checkout, search, filters and sorting. There is no custom backend, no payment
collection and no WhatsApp prototype flow.

> **Honesty note.** The catalogue is a prototype of concept items with illustrative
> Pexels stock styling, not verified stock. Prices are demo amounts, not sale prices.
> Nothing in this theme claims real availability, maker provenance, GI certification or
> handmade origin. The theme repeats those labels wherever a price or an image appears.

---

## What is in this folder

```
shopify/
├── .shopifyignore              # keeps non-theme files out of `shopify theme push`
├── README.md                   # this file
├── products.csv                # 10 prototype products in Shopify's import format
├── assets/
│   ├── theme.css               # one stylesheet: tokens, header, hero, product,
│   │                           # collection, cart, search (section banners inside)
│   ├── theme.js                # cart drawer, steppers, predictive search, facets
│   ├── woven-border.svg        # original project artwork
│   ├── favicon.svg
│   └── *.webp                  # 10 illustrative stock photos (see "Product images")
├── config/
│   ├── settings_schema.json
│   └── settings_data.json
├── layout/
│   ├── theme.liquid
│   └── password.liquid
├── locales/
│   └── en.default.json
├── scripts/
│   └── check-structure.mjs     # structural check (not part of the theme)
├── sections/                   # 19 sections, all with schema and blocks
├── snippets/                   # 11 snippets
└── templates/                  # 9 JSON templates
```

Templates: `index`, `product`, `collection`, `list-collections`, `cart`, `page`,
`search`, `404`, `password`.

Sections: announcement bar, header, hero, featured collection, collection list,
image with text, rich text, multicolumn, newsletter, footer, main product,
main collection (facets and sort), main cart, cart drawer, main search, main page,
main 404, main list collections, main password.

Snippets: product card, price, responsive image, product art, illustrative asset,
icon, meta tags, pagination, facets, social icons, woven border.

---

## Deploy

### Option A — upload a zip (no tools needed)

1. Zip the **contents** of this folder so that `layout/`, `templates/`, `sections/`,
   `snippets/`, `assets/`, `config/` and `locales/` sit at the root of the archive.
   `shopify/apon-shopify-theme.zip` in the repository root is already built this way.
2. In Shopify admin go to **Online Store → Themes → Add theme → Upload zip file**.
3. Choose the zip, wait for the upload, then **Preview** before publishing.

### Option B — Shopify CLI

```bash
npm install -g @shopify/cli
cd shopify
shopify theme dev --store your-store.myshopify.com   # live preview
shopify theme push --store your-store.myshopify.com --unpublished
shopify theme publish --store your-store.myshopify.com
```

`.shopifyignore` keeps `products.csv`, `README.md`, `scripts/` and the zip out of a
CLI push. `shopify theme check` reports 0 errors and 8 `RemoteAsset` warnings for the
Google Fonts request (loaded asynchronously, so it does not block rendering).

---

## Product import

`products.csv` holds the 10 prototype SKUs (`c01`–`c10`) in Shopify's 28-column
product import format, matching `catalogue.csv` at the repository root.

1. **Products → Import → Upload file → `products.csv`**.
2. Shopify creates 10 products with:
   - the same names and stories as `src/data/products.json` (story, art note and
     source link in **Body (HTML)**),
   - the product category *Apparel & Accessories > Clothing > Traditional &
     Ceremonial Clothing > Saris & Lehengas > Saris*,
   - demo prices (source amount × 1.01, the same rule as the React storefront),
   - tags: the merchandising group (`Everyday` or `Festive`), `colour:<name>`,
     `swatch:<hex>`, `prototype`, `illustrative styling` and `demo amount`,
   - SKU `c01`–`c10`, **0 units of inventory**, `deny` when out of stock,
   - **Published = FALSE** and **Status = draft**, so nothing goes live by accident.
3. The theme reads `colour:` and `swatch:` from tags to label the colour reference and
   to colour the illustrative-styling placeholder. Keep those tags if you edit a
   product.
4. Publish each product only after its media, price and inventory are verified.

### Product images

Shopify's importer needs public image URLs, so `Image Src` is left empty in the CSV.
The 10 illustrative stock photos are shipped in `assets/` and the theme uses them as
the fallback styling for those handles, so a fresh theme push already looks like the
React storefront.

To attach the images as real product media (recommended, and it takes precedence over
the fallback):

1. **Content → Files → Upload files** and add the 10 `.webp` files from `assets/`.
2. Open each product, **Media → Add media → Add from Files**, and pick its image.
3. Or fill the `Image Src` column with the CDN URLs from Files and re-import.

Replace the illustrative stock photos with licensed, accurate product photography before selling.

---

## Collections

Create two manual collections and add the products by tag:

| Collection | Handle | Rule |
| --- | --- | --- |
| Everyday | `everyday` | tag `Everyday` |
| Festive | `festive` | tag `Festive` |

The home page uses the handles `everyday` and `festive`. If a collection is missing,
the section falls back to **All products**, so the page never breaks.

`Everyday` and `Festive` are merchandising labels for shoppers only. They are not
formal weave taxonomy or historic occasion claims.

---

## Navigation

**Online Store → Navigation**

- `main-menu` — the header menu. Suggested: **Sarees** → `/collections/all`,
  **Collections** → `/collections`, **Policies** → `/pages/policies`.
  The header draws a loom, spindle and star icon for the first three links.
- `footer` — the footer menu. Suggested: **Shipping**, **Returns**, **Privacy**,
  **Contact** (pages you create under **Online Store → Pages**).

Without a menu the header falls back to Sarees, Collections, Search and Bag.

---

## Theme settings

**Online Store → Themes → Customize → Theme settings**

- **Brand** — wordmark, Bengali wordmark, tagline, favicon.
- **Colours** — ivory, paper, ink, muted, hairline, indigo, sindoor, gold. The
  defaults are the Apon palette. Gold is decoration only; never use it for small text
  or essential icons on pale surfaces.
- **Layout** — page width, products per row on desktop.
- **Cart** — drawer or cart page, cart note, demo-amount note under prices.
- **Prototype** — prototype mode (on by default). See below.
- **Social** — Instagram, Facebook, Pinterest, YouTube, X.

Sections are editable in the same editor. The home page ships with hero, two featured
collections, image-with-text, multicolumn and newsletter.

---

## Prototype mode

**Theme settings → Prototype → Prototype mode** is on by default. It makes the theme
safe to deploy before prices and inventory are verified:

- the product page renders a disabled **Checkout disabled** button instead of the
  add-to-cart form, so nothing can be added to the bag;
- the cart page and the cart drawer replace the checkout button with a disabled
  button and a **Prototype — checkout is disabled** note;
- the note explains that the amount is a demo value and inventory is not verified.

Turn it off only when the catalogue is real: product media, prices, inventory and
shipping are verified, and the demo-amount note is no longer needed. With prototype
mode off, the theme uses normal Shopify commerce — product form, cart, hosted
checkout.

### Prototype mode is not a checkout lock

Prototype mode removes the theme's own entry points to checkout. It does **not**
block Shopify's hosted checkout: a visitor who already has items in their cart can
still reach `/checkout` by typing the URL, and Shopify will take the order.

Until prices and inventory are verified, the merchant must also:

- keep every product as a **draft** with **0 inventory** (as `products.csv` does), so
  nothing can be added to a cart in the first place; or
- keep the store **password-protected** (Online Store → Preferences → Restrict
  access) so only invited visitors can reach it.

Turn prototype mode off only after those safeguards are lifted deliberately.

---

## What is design-only

- **No payment collection, no backend, no WhatsApp handoff.** Checkout is Shopify's
  own hosted checkout, and prototype mode keeps it switched off until the catalogue
  is verified.
- **No real inventory, provenance or certification claims.** The copy says so.
- **Demo prices.** Turn off **Show the demo-amount note** only after real prices and
  inventory are verified.
- **Illustrative styling.** The shipped images are Pexels stock photos used as styling,
  not photographs of the listed sarees.

## What the merchant must configure

1. Store currency, taxes, shipping rates and checkout settings in Shopify admin.
2. Real product media, prices, inventory and availability.
3. The two collections and the navigation menus above.
4. Policy pages (shipping, returns, privacy, contact) and link them in the footer.
5. A real favicon and, if wanted, self-hosted fonts.
6. Legal business identity and support contact details.

---

## Validation

```bash
cd shopify
shopify theme check                 # 0 errors, 8 RemoteAsset warnings
node scripts/check-structure.mjs    # JSON, section/snippet/asset refs, locale keys
```

`check-structure.mjs` verifies that every JSON template and schema parses, that every
section type used by a template exists, that every `render`/`section` target and
`asset_url` reference resolves, that every translation key exists in
`locales/en.default.json`, and that Liquid block tags are balanced.

## Accessibility and performance

- Skip link, visible focus rings, labelled controls, `aria-current` navigation,
  `aria-expanded` disclosures, live regions for cart and newsletter feedback.
- The hero uses an ivory focus ring, because the sindoor ring is only 2.10:1 on
  indigo.
- The cart drawer is a real dialog: focus moves to the close button, Tab and
  Shift+Tab stay inside the panel, the rest of the page is `inert` while it is open,
  and focus returns to the control that opened it.
- Contrast: ink on ivory, ivory on indigo, white on sindoor. Gold is never used for
  text.
- One stylesheet, one blocking request. The product page preloads its largest image
  with `fetchpriority="high"` and loads it eagerly.
- Responsive images through `image_tag` with `srcset`/`sizes`, lazy loading below the
  fold, one small deferred script, no render-blocking third-party requests.
- Motion is a whisper and stops entirely under `prefers-reduced-motion`. Cart and
  checkout screens carry no decorative motion.

## Without JavaScript

The storefront works as plain forms:

- the product form posts to `/cart/add`;
- the cart page updates quantities with **Update bag** and removes a line with a
  per-line `POST /cart/change` form;
- collection filters and sorting submit as GET forms;
- search submits as a GET form;
- the header bag link opens the cart page.

The cart drawer and predictive search are enhancements. With JavaScript off, the
header bag link goes to the cart page instead of opening the drawer.
