const fs = require('fs');
const path = require('path');

// The storefront catalogue is the single source of truth for what can be sold.
// The React app imports the same file, so the server and the UI cannot drift.
const cataloguePath = path.join(__dirname, '..', 'src', 'data', 'catalogue.json');
const data = JSON.parse(fs.readFileSync(cataloguePath, 'utf8'));

// Supplier cost plus the A-1.01 markup. Kept for reference; the storefront sells
// at the pricing block's selling price, which the server also charges.
const priceWithMarkup = (sourcePricePaise) => Math.round((sourcePricePaise * 101) / 100);

const sellingPricePaise = data.pricing?.sellingPricePaise ?? 165000;

const skus = data.patterns.flatMap((pattern) =>
  pattern.colourways.map((colourway) => {
    const [image] = colourway.images;
    return {
      sku: colourway.id,
      patternId: pattern.id,
      patternName: pattern.name,
      colourway: colourway.name,
      group: pattern.group,
      name: `${pattern.name} · ${colourway.name}`,
      pricePaise: sellingPricePaise,
      image: image.src,
      imageAlt: image.alt,
      imageKind: image.kind,
    };
  }),
);

const bySku = new Map(skus.map((sku) => [sku.sku, sku]));

module.exports = { patterns: data.patterns, skus, bySku, priceWithMarkup, sellingPricePaise };
