import type { CSSProperties } from "react";
import type { Product } from "../../shared/catalogue";

export function ProductArt({ product }: { product: Product }) {
  if (product.image) {
    return (
      <div
        aria-label={`Illustrative stock photo for ${product.name}: a model wearing a ${product.colour} saree. Not a photograph of the actual item.`}
        className="product-art product-art-photo"
        role="img"
      >
        <img alt="" className="product-art-image" decoding="async" loading="lazy" src={product.image} />
        <span aria-hidden="true" className="photo-disclaimer">Illustrative stock photo</span>
      </div>
    );
  }

  return (
    <div
      aria-label={`Product photo pending for ${product.name}. Colour reference: ${product.colour}.`}
      className="product-art"
      role="img"
      style={{ "--swatch": product.swatch } as CSSProperties}
    >
      <span aria-hidden="true" className="product-art-frame">
        <span className="product-art-swatch">
          <span className="product-art-mark">C</span>
        </span>
        <span className="product-art-caption">Cott · {product.colour}</span>
      </span>
      <span className="placeholder-note">Product photo pending</span>
    </div>
  );
}
