# Figma library inventory

## 2026-12-04 — Read-only Phase-0 review

The Figma-library review inspected the React/CSS storefront and the Apon design brief. At the time of review, no Figma file had been inspected or created; the user later selected a **new file** as the destination. The file-creation and library build remain pending approval of the design scope.

### Existing code foundations observed

- `src/styles.css` contains overlapping original Cott and later Shantipur token sets; exact Apon semantic values still need to be consolidated.
- The user chose to retain Cormorant Garamond, Inter, and Bengali font support.
- Existing shared pieces include `Header`, `ProductCard`, `ProductArt`, `Summary`, `QtyStepper`, `MobileBagBar`, and SVG weave details.
- The React app has separate Home, Product, Bag, Checkout, and Confirmation routes.

### Proposed library scope

- Foundations: unified semantic color tokens, display/body/Bengali text styles, spacing/radius tokens, focus, responsive layout, and reduced-motion usage guidance.
- Reusable components: buttons, fields, header/navigation, prototype-aware product card, story reveal, quantity stepper, bag item, order summary, status/toast, and mobile summary bar.
- Treat hero/category layouts as patterns, not product-specific components. Product names and stories remain content, not component variants.

### Prerequisites and caveats

- User selected a new Figma file; no target file has been created yet.
- The final palette and the handling of the two CSS palettes were not decided at the time of review.
- Design content and source-backed stories should be resolved before building library components.
