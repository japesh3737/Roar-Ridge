# Roar & Ridge — Build Plan

Seven phases. Phase 1 is done. Phases 2–7 are below. Each is one focused session and ends with a working site on port 8000. Do them in order.

**What changed (2026-12-14).** Phase 1 and the first pass at Phase 2 removed or reduced features of the original build. The owner's rule is now: *never remove, hide or downgrade an existing feature, section, animation or asset; keep and enhance everything; adapt to the brief instead of deleting; ask first if something seems to need removal.* So every phase below has **Restore** tasks (bring an original feature back to at least its baseline behaviour) and **Enhance** tasks (make it better and make it fit the brief). Restore tasks in a phase come first.

**Sources of truth**

- `FEATURE_INVENTORY.md`: every original feature, numbered. Tasks cite rows as (F12).
- `DECISIONS.md` §6: the reversed decisions, cited as (R3).
- Baseline code: commit `8376c0e`. Read an original file with `git show 8376c0e:wardrobe/src/components/ui/<file>`. Running copy: `http://localhost:8001` (`Desktop/rf-baseline`).

Before any phase: read `CLAUDE.md`, then the docs that phase names, then the inventory rows it cites. Paths are relative to `wardrobe/` unless they start with `docs/` or are marked (root).

**Already in place from the first Phase 2 pass** (keep; do not redo): design tokens and `palette.css`, token lint, self-hosted fonts, `SiteHeader`, `AnnouncementBar`, `BagButton`, `Media`, `FrameSequence`, `Price`, `EditionMark`, `Wordmark`, link cards, `?category=` filter, sealed Elite cards, thirteen local product photos, the Himalaya photo.

**Every phase must end with all of these passing:**

```
npm run lint
npx tsc -b
npm test
npm run lint:tokens
npm run build
```

**Rules that hold in every phase**

- Nothing from `FEATURE_INVENTORY.md` is removed, hidden or downgraded. A phase that touches a feature compares it with port 8001 before it is called done.
- No garment card, hanger, look or tile opens a product page or adds to the bag from the landing page. They route into a vault. Add to bag lives inside vaults.
- No third-party brand names. No remote image or font hosts.
- No colour values outside `src/styles/tokens/palette.css` (legacy files sit on an allowlist that shrinks every phase and is empty after Phase 6).
- Do not rebuild from scratch. Move and refactor existing files; recover deleted code from the baseline commit.
- Every animation has a reduced-motion path and can be interrupted.

**Skills.** Each phase names the installed skills to load for it. Load the skill before the work it covers. Browser checks use `chrome-browser` (Claude in Chrome); if the extension is not connected, use `built-in-browser`. Not used on this project: the Android, Kotlin, Swift, KMP and caveman skills.

**Phase check, every phase.** Open port 8000 and port 8001 side by side at 1440 × 900 and 390 × 844. Walk the inventory rows the phase cites. Record in this file, under the phase's acceptance list, what was seen.

---

## Phase 1 — Foundation and cleanup (done)

*Record of completed work. Tasks 12 and the deletions in task 3 that removed original features are reversed by Phases 2–4 (`DECISIONS.md` §6).*

**Goal.** A routed app with real vault URLs, the tier engine in config, placeholder data, and the dead weight removed. It looks almost the same as today.

**Read.** `ARCHITECTURE.md` §1–§7, §9, §10.

**Tasks**

1. Ask the user to stop the Python server on port 8000 (`ARCHITECTURE.md` §1.4 item 14). Set `server: { port: 8000, strictPort: true }` in `vite.config.ts`.
2. `git init` at the repo root with a root `.gitignore`. First commit is the untouched build. (Confirm with the user first: `DECISIONS.md` Q13.)
3. Delete everything in `ARCHITECTURE.md` §1.3.
4. Install `react-router` and `vitest` (dev). Add scripts `test` (`vitest run`) and `lint:tokens` (placeholder that exits 0 until phase 2).
5. Create `src/domain/types.ts` (§9), `src/config/tiers.json` (§7), `src/domain/tier-engine.ts` and its tests.
6. Create `src/data/products.json`: at least 16 placeholder pieces. All four categories. At least 4 Executive, 4 Premium, 4 Luxury, 3 Elite (in a separate `products.elite.json`). `line` is one of "Foothill Line", "Ridge Line", "Glacier Line", "Summit Archive". No `image` fields yet.
7. Create `src/services/api.ts`: `CommerceApi` interface and the mock (§10). The mock resolves `tier` with the engine.
8. Create `src/config/vaults.ts` and `src/config/site.ts` from `VAULT_META` (drop `priceBand`, `gating`, `sensoryDirection`, `classification` strings that only restate the brief).
9. Move files into the folder structure in §3. No rewrites in this step.
10. Create `src/app/router.tsx` and `RootLayout.tsx` with the route table in §4. `LandingPage` is the old `App.tsx` body minus deleted sections. `/vault/:tier` temporarily renders the old `VaultChambers` with `activeVault` taken from the URL. `/piece/:id` redirects. `/bag` is a stub. Unknown tier → `NotFound`.
11. Catalog click now calls `navigate("/vault/<tier>?piece=<id>")` after the existing overlay. Remove `setTimeout` + `scrollIntoView`.
12. Remove the rail "Add to bag" CTA, the runway "Shop the look" bag action, and make the header bag a link to `/bag`.
13. Replace `README.md` with three lines pointing to (root) `CLAUDE.md`.

**Files touched.** `vite.config.ts`, `package.json`, `README.md`, `src/main.tsx`, `src/App.tsx` (removed), new `src/app/*`, `src/domain/*`, `src/config/*`, `src/services/api.ts`, `src/data/*`, `src/routes/**`, every file under `src/components/ui/` (moved), (root) `.gitignore`.

**Acceptance criteria**

Status 2026-12-14: verified by `src/app/routes.test.tsx` (server-renders each route through the real loaders), greps and build. The browser extension was not connected, so nothing was checked visually.

- [x] `/`, `/vault/executive`, `/vault/premium`, `/vault/luxury`, `/vault/elite`, `/bag` each render; `/vault/bogus` shows NotFound.
- [x] `/piece/<luxury id>` lands on `/vault/luxury?piece=<id>`.
- [x] Browser Back from a vault returns to the landing page. *(Verified in Phase 2 in headless Chrome: card → `/vault/executive?piece=…` → Back → `/`.)*
- [x] Price thresholds appear only in `src/config/tiers.json`.
- [x] Tier engine tests cover: both sides of each boundary, override, invalid configs, currency mismatch.
- [x] No landing-page control changes the bag count. *(Checked in rendered markup; the rail's click-to-inspect panel was not exercised interactively.)*

**Verify**

```
npm test
npm run build
grep -rniE "balenciaga|burberry|supreme|ralph|acne|saint laurent|ysl|fear of god|carhartt|ami paris|unsplash|kedhar" src   # no output
grep -rnE "(>=|<=|>|<) ?(350|1000|5000|35000|100000|500000)" src --include=*.ts --include=*.tsx                              # no output
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/vault/luxury                                                 # 200
```

Then in a browser: click three catalog cards of different tiers; confirm the URL changes and Back works.

Note: with a second server bound to IPv4 `127.0.0.1:8000`, the `curl` above must use `localhost` and a client that prefers IPv6, or it hits the wrong server.

---

---

## Phase 2 — Restore the landing page and its assets (done)

**Goal.** The landing page has every section of the original again, in the original order, with local images and fictional house names: announcement bar → hero → house banner and marquee → hanging rail with inspect view → catalog → "Ascend the Chambers" → cloth archive → runway.

**Read.** `FEATURE_INVENTORY.md` §2–§10; `ASSETS_TODO.md`; `DECISIONS.md` §6; `ARCHITECTURE.md` §3, §9, §11; `DESIGN_SYSTEM.md` §3.

**Skills.** `ui-ux-pro-max` (design-system, ui-styling) for moving restored sections onto tokens; `impeccable` for the polish pass on each restored section; `fix-layout-shift` after images and fonts land; `chrome-browser` for the side-by-side check.

**Restore**

1. **Assets (R3).** `git mv public/media public/assets`. Update `components/media/srcset.ts`, fixtures and `CREDITS.md` to the new root. Fetch the ten original photos (`ASSETS_TODO.md` §1) once, with a script kept in `scripts/fetch-assets.mjs`; store masters outside `public/`. Encode every image to AVIF and WebP at 480 / 960 / 1600 with `ffmpeg` (installed; `libsvtav1`, `libwebp`). No new npm dependency.
2. **Fonts.** Add self-hosted Outfit 800 and Instrument Serif (OFL) to `public/fonts`, `styles/fonts.css`.
3. **Houses (F10–F14).** `src/data/houses.json`: Roar & Ridge plus the nine fictional houses. Optional `house` on `Product`; set it on the ten rail pieces. Type and Vitest case in `domain/`.
4. **House banner and marquee (F10–F12, R7).** `routes/landing/HouseBanner.tsx`, from the block in baseline `App.tsx`: label ("Featured house" / "On the hanger"), cycling house name every 2.2 s with the original entrance, 30 s marquee that pauses on hover and lights the active house. Driven by the rail's `onActiveChange`.
5. **Rail (F13–F16, R2, R5).** Restore eyebrow, heading, descriptions and "HOUSE · price" tags. Restore the inspect view from baseline `Detail` as `routes/landing/RailInspect.tsx` on a native `<dialog>`: lift from the rail, front/back turn by drag and by buttons, counter, details, fly-back on close. Its primary action and the restored rail CTA both call `VaultLink`'s route with the piece. No bag action.
6. **Catalog cards (F17, F18).** Restore overlay name and price, edition and vault chips, summary, three-spec strip, footer line with arrow, hover lift and zoom. `ProductSummary` gains `summary` and `specs`. Restore the eyebrow icon and intro line.
7. **Chambers on the landing (F22, F23, R8).** `components/shell/ChamberTiles.tsx` extracted from the top of `VaultChambers.tsx` (tiles 01–04 as links, price band, the four-fact banner in customer wording). Mount it at `#vaults` on the landing and keep it at the top of every vault.
8. **Cloth archive (F31, F32, R1).** Move `routes/vault/luxury/ClothCarousel.tsx` to `components/showcase/ClothGallery.tsx`. `src/data/archive.json` with the six works. Mount at `#archive`, `height="92svh"`, autoplay, Index toggle. Each work names a house and a product id.
9. **Runway (F33, R1, R10).** Move `routes/vault/premium/Lookbook.tsx` to `components/showcase/Lookbook.tsx`. `src/data/runway.json` with the five looks and their product crops. Mount at `#runway` with the baseline props (`loop={false}`, `scrollPerLook={0.45}`), cart count from the bag. "Shop the look" routes into the vault of the look's lead piece. Cart goes to `/bag` (drawer in Phase 4). Search focuses the catalog filter; Login and Wishlist show a note (`DECISIONS.md` Q16).
10. **Menu and bar (F1, F3, F5).** Six menu links and six anchors. Announcement bar: coordinates chip, "Enter vaults" button, the rise entrance.
11. **Ascent plate (F20).** Price, atmospheric line, emblem pulse and bar gradient back on `VaultTransitionOverlay`.
12. **Premium images (F25).** A `lookbook` and a `detail` image for each Premium piece so the view toggle changes the picture again.

**Enhance**

1. `Media` renders `<picture>` (AVIF, WebP) with fixed `width`/`height`; plate only on load failure.
2. `ClothGallery` and `Lookbook` on tokens; both leave the token-lint allowlist. Third-party defaults stay out.
3. three.js and GSAP load only when `#archive` / `#runway` near the viewport (`IntersectionObserver`, 1.5 viewports ahead); a sized shell holds the space so nothing shifts.
4. Every archive work, runway look and marquee name is a `VaultLink`.
5. Rail, banner and marquee write through refs; no page re-render on hover.
6. Marquee and banner pause on focus and off screen; reduced motion shows a static row.

**Files touched.** `public/assets/**` (moved and new), `public/fonts/*`, `scripts/fetch-assets.mjs`, `src/data/{houses,archive,runway,rail,products}.json`, `src/domain/types.ts` (+ test), `src/services/api.ts`, `src/components/media/{Media,srcset}.*`, `src/components/showcase/*` (moved), `src/components/shell/*`, `src/components/catalog/*`, `src/components/transition/VaultTransitionOverlay.tsx`, `src/routes/landing/*`, `src/routes/vault/VaultChambers.tsx`, `src/config/site.ts`, `scripts/lint-tokens.mjs`, `src/app/routes.test.tsx`.

**Acceptance criteria**

*Checked in headless Chrome over the DevTools protocol (the Chrome extension was not connected), against the dev server on 8000 and the baseline on 8001.*

- [x] Landing order matches the original nine sections, with the hero lockup and mountain layer still present. Each of `#hero #rail #catalog #vaults #archive #runway` scrolls to its section. *(Menu links clicked one by one; each section lands 64–96 px from the top, below the 61 px header.)*
- [x] Inventory rows F1, F3, F5, F10–F18, F20, F22, F23, F25, F31–F33 read "kept" when compared with port 8001. *(Banner, marquee, rail and inspect compared side by side; see `FEATURE_INVENTORY.md`. The accent disc uses `--signal`, which is grey on the landing palette, not the original red.)*
- [x] Clicking a hanger opens the inspect view; front/back turns by drag, buttons and arrow keys; Esc closes and focus returns to the hanger; its action lands on `/vault/<tier>?piece=<id>`. *(Opened by keyboard, focus starts on Close; opened by mouse, focus rests on the dialog itself, which is the browser default for a click.)*
- [x] No landing control changes the bag count (test). *(Markup test in `routes.test.tsx`; in the browser all 29 landing buttons were clicked and "Shop the look" was used: the bag stayed at 0.)*
- [x] No request leaves the origin. No third-party brand name in `src/` or `dist/`. *(Resource hosts on load and full scroll: `localhost:8000` only. Brand grep: no hits in `src/`; `dist/` hits are random bytes in image files and "rAlph" inside minified three.js.)*
- [x] three.js and GSAP are absent from the entry chunk. *(`WebGLRenderer` only in `ClothGallery-*.js`, `ScrollTrigger` only in `Lookbook-*.js`; neither is requested before the sections near the viewport.)*
- [x] CLS on the landing ≤ 0.05 at both viewports. *(Slow 4G, cache off, 4× CPU on mobile, load plus a full scroll: 0 at 390 px and at 1440 px. Measured with a layout-shift observer installed before page scripts; no video recorded.)*

**Verify**

```
npm test && npm run lint:tokens && npm run build
grep -rniE "balenciaga|burberry|supreme|ralph|acne|saint laurent|ysl|fear of god|carhartt|ami paris" src dist   # no output
grep -rnE "https?://(images\.unsplash|fonts\.g|kedhar)" src dist                                                 # no output
grep -l "WebGLRenderer" dist/assets/*.js                                                                          # one file, not index-*
ls public/assets/editorial | wc -l                                                                                # 6
```

---

## Phase 3 — Hero film and landing motion

**Goal.** The full scroll-driven leopard film is back with all its beats and "The Stripe" finale, under a wordmark, emblem and Himalayan layer, at a fraction of the weight. Landing motion is coordinated and smooth.

**Read.** `FEATURE_INVENTORY.md` §3; `ARCHITECTURE.md` §11–§12; `DESIGN_SYSTEM.md` §2, §3.8; `DECISIONS.md` Q8, Q18, R6.

**Skills.** `animation-performance` for the frame player and the load budget; `choreograph` for lockup → captions → finale and for the hand-over from hero to banner; `animate` for each new motion; `find-animation-opportunities` over the restored landing; `emil-design-eng` for button, caption and hover detail; `gestures` for rail drag; `fix-layout-shift` for poster and frame swap; `chrome-browser` with the Performance and Network panels.

**Restore**

1. **Full film (F6, R6).** `FrameSequence` plays the whole sequence again (no `step={5}` thinning of the story). Runway length is the token `--hero-runway`, default `600vh`.
2. **Captions (F7).** The four original captions at their original ranges; "Faux fur. / Real attitude." returns as a heading under the wordmark `<h1>`; "Raised at altitude." stays.
3. **"The Stripe" finale (F8).** Final beat with its button. Label "Shop the Stripe". It routes to `/vault/premium?piece=rl-the-stripe-coat` through the ascent.

**Enhance**

1. **Weight.** `scripts/encode-hero.mjs` (ffmpeg): desktop 1280 px wide, mobile 720 px, AVIF sequence with WebP fallback, every 2nd source frame (298 frames) unless a quality check at port 8001 shows stepping, in which case all 596 at lower quality. Output `public/assets/hero/{desktop,mobile}/`. Targets: ≤ 6 MB desktop, ≤ 3 MB mobile, poster ≤ 120 KB. Measure a scrubbable all-intra AV1/H.264 video as an alternative and keep whichever is smaller at equal quality; record the numbers in `DECISIONS.md`. The original WebP sets leave `public/` only after the new set is verified.
2. **Loading.** Before the first scroll: poster only. On first scroll: every 12th frame, then 4th, 2nd, rest, and only while the hero is within two viewports. Frames ahead of the scroll position load first. Budget in `ARCHITECTURE.md` §12.
3. **Lockup.** Wordmark and emblem over the first beat (emblem draws on once), handing over to the captions. Mountain photo parallaxes behind the film; the ridge line is the edge the next section rises from.
4. **Skip.** "Skip the film" link to `#rail`, visible on focus and after the first beat.
5. **Still path.** Reduced motion or data-saver: poster, lockup and the captions as a static stack; finale button still present.
6. **Landing choreography.** One entrance language for sections (tokens only); banner name change and marquee interruptible; catalog filter animates card positions; card press state.
7. **Rail feel.** Velocity hand-off on release, rubber-band at the ends, physics paused off screen.

**Files touched.** `scripts/encode-hero.mjs`, `public/assets/hero/**`, `public/frames*/` (removed after verification), `index.html` (poster preload), `src/components/media/FrameSequence.tsx`, `src/routes/landing/{Hero.tsx,Hero.css,HouseBanner.tsx,ClothingRail.tsx}`, `src/components/catalog/*`, `src/styles/tokens/base.css`, `scripts/check-budget.mjs` (hero rows).

**Acceptance criteria**

- All four original captions and the finale button appear at the same points of the film as on port 8001.
- "Shop the Stripe" lands on the Premium vault with The Stripe focused.
- Network before first scroll ≤ 1.5 MB; no hero frame other than the poster requested. Full hero ≤ 6 MB desktop / ≤ 3 MB mobile.
- Scrubbing the hero holds 60 fps on a mid-range laptop and does not drop below 30 fps with 4× CPU throttle. No React commit during scroll (React Profiler).
- LCP element is the poster; LCP ≤ 2.5 s on the throttled mobile profile.
- Reduced motion: nothing moves; all text and the button are present.
- F6–F9 read "kept" against port 8001.

**Verify**

```
npm run build && node scripts/check-budget.mjs
du -sh public/assets/hero/desktop public/assets/hero/mobile
```

Browser: Network panel with cache off, before and after first scroll; Performance recording of a full hero scrub at both viewports; reduced-motion emulation.

---

## Phase 4 — Bag, ascent transition, Executive vault

**Goal.** Add to bag works inside vault piece views, the header Bag opens a drawer with the items, Executive has a direct checkout path, and every route into a vault plays a tier-specific ascent.

**Read.** `ARCHITECTURE.md` §6, §8, §10; `VAULT_SPECS.md` §0–§1; `DESIGN_SYSTEM.md` §2, §3.4, §3.6; `FEATURE_INVENTORY.md` rows F2, F20, F22–F24, F34; `DECISIONS.md` R5, R11.

**Skills.** `ui-ux-pro-max` (design) for the Executive layout and the drawer; `impeccable` for the Executive vault pass; `emil-design-eng` for buttons, the count tick and the "Added" feedback; `choreograph` for the ascent phases; `gestures` and `apple-design` for the drawer (drag to dismiss, spring); `interrupt-ui` on the ascent and the drawer; `chrome-browser`.

**Restore**

1. **Add to bag in vaults (F34, R5).** Every vault piece view has its acquire action with the original "Added {name}" feedback. Legacy chambers keep working until their own phase.
2. **Bag state.** `state/bag.tsx` (`BagProvider`, `useReducer`, `localStorage` key `rr.bag.v1`) replaces the count in `RootLayout`. Lines carry product, variant, price, quantity.
3. **Header Bag bug (F2).** Test: activating the header Bag never changes the bag. It only opens the drawer.
4. **Executive (F24).** Everything the legacy Executive chamber shows (cards, highlight of the routed piece, materials, specs, "Open access · Direct checkout", price, checkout button) is present in the new route before the legacy branch is removed.

**Enhance**

1. **Bag drawer.** `components/shell/BagDrawer.tsx` on a native `<dialog>`: lines with photo, house, name, size, price; remove; total; "Checkout"; "View bag" to `/bag`. Opens from the header Bag and from the runway Cart chip; opens once after an add. Drag to dismiss on touch. `/bag` page shows the same lines; `?express=1` starts checkout at once.
2. **Executive vault** per `VAULT_SPECS.md` §1: own route chunk, strict ruled grid, row expands in place, `SpecTable`, `SizeSelect`, `AcquireButton`: **Checkout now** (`mode="express"`) and **Add to bag**.
3. **Ascent.** `transition-director.ts`, `VaultLink` → `routeToVault`, shared `<ViewTransition name>` on card, hanger, look or tile and the vault stage, `styles/transitions.css` per tier, `VaultThreshold` (carries the restored plate content, F20), `VaultLayout`. Every landing entry point uses it: catalog, rail CTA, rail inspect, Stripe finale, archive, runway, marquee, chamber tiles.
4. **Ascent navigation.** `ChamberTiles` gains the current-vault state and the Elite lock mark; it is the way between vaults.
5. Vault routes become lazy chunks. The legacy overlay is replaced by the threshold, not dropped: check F20 against it.

**Files touched.** `src/state/bag.tsx`, `src/app/{RootLayout,providers,routes}.tsx`, `src/components/shell/{BagDrawer,BagButton,ChamberTiles}.tsx`, `src/components/transition/*`, `src/styles/transitions.css`, `src/components/product/{SpecTable,SizeSelect,AcquireButton}.tsx`, `src/routes/vault/{VaultLayout.tsx,executive/*,VaultChambers.tsx}`, `src/routes/bag/*`, `src/services/{api,analytics}.ts`.

**Acceptance criteria**

- Adding a piece in any vault: count ticks, drawer opens with the line, "Added {name}" shows on the button. Reload keeps the bag.
- Header Bag opens the drawer; the count does not change (test and by hand).
- Executive: "Checkout now" with a size reaches the checkout stub in one step; without a size, focus moves to the size group with a message.
- No bag action exists on the landing page.
- The four ascents differ visibly in length and character; the clicked media morphs into the vault. Double activation starts one transition. Ctrl/Cmd-click opens a new tab. Reduced motion: cross-fade.
- Interrupting the drawer or the ascent midway (Esc, Back, second click) never leaves a stuck overlay.
- F2, F20, F24, F34 read "kept" or better against port 8001.

**Verify**

```
npm test && npm run lint:tokens && npm run build
ls dist/assets | grep -ci executive      # ≥ 1
```

Browser: keyboard-only run from the catalog to the checkout stub; add from each vault; record the four ascents.

---

## Phase 5 — Premium and Luxury vaults

**Goal.** Premium and Luxury are their own environments. The runway depth carousel lives in Premium; the cloth archive, the 360 view, the drag carousel and the zoom live in Luxury, all better than the originals.

**Read.** `VAULT_SPECS.md` §2–§3; `DESIGN_SYSTEM.md` §2, §3.5; `ARCHITECTURE.md` §11; `FEATURE_INVENTORY.md` rows F25–F28, F31–F33; `DECISIONS.md` Q20, R9, R10.

**Skills.** `ui-ux-pro-max` (design) for the two layouts; `gestures` for the drag carousel, 360 drag and zoom pan; `apple-design` for inertia, springs and rubber-banding; `animate` and `choreograph` for the view toggle and stage changes; `animation-performance` for WebGL, GSAP and frame playback; `interrupt-ui` on drag, zoom and toggle; `chrome-browser`.

**Restore**

1. **Premium (F25).** View toggle (editorial lookbook / technical breakdown), cards, hover zoom, materials and specs, add to bag: all present in the new route before the legacy branch goes.
2. **Luxury (F26–F28).** Carousel with previous / next and count; 360 slider with angle read-out on every piece; fullscreen expand; materials; add to bag ("Reserve this piece").

**Enhance**

1. **Premium vault** per `VAULT_SPECS.md` §2. Lookbook mode is `Lookbook` (the runway depth carousel) fed with Premium pieces, chrome off by prop, controlled `index` tied to `?piece=`. Technical mode: alternating wide rows. Fog depth layers. Cross-dissolve keeps the focused piece. "Shop the look" here adds the look to the bag.
2. **Drag carousel.** `components/media/DragCarousel.tsx`: pointer drag with `--inertia`, snap, wheel, keys; previous / next kept.
3. **Cloth strip.** Luxury uses `ClothGallery` (lazy three.js) as its piece strip, falling back to `DragCarousel`.
4. **360.** `components/media/Spin360.tsx` on `FrameSequence`: drag with inertia, keys, `role="slider"`. One generated 36-frame test set. Pieces without a set keep the original perspective turn under the same control (R9).
5. **Zoom.** `components/media/ZoomViewer.tsx` on `<dialog>`: wheel and pinch to 4×, pan with inertia, `+ - 0`, Esc, focus return.
6. **Luxury vault** per `VAULT_SPECS.md` §3. Legacy Premium and Luxury branches removed only after rows F25–F28 are checked.
7. Token-lint allowlist: Elite legacy only.

**Files touched.** `src/routes/vault/premium/*`, `src/routes/vault/luxury/*`, `src/components/showcase/{Lookbook,ClothGallery}.tsx`, `src/components/media/{DragCarousel,Spin360,ZoomViewer}.tsx`, `public/assets/spins/<id>/*`, `src/data/products.json`, `scripts/lint-tokens.mjs`, `src/routes/vault/VaultChambers.tsx`.

**Acceptance criteria**

- Premium: toggle changes the URL and the picture, keeps the piece, survives reload. Depth carousel steps by scroll and keys. Reduced motion gives a plain list.
- Luxury: drag changes the piece with visible lag and updates `?piece=`; previous / next and arrow keys do the same.
- Luxury: every piece has a 360 control. With a spin set it shows real frames; without one it shows the original turn. Drag and keys both work.
- Luxury: zoom opens, reaches 4× or natural size, pans, closes on Esc, returns focus.
- WebGL off: Luxury and the landing archive still work.
- The landing archive and runway still work exactly as after Phase 2 (same components).
- Premium and Luxury look and move unlike each other and unlike Executive (type, layout, motion): checked against `DESIGN_SYSTEM.md` §2.
- F25–F28 read "kept" or better against port 8001.

**Verify**

```
npm run lint:tokens && npm run build && node scripts/check-budget.mjs
grep -l "WebGLRenderer" dist/assets/*.js      # one file, not the entry, not the Premium chunk
```

Browser: touch emulation for drag versus scroll; Chrome with WebGL blocked; keyboard-only pass through both vaults.

---

## Phase 6 — Elite vault, unlock module, demo mode

**Goal.** The Elite gate is real and can be shown to anyone: a self-contained progress module, rules from config, three states, concealed content, and a demo toggle that works in production.

**Read.** `ELITE_UNLOCK_SPEC.md` (all, especially §10); `VAULT_SPECS.md` §4; `FEATURE_INVENTORY.md` rows F19, F29, F30; `DECISIONS.md` Q19, R4.

**Skills.** `ui-ux-pro-max` (design) for the gate and the reveals; `choreograph` for the unlocking sequence; `animate` for each reveal; `emil-design-eng` for the bar and demo panel detail; `interrupt-ui` on the unlocking sequence and reveals; `break-ui` on the progress module (odd values, many milestones, long labels); `chrome-browser`.

**Restore**

1. **Elite chamber (F29).** Progress bar with milestones, three states, classified plates that give way to the pieces, "Claim": all present in the new route before the legacy file goes.
2. **Simulator (F30, R4).** The threshold slider and "Test unlock" work in a production build when demo mode is on.

**Enhance**

1. `config/unlock.json`, `domain/unlock-engine.ts` + tests, `services/unlock-source.ts`, `state/unlock.tsx`.
2. `UnlockProgress` + CSS per spec §2–§4 (imports only React and its CSS). It keeps everything `EliteUnlockProgressBar` shows.
3. **Demo mode** per spec §10: `?demo=1` turns it on for the tab (`sessionStorage`), `?demo=0` off. `components/unlock/DemoPanel.tsx`: value slider, three-state override, milestone editor, rule inputs, reset; a visible "Demo" mark. In its own lazy chunk. `/dev/unlock` shows the same panel in development.
4. `EliteGate`, `EliteVault` per `VAULT_SPECS.md` §4. Elite fixtures load only after unlock. API returns `SealedProduct` while locked.
5. **Catalog unseal (F19).** With Elite unlocked, catalog shows real Elite cards; sealed cards unseal in place.
6. `ChamberTiles` shows `UnlockProgress size="compact"` on the Elite stop.
7. Legacy `VaultChambers` and `EliteUnlockProgressBar` removed after rows F22–F30 are checked. Token-lint allowlist empty.

**Files touched.** `src/config/unlock.json`, `src/domain/unlock-engine.*`, `src/services/{unlock-source,api}.ts`, `src/state/unlock.tsx`, `src/components/unlock/*`, `src/routes/vault/elite/*`, `src/routes/dev/*`, `src/components/shell/ChamberTiles.tsx`, `src/components/catalog/*`, `scripts/lint-tokens.mjs`.

**Acceptance criteria**

- Everything in `ELITE_UNLOCK_SPEC.md` §9 and §10.
- Production build, no flag: no simulator control anywhere; locked `/vault/elite` and the landing contain no Elite name, price or image URL.
- Production build, `/vault/elite?demo=1`: panel appears; sliding to 100 plays the sequence; the vault opens; the catalog unseals. `?demo=0` returns to the visitor's real state.
- Changing `unlock.json` from three rules to one changes the percent with no code change.
- Unlock in one tab updates an open gate in another.
- Elite feels unlike the other three vaults (type, layout, motion).
- F19, F29, F30 read "kept" or better against port 8001.

**Verify**

```
npm test && npm run lint:tokens && npm run build
grep -c "Summit Archive" dist/assets/index-*.js      # 0
npm run preview -- --port 8000 --strictPort           # then open /vault/elite and /vault/elite?demo=1
```

---

## Phase 7 — Hardening and release

**Goal.** Budgets, accessibility, resilience, SEO, analytics and CI are in place, and a final pass proves that nothing from the original is missing.

**Read.** `ARCHITECTURE.md` §12–§16; `DECISIONS.md` Q9–Q12, Q17, Q19; `FEATURE_INVENTORY.md` (all).

**Skills.** `improve-animations` for the motion audit across the codebase; `animation-performance` for whatever the audit and the budget find; `fix-layout-shift` on all routes; `break-ui` with worst-case data on cards, drawer, vaults and the progress module; `interrupt-ui` on every animation; `impeccable` (audit and polish) per route; `chrome-browser` for Lighthouse, axe and the final side-by-side.

**Restore**

1. **Inventory audit.** Walk all 34 rows on port 8000 against port 8001 at both viewports. Any row that is not "kept or better" is fixed in this phase. Update the status column of `FEATURE_INVENTORY.md` to the final state.

**Enhance**

1. `scripts/check-budget.mjs` against `ARCHITECTURE.md` §12; fix what fails.
2. Accessibility pass on every route: keyboard, screen reader, reduced motion, 200 % zoom, target sizes; contrast check for `palette.css` roles in `lint-tokens.mjs`.
3. Worst-case data: long names, missing fields, zero and many items, long house names in the marquee and tags.
4. Per-route head tags, canonical, `noindex` for Elite, `Product` JSON-LD in open vaults, `robots.txt`, `sitemap.xml`, OG image.
5. `services/analytics.ts` final: every event in §15.
6. Error and empty states for every route; `NotFound` as "off the map".
7. `.github/workflows/ci.yml` (root); host config for SPA fallback and cache headers.
8. Replace-before-launch list: `ASSETS_TODO.md` and `DECISIONS.md` Q17 and Q19 reviewed with the owner.

**Files touched.** `scripts/*`, `public/robots.txt`, `public/sitemap.xml`, `src/services/analytics.ts`, `src/routes/**`, (root) `.github/workflows/ci.yml`, host config, `docs/FEATURE_INVENTORY.md`.

**Acceptance criteria**

- All 34 inventory rows are "kept" or "enhanced". None "removed" or "degraded".
- `check-budget` passes in CI.
- Lighthouse (mobile): Performance ≥ 85, Accessibility ≥ 95, SEO ≥ 95, Best Practices ≥ 95 on `/` and `/vault/executive`.
- No axe-core A or AA violations on any route.
- CLS ≤ 0.05 on every route.
- No animation jumps, restarts or blocks input when interrupted.
- CI green on a pull request; a preview URL deep-links to `/vault/luxury?piece=<id>`.

**Verify**

```
npm run build && node scripts/check-budget.mjs
npm run preview -- --port 8000 --strictPort
curl -sI http://localhost:8000/robots.txt | grep -i content-type
curl -sI http://localhost:8000/sitemap.xml | grep -i content-type
```

Browser: full journey landing → each vault → bag by keyboard, then with a screen reader; Lighthouse; axe.
