import { Link } from "react-router-dom";
import type { Pattern } from "../../shared/catalogue";
import { formatRupees } from "../lib/money";
import { ProductArt } from "./ProductArt";

export function PatternCard({ pattern }: { pattern: Pattern }) {
  const first = pattern.colourways[0];
  const prices = pattern.colourways.map((colourway) => colourway.pricePaise);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const count = pattern.colourways.length;

  return (
    <article className="product-card">
      <Link aria-label={`View ${pattern.name}`} className="product-card-link" to={`/saree/${pattern.id}`}>
        <div className="product-image-wrap">
          <ProductArt product={first} />
        </div>
        <div className="product-card-copy">
          <p className="product-card-group">
            {pattern.group} · {pattern.kind === "researched" ? "Researched concept" : "Provisional pattern"}
          </p>
          <h4>{pattern.name}</h4>
          <p>{count === 1 ? `1 colourway · ${first.colour}` : `${count} colourways`}</p>
          <strong>{low === high ? formatRupees(low) : `${formatRupees(low)} – ${formatRupees(high)}`}</strong>
          <p className="demo-note">Demo amount, not a sale price</p>
        </div>
      </Link>
    </article>
  );
}
