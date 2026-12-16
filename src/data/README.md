# Catalog data

`catalogue.json` is the product source. It holds **patterns**, and each pattern holds its **colourways**. The client reads it through [`shared/catalogue.ts`](../../shared/catalogue.ts), which flattens the colourways into the purchasable SKUs and applies the A-1.01 markup to `sourcePricePaise`.

```
pattern (parent card)
  id, name, kind, group, slug, summary, story, artNote, source
  └── colourway (one SKU)
        id, name, colour, swatch, sourcePricePaise, availability, images[]
```

- **Pattern** — a design family: body motif, border construction, pallu design, motif density and weave arrangement. Sixteen patterns: ten researched Santipuri concepts and six provisional patterns named from visible construction only.
- **Colourway** — one colour of one pattern. It is the SKU, the thing the bag holds, and the thing the order message names.
- **Image** — `{ src, alt, kind }`, where `kind` is `photo` (genuine supplier catalogue photograph) or `ai` (AI-generated catalogue image). The first image is the card and primary image; the rest are gallery views of the same saree.

## Standing rules

- Items are prototype concepts. Imagery is **supplier catalogue photography or AI-generated catalogue imagery** — never a verified photograph of the listed saree. The archive and the per-colourway mapping are recorded in [`public/images/SOURCES.md`](../../public/images/SOURCES.md). Nothing in the data or its copy may imply real availability, maker provenance, GI certification, or handmade claims without verification.
- `c01`–`c10` carry researched Santipur names and stories. The provisional patterns (`p11`–`p16`) claim no historic name, motif or region; their names describe visible construction only.
- Items group under **Everyday** and **Festive**. These are merchandising labels for shoppers only — never present them as formal weave taxonomy or historic occasion claims, and never use "folk" as a group label.
- Every traditional name, motif, regional attribution, etymology and history claim must be source-backed and attributed. Keep Shantipur traditions distinct from nearby Bengal weaving centres, and leave undocumented origins unknown rather than inventing them.
- Each item's story is short and plain-English: the name's meaning, one useful history detail, and a source link. Explain specialist textile terms in everyday words; keep longer source material out of the storefront. Story content must be reachable on pointer hover, keyboard focus, and tap.
- Prices reuse existing amounts as clearly labelled demo values. They are not actual sale prices and must not be presented as such until inventory is verified.
- Every colourway carries `availability: "awaiting-supplier-confirmation"` until the supplier confirms it. Do not invent stock, fabric composition or availability.
- `catalogue.html` (repo root) and `catalogue.csv` (repo root) are generated from the same records for review and Shopify import. Regenerate them with `node scripts/build-catalogue-html.mjs` and `node scripts/build-catalogue-csv.mjs`; `npm run build` runs both.
- The classification behind the pattern grouping is recorded in [`docs/catalogue/image-classification.md`](../../docs/catalogue/image-classification.md).
