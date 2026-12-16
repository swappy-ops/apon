import { Link } from "react-router-dom";
import { useCart } from "../components/CartProvider";
import { QtyStepper } from "../components/QtyStepper";
import { Summary } from "../components/Summary";
import { getCartProducts } from "../lib/cart";
import { formatRupees } from "../lib/money";
import { ProductArt } from "../components/ProductArt";

export function Bag() {
  const { cart, setQuantity, remove } = useCart();
  const products = getCartProducts(cart);

  return (
    <main className="page-main" id="main-content" tabIndex={-1}>
      <div className="page-title">
        <p className="intro-kicker">Your selection</p>
        <h1>Your bag</h1>
      </div>
      {products.length === 0 ? (
        <section className="empty-state">
          <p>Your bag is waiting for something lovely.</p>
          <Link className="button button-primary" to="/">Browse the collection</Link>
        </section>
      ) : (
        <div className="bag-layout">
          <section aria-label="Bag items" className="bag-items">
            {products.map(({ product, qty }) => (
              <article className="bag-item" key={product.id}>
                <Link aria-label={`View ${product.displayName}`} className="bag-item-image" to={`/saree/${product.id}`}>
                  <ProductArt product={product} />
                </Link>
                <div className="bag-item-copy">
                  <Link className="bag-item-title" to={`/saree/${product.id}`}>{product.patternName}</Link>
                  <p className="bag-item-colour">{product.name}</p>
                  <p>{formatRupees(product.pricePaise)}</p>
                  <QtyStepper name={product.displayName} quantity={qty} onChange={(value) => setQuantity(product.id, value)} />
                </div>
                <div className="bag-item-end">
                  <strong>{formatRupees(product.pricePaise * qty)}</strong>
                  <button className="remove-button" onClick={() => remove(product.id)} type="button">
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </section>
          <Summary action="/checkout" actionLabel="Continue to details" cart={cart} />
        </div>
      )}
    </main>
  );
}
