# Roar & Ridge — Build Plan

Six phases. Each is one focused session. Do them in order; each ends with a working site on port 8000.

Before any phase: read `CLAUDE.md`, then the docs that phase names. Paths are relative to `wardrobe/` unless they start with `docs/` or are marked (root).

**Every phase must end with all of these passing:**

```
npm run lint
npx tsc -b
npm test            # from phase 1
npm run lint:tokens # from phase 2
npm run build
```

**Rules that hold in every phase**

- No garment card, anywhere, opens a product page or adds to the bag. Cards route to a vault.
- No third-party brand names or remote image hosts.
- No colour values outside `src/styles/tokens/palette.css` (enforced from phase 2; legacy files are on a shrinking allowlist until phase 5).
- Do not rebuild from scratch. Move and refactor existing files.

---

## Phase 1 — Foundation and cleanup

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
- [ ] Browser Back from a vault returns to the landing page. *(Not verified: needs a browser. Uses standard history navigation; check manually.)*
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

## Phase 2 — Design tokens, shell and landing

**Goal.** The landing page matches brief §2: wordmark and emblem hero with Himalayan atmosphere, teaser, announcement bar, and a catalog stream of link cards. Tokens exist for all vaults.

**Read.** `DESIGN_SYSTEM.md` (all), `ARCHITECTURE.md` §11–§13.

**Tasks**

1. Write `src/styles/tokens/palette.css`, `base.css`, the four `vault-*.css` files, `textures.css`. Bind Tailwind in `styles/index.css`; clear the default colour namespace.
2. Add self-hosted fonts to `public/fonts`; declare `@font-face`; preload the landing pair only.
3. Write `scripts/lint-tokens.mjs` with an allowlist of legacy files not yet migrated (`routes/vault/**` legacy, `Lookbook`, `ClothCarousel`, rail). Wire `npm run lint:tokens`.
4. `SiteHeader` from `folio-fold-menu`: tokens, centred `Wordmark`, delete dead exports. `BagButton`.
5. `AnnouncementBar`: data from `announcements.json` through the API, pause control, customer-facing copy (no brief jargon).
6. `FrameSequence` from `hero-scroll-frames`: `step`, external `progress`, poster, reduced-motion and `saveData` → poster only, no React state in the scroll handler.
7. `Hero`: `<h1>` is the wordmark with emblem; `FrameSequence` at `step={5}`; scroll runway ≤ `250vh`; a CSS ridge-line layer (the mountain) using `clip-path` and textures; preload frame 1 in `index.html`.
8. `Teaser`: marquee products (`marquee: true`) as `VaultLink`s. Use the rail component with its detail view disabled, per `DECISIONS.md` Q6.
9. `Media` with placeholder plate. `Price`, `EditionMark`.
10. `GarmentCard`, `SealedCard`, `CatalogStream`: `<a href>` cards, rhythm layout, `?category=` filter, tier from data.
11. Remove remaining landing sections that are not hero, teaser or catalog (archive gallery and runway move to vaults in phase 4; leave their files in place).

**Files touched.** `index.html`, `src/styles/**`, `public/fonts/*`, `scripts/lint-tokens.mjs`, `package.json`, `src/components/{brand,shell,catalog,media,product}/*`, `src/routes/landing/*`, `src/data/announcements.json`.

**Acceptance criteria**

Status 2026-12-14: verified by `src/app/routes.test.tsx` (server render) and a scripted headless-Chrome run over CDP at 1440×900 and 390×844, against the dev server and the production build (`npm run preview`). The Claude browser extension was not connected; the checks below were read from screenshots and DOM/network data, not by hand in DevTools.

- [x] Landing order: announcement bar → hero (wordmark + emblem, leopard sequence, ridge) with teaser → catalog stream. Nothing else.
- [x] First catalog card is reachable within about 3 viewport heights of scroll. *(2.6 vh desktop, 2.8 vh mobile.)*
- [x] Every catalog and teaser card is an `<a>` whose `href` starts with `/vault/`. Elite entries render as sealed cards with no name, price or image. *(Elite fixtures still ship in the entry chunk until Phase 5.)*
- [x] At least three distinct card footprints appear in the stream.
- [x] With reduced motion: hero shows one still frame; announcement does not rotate.
- [x] `lint:tokens` passes; allowlist contains only vault-phase files. *(VaultChambers, Lookbook, ClothCarousel, EliteUnlockProgressBar.)*
- [x] Fonts load from `/fonts/` (Network panel shows no font or image request to another origin). *(Production build before first scroll: 21 requests, 373 KB desktop / 285 KB mobile, no other origin.)*

**Verify**

```
npm run lint:tokens && npm run build
curl -s http://localhost:8000/ | grep -c 'rel="preload"'      # ≥ 1
```

Browser: tab through the catalog (focus ring on each card, Enter navigates); toggle "Emulate prefers-reduced-motion" in DevTools Rendering; check the Network panel total before first scroll is under 1.5 MB.

---

## Phase 3 — Smart routing, transition choreography, Executive vault, bag

**Goal.** Clicking any card plays the tier-specific ascent into a real vault. Executive is complete, including direct checkout.

**Read.** `ARCHITECTURE.md` §8; `VAULT_SPECS.md` §0–§1; `DESIGN_SYSTEM.md` §2.

**Tasks**

1. `transition-director.ts`: `routeToVault`, lock, preload, `addTransitionType("ascent-<tier>")` inside `startTransition`, shared `<ViewTransition name>` on card and stage media, persistent `<ViewTransition>` around the outlet in `RootLayout`, fallbacks (§8.3), analytics calls (stub `track` to `console.debug` in dev).
2. `VaultLink`: plain activation → director; modified clicks untouched. Preload chunk on `pointerenter`/`focusin`.
3. `styles/transitions.css`: per-tier `::view-transition-*` rules from tokens; lift state; reduced-motion block.
4. `VaultThreshold` and `VaultLayout` (data attribute, focus to `<h1>`, live region, head tags).
5. `AscentNav`.
6. Make vault routes lazy. Delete `vault-transition-overlay.tsx`.
7. `BagProvider` + `/bag` page: list lines, remove, total, "Checkout" calling `api.startCheckout` (mock returns a stub URL shown as a notice). `?express=1` starts checkout at once.
8. `SpecTable`, `SizeSelect`, `AcquireButton`.
9. `ExecutiveVault` per `VAULT_SPECS.md` §1. Remove the Executive branch from the legacy `VaultChambers`.

**Files touched.** `src/components/transition/*`, `src/styles/transitions.css`, `src/routes/vault/VaultLayout.tsx`, `src/routes/vault/executive/*`, `src/components/shell/AscentNav.tsx`, `src/components/product/*`, `src/state/bag.tsx`, `src/routes/bag/*`, `src/app/router.tsx`, `src/app/providers.tsx`, `src/services/analytics.ts`.

**Acceptance criteria**

- From the catalog, an Executive card: card media morphs into the vault, threshold shows, the piece's row is expanded, URL is `/vault/executive?piece=<id>`.
- Transitions for Executive, Premium, Luxury and Elite targets are visibly different in duration and character (the last three still land on legacy content).
- Double-clicking a card does not start two transitions. Ctrl/Cmd-click opens a new tab.
- Reduced motion: cross-fade only, static threshold.
- In a browser without View Transitions: navigation works; threshold plays.
- After entry, focus is on the vault `<h1>`; a screen reader hears the vault name.
- Executive: "Checkout now" with a size chosen reaches `/bag?express=1` and the checkout stub; without a size, focus moves to the size group.
- Bag persists across reload.

**Verify**

```
npm test && npm run lint:tokens && npm run build
ls dist/assets | grep -ci executive      # ≥ 1 (separate chunk)
```

Browser: record the four transitions; run with reduced motion emulated; keyboard-only run from catalog to checkout stub; check `dataLayer` (or console) for `vault_route_start` and `vault_route_complete`.

---

## Phase 4 — Premium and Luxury vaults

**Goal.** Premium has its lookbook/technical toggle with depth. Luxury has real zoom, 360 inspection and a slow-drag carousel.

**Read.** `VAULT_SPECS.md` §2–§3; `DESIGN_SYSTEM.md` §2, §3.5; `ARCHITECTURE.md` §11.

**Tasks**

1. `Lookbook` from `runway-lookbook.tsx`: remove nav/login/search/wishlist/cart chrome, tokens only, controlled `index`.
2. `PremiumVault`: `?view=` toggle, lookbook and technical layouts, fog layers, cross-dissolve keeping the focused piece.
3. `DragCarousel` (pointer drag, `--inertia`, snap, keys, buttons).
4. `ClothCarousel` from `cloth-works-gallery.tsx`: lazy import of three.js, no external defaults, falls back to `DragCarousel`.
5. `Spin360` on `FrameSequence`. Add one placeholder spin set (36 generated frames, e.g. numbered plates) for one Luxury piece so the control is testable.
6. `ZoomViewer` on native `<dialog>`.
7. `LuxuryVault` per spec. Remove Premium and Luxury branches from legacy `VaultChambers`.
8. Shrink the `lint:tokens` allowlist to Elite legacy only.

**Files touched.** `src/routes/vault/premium/*`, `src/routes/vault/luxury/*`, `src/components/media/{DragCarousel,Spin360,ZoomViewer}.tsx`, `public/media/spins/<id>/*`, `src/data/products.json`, `scripts/lint-tokens.mjs`.

**Acceptance criteria**

- Premium: toggling view changes the URL, keeps the same piece focused, and survives reload.
- Premium with reduced motion is a plain list; no scroll-jacking.
- Luxury: dragging the strip changes the piece with visible lag and updates `?piece=`; arrow keys do the same.
- Luxury: a piece with spin data rotates by drag and by arrow keys; a piece without it shows no 360 control.
- Luxury: zoom opens, zooms to 4× or natural size, pans, closes on Esc, returns focus to the trigger.
- With WebGL disabled, Luxury still works through `DragCarousel`.
- three.js is absent from the entry and Premium chunks.

**Verify**

```
npm run lint:tokens && npm run build
grep -l "WebGLRenderer" dist/assets/*.js      # exactly one file, not the entry chunk
node scripts/check-budget.mjs                 # if written early; otherwise compare sizes by hand against ARCHITECTURE §12
```

Browser: Chrome with `--disable-gpu` or WebGL blocked; touch emulation for drag vs scroll; keyboard-only pass through both vaults.

---

## Phase 5 — Elite vault and unlock module

**Goal.** The Elite gate is real: self-contained progress module, configurable rules, three states, concealed content.

**Read.** `ELITE_UNLOCK_SPEC.md` (all); `VAULT_SPECS.md` §4.

**Tasks**

1. `src/config/unlock.json`, `src/domain/unlock-engine.ts` and tests.
2. `src/services/unlock-source.ts` (`LocalUnlockSource`), `src/state/unlock.tsx` (`UnlockProvider`, `useUnlock`).
3. `UnlockProgress` + its CSS per spec §2–§4. Delete `elite-unlock-progress-bar.tsx`.
4. `/dev/unlock` panel (DEV only): value slider, status override, milestone editor, rule inputs writing to the local source.
5. `EliteGate` and `EliteVault` per `VAULT_SPECS.md` §4. Elite fixtures imported only after unlock.
6. Mock API returns `SealedProduct` while locked; `getVaultProducts("elite")` rejects with `vault_locked`.
7. `AscentNav` shows `UnlockProgress size="compact"` on the Elite stop.
8. Delete legacy `VaultChambers`. Empty the `lint:tokens` allowlist.

**Files touched.** `src/config/unlock.json`, `src/domain/unlock-engine.*`, `src/services/{unlock-source,api}.ts`, `src/state/unlock.tsx`, `src/components/unlock/*`, `src/routes/vault/elite/*`, `src/routes/dev/*`, `src/components/shell/AscentNav.tsx`, `scripts/lint-tokens.mjs`.

**Acceptance criteria**

- Everything in `ELITE_UNLOCK_SPEC.md` §9.
- Locked: `/vault/elite` DOM contains no Elite product name, price or image URL. Same for the landing page.
- Changing `unlock.json` from three weighted rules to one rule changes the computed percent with no code change.
- Unlock in one tab updates an open gate in another.
- Unlocked return visit shows no gate and no sequence.
- `/dev/unlock` is absent from the production build.
- `lint:tokens` passes with an empty allowlist.

**Verify**

```
npm test && npm run lint:tokens && npm run build
grep -c "Summit Archive" dist/assets/index-*.js      # 0 — elite fixtures are not in the entry chunk
grep -rl "dev/unlock" dist/assets | wc -l            # 0
```

Browser: at `/dev/unlock` slide 0 → 99.99 → 100; reload; clear `localStorage`; repeat with reduced motion; inspect the gate DOM while locked.

---

## Phase 6 — Hardening and release

**Goal.** Budgets, accessibility, SEO, analytics and CI are in place. The site is deployable.

**Read.** `ARCHITECTURE.md` §12–§16; `DECISIONS.md` answers to Q9–Q12.

**Tasks**

1. `scripts/check-budget.mjs` against §12; fix what fails (split chunks, drop unused frames from `public/frames*`, per-icon imports).
2. Accessibility pass against §13 on all six routes: keyboard, screen reader, reduced motion, 200 % zoom, target sizes. Add a contrast check for `palette.css` roles to `lint-tokens.mjs`.
3. Per-route head tags, canonical, `noindex` for Elite, `Product` JSON-LD in open vaults, `public/robots.txt`, `public/sitemap.xml`, OG image.
4. `services/analytics.ts` final: `dataLayer` push, all events in §15, consent gate if Q11 requires.
5. Error and empty states for every route (`VAULT_SPECS.md` §0 table). `NotFound` styled as "off the map".
6. `.github/workflows/ci.yml` (root) per §16. Host config for SPA fallback and cache headers for the chosen host.
7. Lighthouse run on `/` and one vault; record results in the pull request.

**Files touched.** `scripts/*`, `public/robots.txt`, `public/sitemap.xml`, `public/frames*/` (deletions), `src/services/analytics.ts`, `src/routes/**` (head tags, error states), (root) `.github/workflows/ci.yml`, host config file.

**Acceptance criteria**

- `check-budget` passes in CI.
- Lighthouse (mobile): Performance ≥ 85, Accessibility ≥ 95, SEO ≥ 95, Best Practices ≥ 95 on `/` and `/vault/executive`.
- `/robots.txt` and `/sitemap.xml` return their own content types, not HTML.
- Every event in §15 can be observed once in a scripted walkthrough.
- CI is green on a pull request; a preview URL deep-links to `/vault/luxury?piece=<id>` without a 404.
- No axe-core violations of level A or AA on the six routes.

**Verify**

```
npm run build && node scripts/check-budget.mjs
npm run preview -- --port 8000 --strictPort
curl -sI http://localhost:8000/robots.txt | grep -i content-type      # text/plain
curl -sI http://localhost:8000/sitemap.xml | grep -i content-type     # xml
```

Browser: full journey landing → each vault → bag with keyboard only; the same with a screen reader; Lighthouse; axe DevTools.
