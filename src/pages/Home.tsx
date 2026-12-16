import { patterns, type MerchandisingGroup } from "../../shared/catalogue";
import { PatternCard } from "../components/PatternCard";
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
          <span>{patterns.length} patterns · {patterns.reduce((total, pattern) => total + pattern.colourways.length, 0)} colourways</span>
        </div>
        <p className="collection-note">
          A pattern-first prototype catalogue: each card is a pattern, and its colourways sit inside
          it. Imagery is supplier catalogue photography or AI-generated catalogue imagery, never a
          photograph of the listed saree; amounts are demo values, not sale prices. Everyday and
          Festive are storefront groupings for browsing — not historic textile categories.
        </p>
        {GROUPS.map((group) => (
          <section aria-labelledby={`group-${group.toLowerCase()}`} className="collection-group" key={group}>
            <div className="group-heading">
              <h3 id={`group-${group.toLowerCase()}`}>{group}</h3>
              <p>{GROUP_NOTES[group]}</p>
            </div>
            <div className="product-grid">
              {patterns
                .filter((pattern) => pattern.group === group)
                .map((pattern) => <PatternCard key={pattern.id} pattern={pattern} />)}
            </div>
          </section>
        ))}
      </section>
    </main>
  );
}
