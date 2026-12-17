# Image classification and pattern-to-colourway mapping

First deliverable for the pattern-first catalogue expansion. Nothing in this document has been implemented yet.

Sources inspected:

- `textile_archive_database.html` — 59 records, `IMG-001` … `IMG-059`, each with an embedded base64 JPEG.
- The 65 WhatsApp files supplied on 6 December 2026 (`WhatsApp Image 2026-12-06 at 06.20.33` … `06.20.54`).

## 1. Method

1. Extracted all 59 embedded JPEGs from the archive and hashed them with SHA-256.
2. Hashed all 65 WhatsApp files and compared against the archive hashes.
3. Compared the 65 files against each other to find duplicates inside the WhatsApp set.
4. Inspected every image at full size for provenance markers: camera watermark, timestamp, Google sparkle watermark, video-playback overlay.
5. Grouped images by visible design: body motif, border construction, pallu design, motif density, weave arrangement, overall composition.
6. Compared suspected duplicate colourways side by side at 300 px.

## 2. Image forensics

### 2.1 Byte-identical

- **59 of the 65 WhatsApp files are byte-identical to the archive records.** The archive was built from exactly this WhatsApp set; no image was re-encoded.
- **One duplicate inside the WhatsApp set:** `06.20.45 (3)` and `06.20.53 (1)` are the same file (SHA-256 `194DBC65…A876363`).
- **65 files → 64 unique images.**

### 2.2 Genuine photographs versus AI-generated

| Evidence | Meaning | Count |
| --- | --- | --- |
| `vivo X90 \| ZEISS` watermark + `Nov 24, 2023` timestamp | genuine phone photograph, flat lay on marble | 6 |
| No watermark, real studio, different model and setting from the AI set | genuine model photograph | 3 |
| Phone video-playback overlay (play button, status bar) | genuine, but a video still — low resolution | 1 |
| Google sparkle watermark, bottom-right | AI-generated | 54 |

**Genuine (10 images, 7 distinct sarees):**

| Saree | Images |
| --- | --- |
| White, magenta/orange border | `IMG-005` (flat lay), `REAL-white-model` (model) |
| Yellow, magenta/orange border | `REAL-yellow-flat` (flat lay), `IMG-028` (video still) |
| Grey, magenta/orange border | `IMG-030` (flat lay), `REAL-grey-model` (model) |
| Sky blue, magenta/orange border | `IMG-001` (flat lay) |
| Green, magenta/orange border | `IMG-003` (flat lay) |
| Beige, magenta/orange border | `REAL-beige-flat` (flat lay) |
| Blue with yellow pallu | `REAL-blueyellow` (model) |

The published Benki par image is an AI recolour of `IMG-003`: the green body became yellow and the orange pallu became red so the card matches Bhomra par's palette. The source record above remains green, and the recolour must not be described as a genuine supplier photograph.

**AI-generated (54 images):** every remaining `IMG-0xx` record. All carry the sparkle watermark and share one model, one stool, one potted plant, one backdrop and one floor.

The archive's own header calls these "the real WhatsApp catalogue files". That is true of the 10 genuine images and false of the 54 generated ones.

### 2.3 Same physical saree, different angles

Only the three genuine sarees above have more than one view. No AI image has a second view of the same colourway except the probable duplicates in 2.4.

### 2.4 Probable duplicate colourways

These pairs look like the same colourway photographed twice. They are **not** merged in this document; each needs supplier confirmation.

| Pair | Colourway | Confidence |
| --- | --- | --- |
| `IMG-011` / `IMG-050` | red body, blue border and pallu | high |
| `IMG-027` / `IMG-046` | orange body, blue border and pallu | high |
| `IMG-029` / `IMG-049` | green body, purple border and pallu | high |
| `IMG-033` / `IMG-039` | orange body, red temple border | high |
| `IMG-045` / `IMG-055` | yellow body, blue border and pallu | high |
| `IMG-048` / `IMG-054` | pink body, green border and pallu | high |
| `IMG-015` / `IMG-043` | white body, red temple border | medium |
| `IMG-025` / `IMG-052` | teal body, white temple border | medium |
| `IMG-019` / `IMG-056` | blue body, green border and pallu | high — found during implementation |
| `IMG-012` / `IMG-041` | cream vs white body, red border | low — bodies differ |
| `IMG-002` / `IMG-013` | blue body, different border | low — borders differ |

The nine high/medium pairs are merged in the catalogue: each becomes one colourway with two views. The two low-confidence pairs stay separate. The colourway count falls from 61 to 52.

## 3. Pattern classification

Seven visual patterns. Names are provisional and descriptive; none claims a historic or regional identity.

| ID | Provisional name | Construction | Images | Colourways |
| --- | --- | --- | --- | --- |
| P1 | Buti field, magenta and orange border | small scattered buti on a plain body; magenta selvedge one side, orange the other; striped and zigzag pallu with tassels | 9 | 6 |
| P2 | Buti field, contrast border, diamond-grid pallu | small buti body; contrasting border; pallu filled with a diamond grid | 30 | 29 |
| P3 | Ikat diamond grid | all-over diamond or ikat grid across body and pallu | 7 | 7 |
| P4 | Square grid | square or check grid across body, contrast pallu | 3 | 3 |
| P5 | Chevron | all-over chevron or zigzag across body | 4 | 4 |
| P6 | Buti field, temple border | small buti body; triangular temple border; contrast pallu | 10 | 10 |
| P7 | Vertical stripe field | fine vertical stripes across body, contrast border | 1 | 1 |

Colourway counts are before the duplicate merges in 2.4.

P1 is the only pattern with genuine supplier photographs. P2 is the largest family and the one most likely to contain duplicate colourways.

## 4. Full mapping

`Kind` is `photo` (genuine supplier photograph) or `ai` (generated). `Views` counts distinct angles of the same saree.

| Pattern | Colourway | Images | Kind | Views | Status |
| --- | --- | --- | --- | --- | --- |
| P1 | Sky blue | IMG-001 | photo | flat lay | unique |
| P1 | Yellow (AI recolour of IMG-003) | IMG-003 | ai | flat lay | unique |
| P1 | White | IMG-005 + REAL-white-model | photo | flat lay + model | unique |
| P1 | Grey | IMG-030 + REAL-grey-model | photo | flat lay + model | unique |
| P1 | Yellow | REAL-yellow-flat + IMG-028 | photo | flat lay + video still | unique |
| P1 | Beige | REAL-beige-flat | photo | flat lay | unique |
| P2 | Blue (white zigzag border) | IMG-002 | ai | model | uncertain vs IMG-013 |
| P2 | Magenta (black pallu) | IMG-008 | ai | model | unique |
| P2 | Pale green (purple border) | IMG-010 | ai | model | unique |
| P2 | Red (blue border) | IMG-011 | ai | model | probable duplicate of IMG-050 |
| P2 | Cream (red border) | IMG-012 | ai | model | uncertain vs IMG-041 |
| P2 | Blue (diamond-grid pallu) | IMG-013 | ai | model | uncertain vs IMG-002 |
| P2 | Blue (green border) | IMG-019 | ai | model | unique |
| P2 | Yellow (magenta border) | IMG-020 | ai | model | unique |
| P2 | Orange (blue border) | IMG-027 | ai | model | probable duplicate of IMG-046 |
| P2 | Green (purple border) | IMG-029 | ai | model | probable duplicate of IMG-049 |
| P2 | Yellow (green border) | IMG-032 | ai | model | unique |
| P2 | Magenta (green border) | IMG-035 | ai | model | unique |
| P2 | Brown | IMG-037 | ai | model | unique |
| P2 | Blue (blue pallu) | IMG-038 | ai | model | unique |
| P2 | Blue (striped pallu) | IMG-040 | ai | model | unique |
| P2 | White (red border) | IMG-041 | ai | model | uncertain vs IMG-012 |
| P2 | Yellow-green (blue border) | IMG-044 | ai | model | unique |
| P2 | Yellow (blue border) | IMG-045 | ai | model | probable duplicate of IMG-055 |
| P2 | Orange (blue border) | IMG-046 | ai | model | probable duplicate of IMG-027 |
| P2 | Pink (green border) | IMG-048 | ai | model | probable duplicate of IMG-054 |
| P2 | Green (purple border) | IMG-049 | ai | model | probable duplicate of IMG-029 |
| P2 | Red (blue border) | IMG-050 | ai | model | probable duplicate of IMG-011 |
| P2 | Magenta (blue border) | IMG-053 | ai | model | unique |
| P2 | Pink (green border) | IMG-054 | ai | model | probable duplicate of IMG-048 |
| P2 | Yellow (blue border) | IMG-055 | ai | model | probable duplicate of IMG-045 |
| P2 | Blue (green border) | IMG-056 | ai | model | unique |
| P2 | Deep blue | IMG-057 | ai | model | unique |
| P2 | Purple | IMG-058 | ai | model | unique |
| P2 | Blue (green border) | IMG-059 | ai | model | unique |
| P2 | Blue (yellow pallu) | REAL-blueyellow | photo | model | unique |
| P3 | Brown | IMG-004 | ai | model | unique |
| P3 | Black and white | IMG-006 | ai | model | unique |
| P3 | Magenta | IMG-009 | ai | model | unique |
| P3 | Blue (purple-yellow pallu) | IMG-016 | ai | model | unique |
| P3 | Blue (white grid) | IMG-017 | ai | model | unique |
| P3 | Blue-lavender | IMG-034 | ai | model | unique |
| P3 | White and blue | IMG-051 | ai | model | unique |
| P4 | Black and red | IMG-018 | ai | model | unique |
| P4 | Olive | IMG-042 | ai | model | unique |
| P4 | Black and red | IMG-047 | ai | model | unique |
| P5 | Red | IMG-014 | ai | model | unique |
| P5 | Pink | IMG-022 | ai | model | unique |
| P5 | Purple | IMG-026 | ai | model | unique |
| P5 | Maroon | IMG-036 | ai | model | unique |
| P6 | White and green | IMG-007 | ai | model | unique |
| P6 | White (red border) | IMG-015 | ai | model | probable duplicate of IMG-043 |
| P6 | Green | IMG-021 | ai | model | unique |
| P6 | White (multicolour border) | IMG-024 | ai | model | unique |
| P6 | Teal | IMG-025 | ai | model | probable duplicate of IMG-052 |
| P6 | Red | IMG-031 | ai | model | unique |
| P6 | Orange | IMG-033 | ai | model | probable duplicate of IMG-039 |
| P6 | Orange | IMG-039 | ai | model | probable duplicate of IMG-033 |
| P6 | White (red border) | IMG-043 | ai | model | probable duplicate of IMG-015 |
| P6 | Teal | IMG-052 | ai | model | probable duplicate of IMG-025 |
| P7 | Lavender | IMG-023 | ai | model | unique |

## 5. Where the ten researched concepts sit

The existing catalogue is ten researched Santipuri concepts, each with one image. They are not a separate axis from the patterns above — each one already falls inside a pattern family:

| Concept | Image | Pattern | Fit |
| --- | --- | --- | --- |
| Plain-ground Santipuri | IMG-023 | P7 | **poor** — the concept is a plain body and plain border; the image is a striped body |
| Dure | IMG-048 | P2 | fair — coloured threads, but the image shows a pink body with a green border |
| Bhomra par | REAL-yellow-flat | P1 | fair — border name only; the image shows a magenta/orange border, not a bee motif |
| Benki par | IMG-003 (published as a yellow/red AI recolour) | P1 | fair — border name only; no spiral motif visible |
| Nilambari | IMG-057 | P2 | fair — deep blue body, but the documented pallu stripes are not visible |
| Ganga-Jamuna | IMG-036 | P5 | **poor** — the concept is two differently coloured sides; the image is a single maroon chevron |
| Chandmala | IMG-001 | P1 | fair — blue body, but no moon-like border forms |
| Anshpar | REAL-beige-flat | P1 | fair — border name only; no fish-scale edge visible |
| Apon Edit 09 | IMG-033 | P6 | good — editorial colourway, no historic claim |
| Apon Edit 10 | IMG-005 | P1 | good — editorial colourway, no historic claim |

Five of the ten sit in P1, the only pattern with genuine photographs. Two fit their pattern poorly.

## 6. Proposed architecture

```
Pattern (parent)
  id, provisional name, construction summary, pattern images
  └── Colourway (child, one SKU each)
        sku, colour name, swatch, images[], imageKind, price, availability
```

- **Parent cards** on the storefront: 7 pattern cards, not 61 colourway cards.
- **Pattern detail**: overview, colourway selector with swatches, gallery, SKU, price, availability.
- **Colourway images**: genuine photographs first; AI images only where no genuine photograph exists, always labelled.
- **Availability**: every colourway starts `awaiting supplier confirmation`; nothing is presented as in stock.

## 7. Decisions taken

1. **The ten researched concepts stay as separate patterns.** No researched name sits on an image that does not show its documented border. The same design therefore appears under two parents: the researched concept and the provisional pattern that owns the remaining colourways.
2. **The nine probable duplicate colourways are merged**, each becoming one colourway with two views.
3. **The video still (`IMG-028`) is a secondary view only**, never a primary image.
4. **P7 is folded into `c01`.** Its only image is the one Plain-ground Santipuri already uses, so it has no colourways of its own.

## 8. Final structure

| | Count |
| --- | --- |
| Patterns | 16 (10 researched, 6 provisional) |
| Colourways (SKUs) | 52 |
| Images | 64 (10 genuine photographs, 54 AI-generated) |
| Colourways with a genuine photograph | 7 |
| Colourways awaiting supplier confirmation | 52 |

The implemented mapping is `src/data/catalogue.json`; the storefront, `catalogue.html` and `catalogue.csv` are all generated from it.

## 8. What is not claimed

- No pattern name, motif name, regional attribution or historic claim is invented here.
- No price, stock level, fabric composition or availability is asserted.
- The 54 generated images are never described as supplier photographs.
