import { Link, useNavigate, useParams } from "react-router-dom";
import { getProduct } from "../../shared/catalogue";
import { useCart } from "../components/CartProvider";
import { formatRupees } from "../lib/money";
import { ProductArt } from "../components/ProductArt";

export function Product() {
  const { id = "" } = useParams();
  const product = getProduct(id);
  const { add } = useCart();
  const navigate = useNavigate();

  if (!product) {
    return (
      <main className="state-page">
        <p className="intro-kicker">Not found</p>
        <h1>This saree isn’t in the collection.</h1>
        <Link className="text-link" to="/">Return to the collection</Link>
      </main>
    );
  }

  const selectedProduct = product;

  function addToBag() {
    add(selectedProduct.id);
    navigate("/bag");
  }

  return (
    <main className="product-page">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to="/">Collection</Link><span aria-hidden="true">/</span><span>{product.name}</span>
      </nav>
      <div className="product-detail">
        <div className="product-detail-image-wrap">
          <ProductArt product={product} />
        </div>
        <section className="product-detail-copy">
          <p className="intro-kicker">Cott collection</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatRupees(product.pricePaise)}</p>
          <div className="detail-rule" />
          <dl className="product-facts">
            <div><dt>Colour reference</dt><dd>{product.colour}</dd></div>
          </dl>
          <p className="availability-note">
            {product.image
              ? "Illustrative stock photo only; it may not match the actual saree. Product details, availability, shipping and payment are confirmed with you on WhatsApp before payment."
              : "Product photo pending. Availability, shipping and payment are confirmed with you on WhatsApp before payment."}
          </p>
          <button className="button button-primary add-button" onClick={addToBag} type="button">
            <span>Add to bag</span>
          </button>
          <p className="small-note">No payment is collected on this site.</p>
        </section>
      </div>
      <div className="mobile-product-bar">
        <div>
          <strong>{formatRupees(product.pricePaise)}</strong>
          <span>Availability confirmed on WhatsApp</span>
        </div>
        <button className="button button-primary" onClick={addToBag} type="button"><span>Add to bag</span></button>
      </div>
    </main>
  );
}
