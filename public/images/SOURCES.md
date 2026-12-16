# Illustrative stock photo sources

The storefront uses these colour-matched Pexels stock photos as **illustrative styling only**. They are not concept art, not photographs of the listed sarees, and the people shown do not endorse Apon. Every product image carries a visible “Illustrative styling · prototype” badge, and the alt text repeats that the photo is not the listed saree.

All images are from Pexels and were checked against the [Pexels License](https://www.pexels.com/license/). The license permits commercial use without attribution; do not imply endorsement by the people shown.

The Pexels originals are kept outside the build in `docs/originals/` as `c01-photo.webp` … `c10-photo.webp`, so they no longer ship in `dist/`. The storefront reads the semantic copies in `public/images/apon/`:

| Product | File in `public/images/apon/` | Copied from | Colour reference | Creator | Source |
| --- | --- | --- | --- | --- | --- |
| Plain-ground Santipuri | `plain-ground-santipuri.webp` | `docs/originals/c05-photo.webp` | Lavender | Sameer M. Nadkarni | [Pexels photo 29286435](https://www.pexels.com/photo/29286435/) |
| Dure | `dure.webp` | `docs/originals/c02-photo.webp` | Pink | Sourov Sarker | [Pexels photo 33067055](https://www.pexels.com/photo/33067055/) |
| Bhomra par | `bhomra-par.webp` | `docs/originals/c03-photo.webp` | Yellow | Mahadev Mandal | [Pexels photo 39007409](https://www.pexels.com/photo/39007409/) |
| Benki par | `benki-par.webp` | `docs/originals/c04-photo.webp` | Green | Rohit Sharma | [Pexels photo 26587830](https://www.pexels.com/photo/26587830/) |
| Nilambari | `nilambari.webp` | `docs/originals/c01-photo.webp` | Deep blue | Mahadev Mandal | [Pexels photo 38935727](https://www.pexels.com/photo/38935727/) |
| Ganga-Jamuna | `ganga-jamuna.webp` | `docs/originals/c06-photo.webp` | Maroon | Sohani Kamat | [Pexels photo 10534134](https://www.pexels.com/photo/10534134/) |
| Chandmala | `chandmala.webp` | `docs/originals/c07-photo.webp` | Blue | Swarup Photography | [Pexels photo 13408311](https://www.pexels.com/photo/13408311/) |
| Anshpar | `anshpar.webp` | `docs/originals/c08-photo.webp` | Peach | Faisal Islam | [Pexels photo 9256829](https://www.pexels.com/photo/9256829/) |
| Apon Edit 09 | `apon-edit-09.webp` | `docs/originals/c09-photo.webp` | Orange | Manish Jangid | [Pexels photo 28943477](https://www.pexels.com/photo/28943477/) |
| Apon Edit 10 | `apon-edit-10.webp` | `docs/originals/c10-photo.webp` | Red and white | Sourov Sarker | [Pexels photo 30656951](https://www.pexels.com/photo/30656951/) |

Each semantic file is the largest `src`. Next to it sit WebP variants at 600, 900 and 1200 pixels wide (`<name>-600.webp`, `<name>-900.webp`, `<name>-1200.webp`, quality 80), used through `srcset`/`sizes` so a phone downloads the small file. Regenerate them from the semantic file with any WebP encoder at those widths; the originals in `docs/originals/` are the untouched Pexels downloads.

The tiny `c01.webp` … `c10.webp` files are unused colour placeholders kept for reference.
