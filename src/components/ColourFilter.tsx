import { useId, useState } from "react";

/**
 * Collapsible colour filter for the collection pages.
 *
 * The swatch grid is collapsed by default so the product grid stays above the
 * fold on small screens. The header always shows the current selection and a
 * chevron; the panel expands on click/tap (never on hover alone). Filtering
 * itself stays with the caller: this component only reports the chosen colour.
 */

export interface ColourFilterProps {
  /** Colour name and its swatch, exactly as found in the scoped catalogue. */
  options: Array<[name: string, swatch: string]>;
  /** Selected colour name, or null for "All colours". */
  value: string | null;
  onChange: (colour: string | null) => void;
}

export function ColourFilter({ options, value, onChange }: ColourFilterProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const selectedSwatch = value
    ? options.find(([name]) => name === value)?.[1]
    : undefined;

  return (
    <div className="filter-bar" role="group" aria-label="Filter by colour">
      <div className="filter-head">
        <button
          aria-controls={panelId}
          aria-expanded={open}
          className="filter-toggle"
          onClick={() => setOpen((current) => !current)}
          type="button"
        >
          <span className="filter-label">Colour</span>
          <span className="filter-current">
            {selectedSwatch ? (
              <span
                aria-hidden="true"
                className="filter-current-dot"
                style={{ background: selectedSwatch }}
              />
            ) : null}
            {value ?? "All colours"}
          </span>
          <svg
            aria-hidden="true"
            className="filter-chevron"
            focusable="false"
            viewBox="0 0 12 8"
          >
            <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        {value ? (
          <button
            aria-label={`Clear the ${value} filter`}
            className="filter-clear"
            onClick={() => onChange(null)}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        ) : null}
      </div>

      <div
        aria-hidden={!open}
        className="filter-panel"
        data-open={open}
        id={panelId}
        inert={!open}
      >
        <div className="filter-panel-inner">
          <div className="filter-panel-body">
            <button
              aria-pressed={value === null}
              className="filter-all"
              onClick={() => onChange(null)}
              type="button"
            >
              All colours
            </button>
            <ul className="filter-swatches">
              {options.map(([name, swatch]) => (
                <li key={name}>
                  <button
                    aria-label={name}
                    aria-pressed={value === name}
                    className="filter-swatch"
                    onClick={() => onChange(value === name ? null : name)}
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
          </div>
        </div>
      </div>
    </div>
  );
}
