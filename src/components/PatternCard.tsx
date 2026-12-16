import { Link } from "react-router-dom";
import type { Pattern } from "../../shared/catalogue";
import { formatRupees } from "../lib/money";
import { ProductArt } from "./ProductArt";

/**
 * One card per pattern. The name and the dominant colour sit on one line, and
 * the price holds the same position on every card so a grid reads as a grid.
 */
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
          <div className="product-card-heading">
            <h4>{pattern.name}</h4>
            <span className="product-card-colour">
              <span
                aria-label={`Primary color: ${first.colour}`}
                className="product-card-swatch"
                role="img"
                style={{ background: first.swatch || "#D8D0C4" }}
                title={`Primary color: ${first.colour}`}
              />
            </span>
          </div>
          <strong className="product-card-price">
            {low === high ? formatRupees(low) : `${formatRupees(low)} – ${formatRupees(high)}`}
          </strong>
        </div>
      </Link>
    </article>
  );
}
