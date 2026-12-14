# Roar & Ridge — Assets To Replace

**Every image below is TEMPORARY.** All are stock photos (Unsplash License) or generated stand-ins. Each must be replaced with brand-owned photography before public launch. Credits for files already in the repo: `wardrobe/public/media/CREDITS.md`.

Rules:

- No image is loaded from a remote URL. Remote sources are copied into `wardrobe/public/assets/`.
- Format: AVIF first, WebP fallback, at 480 / 960 / 1600 px wide (landscape and hero: see each table). `Media` writes a `<picture>` with both.
- File convention: `public/assets/<group>/<id>/<role>-<width>.{avif,webp}`.
- Phase 2 of `BUILD_PLAN.md` moves `public/media/` to `public/assets/`, encodes AVIF beside the existing WebP, and fetches the files marked "to fetch". Until then the "Path now" column is where a file is.

Status words: **local** (in the repo, WebP only), **to fetch** (was a remote URL in the baseline; not in the repo), **to encode** (in the repo, needs a smaller encoding), **missing** (never existed).

---

## 1. Remote images from the original build (to fetch)

The baseline hot-linked these from `images.unsplash.com`. They are the original look of the catalog, vaults, archive gallery and runway.

| # | Unsplash photo id | Used in the baseline for | Target path (`public/assets/`) | Status |
|---|---|---|---|---|
| 1 | `photo-1539109136881-3be0616acf4b` | The Stripe (catalog, Premium), archive work 1, runway look 1, Prototype 001 | `editorial/stripe-winter/` | TEMPORARY · to fetch |
| 2 | `photo-1515886657613-9f3515b0c78f` | Structured jersey (catalog), archive work 2, runway look 2 | `editorial/moraine-studio/` | TEMPORARY · to fetch |
| 3 | `photo-1529139574466-a303027c1d8b` | Nocturne blouson (catalog, Luxury), archive work 3, runway look 3 | `editorial/nocturne/` | TEMPORARY · to fetch |
| 4 | `photo-1551028719-00167b16eac5` | Canvas field jacket (catalog), archive work 4 | `editorial/heritage/` | TEMPORARY · to fetch |
| 5 | `photo-1552374196-1ab2a1c593e8` | Archive work 5, runway look 4, hoodie lookbook | `editorial/drop-04/` | TEMPORARY · to fetch |
| 6 | `photo-1509631179647-0177331693ae` | Mohair crew (catalog), archive work 6, runway look 5 | `editorial/knit/` | TEMPORARY · to fetch |
| 7 | `photo-1556821840-3a63f95609a7` | Khangri hoodie (catalog, Executive) | `products/fl-khangri-hoodie/original-*` | TEMPORARY · to fetch |
| 8 | `photo-1521369909029-2afed882baee` | Storm cap (catalog, Executive) | `products/fl-storm-cap/original-*` | TEMPORARY · to fetch |
| 9 | `photo-1544022613-e87ca75a784a` | Annapurna parka (catalog, Luxury) | `products/gl-annapurna-parka/original-*` | TEMPORARY · to fetch |
| 10 | `photo-1548036328-c9fa89d128fa` | Summit trunk (Elite) | `products/sa-summit-trunk/` (served only after unlock) | TEMPORARY · to fetch |

Photographer and source page for each are recorded in `CREDITS.md` when the file is fetched.

Not fetched: four default images at `kedhar-components.pages.dev/cloth-works-gallery/project-0{1..4}.webp`. They were fallback defaults inside the gallery component and never appeared on the site, because the page always passed its own six works.

## 2. Product photos already in the repo

Added in Phase 2. Different photos from the baseline's. Kept, and joined by the originals above.

| Product id | Path now (`public/media/products/…`) | Widths | Status |
|---|---|---|---|
| `fl-khangri-hoodie` | `fl-khangri-hoodie/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `fl-terai-field-jacket` | `fl-terai-field-jacket/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `fl-storm-cap` | `fl-storm-cap/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `fl-contour-overshirt` | `fl-contour-overshirt/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `fl-basecamp-crew` | `fl-basecamp-crew/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `rl-the-stripe-coat` | `rl-the-stripe-coat/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `rl-alpine-mohair-crew` | `rl-alpine-mohair-crew/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `rl-scree-jersey` | `rl-scree-jersey/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `rl-cornice-hoodie` | `rl-cornice-hoodie/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `gl-annapurna-parka` | `gl-annapurna-parka/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `gl-nocturne-blouson` | `gl-nocturne-blouson/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `gl-moraine-cape` | `gl-moraine-cape/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |
| `gl-serac-holdall` | `gl-serac-holdall/product-*.webp` | 480, 960, 1600 | TEMPORARY · local |

## 3. Images that do not exist yet

| Need | For | Count | Status |
|---|---|---|---|
| `lookbook` image per Premium piece | Premium view toggle (lookbook mode) | 4 | TEMPORARY stand-in from §1 until shot · missing |
| `detail` image per Premium piece | Premium view toggle (technical mode) | 4 | TEMPORARY crop of the product photo until shot · missing |
| Elite piece photos | `sa-prototype-001`, `sa-summit-trunk`, `sa-ghost-balaclava` | 3 | §1 rows 1 and 10 cover two · one missing |
| Front and back cut-outs | Rail hangers and the rail inspect view (photographic mode) | 10 × 2 | Illustrated garments are used until supplied · missing |
| 360 spin sets, 36 frames each | Luxury pieces | 4 sets | One generated test set in Phase 5 · missing |
| High-resolution masters (≥ 3200 px) | Luxury fullscreen zoom | 4 | 1600 px files are used until supplied · missing |

## 4. Landscape

| File | Path now | Widths | Status |
|---|---|---|---|
| Himalayan range (hero mountain layer) | `public/media/landscape/himalaya-*.webp` | 960, 1600, 2400 | TEMPORARY · local |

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
| Outfit 800 (archive gallery title), Instrument Serif (menu) | to fetch in Phase 2 |
