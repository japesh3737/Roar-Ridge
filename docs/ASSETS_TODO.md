# Roar & Ridge — Assets To Replace

**Every image below is TEMPORARY.** All are stock photos (Unsplash License) or generated stand-ins. Each must be replaced with brand-owned photography before public launch. Credits: `wardrobe/public/assets/CREDITS.md`.

Rules:

- No image is loaded from a remote URL. Remote sources are copied into `wardrobe/public/assets/`.
- Format: AVIF first, WebP fallback, at 480 / 960 / 1600 px wide (landscape and hero: see each table). `Media` writes a `<picture>` with both.
- File convention: `public/assets/<group>/<id>/<role>-<width>.{avif,webp}`.
- Done in Phase 2: `public/media/` moved to `public/assets/`; every image encoded to AVIF and WebP at 480 / 960 / 1600 (each file ≤ 250 KB) by `wardrobe/scripts/fetch-assets.mjs`. Full-size masters sit in `wardrobe/.asset-masters/` (gitignored, never served). Re-encode with `node scripts/fetch-assets.mjs --encode`.

Status words: **local** (in the repo, AVIF + WebP), **held back** (fetched, not published; see the note), **to encode** (in the repo, needs a smaller encoding), **missing** (never existed).

---

## 1. Remote images from the original build (fetched in Phase 2)

The baseline hot-linked these from `images.unsplash.com`. They are the original look of the catalog, vaults, archive gallery and runway.

| # | Unsplash photo id | Used in the baseline for | Target path (`public/assets/`) | Status |
|---|---|---|---|---|
| 1 | `photo-1539109136881-3be0616acf4b` | The Stripe (catalog, Premium), archive work 1, runway look 1, Prototype 001 | `editorial/stripe-winter/` | TEMPORARY · local |
| 2 | `photo-1515886657613-9f3515b0c78f` | Structured jersey (catalog), archive work 2, runway look 2 | `editorial/moraine-studio/` | TEMPORARY · local |
| 3 | `photo-1529139574466-a303027c1d8b` | Nocturne blouson (catalog, Luxury), archive work 3, runway look 3 | `editorial/nocturne/` | TEMPORARY · local · **replace first**: the sweatshirt carries a printed lettering mark and the jacket sleeve a small logo |
| 4 | `photo-1551028719-00167b16eac5` | Canvas field jacket (catalog), archive work 4 | `editorial/heritage/` | TEMPORARY · local |
| 5 | `photo-1552374196-1ab2a1c593e8` | Archive work 5, runway look 4, hoodie lookbook | `editorial/drop-04/` | TEMPORARY · local |
| 6 | `photo-1509631179647-0177331693ae` | Mohair crew (catalog), archive work 6, runway look 5 | `editorial/knit/` | TEMPORARY · local |
| 7 | `photo-1556821840-3a63f95609a7` | Khangri hoodie (catalog, Executive) | `products/fl-khangri-hoodie/lookbook-*` | TEMPORARY · local |
| 8 | `photo-1521369909029-2afed882baee` | Storm cap (catalog, Executive) | `products/fl-storm-cap/lookbook-*` | TEMPORARY · local |
| 9 | `photo-1544022613-e87ca75a784a` | Annapurna parka (catalog, Luxury) | `products/gl-annapurna-parka/lookbook-*` | TEMPORARY · local |
| 10 | `photo-1548036328-c9fa89d128fa` | Summit trunk (Elite) | `products/sa-summit-trunk/` (served only after unlock) | TEMPORARY · **held back**: the photo shows a third-party monogram bag. Not published; needs a replacement |

The original build did not record photographers; `CREDITS.md` lists each file with its Unsplash photo id.

Not fetched: four default images at `kedhar-components.pages.dev/cloth-works-gallery/project-0{1..4}.webp`. They were fallback defaults inside the gallery component and never appeared on the site, because the page always passed its own six works.

## 2. Product photos already in the repo

Added in the first Phase 2 pass. Different photos from the baseline's. Kept, and joined by the originals above.

| Product id | Path (`public/assets/products/…`) | Widths | Status |
|---|---|---|---|
| `fl-khangri-hoodie` | `fl-khangri-hoodie/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `fl-terai-field-jacket` | `fl-terai-field-jacket/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `fl-storm-cap` | `fl-storm-cap/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `fl-contour-overshirt` | `fl-contour-overshirt/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `fl-basecamp-crew` | `fl-basecamp-crew/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `rl-the-stripe-coat` | `rl-the-stripe-coat/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `rl-alpine-mohair-crew` | `rl-alpine-mohair-crew/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `rl-scree-jersey` | `rl-scree-jersey/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `rl-cornice-hoodie` | `rl-cornice-hoodie/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `gl-annapurna-parka` | `gl-annapurna-parka/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `gl-nocturne-blouson` | `gl-nocturne-blouson/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `gl-moraine-cape` | `gl-moraine-cape/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |
| `gl-serac-holdall` | `gl-serac-holdall/product-*.{avif,webp}` | 480, 960, 1600 | TEMPORARY · local |

## 3. Images that do not exist yet

| Need | For | Count | Status |
|---|---|---|---|
| `lookbook` image per Premium piece | Premium view toggle (lookbook mode) | 4 | TEMPORARY stand-in: editorial photos from §1 (moraine-studio, nocturne, drop-04, knit) · shoot needed |
| `detail` image per Premium piece | Premium view toggle (technical mode) | 4 | TEMPORARY · local: centre crop of each product photo (`products/<id>/detail-*`) · shoot needed |
| Elite piece photos | `sa-prototype-001`, `sa-summit-trunk`, `sa-ghost-balaclava` | 3 | §1 rows 1 and 10 cover two · one missing |
| Front and back cut-outs | Rail hangers and the rail inspect view (photographic mode) | 10 × 2 | Illustrated garments are used until supplied · missing |
| 360 spin sets, 36 frames each | Luxury pieces | 4 sets | One generated test set in Phase 5 · missing |
| High-resolution masters (≥ 3200 px) | Luxury fullscreen zoom | 4 | 1600 px files are used until supplied · missing |

## 4. Landscape

| File | Path now | Widths | Status |
|---|---|---|---|
| Himalayan range (hero mountain layer) | `public/assets/landscape/himalaya-*.{avif,webp}` | 960, 1600, 2400 | TEMPORARY · local |

## 5. Hero film

Footage of the snow leopard and the model in the Stripe coat. Source of the footage is not recorded; confirm ownership before launch.

| Set | Path now | Files | Size | Status |
|---|---|---|---|---|
| Desktop frames | `public/frames/f_0001.webp … f_0596.webp` | 596 | 32.4 MB | TEMPORARY · to encode |
| Mobile frames | `public/frames-mobile/f_0001.webp … f_0596.webp` | 596 | 14.3 MB | TEMPORARY · to encode |
| Poster (first frame) | `public/frames/f_0001.webp` | 1 | 83 KB | TEMPORARY · local |

Target after Phase 3 (`ARCHITECTURE.md` §11): `public/assets/hero/{desktop,mobile}/` as an AVIF sequence with WebP fallback, at most 6 MB desktop and 3 MB mobile, plus `poster-{desktop,mobile}.avif`. The original 596-frame WebP sets stay in git history and in the baseline worktree as the encoding source.

## 6. Fonts

Not images, listed for completeness. All are SIL Open Font License, self-hosted in `public/fonts/`, and are placeholders for licensed brand typefaces (`DECISIONS.md` Q5).

| Family | Status |
|---|---|
| Fraunces, Inter, IBM Plex Mono, Archivo, Cormorant Garamond | local |
| Outfit 800 (archive gallery title), Instrument Serif (menu token) | Self-hosted in Phase 2: `public/fonts/outfit-800-latin.woff2`, `instrument-serif-400-latin.woff2` (SIL OFL) |
