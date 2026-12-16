// Rebuilds the standalone catalogue from src/data/catalogue.json.
// The page keeps its own CSS and filter script; only the masthead, lede and
// pattern cards are regenerated. Run with `node scripts/build-catalogue-html.mjs`.
import { readFile, writeFile } from "node:fs/promises";

const catalogue = JSON.parse(
  await readFile(new URL("../src/data/catalogue.json", import.meta.url), "utf8"),
);

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const rupees = (paise) =>
  `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// The storefront's selling price lives in the catalogue's pricing block.
const sellingPricePaise = catalogue.pricing?.sellingPricePaise ?? 165000;

const badge = (kind) => (kind === "photo" ? "Supplier photo · prototype" : "AI-generated image · prototype");

const card = (pattern) => {
  const first = pattern.colourways[0];
  const image = first.images[0];
  const base = image.src.replace(/\.webp$/, "");
  const prices = pattern.colourways.map(() => sellingPricePaise);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const count = pattern.colourways.length;
  const search = [
    pattern.id,
    pattern.name,
    pattern.group,
    pattern.kind,
    ...pattern.colourways.map((colourway) => `${colourway.name} ${colourway.id}`),
    pattern.summary,
  ]
    .join(" ")
    .toLowerCase();

  return `        <article
          class="card"
          data-group="${escapeHtml(pattern.group)}"
          data-search="${escapeHtml(search)}"
        >
          <figure class="card-figure">
            <img
              src="${escapeHtml(image.src.replace(/^\//, ""))}"
              srcset="${escapeHtml(base.replace(/^\//, ""))}-600.webp 600w, ${escapeHtml(base.replace(/^\//, ""))}-900.webp 900w, ${escapeHtml(base.replace(/^\//, ""))}-1200.webp 1200w"
              sizes="(max-width: 560px) 92vw, (max-width: 900px) 42vw, 18vw"
              alt="${escapeHtml(image.alt)}"
              loading="lazy"
              decoding="async"
              width="1200"
              height="1608"
            />
            <figcaption class="figure-badge">${escapeHtml(badge(image.kind))}</figcaption>
          </figure>
          <div class="card-body">
            <ul class="tags">
              <li class="tag tag-group">${escapeHtml(pattern.group)}</li>
              <li class="tag"><span class="swatch" style="--swatch: ${escapeHtml(first.swatch)}"></span>${escapeHtml(first.colour)}</li>
              <li class="tag tag-prototype">Prototype</li>
              <li class="tag">${count} colourway${count === 1 ? "" : "s"}</li>
            </ul>
            <h2>${escapeHtml(pattern.name)}</h2>
            <p class="price">${low === high ? rupees(low) : `${rupees(low)} – ${rupees(high)}`}</p>
            <p class="demo">Price confirmed with the seller before payment</p>
            <p class="story">${escapeHtml(pattern.summary)}</p>
            <p class="art-note">${escapeHtml(pattern.artNote)}</p>
            <p class="source">
              Source:
              <a href="${escapeHtml(pattern.storySourceUrl)}" rel="noopener noreferrer" target="_blank">${escapeHtml(pattern.storySourceLabel)}</a>
            </p>
            <ul class="tags">
${pattern.colourways
  .map(
    (colourway) =>
      `              <li class="tag"><span class="swatch" style="--swatch: ${escapeHtml(colourway.swatch)}"></span>${escapeHtml(colourway.name)} · ${escapeHtml(colourway.id.toUpperCase())}</li>`,
  )
  .join("\n")}
            </ul>
          </div>
        </article>`;
};

const colourwayCount = catalogue.patterns.reduce((total, pattern) => total + pattern.colourways.length, 0);
const grid = catalogue.patterns.map(card).join("\n\n");

let html = await readFile(new URL("../catalogue.html", import.meta.url), "utf8");

html = html.replace(
  /<p class="masthead-meta">[\s\S]*?<\/p>/,
  `<p class="masthead-meta">Catalogue · ${catalogue.patterns.length} patterns · ${colourwayCount} colourways · ₹${(sellingPricePaise / 100).toLocaleString("en-IN")} each</p>`,
);
html = html.replace(/<h1>[\s\S]*?<\/h1>/, "<h1>Patterns, considered</h1>");
html = html.replace(
  /<p class="lede">[\s\S]*?<\/p>/,
  `      <p class="lede">
        A clickable catalogue. Each card is a pattern; its colourways sit inside
        it. Imagery is <strong>supplier catalogue photography or AI-generated catalogue imagery</strong>
        — never a photograph of the listed saree. Prices are <strong>confirmed with the seller
        before payment</strong>, and every colourway is awaiting supplier confirmation. Everyday and
        Festive are storefront groupings for browsing, not historic textile categories.
      </p>`,
);
html = html.replace(
  /<p class="result-count" id="result-count" aria-live="polite">[\s\S]*?<\/p>/,
  `<p class="result-count" id="result-count" aria-live="polite">${catalogue.patterns.length} of ${catalogue.patterns.length} shown</p>`,
);
html = html.replace(
  /<noscript>[\s\S]*?<\/noscript>/,
  `      <noscript>
        <p class="empty">Search and filtering need JavaScript. All ${catalogue.patterns.length} patterns are listed below.</p>
      </noscript>`,
);

const gridPattern = /<div class="grid" id="grid">[\s\S]*?\n      <\/div>/;
if (!gridPattern.test(html)) throw new Error("Could not find the catalogue grid to replace.");
html = html.replace(gridPattern, `<div class="grid" id="grid">\n${grid}\n      </div>`);

await writeFile(new URL("../catalogue.html", import.meta.url), html);
console.log(`catalogue.html written with ${catalogue.patterns.length} patterns and ${colourwayCount} colourways`);
