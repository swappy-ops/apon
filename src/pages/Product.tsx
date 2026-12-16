import { Link, useNavigate, useParams } from "react-router-dom";
import { getProduct } from "../../shared/catalogue";
import { useCart } from "../components/CartProvider";
import { formatRupees } from "../lib/money";
import { ProductArt, DETAIL_IMAGE_SIZES } from "../components/ProductArt";
import { StoryReveal } from "../components/StoryReveal";

export function Product() {
  const { id = "" } = useParams();
  const product = getProduct(id);
  const { add } = useCart();
  const navigate = useNavigate();

  if (!product) {
    return (
      <main className="state-page" id="main-content" tabIndex={-1}>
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
    <main className="product-page" id="main-content" tabIndex={-1}>
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to="/">Collection</Link><span aria-hidden="true">/</span><span>{product.name}</span>
      </nav>
      <div className="product-detail">
        <div className="product-detail-image-wrap">
          <ProductArt priority product={product} sizes={DETAIL_IMAGE_SIZES} />
        </div>
        <section className="product-detail-copy">
          <p className="intro-kicker">Apon collection</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatRupees(product.pricePaise)}</p>
          <div className="detail-rule" />
          <dl className="product-facts">
            <div><dt>Colour reference</dt><dd>{product.colour}</dd></div>
            <div><dt>Group</dt><dd>{product.group} (storefront grouping, not a historic category)</dd></div>
            <div><dt>Imagery</dt><dd>Illustrative Pexels stock styling — not a photograph of this saree</dd></div>
          </dl>
          <StoryReveal
            artNote={product.artNote}
            name={product.name}
            sourceLabel={product.storySourceLabel}
            sourceUrl={product.storySourceUrl}
            story={product.story}
          />
          <p className="availability-note">
            {product.image
              ? "Prototype concept item: the photo is illustrative Pexels stock styling — not a photograph of this saree — and the amount shown is a demo value, not a sale price. Product details, availability, shipping and payment are confirmed with you on WhatsApp before payment."
              : "Prototype concept item: the illustrative image is unavailable. The amount shown is a demo value, not a sale price. Availability, shipping and payment are confirmed with you on WhatsApp before payment."}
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
