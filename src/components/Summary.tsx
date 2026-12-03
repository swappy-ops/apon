import { Link } from "react-router-dom";
import { getCartProducts } from "../lib/cart";
import { formatRupees, subtotalPaise } from "../lib/money";

export function Summary({
  cart,
  action,
  actionLabel,
}: {
  cart: Array<{ id: string; qty: number }>;
  action?: string;
  actionLabel?: string;
}) {
  const products = getCartProducts(cart);
  const subtotal = subtotalPaise(
    products.map(({ product, qty }) => ({ pricePaise: product.pricePaise, qty })),
  );

  return (
    <aside aria-label="Order summary" className="summary">
      <h2>Order summary</h2>
      <div className="summary-row">
        <span>Subtotal</span>
        <strong>{formatRupees(subtotal)}</strong>
      </div>
      <div className="summary-row summary-shipping">
        <span>Shipping</span>
        <span>Confirmed on WhatsApp</span>
      </div>
      <p className="summary-note">Availability and shipping are confirmed on WhatsApp before payment.</p>
      {action && actionLabel ? (
        <Link className="button button-primary summary-action" to={action}>
          {actionLabel}
        </Link>
      ) : null}
    </aside>
  );
}
