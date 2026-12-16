import { Link } from "react-router-dom";
import { patterns, getPattern, type MerchandisingGroup } from "../../shared/catalogue";
import { assetUrl } from "../lib/asset";
import { HeroDots } from "../components/HeroDots";
import { PatternCard } from "../components/PatternCard";
import { WeaveMedallion } from "../components/WeaveMedallion";
import { WovenBorder } from "../components/WovenBorder";

const GROUPS: MerchandisingGroup[] = ["Everyday", "Festive"];

const GROUP_NOTES: Record<MerchandisingGroup, string> = {
  Everyday: "Celebrate beauty in everyday dressing.",
  Festive: "A little more colour for the moments worth celebrating.",
};

/** How many pattern cards each group previews on the home page. */
const PREVIEW_COUNT = 4;

/** Cover tiles use real catalogue imagery from these existing patterns. */
const GROUP_COVERS: Record<MerchandisingGroup, string> = {
  Everyday: "p13", // Ikat Diamond — the diamond-grid textile photograph
  Festive: "p05", // Nilambari — catalogue image
};

export function Home() {
  return (
    <main className="shantipur-home" id="main-content" tabIndex={-1}>
      <section aria-labelledby="apon-hero-title" className="home-intro shantipur-hero">
        <div aria-hidden="true" className="hero-star-field" />
        <HeroDots />
        <div aria-hidden="true" className="hero-medallion-wrap">
          <WeaveMedallion className="hero-medallion" />
        </div>
        <div className="hero-copy">
          <p className="intro-kicker">Palette inspired by Shantipur weaving</p>
          <h1 aria-label="Apon (আপন)" className="hero-wordmark" id="apon-hero-title">APON</h1>
          <p className="hero-subtitle">The beauty of Bengal, woven into everyday.</p>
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
            const cover = getPattern(GROUP_COVERS[group]);
            const coverImage = cover?.colourways[0]?.images[0];
            const href = group === "Everyday" ? "/everyday" : "/festive";
            return (
              <Link className="collection-tile" data-group={group} key={group} to={href}>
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
                  <span className="collection-tile-kicker">Collection</span>
                  <h2>{group}</h2>
                  <span className="collection-tile-cta">Browse {group.toLowerCase()}</span>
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
        </div>
        {GROUPS.map((group) => {
          const groupPatterns = patterns.filter((pattern) => pattern.group === group);
          const preview = groupPatterns.slice(0, PREVIEW_COUNT);
          const href = group === "Everyday" ? "/everyday" : "/festive";
          return (
            <section aria-labelledby={`group-${group.toLowerCase()}`} className="collection-group" key={group}>
              <div className="group-heading">
                <div className="group-heading-copy">
                  <h3 id={`group-${group.toLowerCase()}`}>{group}</h3>
                  <p>{GROUP_NOTES[group]}</p>
                </div>
                <Link className="view-all-link text-link" to={href}>
                  View all {group.toLowerCase()} sarees
                </Link>
              </div>
              <div className="product-grid">
                {preview.map((pattern) => <PatternCard key={pattern.id} pattern={pattern} />)}
              </div>
            </section>
          );
        })}
      </section>
    </main>
  );
}
