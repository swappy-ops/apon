# Color direction review

## 2026-12-04 — Palette direction approved; code adoption pending

A color review of the uncommitted `src/styles.css` recommended consolidating the original Cott and later Shantipur values into one semantic palette. The user approved this palette direction on 2026-12-04; source-token changes remain pending implementation approval.

- **Surfaces:** ivory `#FAF7F2`, paper `#F3EEE6`; reserve `#FFFEFC` for form/message surfaces.
- **Primary text:** ink `#1F1B18`; muted text `#716A63`.
- **Structure:** indigo `#1B2350`; quiet border `#D9D0C4`.
- **Primary action:** sindoor `#A8232F` with white text, used sparingly.
- **Gold:** prefer the quieter Cott gold `#B08D57` for small decorative rules and numbering; avoid using it for small text or essential icons on pale surfaces.
- **Silver:** `#D9DDE7` only on dark indigo, not as light-surface text.

The review calculated gold `#B08D57` at 2.89:1 on ivory and 2.68:1 on paper; Shantipur gold `#D6A02A` at 2.09:1 on cotton. These values fall below normal-text contrast requirements on light surfaces. The review also warned that retaining maroon `#6E1F2A` alongside sindoor creates competing red accents.

Source reviewed: `src/styles.css` lines 9–15 and 493–500, plus the Apon design brief. The working tree was uncommitted during review; recheck token values and contrast during implementation.
