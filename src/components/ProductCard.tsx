import { Link } from "react-router-dom";
import type { Product } from "../../shared/catalogue";
import { formatRupees } from "../lib/money";
import { ProductArt } from "./ProductArt";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link aria-label={`View ${product.name}`} className="product-card-link" to={`/saree/${product.id}`}>
        <div className="product-image-wrap">
          <ProductArt product={product} />
        </div>
        <div className="product-card-copy">
          <h2>{product.name}</h2>
          <p>Colour reference: {product.colour}</p>
          <strong>{formatRupees(product.pricePaise)}</strong>
        </div>
      </Link>
    </article>
  );
}
