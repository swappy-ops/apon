// Generates catalogue.csv (Shopify product-import columns) from the same
// records the storefront reads. Run with: node scripts/build-catalogue-csv.mjs
import { readFile, writeFile } from "node:fs/promises";

const products = JSON.parse(
  await readFile(new URL("../src/data/products.json", import.meta.url), "utf8"),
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

const HANDLES = {
  c01: "plain-ground-santipuri",
  c02: "dure",
  c03: "bhomra-par",
  c04: "benki-par",
  c05: "nilambari",
  c06: "ganga-jamuna",
  c07: "chandmala",
  c08: "anshpar",
  c09: "apon-edit-09",
  c10: "apon-edit-10",
};

const IMAGE_FILES = {
  c01: "plain-ground-santipuri.webp",
  c02: "dure.webp",
  c03: "bhomra-par.webp",
  c04: "benki-par.webp",
  c05: "nilambari.webp",
  c06: "ganga-jamuna.webp",
  c07: "chandmala.webp",
  c08: "anshpar.webp",
  c09: "apon-edit-09.webp",
  c10: "apon-edit-10.webp",
};

const escapeHtml = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const bodyHtml = (product) =>
  [
    `<p>${escapeHtml(product.story)}</p>`,
    `<p><em>${escapeHtml(product.artNote)}</em></p>`,
    "<p><strong>Prototype concept.</strong> The photo is illustrative Pexels stock styling, not a photograph of this saree. The amount is a demo value, not a sale price. Availability, shipping and payment are confirmed on WhatsApp before payment.</p>",
    `<p>Source: <a href="${product.storySourceUrl}">${escapeHtml(product.storySourceLabel)}</a></p>`,
  ].join("");

const price = (paise) => (paise / 100).toFixed(2);

const priceWithMarkup = (sourcePricePaise) => Math.round((sourcePricePaise * 101) / 100);

const rows = products.map((product) => {
  const handle = HANDLES[product.id];
  const image = IMAGE_FILES[product.id];
  if (!handle || !image) throw new Error(`Missing handle or image for ${product.id}`);

  return [
    handle,
    product.name,
    bodyHtml(product),
    "Apon",
    "Apparel & Accessories > Clothing > Traditional & Ceremonial Clothing > Saris & Lehengas > Saris",
    "Saree",
    [
      product.group,
      `colour:${product.colour}`,
      `swatch:${product.swatch}`,
      "prototype",
      "illustrative styling",
      "demo amount",
    ].join(", "),
    "FALSE",
    "Title",
    "Default Title",
    product.id,
    "500",
    "shopify",
    "0",
    "deny",
    "manual",
    price(priceWithMarkup(product.sourcePricePaise)),
    "",
    "TRUE",
    "TRUE",
    "",
    `images/apon/${image}`,
    "1",
    product.imageAlt,
    "FALSE",
    `${product.name} — Apon prototype concept`,
    `${product.name}: a prototype ${product.group.toLowerCase()} concept in ${product.colour.toLowerCase()}. Illustrative stock styling, demo amount, not verified stock.`,
    "draft",
  ];
});

const csvCell = (value) => `"${String(value).replaceAll('"', '""')}"`;
const csv = [COLUMNS, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");

await writeFile(new URL("../catalogue.csv", import.meta.url), `${csv}\r\n`);
console.log(`catalogue.csv written with ${rows.length} products`);
