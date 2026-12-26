# Catalogue image sources

The storefront uses images from the supplier's textile archive. Each image is either a **genuine supplier catalogue photograph** or an **AI-generated catalogue image**. Neither is a verified photograph of the listed saree, and the person shown does not endorse Apon. Every image carries a visible badge saying which kind it is, and the alt text repeats it.

## Where the images come from

The source is `textile_archive_database.html`, the supplier's standalone catalogue database (59 records, `IMG-001` … `IMG-059`), plus the 65 WhatsApp files supplied on 6 December 2026.

- **59 of the 65 WhatsApp files are byte-identical to the archive records** (SHA-256). The archive was built from exactly this set.
- One WhatsApp pair is a duplicate of itself, so the 65 files hold **64 unique images**.
- **10 are genuine photographs:** six flat lays carrying a `vivo X90 | ZEISS` watermark and a `Nov 24, 2023` timestamp, three studio model shots, and one phone video still.
- **54 are AI-generated:** every one carries the Google sparkle watermark and shares one model, one stool, one potted plant, one backdrop and one floor.

The archive's own header calls these "the real WhatsApp catalogue files". That is true of the 10 genuine images and false of the 54 generated ones. Do not describe a generated image as a supplier photograph, and do not remove the watermark.

The full per-image classification, including the eight probable duplicate colourways that were merged, is in [`docs/catalogue/image-classification.md`](../../docs/catalogue/image-classification.md).

## Coverage

| Pattern | Colourways | Images | Genuine photos | AI images |
| --- | --- | --- | --- | --- |
| p01 Plain-ground Santipuri | 1 | 1 | 0 | 1 |
| p02 Dure | 1 | 2 | 0 | 2 |
| p03 Bhomra par | 1 | 2 | 2 | 0 |
| p04 Benki par | 1 | 1 | 0 | 1 |
| p05 Nilambari | 1 | 1 | 0 | 1 |
| p06 Ganga-Jamuna | 1 | 1 | 0 | 1 |
| p07 Chandmala | 1 | 1 | 1 | 0 |
| p08 Anshpar | 1 | 1 | 1 | 0 |
| p09 Apon Edit 09 | 1 | 2 | 0 | 2 |
| p10 Apon Edit 10 | 1 | 2 | 2 | 0 |
| p11 Buti field, magenta and orange border | 1 | 2 | 2 | 0 |
| p12 Buti field, contrast border, diamond-grid pallu | 23 | 27 | 1 | 26 |
| p13 Ikat diamond grid | 7 | 7 | 0 | 7 |
| p14 Square grid | 3 | 3 | 0 | 3 |
| p15 Chevron | 3 | 3 | 0 | 3 |
| p16 Buti field, temple border | 6 | 8 | 0 | 8 |
| **Total** | **53** | **64** | **9** | **55** |

Benki par's shipped image is an AI recolour of the genuine photograph `IMG-003` (green body changed to yellow, orange pallu changed to red). The untouched original remains in `docs/originals/IMG-003.jpg`; the recolour is counted as an AI image, not a supplier photograph.

## Files

Each image ships as a semantic WebP plus 600, 900 and 1200 pixel wide variants (`<name>-600.webp`, `<name>-900.webp`, `<name>-1200.webp`, quality 80), used through `srcset`/`sizes` so a phone downloads the small file. A second view of the same saree is `<name>-2.webp` with the same variants.

The untouched source JPEGs are kept outside the build in `docs/originals/` under their archive keys (`IMG-001.jpg` … `IMG-059.jpg`, `REAL-*.jpg`), so they do not ship in `dist/`.

The tiny `c01.webp` … `c10.webp` files are unused colour placeholders kept for reference.
