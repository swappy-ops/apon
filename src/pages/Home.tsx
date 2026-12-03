import { catalogue } from "../../shared/catalogue";
import { ProductCard } from "../components/ProductCard";
import { WovenBorder } from "../components/WovenBorder";

export function Home() {
  return (
    <main className="shantipur-home">
      <section aria-labelledby="cott-hero-title" className="home-intro shantipur-hero">
        <div aria-hidden="true" className="hero-star-field" />
        <div className="hero-copy">
          <p className="intro-kicker">Palette inspired by Shantipur weaving</p>
          <h1 aria-label="Cott" className="hero-wordmark" id="cott-hero-title">COTT</h1>
          <p className="hero-subtitle">A saree collection, ready to explore.</p>
          <p className="hero-context">
            A colour story inspired by Shantipur weaving, separate from claims about the products in this collection.
          </p>
          <p className="bengali-accent" lang="bn">শান্তিপুর</p>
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
            <p className="intro-kicker">The Cott collection</p>
            <h2 id="collection-title">Sarees, considered</h2>
          </div>
          <span>{catalogue.length} pieces</span>
        </div>
        <div className="product-grid">
          {catalogue.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
    </main>
  );
}
