# Roar & Ridge — Feature Inventory

Every feature of the original build, what happened to it in Phases 1–2, and how it comes back and gets better.

- **Baseline:** commit `8376c0e` ("chore: baseline of existing build and architecture docs"). It is the first commit and the untouched original build. No commit is titled "baseline before rebuild"; this is the one that matches.
- **Compared with:** `82bb872` (HEAD of `main` when branch `restore-and-enhance` was cut).
- **Side by side:** current build `http://localhost:8000`, baseline `http://localhost:8001` (worktree at `Desktop/rf-baseline`, started with `npx vite --config vite.baseline.config.ts` from its `wardrobe/` folder).
- **Rule:** nothing in this list is removed, hidden or downgraded (`CLAUDE.md`, "Never do"). Where the brief conflicts, the feature is adapted, usually by routing it into a vault.

Status words: **kept** (works as in the baseline), **degraded** (present but lost behaviour), **removed** (not on the site), **adapted** (changed on purpose to fit the brief; stays adapted).

Phases refer to `BUILD_PLAN.md`. Baseline files are under `wardrobe/src/components/ui/` unless a path is given.

---

## 1. Summary

| | Count |
|---|---|
| Numbered rows | 34 |
| Kept | 26 |
| Degraded | 4 (rows 6, 7, 30, 34: Phases 3, 4 and 6) |
| Removed | 1 (row 8, the Stripe finale: Phase 3) |
| Adapted | 2 (rows 16, 19) |
| Added since the baseline (row 9) | 1 |

House names, imagery, fonts and template files are covered after row 34.

Nine sections were on the baseline landing page. After Phase 2 all nine are on it again, in the original order.

| Baseline landing order | On the landing now |
|---|---|
| Announcement bar | Yes |
| Scroll-driven leopard hero | Yes (degraded until Phase 3: film weight, captions, finale) |
| "Featured house" banner + brand marquee | Yes |
| Hanging rail | Yes, with the inspect view and the CTA (routes into vaults) |
| Catalog stream | Yes |
| "Ascend the Chambers" vault section | Yes, at `#vaults` |
| Cloth archive gallery | Yes, at `#archive` |
| Runway lookbook | Yes, at `#runway` |
| Fold menu and header (wraps the page) | Yes, six links |

---

## 2. Shell

| # | Feature (baseline) | Status | Lives now | Restore | Enhance |
|---|---|---|---|---|---|
| 1 | **Fold menu header** (`folio-fold-menu.tsx`): fixed blurred bar, emblem + "Roar & Ridge" on the left, "Menu / Close" label that slides, two-line burger that turns into a cross on an accent disc, drop panel with six links (Film, Catalog, Vaults, Wardrobe, Archive, Runway), sibling links dim on hover, Esc and click-away close, focus moves in on keyboard open | Kept (Phase 2: six links, sliding Menu/Close label, accent disc) | `components/shell/SiteHeader.tsx` + `.css` | Six links again (Archive → `/#archive`, Runway → `/#runway`, Vaults → `/#vaults`). Sliding Menu/Close label. Accent disc on the open burger (`--signal`) | Links stagger in (the baseline exported `linkStagger` and never used it). Current-section mark in the menu while scrolling the landing. Menu lists the four vaults with altitude and a lock mark on Elite |
| 2 | **Header Bag pill** "Bag (n)" with bag icon | Kept; bug fixed | `components/shell/BagButton.tsx` (a link to `/bag`) | Nothing to restore. The baseline bug (clicking it added an item) stays fixed and gets a test | Opens a **bag drawer** with the lines instead of leaving the page (Phase 4). Count ticks when a piece is added |
| 3 | **Announcement bar** (`brand-emblem.tsx`): three notices rotating every 4.2 s with a rise-and-unblur entrance, emblem + coordinates "27.9881° N · 86.9250° E" on the left, "ENTER VAULTS" button on the right | Kept (Phase 2: coordinates chip, Enter vaults, rise entrance) | `components/shell/AnnouncementBar.tsx`, `data/announcements.json` | Coordinates chip. "Enter vaults" button (scrolls to `/#vaults`). The rise entrance for each notice | Pause control and reduced-motion path stay (added in Phase 2). Notices stay in customer language. Each notice may link to a vault |
| 4 | **Snow leopard emblem** SVG (ridge frame + leopard crest) | Kept | `components/brand/SnowLeopardEmblem.tsx` | — | Used in the hero lockup, the transition plate, the unlock bar and the bag drawer. One draw-on animation for the hero and the vault threshold |
| 5 | **Smooth-scroll section anchors**: `#hero`, `#rail`, `#catalog`, `#vaults`, `#archive`, `#runway` | Kept (Phase 2: all six anchors, below the sticky header) | `#hero`, `#rail`, `#catalog`, `#vaults`, `#archive`, `#runway` | All six anchors (`#rail` kept as an alias of the rail section) | Scroll margins so the sticky header never covers a heading |

## 3. Hero and "The Stripe"

| # | Feature (baseline) | Status | Lives now | Restore | Enhance |
|---|---|---|---|---|---|
| 6 | **Scroll-driven leopard film** (`hero-scroll-frames.tsx`): 596 frames on a canvas, cover-fit, eased toward the scroll position, 900vh runway, separate mobile frame set, coarse-to-fine loading (every 12th, 4th, 2nd, then all) | Degraded | `routes/landing/Hero.tsx`, `components/media/FrameSequence.tsx` | The whole film: every beat of the 596-frame sequence, on a long runway (default 600vh, one token) | **Weight:** 34 MB desktop / 15 MB mobile becomes an AVIF sequence with WebP fallback, at most 6 MB / 3 MB, nothing but the poster before the first scroll (`ARCHITECTURE.md` §11–§12). Poster image as LCP. Frames load only while the hero is near the viewport. "Skip the film" link to the catalog. Reduced motion and data-saver show the poster and the captions as a static stack |
| 7 | **Hero captions**, four beats: "Faux fur. / Real attitude." (the H1), "Born wild.", "Walk it like / you own it.", "The Stripe" | Degraded | `Hero.tsx` has two: "Born wild.", "Raised at altitude." | All four original captions at their original scroll ranges. "Raised at altitude." stays as a fifth | Captions are driven from the scroll value without React state. Each enters with the hero's own motion tokens |
| 8 | **"The Stripe" section**: final hero beat with the "Shop the Stripe" button; The Stripe jacket first on the rail (edition 001 / 120); The Stripe as the oversized catalog card; The Stripe as runway look 1 | Removed (CTA and beat); product kept as `rl-the-stripe-coat` | `data/products.json` | The finale beat and its button. The Stripe leads the rail, the catalog and the runway again | The button routes into the Premium vault with The Stripe focused (`/vault/premium?piece=rl-the-stripe-coat`), through the ascent transition, where it can be added to the bag. Edition counter "001 / 120" shown on the beat |
| 9 | **Wordmark, emblem and Himalayan layer in the hero** | Not in the baseline (added in Phase 2) | `Hero.tsx`, `components/brand/Wordmark.tsx`, `public/assets/landscape/` | — (keep) | Lockup sits over the film's first beat and hands over to the captions; mountain layer parallaxes behind the film and becomes the ridge that the catalog rises from |

## 4. House banner and marquee

| # | Feature (baseline) | Status | Lives now | Restore | Enhance |
|---|---|---|---|---|---|
| 10 | **"Featured house" banner** (`App.tsx`): dark band, sparkle icon, label "Featured house" that changes to "On the hanger" while a rail piece is active, large house name that changes every 2.2 s with a rise-skew-unblur entrance | Kept (Phase 2) | `routes/landing/HouseBanner.tsx` + `.css` | New `routes/landing/HouseBanner.tsx`, same band, same timing, same entrance, driven by the rail's active piece | Name change is interruptible (no stacked animations on fast hover). Reduced motion swaps the name without movement. Uses the display face |
| 11 | **Brand marquee**: ten names twice over, 30 s loop, pauses on hover, the active house lit | Kept (Phase 2; pauses on hover, focus and off screen; names link into vaults) | `routes/landing/HouseBanner.tsx`, `data/houses.json` | Same marquee inside `HouseBanner`, with the ten house names from `data/houses.json` (Roar & Ridge and nine fictional houses; §10) | Pauses on focus as well as hover, and off screen. Each name links to that house's lead piece in its vault. Speed from a token |
| 12 | **Rail ↔ banner sync** (`onActiveChange`) | Kept (Phase 2) | `Teaser.tsx` passes the rail's active piece to `HouseBanner` | Rail reports its active piece; banner shows that house | Writes through a ref, so brushing the rail does not re-render the page |

## 5. Hanging rail

| # | Feature (baseline) | Status | Lives now | Restore | Enhance |
|---|---|---|---|---|---|
| 13 | **Hanging rail** (`product-rail-gallery.tsx`, 1,241 lines): chrome rail, wooden hangers, ten illustrated garments (jacket, tee, coat, hoodie, shirt, knit), spring physics with collisions and swing, hover or drag turns a hanger forward, autoplay, narrow-screen carousel with dots, caption and description under the rail, eyebrow "Curated Capsule · 10 Houses", heading "Brush the rail. Lift any piece." | Kept (Phase 2: original eyebrow, heading and descriptions) | `routes/landing/ClothingRail.tsx`, `routes/landing/Teaser.tsx`, `data/rail.json` | Eyebrow and heading copy. Descriptions under the active piece | Drag has velocity hand-off and rubber-banding at the rail ends. Physics pauses off screen. Photographic garments where a cut-out exists (the component already supports `image` / `backImage`) |
| 14 | **Price tags** on each hanger: "HOUSE · $price" on a swinging tag | Kept (Phase 2: "HOUSE · price") | `Teaser.tsx` | "HOUSE · price" again, with the fictional house names | Tag swings with the hanger's own velocity. Price formatted by `Price` |
| 15 | **Rail inspect view**: clicking a hanger lifts the garment off the rail into a full-screen view; front/back turn with drag-to-rotate and a spring; "01 / 10" counter; name, description, detail chips; Front / Back switch; Esc, focus trap; on close the garment flies back and the rail swings | Kept (Phase 2: restored on a native `<dialog>`; action enters the vault) | `routes/landing/RailInspect.tsx`, `rail-art.tsx`, `rail-geometry.ts` | Bring `Detail` back from the baseline as `routes/landing/RailInspect.tsx`, on a native `<dialog>` | Primary action in the view: **"Enter the {vault} with this piece"**, which runs the ascent into the right vault with the piece focused. No bag action here. The garment keeps its identity through the ascent (shared element). Left/right arrows step to the next hanger without closing |
| 16 | **Rail CTA** "Add {house} to bag" with "Added {name}" feedback | Adapted (Phase 2: "Enter the vault with {piece}") | `Teaser.tsx` | The button returns in the same place | **Adapted:** label becomes "Enter the vault with {piece}"; it routes into the piece's vault, where add to bag lives. The "Added {name}" feedback moves to the vault's acquire button and the bag drawer |

## 6. Catalog stream

| # | Feature (baseline) | Status | Lives now | Restore | Enhance |
|---|---|---|---|---|---|
| 17 | **Catalog stream** (`catalog-stream.tsx`): mountain-icon eyebrow, heading, intro paragraph, five filter pills, twelve-column grid with three card footprints (7 / 5 / 6 columns) | Kept (Phase 2: eyebrow icon and intro back) | `components/catalog/CatalogStream.tsx`, `rhythm.ts` | Eyebrow icon and the intro line, in customer language | Filter change animates the grid (cards move, not pop). Filter is in the URL (done in Phase 2) |
| 18 | **Catalog cards**: photo with slow hover zoom, lift and shadow on hover, dark gradient, edition chip, vault chip (lock on Elite), house and altitude, name and price over the photo, summary line, three-spec strip, footer line with an arrow that nudges on hover | Kept (Phase 2: overlay, chips, summary, spec strip, footer arrow, hover lift and zoom) | `components/catalog/GarmentCard.tsx`, `cards.css` | Photo overlay with name and price, edition and vault chips, summary, spec strip, footer line with the arrow, hover lift | Cards stay real links. Footer reads "Enter {vault}" instead of the brief's wording. Card photo morphs into the vault stage. Pressed state. Hover effects only on hover-capable devices |
| 19 | **Elite pieces in the catalog** with full name, price and photo | Adapted | `components/catalog/SealedCard.tsx` | Stays sealed while locked (`CLAUDE.md`) | With the Elite vault unlocked (or in demo mode) the catalog shows the real Elite cards, as the baseline did. Unseal animation on the card when the unlock happens |

## 7. Ascent transition

| # | Feature (baseline) | Status | Lives now | Restore | Enhance |
|---|---|---|---|---|---|
| 20 | **Ascent overlay** (`vault-transition-overlay.tsx`): full-screen dark plate, pulsing emblem, garment name and price, vault name, elevation, ascent bar filling in 0.85 s, the vault's atmospheric line | Kept (Phase 2: price, atmosphere line, pulsing emblem, gradient bar) | `components/transition/VaultTransitionOverlay.tsx` | Price, the atmospheric line, emblem pulse, the gradient on the bar | Becomes the vault threshold: the card's photo morphs into the vault, the plate shows the same content in that vault's own type, and timing differs per vault (Phase 4) |
| 21 | **Price-based routing** (`evaluateVaultTier`): any garment click resolves a vault from its price | Kept, improved | `domain/tier-engine.ts`, `config/tiers.json`, `services/api.ts` | — | Already tested and config-driven; optional per-piece override |

## 8. Vaults

In the baseline the four vaults were one section of the landing page, "Ascend the Chambers", with four tabs. They are now four routes that still share the legacy `routes/vault/VaultChambers.tsx`.

| # | Feature (baseline) | Status | Lives now | Restore | Enhance |
|---|---|---|---|---|---|
| 22 | **"Ascend the Chambers" on the landing** (`vault-chambers.tsx`): heading, four chamber tiles numbered 01–04 with name and price band | Kept (Phase 2: `#vaults` on the landing; same tiles at the top of each vault) | `components/shell/ChamberTiles.tsx` | A `#vaults` section on the landing with the four tiles, linking to the vault routes | Tiles show altitude, price band and a live piece count; Elite tile shows the unlock bar in compact form. Tiles are the ascent navigation inside vaults too |
| 23 | **Active-vault banner**: four facts for the selected chamber (Chamber, Elevation, Gating & Logic, Atmospheric Cue) | Kept (Phase 2: Chamber, Elevation, Access, Atmosphere) | `components/shell/ChamberTiles.tsx`, `config/vaults.ts` | The four-column banner, on the landing section and at the top of each vault | Customer wording: Chamber, Elevation, Access, Atmosphere. Values from `config/vaults.ts` |
| 24 | **Executive chamber**: three-column cards, routed piece highlighted, materials and specs listed, "Open Access · Direct Checkout", price with a checkout button | Kept (legacy look) | `VaultChambers.tsx` | — | Own vault route: strict ruled grid, condensed uppercase type, row expands in place, spec table, size choice, **Checkout now** (direct) and Add to bag (Phase 4) |
| 25 | **Premium chamber**: **view toggle** between editorial lookbook and technical material breakdown, 4:5 cards with hover zoom, lookbook photo vs product photo per mode | Kept (Phase 2: lookbook and detail images for the four Premium pieces) | `VaultChambers.tsx` | A `lookbook` and a `detail` image for every Premium piece | Own vault route: the runway depth carousel is the lookbook mode (§9); technical mode is alternating wide rows; cross-dissolve keeps the focused piece in place (Phase 5) |
| 26 | **Luxury chamber: 360 view**: a 0–360° slider that turns the garment photo in perspective, with the angle shown | Kept (legacy) | `VaultChambers.tsx` | — (the slider stays on every Luxury piece) | Real frame-by-frame 360 from spin sets, by drag with inertia and by keys. A piece without a spin set keeps the baseline perspective turn, so the control never disappears (Phase 5) |
| 27 | **Luxury chamber: carousel** ("slow carousel switcher"): previous / next through the Luxury pieces with a count | Kept (legacy) | `VaultChambers.tsx` | — | **Drag carousel**: pointer drag with heavy lag, snap, wheel, arrow keys, previous / next kept (Phase 5) |
| 28 | **Luxury chamber: fullscreen zoom**: "expand" opens the photo on a dark full-screen layer with a close button | Kept (legacy) | `VaultChambers.tsx` | — | Native dialog, wheel and pinch zoom to 4×, drag to pan, Esc, focus returns to the trigger (Phase 5) |
| 29 | **Elite chamber**: progress bar with four milestones, three states (locked, unlocking, unlocked), blurred "classified" cards that clear on unlock, "Claim" button | Kept (legacy) | `VaultChambers.tsx`, `components/unlock/EliteUnlockProgressBar.tsx` | — | Own vault route: gate, real concealment (no data in the page while locked), one-piece-at-a-time reveals, self-contained progress module (Phase 6) |
| 30 | **Elite simulator**: "Simulate Threshold" slider and "Test Unlock" button | Degraded (development builds only) | `VaultChambers.tsx` behind `import.meta.env.DEV` | Available in production behind `?demo=1` | Demo panel: slider, the three states, milestone editor, reset; a visible "Demo" mark while it is on; the choice persists for the tab (Phase 6) |

## 9. Archive gallery and runway

| # | Feature (baseline) | Status | Lives now | Restore | Enhance |
|---|---|---|---|---|---|
| 31 | **Cloth archive gallery** (`cloth-works-gallery.tsx`, `#archive`): three.js row of photos that behave like hanging cloth (verlet simulation, wind from pointer movement, tilt at rest), drag / wheel / arrow keys, autoplay, large title per work, pills, description and tags, plain-image fallback without WebGL. Six editorial works | Kept (Phase 2: on the landing at `#archive`, lazy) | `components/showcase/ClothGallery.tsx`, `routes/landing/Archive.tsx`, `data/archive.json` | Back on the landing at `#archive` with six works (`data/archive.json`), local images, fictional house names | three.js loads only when the section nears the viewport. Each work links into the vault of the piece it shows. Also used inside the Luxury vault as the piece strip. Simulation pauses off screen |
| 32 | **The drop collage**: the gallery's "Index" view, where the cloth row gives way to a grid of all works; hovering a tile shows its title, description and tags; clicking a tile opens it in the row | Kept (Phase 2: Index view with the gallery; each work links into its vault) | `components/showcase/ClothGallery.tsx` | Comes back with the gallery; the Index / Gallery toggle is part of it | Tiles are links into vaults; the grid-to-row change is one continuous motion |
| 33 | **Runway lookbook** (`runway-lookbook.tsx`, `#runway`): pinned section, GSAP ScrollTrigger; **depth carousel** of five looks standing in eight receding positions with blur and fade, snapping one look per scroll step; rolling look number; title and blurb; side rail of product crops per look with name and price; "Shop the look"; header strip with tabs, section links, Login, Search, Wishlist and Cart count | Kept (Phase 2: on the landing at `#runway`, lazy; Shop the look enters the vault) | `components/showcase/Lookbook.tsx`, `routes/landing/Runway.tsx`, `data/runway.json` | Back on the landing at `#runway` with five looks (`data/runway.json`), local images, fictional house names, cart count from the bag | "Shop the look" routes into the Premium vault with that look's piece focused, where the look can be added to the bag. Cart chip opens the bag drawer. The same component is the Premium vault's lookbook mode. Keyboard steps the queue; reduced motion gives a plain list |

## 10. Bag, data, imagery, fonts

| # | Feature (baseline) | Status | Lives now | Restore | Enhance |
|---|---|---|---|---|---|
| 34 | **Bag**: count in the header; "Add to bag" in the Executive, Premium and Luxury chambers and "Claim" in Elite; "Added {name}" feedback | Degraded (count only; no line list; feedback gone) | `app/RootLayout.tsx`, `routes/vault/VaultRoute.tsx`, `routes/bag/BagPage.tsx` (stub), `services/api.ts` | Add to bag in every vault's piece view, with the "Added" feedback | **Bag drawer** from the header with lines, sizes, remove, total and checkout. Executive adds **Checkout now**. Bag persists across reloads. `/bag` stays as the full page (Phase 4) |

**House names.** The baseline showed ten names: Roar & Ridge and nine real third-party brands. Those nine cannot ship. They are replaced one for one by fictional houses, so the marquee, rail tags, archive titles and runway captions keep the same count and rhythm.

| Baseline | Fictional house |
|---|---|
| Balenciaga | Maison Moraine |
| Burberry | Gable & Tarn |
| Supreme | Icefall |
| Ralph Lauren | Terai Club |
| Acne Studios | Firn Studios |
| Saint Laurent | Nocturne Col |
| Fear of God | Still Air |
| Carhartt WIP | Dzo Works |
| AMI Paris | Cairn Paris |

These are placeholders and need a trademark check before launch. Status: the names were **removed** in Phase 1 (four house lines took their place and the marquee went). Restore: `data/houses.json` with the ten names; each rail, archive and runway entry names a house. **Done in Phase 2.**

**Imagery.** The baseline hot-linked ten Unsplash photos (catalog, vault, archive and runway all drew from them). Phase 2 replaced them with thirteen different Unsplash photos stored locally, and the archive and runway lost theirs. Status: **degraded**. Restore: the ten original photos stored locally, the thirteen current ones kept. Enhance: AVIF with WebP fallback, three widths, fixed dimensions. Every file is listed as TEMPORARY in `ASSETS_TODO.md`.

**Fonts.** The baseline named Inter and Instrument Serif but loaded neither itself; the archive gallery pulled Inter and Outfit from Google Fonts. Status: **enhanced** in Phase 2 (five open-licence families self-hosted and loading). Restore: Outfit 800 for the archive title and Instrument Serif for the menu, both self-hosted.

**Unreferenced template files.** `src/App.css`, `src/assets/hero.png`, `react.svg`, `vite.svg`, `public/icons.svg` and `components.json` came from the Vite and shadcn templates. Nothing imported them and nothing on screen used them. They were deleted in Phase 1 and are not planned to return. They are in the baseline commit if wanted.

---

## 11. Open points

1. **"The drop collage."** No component has that name. Row 32 takes it to be the archive gallery's Index grid. If it is something else, say which.
2. **Runway Login, Search and Wishlist buttons.** In the baseline they are visible and do nothing. The plan keeps them: Search opens the catalog filter; Login and Wishlist show a short "coming soon" note until accounts exist.
3. **Hero length.** The baseline runway was 900vh. The plan restores every beat on 600vh with a skip link. The length is one token and can go back to 900vh.
4. **360 without spin photography.** No spin sets exist. The baseline perspective turn stays as the fallback so the control is never missing.
