import { Link } from "react-router-dom";
import { getCartProducts } from "../lib/cart";
import { formatRupees, subtotalPaise } from "../lib/money";

export function MobileBagBar({ cart }: { cart: Array<{ id: string; qty: number }> }) {
  const products = getCartProducts(cart);
  const subtotal = subtotalPaise(
    products.map(({ product, qty }) => ({ pricePaise: product.pricePaise, qty })),
  );
  const count = cart.reduce((total, line) => total + line.qty, 0);

  if (!count) return null;

  return (
    <div className="mobile-bag-bar">
      <div>
        <strong>{formatRupees(subtotal)}</strong>
        <span>{count} {count === 1 ? "item" : "items"}</span>
      </div>
      <Link className="button button-primary" to="/bag">View bag</Link>
    </div>
  );
}
