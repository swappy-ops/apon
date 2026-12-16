import { Link } from "react-router-dom";
import type { Pattern } from "../../shared/catalogue";
import { formatRupees } from "../lib/money";
import { ProductArt } from "./ProductArt";

export function PatternCard({ pattern }: { pattern: Pattern }) {
  const first = pattern.colourways[0];
  const prices = pattern.colourways.map((colourway) => colourway.pricePaise);
  const low = Math.min(...prices);
  const high = Math.max(...prices);

  return (
    <article className="product-card">
      <Link aria-label={`View ${pattern.name}`} className="product-card-link" to={`/saree/${pattern.id}`}>
        <div className="product-image-wrap">
          <ProductArt product={first} />
        </div>
        <div className="product-card-copy">
          <h4>{pattern.name}</h4>
          <div aria-hidden="true" className="product-card-swatches">
            <span
              className="product-card-swatch"
              style={{ background: first.swatch || "#D8D0C4" }}
            />
          </div>
          <strong>{low === high ? formatRupees(low) : `${formatRupees(low)} – ${formatRupees(high)}`}</strong>
        </div>
      </Link>
    </article>
  );
}
