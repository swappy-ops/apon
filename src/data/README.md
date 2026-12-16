# Catalog data

`products.json` is the product source; the client reads it through [`shared/catalogue.ts`](../../shared/catalogue.ts), which applies the ×1.01 markup to `sourcePricePaise`.

The catalogue is ten prototype SKUs, `c01`–`c10`. Each record's `image` points at a file in `public/images/apon/` and `imageAlt` describes that photo honestly. If a file is missing, the storefront shows its colour-reference placeholder instead.

## Standing rules

- Items are prototype concepts. Their imagery is **illustrative Pexels stock styling** — not concept art, and not photographs of the listed sarees. Sources and creators are recorded in [`public/images/SOURCES.md`](../../public/images/SOURCES.md). Nothing in the data or its copy may imply real availability, maker provenance, GI certification, or handmade claims without verification.
- `c01`–`c08` carry researched Santipur names and stories. `c09` and `c10` are editorial colourways named “Apon Edit 09” and “Apon Edit 10”; they claim no historic name, pattern or provenance.
- Items group under **Everyday** and **Festive**. These are merchandising labels for shoppers only — never present them as formal weave taxonomy or historic occasion claims, and never use "folk" as a group label.
- Every traditional name, motif, regional attribution, etymology and history claim must be source-backed and attributed. Keep Shantipur traditions distinct from nearby Bengal weaving centres, and leave undocumented origins unknown rather than inventing them.
- Each item's story is short and plain-English: the name's meaning, one useful history detail, and a source link. Explain specialist textile terms in everyday words; keep longer source material out of the storefront. Story content must be reachable on pointer hover, keyboard focus, and tap.
- Prices reuse existing amounts as clearly labelled demo values. They are not actual sale prices and must not be presented as such until inventory is verified.
- `catalogue.html` (repo root) and `catalogue.csv` (repo root) are generated from the same records for review and Shopify import. Keep them in step with `products.json` when the catalogue changes.
