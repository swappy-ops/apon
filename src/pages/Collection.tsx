import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { patterns, type MerchandisingGroup } from "../../shared/catalogue";
import { PatternCard } from "../components/PatternCard";

/**
 * Collection pages: Shop All (/sarees), Everyday (/everyday), Festive (/festive).
 *
 * The colour filter list is exactly the set of colour names present in the
 * scoped catalogue, with the first swatch found for each. Nothing is presented
 * as in stock.
 */

const GROUP_NOTES: Record<MerchandisingGroup, string> = {
  Everyday: "Celebrate beauty in everyday dressing.",
  Festive: "A little more colour for the moments worth celebrating.",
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
    note: "Every saree in the Apon collection, in one place.",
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

  return (
    <main className="collection-page" id="main-content" tabIndex={-1}>
      <header className="collection-head">
        <p className="intro-kicker">{copy.kicker}</p>
        <h1>{copy.title}</h1>
        <p className="collection-head-note">{copy.note}</p>
      </header>

      {colourOptions.length > 1 ? (
        <div className="filter-bar" role="group" aria-label="Filter by colour">
          <span className="filter-label">Colour</span>
          <button
            aria-pressed={colour === null}
            className="filter-all"
            onClick={() => setColour(null)}
            type="button"
          >
            All colours
          </button>
          <ul className="filter-swatches">
            {colourOptions.map(([name, swatch]) => (
              <li key={name}>
                <button
                  aria-label={name}
                  aria-pressed={colour === name}
                  className="filter-swatch"
                  onClick={() => setColour(colour === name ? null : name)}
                  title={name}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className="filter-swatch-dot"
                    style={{ background: swatch }}
                  />
                  <span aria-hidden="true" className="filter-swatch-name">{name}</span>
                </button>
              </li>
            ))}
          </ul>
          {colour ? (
            <span className="filter-active">
              {colour}
              <button
                aria-label={`Clear the ${colour} filter`}
                className="filter-clear"
                onClick={() => setColour(null)}
                type="button"
              >
                <span aria-hidden="true">×</span>
              </button>
            </span>
          ) : null}
        </div>
      ) : null}

      <p aria-live="polite" className="sr-only">
        {visible.length} {visible.length === 1 ? "saree" : "sarees"}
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
        Every saree is confirmed with the seller before payment.
      </p>
    </main>
  );
}
