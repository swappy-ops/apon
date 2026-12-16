import { useState, type CSSProperties } from "react";
import type { Product } from "../../shared/catalogue";
import { assetUrl } from "../lib/asset";

/**
 * Product imagery is illustrative Pexels stock styling, not concept art and not
 * a photograph of the listed saree. The visible badge and the alt text both say
 * so; the fallback keeps the colour reference readable if a file is missing.
 *
 * Each photo ships as 600/900/1200-wide WebP variants next to the original, so a
 * phone fetches the small file instead of the full-size one.
 */
const CARD_SIZES = "(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw";
/** The product page image is much wider than a grid card, so it declares its own slot. */
export const DETAIL_IMAGE_SIZES = "(min-width: 901px) 45vw, 90vw";

function imageSrcSet(image: string): string {
  const base = assetUrl(image).replace(/\.webp$/, "");
  return `${base}-600.webp 600w, ${base}-900.webp 900w, ${base}-1200.webp 1200w`;
}
export function ProductArt({
  product,
  compact = false,
  priority = false,
  sizes = CARD_SIZES,
}: {
  product: Product;
  compact?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  if (product.image && !imageFailed) {
    return (
      <div className="product-art product-art-photo">
        <img
          alt={
            product.imageAlt ??
            `Illustrative stock styling for ${product.name} in ${product.colour}. Not a photograph of the listed saree.`
          }
          className="product-art-image"
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          onError={() => setImageFailed(true)}
          sizes={sizes}
          src={assetUrl(product.image)}
          srcSet={imageSrcSet(product.image)}
        />
        <span aria-hidden="true" className="photo-disclaimer">
          {compact ? "Illustrative photo" : "Illustrative styling · prototype"}
        </span>
      </div>
    );
  }

  return (
    <div
      aria-label={`Illustrative image unavailable for ${product.name}. Colour reference: ${product.colour}.`}
      className="product-art"
      role="img"
      style={{ "--swatch": product.swatch } as CSSProperties}
    >
      <span aria-hidden="true" className="product-art-frame">
        <span className="product-art-swatch">
          <span className="product-art-mark">A</span>
        </span>
        <span className="product-art-caption">Apon · {product.colour}</span>
      </span>
      <span className="placeholder-note">Illustrative image unavailable</span>
    </div>
  );
}
