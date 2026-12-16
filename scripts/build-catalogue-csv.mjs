// Generates catalogue.csv (Shopify product-import columns) from the same
// records the storefront reads. One row per colourway, because each colourway
// is its own SKU. Run with: node scripts/build-catalogue-csv.mjs
import { readFile, writeFile } from "node:fs/promises";

const catalogue = JSON.parse(
  await readFile(new URL("../src/data/catalogue.json", import.meta.url), "utf8"),
);

const COLUMNS = [
  "Handle",
  "Title",
  "Body (HTML)",
  "Vendor",
  "Product Category",
  "Type",
  "Tags",
  "Published",
  "Option1 Name",
  "Option1 Value",
  "Variant SKU",
  "Variant Grams",
  "Variant Inventory Tracker",
  "Variant Inventory Qty",
  "Variant Inventory Policy",
  "Variant Fulfillment Service",
  "Variant Price",
  "Variant Compare At Price",
  "Variant Requires Shipping",
  "Variant Taxable",
  "Variant Barcode",
  "Image Src",
  "Image Position",
  "Image Alt Text",
  "Gift Card",
  "SEO Title",
  "SEO Description",
  "Status",
];

const escapeHtml = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const bodyHtml = (pattern, colourway) =>
  [
    `<p>${escapeHtml(pattern.summary)}</p>`,
    `<p><em>${escapeHtml(pattern.artNote)}</em></p>`,
    `<p><strong>Prototype colourway.</strong> ${escapeHtml(colourway.name)} is one colourway of the ${escapeHtml(pattern.name)} pattern. The image is ${colourway.images[0].kind === "photo" ? "a supplier catalogue photograph" : "AI-generated catalogue imagery"}, not a verified photograph of this saree. The amount is a demo value, not a sale price. Availability is awaiting supplier confirmation; shipping and payment are confirmed on WhatsApp before payment.</p>`,
    `<p>Source: <a href="${pattern.storySourceUrl}">${escapeHtml(pattern.storySourceLabel)}</a></p>`,
  ].join("");

const price = (paise) => (paise / 100).toFixed(2);
const priceWithMarkup = (sourcePricePaise) => Math.round((sourcePricePaise * 101) / 100);

const rows = catalogue.patterns.flatMap((pattern) =>
  pattern.colourways.map((colourway) => {
    const handle =
      pattern.colourways.length === 1 ? pattern.slug : `${pattern.slug}-${colourway.id}`;
    const image = colourway.images[0].src.split("/").pop();
    const title = `${pattern.name} · ${colourway.name}`;

    return [
      handle,
      title,
      bodyHtml(pattern, colourway),
      "Apon",
      "Apparel & Accessories > Clothing > Traditional & Ceremonial Clothing > Saris & Lehengas > Saris",
      "Saree",
      [
        pattern.group,
        `pattern:${pattern.name}`,
        `colour:${colourway.colour}`,
        `swatch:${colourway.swatch}`,
        "prototype",
        colourway.images[0].kind === "photo" ? "supplier photo" : "AI-generated image",
        "awaiting supplier confirmation",
        "demo amount",
      ].join(", "),
      "FALSE",
      "Colour",
      colourway.name,
      colourway.id,
      "500",
      "shopify",
      "0",
      "deny",
      "manual",
      price(priceWithMarkup(colourway.sourcePricePaise)),
      "",
      "TRUE",
      "TRUE",
      "",
      `images/apon/${image}`,
      "1",
      colourway.images[0].alt,
      "FALSE",
      `${title} — Apon prototype colourway`,
      `${title}: a prototype ${pattern.group.toLowerCase()} colourway of the ${pattern.name} pattern. Catalogue imagery, demo amount, not verified stock.`,
      "draft",
    ];
  }),
);

const csvCell = (value) => `"${String(value).replaceAll('"', '""')}"`;
const csv = [COLUMNS, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");

await writeFile(new URL("../catalogue.csv", import.meta.url), `${csv}\r\n`);
console.log(`catalogue.csv written with ${rows.length} colourways`);
