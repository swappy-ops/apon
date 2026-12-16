# src — storefront module notes

Rules for the styles, components and pages in this directory.

## Direction

Maker-centered, Bengal-rooted editorial design: maker dignity at the centre, the buyer's pleasure in dressing up preserved, a restrained gold accent left room to return, and a visual system meant to extend past sarees to future handmade categories. Background rhythm is felt, not heard.

## Typography

Cormorant Garamond for display, Inter for body and interface text, Noto Serif Bengali where Bengali appears. Do not introduce other font families.

## Color

One palette, kept in the `:root` tokens of `src/styles.css`:

- Surfaces: ivory `#FAF7F2`, paper `#F3EEE6`. Text: ink `#1F1B18`, muted `#716A63`. Border: `#D9D0C4`.
- Indigo `#1B2350` for structural accents; sindoor `#A8232F` for primary actions, used sparingly.
- Apon gold `#B08D57` is decoration only — never small text or essential icons on pale surfaces, where it fails contrast.

Do not reintroduce the older maroon or Shantipur-gold palettes as competing accents.

## Motion

- Ambient motion is a whisper: faint, low-opacity, blended into the textile geometry, silent, with a static alternative under `prefers-reduced-motion`.
- Use subtle, source-grounded West Bengal references in motion and spatial details on home, product, and story surfaces. Do not use literal egg icons, hidden jokes, or generic “ethnic” motifs. References must never hide essential content, obscure commerce controls, or be needed to understand a page.
- Bag, checkout, and confirmation carry no decorative motion. Functional controls keep clear, immediate feedback; decorative motion never interferes with prices, quantities, or validation.
- Product story reveals must stay readable without animation.
- Spatial language stays restrained: CSS grid, selective layering, textile-derived geometry, small technical annotations — CSS and inline SVG only, no 3D or WebGL.
