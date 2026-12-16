import { useState, type CSSProperties } from "react";
import type { CatalogueImage, Product } from "../../shared/catalogue";
import { assetUrl } from "../lib/asset";

/**
 * Product imagery is either a genuine supplier catalogue photograph or an
 * AI-generated catalogue image. Neither is a photograph of the listed saree.
 * The alt text says which one it is, and the product page repeats it in the
 * facts list; the image itself carries no overlay so the textile stays visible.
 *
 * Each image ships as 600/900/1200-wide WebP variants next to the original, so a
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
  image,
  priority = false,
  sizes = CARD_SIZES,
}: {
  product: Product;
  image?: CatalogueImage;
  priority?: boolean;
  sizes?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const shown = image ?? { src: product.image, alt: product.imageAlt, kind: product.imageKind };

  if (shown.src && !imageFailed) {
    return (
      <div className="product-art product-art-photo">
        <img
          alt={shown.alt}
          className="product-art-image"
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          onError={() => setImageFailed(true)}
          sizes={sizes}
          src={assetUrl(shown.src)}
          srcSet={imageSrcSet(shown.src)}
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`Catalogue image unavailable for ${product.displayName}. Colour reference: ${product.colour}.`}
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
      <span className="placeholder-note">Catalogue image unavailable</span>
    </div>
  );
}
