import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { patterns, type MerchandisingGroup } from "../../shared/catalogue";
import { PatternCard } from "../components/PatternCard";

/**
 * Collection pages: Shop All (/sarees), Everyday (/everyday), Festive (/festive).
 *
 * The only merchandising data shown here is derived from
 * src/data/catalogue.json at build time: pattern counts, colourway counts and
 * the colour filter list (which is exactly the set of colour names present in
 * the scoped catalogue). Nothing is presented as in stock.
 */

const GROUP_NOTES: Record<MerchandisingGroup, string> = {
  Everyday: "Low-ornament concepts, grouped for everyday browsing.",
  Festive: "Border-and-body concepts, grouped for festive browsing.",
};

function scopeCopy(group?: MerchandisingGroup) {
  if (group) {
    return {
      kicker: "Collection",
      title: group,
      note: GROUP_NOTES[group],
    };
  }
  return {
    kicker: "The collection",
    title: "Shop all sarees",
    note: "Every pattern in the catalogue, browsable as one edit. Everyday and Festive are storefront groupings for browsing — not historic textile categories.",
  };
}

export function Collection({ group }: { group?: MerchandisingGroup }) {
  const scope = useMemo(
    () => (group ? patterns.filter((pattern) => pattern.group === group) : patterns),
    [group],
  );
  const copy = scopeCopy(group);

  // Colour filter options: exactly the colour names present in this scope,
  // with the first swatch found for each. No invented colours.
  const colourOptions = useMemo(() => {
    const byColour = new Map<string, string>();
    for (const pattern of scope) {
      for (const colourway of pattern.colourways) {
        if (!byColour.has(colourway.colour)) {
          byColour.set(colourway.colour, colourway.swatch);
        }
      }
    }
    return [...byColour.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [scope]);

  const [colour, setColour] = useState<string | null>(null);
  const visible = colour
    ? scope.filter((pattern) => pattern.colourways.some((c) => c.colour === colour))
    : scope;
  const visibleColourways = visible.reduce((total, p) => total + p.colourways.length, 0);

  return (
    <main className="collection-page" id="main-content" tabIndex={-1}>
      <header className="collection-head">
        <p className="intro-kicker">{copy.kicker}</p>
        <div className="collection-head-row">
          <h1>{copy.title}</h1>
          <p className="collection-count">
            {scope.length} pattern{scope.length === 1 ? "" : "s"} ·{" "}
            {scope.reduce((total, p) => total + p.colourways.length, 0)} colourways
          </p>
        </div>
        <p className="collection-head-note">{copy.note}</p>
      </header>

      {colourOptions.length > 1 ? (
        <div className="filter-bar" role="group" aria-label="Filter by colour">
          <span className="filter-label">Colour</span>
          <button
            aria-pressed={colour === null}
            className="filter-chip"
            onClick={() => setColour(null)}
            type="button"
          >
            All colours
          </button>
          {colourOptions.map(([name, swatch]) => (
            <button
              aria-pressed={colour === name}
              className="filter-chip"
              key={name}
              onClick={() => setColour(colour === name ? null : name)}
              type="button"
            >
              {swatch ? (
                <span
                  aria-hidden="true"
                  className="chip-dot"
                  style={{ background: swatch }}
                />
              ) : null}
              {name}
            </button>
          ))}
        </div>
      ) : null}

      <p aria-live="polite" className="collection-meta">
        Showing {visible.length} pattern{visible.length === 1 ? "" : "s"} ·{" "}
        {visibleColourways} colourway{visibleColourways === 1 ? "" : "s"}
        {colour ? ` in ${colour}` : ""}
      </p>

      {visible.length ? (
        <div className="product-grid collection-grid">
          {visible.map((pattern) => (
            <PatternCard key={pattern.id} pattern={pattern} />
          ))}
        </div>
      ) : (
        <p className="collection-empty">
          Nothing in this colour yet. Choose another colour, or browse{" "}
          <Link className="text-link" to="/sarees">the full collection</Link>.
        </p>
      )}

      <p className="collection-honesty">
        Catalogue imagery is supplier photography or AI-generated imagery — never a
        photograph of the listed saree. Amounts are demo values, not sale prices, and
        every colourway is awaiting supplier confirmation.
      </p>
    </main>
  );
}
