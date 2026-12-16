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
          <p className="product-card-group">{product.group} · Prototype</p>
          <h4>{product.name}</h4>
          <p>Colour reference: {product.colour}</p>
          <strong>{formatRupees(product.pricePaise)}</strong>
          <p className="demo-note">Demo amount, not a sale price</p>
        </div>
      </Link>
    </article>
  );
}
