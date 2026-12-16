import { catalogue, type MerchandisingGroup } from "../../shared/catalogue";
import { ProductCard } from "../components/ProductCard";
import { WeaveMedallion } from "../components/WeaveMedallion";
import { WovenBorder } from "../components/WovenBorder";

const GROUPS: MerchandisingGroup[] = ["Everyday", "Festive"];

const GROUP_NOTES: Record<MerchandisingGroup, string> = {
  Everyday: "Low-ornament concepts, grouped for everyday browsing.",
  Festive: "Border-and-body concepts, grouped for festive browsing.",
};

export function Home() {
  return (
    <main className="shantipur-home" id="main-content" tabIndex={-1}>
      <section aria-labelledby="apon-hero-title" className="home-intro shantipur-hero">
        <div aria-hidden="true" className="hero-star-field" />
        <WeaveMedallion className="hero-medallion" />
        <div className="hero-copy">
          <p className="intro-kicker">Palette inspired by Shantipur weaving</p>
          <h1 aria-label="Apon (আপন)" className="hero-wordmark" id="apon-hero-title">APON</h1>
          <p className="hero-subtitle">A saree collection, ready to explore.</p>
          <p className="hero-context">
            A colour story inspired by Shantipur weaving, separate from claims about the products in this collection.
          </p>
          <p className="bengali-accent" lang="bn">আপন</p>
          <div className="hero-actions">
            <a className="button button-primary hero-collection-link" href="#collection">
              Browse the collection
            </a>
          </div>
        </div>
      </section>

      <WovenBorder />

      <section aria-labelledby="collection-title" className="collection-section" id="collection">
        <div className="section-heading">
          <div>
            <p className="intro-kicker">The Apon collection</p>
            <h2 id="collection-title">Sarees, considered</h2>
          </div>
          <span>{catalogue.length} prototype pieces</span>
        </div>
        <p className="collection-note">
          Ten prototype concepts for a clickable store: illustrative Pexels stock styling and demo
          amounts, not verified stock or photographs of the listed sarees. Everyday and Festive are
          storefront groupings for browsing — not historic textile categories.
        </p>
        {GROUPS.map((group) => (
          <section aria-labelledby={`group-${group.toLowerCase()}`} className="collection-group" key={group}>
            <div className="group-heading">
              <h3 id={`group-${group.toLowerCase()}`}>{group}</h3>
              <p>{GROUP_NOTES[group]}</p>
            </div>
            <div className="product-grid">
              {catalogue
                .filter((product) => product.group === group)
                .map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          </section>
        ))}
      </section>
    </main>
  );
}
