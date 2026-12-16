import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getColourway, getPatternFor, type Colourway } from "../../shared/catalogue";
import { useCart } from "../components/CartProvider";
import { formatRupees } from "../lib/money";
import { ProductArt, DETAIL_IMAGE_SIZES } from "../components/ProductArt";
import { StoryReveal } from "../components/StoryReveal";

const AVAILABILITY_LABEL = "Awaiting supplier confirmation";

export function Product() {
  const { id = "" } = useParams();
  const pattern = getPatternFor(id);
  const preselected = getColourway(id);
  const { add } = useCart();
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(preselected?.id ?? pattern?.colourways[0]?.id ?? "");
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setSelectedId(preselected?.id ?? pattern?.colourways[0]?.id ?? "");
    setImageIndex(0);
  }, [id]);

  if (!pattern) {
    return (
      <main className="state-page" id="main-content" tabIndex={-1}>
        <p className="intro-kicker">Not found</p>
        <h1>This saree isn’t in the collection.</h1>
        <Link className="text-link" to="/">Return to the collection</Link>
      </main>
    );
  }

  const selected = pattern.colourways.find((colourway) => colourway.id === selectedId) ?? pattern.colourways[0];
  const shown = selected.images[Math.min(imageIndex, selected.images.length - 1)];

  function choose(colourway: Colourway) {
    setSelectedId(colourway.id);
    setImageIndex(0);
  }

  function addToBag() {
    add(selected.id);
    navigate("/bag");
  }

  return (
    <main className="product-page" id="main-content" tabIndex={-1}>
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to="/sarees">Shop all</Link><span aria-hidden="true">/</span>
        <Link to={pattern.group === "Everyday" ? "/everyday" : "/festive"}>{pattern.group}</Link>
        <span aria-hidden="true">/</span><span>{pattern.name}</span>
      </nav>
      <div className="product-detail">
        <div className="product-detail-media">
          <div className="product-detail-image-wrap">
            <ProductArt image={shown} priority product={selected} sizes={DETAIL_IMAGE_SIZES} />
          </div>
          {selected.images.length > 1 ? (
            <ul aria-label={`${pattern.name} images`} className="gallery-thumbs">
              {selected.images.map((image, index) => (
                <li key={image.src}>
                  <button
                    aria-label={`Show image ${index + 1} of ${selected.images.length}`}
                    aria-pressed={index === imageIndex}
                    className="gallery-thumb"
                    onClick={() => setImageIndex(index)}
                    type="button"
                  >
                    <img alt="" decoding="async" loading="lazy" src={image.src} />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <section className="product-detail-copy">
          <p className="intro-kicker">
            {pattern.kind === "researched" ? "Researched concept" : "Provisional pattern"}
          </p>
          <h1>{pattern.name}</h1>
          <p className="detail-price">{formatRupees(selected.pricePaise)}</p>
          <p className="detail-sku">SKU {selected.id.toUpperCase()} · {selected.colour}</p>
          <div className="detail-rule" />

          <fieldset className="colourway-picker">
            <legend>
              Colourway <span>{pattern.colourways.length} available</span>
            </legend>
            <div className="colourway-options">
              {pattern.colourways.map((colourway) => (
                <button
                  aria-pressed={colourway.id === selected.id}
                  className="colourway-option"
                  key={colourway.id}
                  onClick={() => choose(colourway)}
                  type="button"
                >
                  <span aria-hidden="true" className="colourway-swatch" style={{ background: colourway.swatch }} />
                  <span>{colourway.name}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <dl className="product-facts">
            <div><dt>Pattern</dt><dd>{pattern.name}</dd></div>
            <div><dt>Colourway</dt><dd>{selected.colour}</dd></div>
            <div><dt>Group</dt><dd>{pattern.group} (storefront grouping, not a historic category)</dd></div>
            <div><dt>Availability</dt><dd>{AVAILABILITY_LABEL}</dd></div>
            <div>
              <dt>Imagery</dt>
              <dd>
                {shown.kind === "photo"
                  ? "Supplier catalogue photograph — product details unverified"
                  : "AI-generated catalogue image — not a photograph of this saree"}
              </dd>
            </div>
          </dl>

          <StoryReveal
            artNote={pattern.artNote}
            name={pattern.name}
            sourceLabel={pattern.storySourceLabel}
            sourceUrl={pattern.storySourceUrl}
            story={pattern.story}
          />
          <p className="availability-note">
            Prototype concept item: the amount shown is a demo value, not a sale price, and this
            colourway is awaiting supplier confirmation. Product details, availability, shipping and
            payment are confirmed with you on WhatsApp before payment.
          </p>
          <button className="button button-primary add-button" onClick={addToBag} type="button">
            <span>Add to bag</span>
          </button>
          <p className="small-note">No payment is collected on this site.</p>
        </section>
      </div>
      <div className="mobile-product-bar">
        <div>
          <strong>{formatRupees(selected.pricePaise)}</strong>
          <span>{AVAILABILITY_LABEL}</span>
        </div>
        <button className="button button-primary" onClick={addToBag} type="button"><span>Add to bag</span></button>
      </div>
    </main>
  );
}
