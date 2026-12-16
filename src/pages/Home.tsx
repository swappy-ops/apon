import { Link } from "react-router-dom";
import { patterns, getPattern, type MerchandisingGroup } from "../../shared/catalogue";
import { assetUrl } from "../lib/asset";
import { PatternCard } from "../components/PatternCard";
import { WeaveMedallion } from "../components/WeaveMedallion";
import { WovenBorder } from "../components/WovenBorder";

const GROUPS: MerchandisingGroup[] = ["Everyday", "Festive"];

const GROUP_NOTES: Record<MerchandisingGroup, string> = {
  Everyday: "Low-ornament concepts, grouped for everyday browsing.",
  Festive: "Border-and-body concepts, grouped for festive browsing.",
};

/** How many pattern cards each group previews on the home page. */
const PREVIEW_COUNT = 4;

/** Cover tiles use real catalogue imagery from these existing patterns. */
const GROUP_COVERS: Record<MerchandisingGroup, string> = {
  Everyday: "p03", // Bhomra par — supplier catalogue photograph
  Festive: "p05", // Nilambari — catalogue image
};

const totalColourways = patterns.reduce((total, pattern) => total + pattern.colourways.length, 0);

export function Home() {
  return (
    <main className="shantipur-home" id="main-content" tabIndex={-1}>
      <section aria-labelledby="apon-hero-title" className="home-intro shantipur-hero">
        <div aria-hidden="true" className="hero-star-field" />
        <WeaveMedallion className="hero-medallion" />
        <div className="hero-copy">
          <p className="intro-kicker">Palette inspired by Shantipur weaving</p>
          <h1 aria-label="Apon (আপন)" className="hero-wordmark" id="apon-hero-title">APON</h1>
          <p className="hero-subtitle">
            {patterns.length} patterns, {totalColourways} colourways — browsed by collection.
          </p>
          <p className="hero-context">
            A colour story inspired by Shantipur weaving, separate from claims about the products in this collection.
          </p>
          <p className="bengali-accent" lang="bn">আপন</p>
          <div className="hero-actions">
            <a className="button button-primary hero-collection-link" href="#collections">
              Browse the collection
            </a>
          </div>
        </div>
      </section>

      <WovenBorder />

      <section aria-labelledby="collections-title" className="collections-section" id="collections">
        <h2 className="sr-only" id="collections-title">Collections</h2>
        <div className="collection-tiles">
          {GROUPS.map((group) => {
            const groupPatterns = patterns.filter((pattern) => pattern.group === group);
            const cover = getPattern(GROUP_COVERS[group]);
            const coverImage = cover?.colourways[0]?.images[0];
            const groupColourways = groupPatterns.reduce((total, pattern) => total + pattern.colourways.length, 0);
            const href = group === "Everyday" ? "/everyday" : "/festive";
            return (
              <Link className="collection-tile" key={group} to={href}>
                {coverImage ? (
                  <img
                    alt=""
                    className="collection-tile-image"
                    decoding="async"
                    loading="lazy"
                    src={assetUrl(coverImage.src)}
                  />
                ) : null}
                <span className="collection-tile-copy">
                  <h2>{group}</h2>
                  <p>
                    {groupPatterns.length} pattern{groupPatterns.length === 1 ? "" : "s"} ·{" "}
                    {groupColourways} colourway{groupColourways === 1 ? "" : "s"}
                  </p>
                  <span className="collection-tile-cta">Browse</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="collection-title" className="collection-section" id="collection">
        <div className="section-heading">
          <div>
            <p className="intro-kicker">The Apon collection</p>
            <h2 id="collection-title">Sarees, considered</h2>
          </div>
          <span>{patterns.length} patterns · {totalColourways} colourways</span>
        </div>
        <p className="collection-note">
          A pattern-first catalogue: each card is a pattern, and its colourways sit inside
          it. Imagery is supplier catalogue photography or AI-generated catalogue imagery, never a
          photograph of the listed saree; amounts are demo values, not sale prices. Everyday and
          Festive are storefront groupings for browsing — not historic textile categories.
        </p>
        {GROUPS.map((group) => {
          const groupPatterns = patterns.filter((pattern) => pattern.group === group);
          const preview = groupPatterns.slice(0, PREVIEW_COUNT);
          const href = group === "Everyday" ? "/everyday" : "/festive";
          return (
            <section aria-labelledby={`group-${group.toLowerCase()}`} className="collection-group" key={group}>
              <div className="group-heading">
                <h3 id={`group-${group.toLowerCase()}`}>{group}</h3>
                <p>{GROUP_NOTES[group]}</p>
              </div>
              <div className="product-grid">
                {preview.map((pattern) => <PatternCard key={pattern.id} pattern={pattern} />)}
              </div>
              <p className="view-all-line">
                <Link className="view-all-link text-link" to={href}>
                  View all {groupPatterns.length} {group.toLowerCase()} patterns
                </Link>
              </p>
            </section>
          );
        })}
      </section>
    </main>
  );
}
