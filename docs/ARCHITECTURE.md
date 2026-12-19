# Roar & Ridge — Architecture

Source of truth for structure. Companion docs: `DESIGN_SYSTEM.md`, `VAULT_SPECS.md`, `ELITE_UNLOCK_SPEC.md`, `BUILD_PLAN.md`, `DECISIONS.md`. Brief: `docs/Roar & Ridge - Website Structure & Vault Architecture Brief.pdf`.

All paths below are relative to `wardrobe/` (the app) unless they start with `docs/`.

**Re-plan, 2026-12-14.** The owner's standing rule: never remove, hide or downgrade an existing feature, section, animation or asset; keep and enhance; adapt to the brief instead of deleting. The audit in §1 is kept as a record, with its reversed lines marked. `FEATURE_INVENTORY.md` lists every original feature and its fate; `DECISIONS.md` §6 lists the reversed decisions (R1–R11).

---

## 1. Existing build audit (reviewed 2026-12-14)

Reviewed: all of `src/` (5,189 lines), `dist/`, and the live server. The browser extension was not connected, so rendering was checked through source, `curl`, and sampled hero frames, not by eye.

**What it is:** a single-page Vite 8 + React 19 + TypeScript 7 + Tailwind 4 app. One `App.tsx` stacks nine sections on one URL. There is no router; any path returns the same `index.html`.

### 1.1 Keep

| Item | Why |
|---|---|
| Stack: Vite, React 19, TS, Tailwind 4, GSAP, oxlint | Fits the brief's "modern framework" line. No reason to migrate. |
| `SnowLeopardEmblem` (`brand-emblem.tsx`) | Clean, `currentColor`, reusable. |
| Hero footage (`public/frames*`, 596 frames) | On brand: a snow leopard, then a model in a leopard-print coat. |
| Frame-sequence technique in `hero-scroll-frames.tsx` | Progressive loading order and cover-fit draw are good. Reused for 360 spins. |
| `EliteUnlockProgressBar` props shape (`percentage`, `milestones`, `state`, `onEnterVault`) | Already close to the brief's "self-contained module". |
| `evaluateVaultTier` idea and the four-tier ids | Becomes the tier engine. |
| Product copy for the Roar & Ridge items in `data/vaults.ts` | Good placeholder data once brand fields are fixed. |
| Variable card rhythm (`layoutRhythm`) in `catalog-stream.tsx` | Matches "variable layout rhythms". |

### 1.2 Refactor

| Item | Problem | Target |
|---|---|---|
| `App.tsx` | Holds all state and all sections | Router + route components (§4, §5) |
| `vault-chambers.tsx` (635 lines) | Four vaults are four tabs in one dark panel sharing one layout and type | Four route modules under `routes/vault/`, each with its own tokens |
| `vault-transition-overlay.tsx` | A 900 ms modal card, then `scrollIntoView`. No continuity with the clicked card. `setTimeout`-driven | Transition director (§8) |
| `hero-scroll-frames.tsx` | `900vh` of scroll before any catalog; 34 MB desktop / 16 MB mobile of frames all fetched; no reduced-motion path; `setProgress` re-renders on every scroll event; no wordmark; H1 is "Faux fur. Real attitude." | `FrameSequence` + `Hero` (§11, `BUILD_PLAN` phase 2) |
| `catalog-stream.tsx` | Cards are `<article role="button">`; ~40 hex literals; tier computed in the view | `GarmentCard` as a real link; tier comes from data |
| `elite-unlock-progress-bar.tsx` | Milestones locked to `grid-cols-4`; states told apart only by amber/red; no `role="progressbar"`; imports app emblem | `UnlockProgress` per `ELITE_UNLOCK_SPEC.md` |
| `folio-fold-menu.tsx` | CSS in a JS string with hardcoded colours; exports dead helpers (`foldPose`, `foldTiming`, `linkStagger`) | `SiteHeader` on tokens; delete dead exports |
| `runway-lookbook.tsx` (GSAP depth queue) | Ships its own nav, login, search, wishlist and cart chrome; "Shop the look" adds to bag | **Revised (R1, R10):** stays on the landing at `#runway` with its chrome wired up; "Shop the look" routes into the vault. Reused as Premium lookbook mode with chrome off |
| `cloth-works-gallery.tsx` (three.js, drag + spring) | Loaded eagerly; defaults point at a third-party image host and Google Fonts | **Revised (R1):** stays on the landing at `#archive`, loaded lazily. Also the Luxury piece strip. External defaults stay removed |
| `product-rail-gallery.tsx` (1,241 lines) | Click opens a front/back detail view with no way into a vault | **Revised (R2):** rail and inspect view both stay; the inspect view's action routes into the piece's vault. See `DECISIONS.md` Q6 |
| `data/vaults.ts` | Thresholds in code; `priceBand` strings and `specs[].Routing` values duplicate them and will drift | `config/tiers.json` + `data/products.json` |
| `data/wardrobe.ts` | Imports types from UI components (dependency points the wrong way) | Types live in `domain/types.ts` |

### 1.3 Delete

- `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg` — Vite template leftovers, not imported anywhere.
- `components.json` — shadcn config with no shadcn components and no `src/lib/utils`.
- `README.md` template text (replace with a pointer to `CLAUDE.md`).
- `"use client"` directives — Next.js leftovers, no effect in Vite.
- ~~The "Featured house" banner and brand marquee in `App.tsx`, and `POPULAR_BRANDS`.~~ **Reversed (R7):** banner and marquee stay, with fictional house names.
- All third-party brand *names* in `WARDROBE_ITEMS`, `EDITORIAL_WORKS`, `RUNWAY_LOOKS` and `CATALOG_STREAM_ITEMS`. **Revised:** the entries themselves return under fictional house names (`data/houses.json`, `archive.json`, `runway.json`).
- All `images.unsplash.com` hotlinks and the `kedhar-components.pages.dev` default. **Revised (R3):** the hotlinks go, the ten photos stay as local files (`docs/ASSETS_TODO.md`).
- ~~The "Simulate Threshold" slider and "Test Unlock" button in the Elite vault (moves to a dev-only panel).~~ **Reversed (R4):** ships in production behind `?demo=1`.
- ~~The "Active Vault Telemetry Banner" (prints brief text such as "Gating & Logic" to customers).~~ **Reversed (R8):** stays, reworded for customers.

### 1.4 Contradictions and gaps in the build

1. **Bag actions that skip vault routing.** The rail CTA "Add … to bag", the header Bag button, and runway "Shop the look" all add to the bag from the landing page. The hero CTA "Shop the Stripe" jumps to the rail. The rail's click-to-inspect is a product detail view. The brief allows none of these. **Resolution (R2, R5):** each control stays and is re-routed into a vault; none is deleted.
2. **Header Bag button adds an item.** `rightAction` calls `handleAddToBag`. Clicking the bag icon increments the count. Bug.
3. **Vaults are not environments.** No URL, no back button, no deep link. All four share the same panel, font and grid. Brief: "independent aesthetic realm".
4. **Elite gate is cosmetic.** The Elite tab opens freely. The unlock is a public slider. Elite pieces show full name, price and photo in the open catalog, and the same data is then blurred inside the vault. All Elite data ships in the JS bundle.
5. **Fixed palette everywhere.** ~170 hardcoded colour literals plus Tailwind palette classes (`red-500`, `amber-300`, `neutral-*`). Tiers are told apart mainly by colour (amber = Elite, red = accent). The brief requires hierarchy through type, layout, motion, border and texture. Eight tokens exist in `index.css`; most components bypass them.
6. **Third-party brands.** Balenciaga, Burberry, Supreme, Ralph Lauren, Acne Studios, Saint Laurent, Fear of God, Carhartt WIP, AMI Paris appear in data and in visible copy.
7. **Hero misses half the brand anchor.** No Himalayan landscape anywhere; no wordmark in the hero (14 px in the nav only).
8. **Fonts never load.** CSS names "Inter" and "Instrument Serif" but nothing loads them. Everything renders in system fonts. No per-vault type pairing.
9. **Luxury interactions are stand-ins.** "360°" is a ±16° `rotateY` on one photo. The carousel is two buttons, not drag. The zoom modal has no zoom, no Esc, no focus trap.
10. **Brief jargon in customer copy.** "Pricing-Based Smart Routing Active", "Auto-Route → Executive Vault", "Continuous Catalog Stream · Smart Tier Routing".
11. **Accessibility.** 9–10 px text; no reduced-motion handling in hero, overlay or vaults; auto-rotating text with no pause; overlay uses `role="status"`.
12. **Performance.** One 1,011 KB JS chunk (287 KB gzip) with three.js and GSAP loaded up front; 54 KB CSS.
13. **No git repository, no tests, no CI.**
14. **Port 8000 is double-booked.** A Python `http.server` (PID 22680 at review time) listens on IPv4 `0.0.0.0:8000` and serves a directory listing of the repo root. Vite listens on IPv6 `[::1]:8000`. `http://localhost:8000` reaches Vite only when the client prefers IPv6; `http://127.0.0.1:8000` shows the directory listing. Stop the Python server.

---

## 2. Stack

**Recommendation: keep the current stack and add two packages.**

| Layer | Choice | Reason |
|---|---|---|
| Build | Vite 8 | Already in place; fast; static output |
| UI | React 19 + TypeScript | Already in place. React 19 hoists `<title>` and `<meta>` natively, so no head library |
| Routing | **React Router 8, data mode** (`createBrowserRouter`, lazy routes; `RouterProvider` from `react-router/dom`) — new | Vaults need real URLs and code splitting. Its navigations run in `startTransition`, which React's `<ViewTransition>` needs (§8) |
| Styling | Tailwind 4 utilities bound to CSS custom-property tokens | Already in place. Per-vault theming is a `data-vault` attribute that re-binds tokens |
| Page transitions | **View Transitions API** via React's `<ViewTransition>` (React 19.3) | Native shared-element morph from card to vault; CSS-only reduced-motion fallback; no library |
| Scroll and physics | GSAP + ScrollTrigger | Already installed and used |
| WebGL | three.js, in the lazy `ClothGallery` chunk only (landing archive and Luxury) | Already installed; must leave the initial bundle |
| Tests | **Vitest** — new, dev only | Tier engine and unlock engine are pure logic that must not regress |
| Lint | oxlint + a token lint script | Already in place; script is ~20 lines |

Implementer: confirm the React Router and Tailwind APIs named in this document against the installed versions' documentation before relying on them.

**Rejected**

| Alternative | Why not |
|---|---|
| Next.js or Astro | Gains SSR/SEO, but the site is one long client-driven experience with shared transition state. Migration rewrites every component boundary for a benefit that static prerendering can deliver later (§14, `DECISIONS.md` Q9). |
| React Router framework mode | Adds prerendering but changes the entry points and build. Revisit only if Q9 says SEO needs it. |
| Framer Motion | Third animation system next to GSAP and View Transitions. |
| GSAP-only overlay transition (current approach) | No continuity between the clicked card and the vault; relies on timers. |
| Zustand / Redux | State is three small things (§6). |
| SCSS | Tailwind 4 plus native CSS nesting and custom properties cover it. The brief lists SCSS as an option, not a requirement. |
| MSW for the mock API | A module with async functions over JSON fixtures does the job (§10). |

---

## 3. Folder structure

```
wardrobe/
  index.html
  vite.config.ts                 # server.port 8000, strictPort
  scripts/
    lint-tokens.mjs              # fails on colour literals outside palette.css
    check-budget.mjs             # fails build when dist exceeds §12 budgets
    fetch-assets.mjs             # one-off: copies remote stock photos into public/assets
    encode-hero.mjs              # one-off: hero film to AVIF/WebP sequence (ffmpeg)
  public/
    fonts/                       # self-hosted woff2
    assets/                      # every image (was public/media). All TEMPORARY: docs/ASSETS_TODO.md
      hero/{desktop,mobile}/     # leopard film, AVIF + WebP, plus posters
      products/<id>/             # <role>-<width>.{avif,webp}
      editorial/<id>/            # archive gallery and runway photos
      landscape/                 # Himalayan layer
      spins/<id>/                # 360 frame sets
      CREDITS.md
    robots.txt  sitemap.xml
  src/
    main.tsx
    app/
      router.tsx                 # createBrowserRouter(routes)
      routes.tsx                 # route table + loaders (importable by tests)
      routes.test.tsx            # server-renders every route via the static handler
      RootLayout.tsx             # header, announcement, bag drawer, outlet, live region
      providers.tsx              # BagProvider, UnlockProvider
    config/
      tiers.json                 # price thresholds (placeholders)
      unlock.json                # Elite unlock rules (placeholders)
      vaults.ts                  # vault metadata
      site.ts                    # brand strings, nav
    domain/
      types.ts                   # Product, Tier, Vault, UnlockState ...
      tier-engine.ts  tier-engine.test.ts
      money.ts  money.test.ts     # formatMoney (minor units)
      unlock-engine.ts  unlock-engine.test.ts
    services/
      api.ts                     # CommerceApi interface + mock implementation
      unlock-source.ts           # UnlockSource interface + local mock
      analytics.ts               # track()
    data/
      products.json  products.elite.json  announcements.json
      houses.json                # Roar & Ridge + nine fictional houses
      rail.json  archive.json  runway.json
    state/
      bag.tsx  unlock.tsx  demo.ts
    styles/
      index.css                  # tailwind import, theme bindings
      tokens/palette.css         # the ONLY file with colour values
      tokens/base.css
      tokens/vault-executive.css  vault-premium.css  vault-luxury.css  vault-elite.css
      textures.css
      transitions.css            # ::view-transition rules per tier
    components/
      brand/       SnowLeopardEmblem, Wordmark
      shell/       SiteHeader, AnnouncementBar, ChamberTiles, BagButton, BagDrawer
      catalog/     CatalogStream, GarmentCard, SealedCard
      transition/  VaultLink, transition-director.ts, VaultThreshold
      media/       FrameSequence, Spin360, ZoomViewer, DragCarousel, Media
      showcase/    Lookbook (runway depth carousel), ClothGallery (three.js archive)
      unlock/      UnlockProgress, EliteGate, DemoPanel
      product/     SpecTable, SizeSelect, EditionMark, Price, AcquireButton
    routes/
      landing/     LandingPage, Hero, HouseBanner, Teaser, ClothingRail, RailInspect
      vault/       VaultLayout
        executive/ ExecutiveVault
        premium/   PremiumVault
        luxury/    LuxuryVault
        elite/     EliteVault
      bag/         BagPage
      dev/         UnlockPanel      # DEV route; the same panel ships as DemoPanel behind ?demo=1
      NotFound.tsx
```

`components/showcase/` holds the two original set pieces that are used both on the landing page and inside a vault. `ChamberTiles` is the original four-chamber selector; it is the landing's `#vaults` section and the navigation between vaults (called `AscentNav` in earlier drafts).

Dependency direction: `routes → components → domain`. `services` and `state` depend on `domain` only. `domain` imports nothing from the app. `components/unlock/UnlockProgress` imports nothing outside its own folder.

---

## 4. Routing map

| Path | Renders | Notes |
|---|---|---|
| `/` | Landing | Announcement bar, hero film, house banner and marquee, hanging rail (with inspect view), catalog stream, chamber tiles, cloth archive, runway. Anchors: `#hero #rail #catalog #vaults #archive #runway` |
| `/vault/executive` | Executive vault | Open |
| `/vault/premium` | Premium vault | Open. `?view=lookbook\|technical` |
| `/vault/luxury` | Luxury vault | Open |
| `/vault/elite` | Elite gate, or Elite vault when unlocked | `noindex` |
| `/vault/:tier?piece=<id>` | Same vault with that piece focused | Replaces the product page |
| `/piece/:id` | Redirect to `/vault/<tier>?piece=<id>` | Stable share link; tier may change when thresholds change |
| `/bag` | Bag and checkout hand-off stub | |
| `/dev/unlock` | Unlock simulator | Only when `import.meta.env.DEV` |
| any path + `?demo=1` | Same page with demo mode on | Shows the unlock simulator (`DemoPanel`) in any build. `?demo=0` turns it off. `ELITE_UNLOCK_SPEC.md` §10 |
| `*` | NotFound | Unknown `:tier` also lands here |

Rules:

- There is no `/product/...` route. Do not add one.
- A piece whose tier does not match the URL tier redirects to its correct vault.
- `?piece=` for a piece the visitor may not see (Elite, locked) keeps the visitor at the gate and shows the piece as sealed.
- Landing section anchors remain for in-page navigation.
- The rail's inspect view and the bag drawer are dialogs, not routes. Neither is a product page: the inspect view has no bag action and leads only into a vault.

---

## 5. Rendering strategy

- Client-rendered SPA. Static files only; any static host works.
- The landing route is in the entry chunk. Each vault is a lazy route chunk. three.js sits in a further lazy chunk imported by `ClothGallery` only; GSAP sits in the `Lookbook` chunk. On the landing both load when their section comes within 1.5 viewports; in Luxury and Premium they load with the vault.
- A vault chunk is preloaded on card hover/focus (`pointerenter`, `focusin`) and at the start of a transition.
- Head tags per route use React 19 native `<title>`/`<meta>` rendering.
- Prerendering is not in the seven phases. If confirmed in `DECISIONS.md` Q9, add it as a follow-up for `/` and the three open vaults.

---

## 6. State management

No state library.

| State | Owner | Persistence |
|---|---|---|
| Active vault, focused piece, Premium view mode, catalog filter | **URL** (path + search params) | The URL |
| Bag | `BagProvider` (`useReducer` + context) | `localStorage` key `rr.bag.v1` |
| Unlock | `UnlockProvider` wrapping an `UnlockSource` | Owned by the source; mock uses `localStorage` key `rr.unlock.v1` |
| Transition in flight | `transition-director.ts` module singleton | None |
| Bag drawer open | `BagProvider` | None |
| Demo mode | `state/demo.ts` (reads `?demo=`) | `sessionStorage` key `rr.demo.v1` (this tab only) |
| Rail active piece (drives the house banner) | ref + DOM in `LandingPage` | None |
| Component-local UI (zoom open, spin angle, drag position) | `useState` / refs in the component | None |

Server data is read through `services/api.ts` in route loaders. There is no client cache layer; add one only when a real backend makes it necessary.

---

## 7. Tier engine

Thresholds live in `src/config/tiers.json`. No price comparison appears anywhere else.

```json
{
  "baseCurrency": "USD",
  "tiers": [
    { "id": "executive", "rank": 1, "minPrice": 0 },
    { "id": "premium",   "rank": 2, "minPrice": 35000 },
    { "id": "luxury",    "rank": 3, "minPrice": 100000 },
    { "id": "elite",     "rank": 4, "minPrice": 500000 }
  ]
}
```

Values are **placeholders** carried over from the existing build ($350 / $1,000 / $5,000), in minor units. Confirm in `DECISIONS.md` Q1.

`src/domain/tier-engine.ts`:

```ts
validateTierConfig(config: TierConfig): TierConfig   // throws on: empty, first minPrice !== 0,
                                                     // not strictly ascending, duplicate id or rank
resolveTier(input: { price: Money; tierOverride?: TierId }, config: TierConfig): TierId
```

- `tierOverride` wins when present (a 1-of-1 accessory can be Elite at any price).
- Otherwise: the highest tier whose `minPrice <= price.amount`. A price equal to a threshold belongs to the higher tier.
- `price.currency` must equal `baseCurrency`; otherwise throw. Currency conversion is the backend's job.
- Pure, synchronous, no imports from React.

**Where it runs.** The API returns `tier` on every product. The mock API computes it with `resolveTier` when it loads fixtures. UI code reads `product.tier` and never calls the engine and never looks at price to decide routing. This matters because a sealed Elite entry has no price on the client.

Tests (Vitest): boundaries (`34999`, `35000`), override, zero price, invalid configs, currency mismatch.

---

## 8. Transition choreography

One system for every catalog-to-vault journey. Engine: the browser View Transitions API driven by **React's `<ViewTransition>` component** (React ≥ 19.3). Motion values come from design tokens (`DESIGN_SYSTEM.md` §2).

Do **not** use React Router's `viewTransition` option, `useViewTransitionState` or `NavLink` `isTransitioning`. They are deprecated since React Router 8.5.0, and enabling both mechanisms interrupts animations. React Router already wraps navigations in `startTransition`, which is what activates `<ViewTransition>`; never set `useTransitions={false}` on the router and never `flushSync` a navigation. Implementer: read React's `<ViewTransition>` and `addTransitionType` docs before Phase 3.

### 8.1 Parts

| Part | Role |
|---|---|
| `RootLayout` | Wraps `<Outlet />` in one persistent `<ViewTransition>` boundary (never keyed by location) |
| `VaultLink` | The only way to link to a piece. Renders `<a href>`; on activation calls the director. Modified clicks (ctrl/cmd/middle) behave as normal links. Used by catalog cards, rail CTA, rail inspect action, the "Shop the Stripe" finale, archive works, runway looks, marquee names and chamber tiles |
| `transition-director.ts` | `routeToVault({ product, originEl, navigate })`. Holds the in-flight lock. Navigates inside `startTransition(() => { addTransitionType(\`ascent-${tier}\`); navigate(to); })` |
| Shared media | Card media and the vault's stage media are each wrapped in `<ViewTransition name={\`piece-${id}\`}>` so React morphs one into the other |
| `styles/transitions.css` | `::view-transition-*` rules per tier, selected with `:active-view-transition-type(ascent-<tier>)` |
| `VaultThreshold` | Plate inside each vault: emblem, vault name, elevation. Plays on entry |

### 8.2 Sequence

| Phase | What happens | Owner |
|---|---|---|
| 0 Select | Click or Enter on a card. Director reads `product.tier`, checks access, builds the destination, starts preloading the vault chunk and the piece's lead image. Emits `vault_route_start` | director |
| 1 Lift | The chosen card holds; the other cards recede (CSS on `[data-routing]`). Ends when preload settles or after 600 ms, whichever comes first | CSS |
| 2 Ascent | Navigate with transition type `ascent-<tier>` (§8.1). Old page leaves downward. New page is uncovered by a ridge-line `clip-path` rising from the bottom edge. `piece-<id>` morphs from the card to the vault's stage position | CSS |
| 3 Threshold | `VaultThreshold` shows vault name and elevation in that vault's display face, holds for `--dur-threshold`, then clears | component |
| 4 Settle | Vault content enters with the vault's own stagger. Focus moves to the vault `<h1>`. Live region announces "Entered Luxury Vault. Annapurna Parka." Emits `vault_route_complete` | VaultLayout |

Per-tier timing is defined by tokens: Executive is short and linear, Elite is long with holds. Target totals: Executive ≈ 450 ms, Premium ≈ 800 ms, Luxury ≈ 1,400 ms, Elite ≈ 1,800 ms.

### 8.3 Variants and failure handling

- **Elite, locked:** no media morph (the piece is sealed). The ascent ends at the gate and the progress bar is the first element to resolve.
- **Entry by nav or direct URL:** no phases 0–2. Threshold plays in its short form.
- **Second click during a transition:** ignored while the lock is held.
- **Back/forward:** React skips view transitions for `popstate` updates, so Back/Forward navigate without the ascent. The destination vault still plays its short threshold. Accepted limitation.
- **Chunk fails to load:** navigate without a transition; the route's error element handles the rest.
- **No View Transitions support:** plain navigation, then phases 3–4. No polyfill.

### 8.4 Reduced motion

Under `@media (prefers-reduced-motion: reduce)`:

- All view-transition animations become a 150 ms opacity cross-fade. No morph, no clip-path, no translation.
- `VaultThreshold` renders as a static heading with no hold.
- `--inertia` is `1` (drag follows the pointer exactly); frame sequences show their poster; auto-rotating content does not rotate.
- Focus move and live-region announcement still happen.

These are CSS-first. JS checks `matchMedia` only where a JS loop exists (frame sequence, drag inertia, GSAP scroll scenes).

---

## 9. Data model

`src/domain/types.ts`:

```ts
export type TierId = "executive" | "premium" | "luxury" | "elite";
export type Category = "hoodies" | "outerwear" | "structured" | "accessories";

export interface Money { amount: number; currency: string }      // minor units

export interface MediaImage {
  src: string; alt: string; width: number; height: number;
  role: "product" | "lookbook" | "detail";
}
export interface SpinMedia { basePath: string; frames: number; ext: "webp" | "avif" }

export interface Product {
  id: string;
  line: string;                 // house line, e.g. "Foothill Line". Never a third-party brand
  house?: string;               // id in data/houses.json; shown on rail tags, marquee, archive, runway
  name: string;
  category: Category;
  price: Money;
  tierOverride?: TierId;
  tier: TierId;                 // resolved by the API, read-only for the UI
  edition: { label: string; run?: number; number?: number };
  summary: string;
  materials: string[];
  specs: { label: string; value: string }[];
  media: { images: MediaImage[]; spin?: SpinMedia; video?: { src: string; poster: string } };
  variants: { id: string; size: string; stock: "in" | "low" | "out" }[];
  card: { rhythm: "oversized" | "technical" | "editorial" };
  marquee?: boolean;            // eligible for the hero teaser
}

export type ProductSummary =
  Pick<Product, "id" | "line" | "house" | "name" | "category" | "price" | "tier" | "edition" | "card" | "marquee"
               | "summary" | "specs"> &
  { image?: MediaImage };

export interface SealedProduct {   // what a locked visitor receives for an Elite piece
  id: string; tier: "elite"; sealed: true;
  category: Category; edition: { label: string };
  card: { rhythm: "oversized" | "technical" | "editorial" };
}
export type CatalogEntry = ProductSummary | SealedProduct;

export interface Tier { id: TierId; rank: 1 | 2 | 3 | 4; minPrice: number }
export interface TierConfig { baseCurrency: string; tiers: Tier[] }

export interface Vault {
  id: TierId;
  name: string;
  elevation: { meters: number; label: string };
  access: "open" | "gated";
  path: string;
  checkout: "express" | "bag";
  description: string;
}

export type UnlockStatus = "locked" | "unlocking" | "unlocked";
export interface UnlockMilestone { id: string; at: number; label: string; detail?: string }
export interface UnlockState {
  status: UnlockStatus;
  percent: number;              // 0–100, may be fractional
  milestones: (UnlockMilestone & { reached: boolean })[];
  unlockedAt?: string;          // ISO time; present once the unlocking sequence has been seen
  source: "mock" | "remote";
}
```

Every piece ships with a real image (temporary stock, `docs/ASSETS_TODO.md`). `Media` draws the token-styled placeholder plate only when an image is absent or fails to load.

`data/archive.json` (six works: image, title, description, tags, `house`, `productId`) and `data/runway.json` (five looks: image, alt, product crops with name and `productId`) feed the cloth archive and the runway. Every entry names a product so it can route into a vault.

---

## 10. Mock API contract

`src/services/api.ts` exports the `CommerceApi` interface and a mock that resolves from `src/data/*.json` after a short artificial delay. A real backend replaces the mock behind the same interface, selected by `VITE_API_BASE`.

| Method | Route (future) | Returns |
|---|---|---|
| `getTierConfig()` | `GET /api/config/tiers` | `TierConfig` |
| `getVaults()` | `GET /api/vaults` | `Vault[]` |
| `getCatalog({ category?, cursor?, limit? })` | `GET /api/catalog` | `{ items: CatalogEntry[]; nextCursor: string \| null }` |
| `getVaultProducts(tier)` | `GET /api/vaults/:tier/products` | `Product[]`, or `403 { error: "vault_locked" }` |
| `getProduct(id)` | `GET /api/products/:id` | `Product \| SealedProduct`; `404` when unknown |
| `getAnnouncements()` | `GET /api/announcements` | `{ id; text; href?; audience: "all" \| "members" }[]` |
| `getUnlock()` | `GET /api/unlock` | `UnlockState` (see `ELITE_UNLOCK_SPEC.md` §7) |
| `getBag()` / `addToBag(variantId, qty)` / `removeFromBag(lineId)` | `GET/POST/DELETE /api/bag…` | `Bag` |
| `startCheckout({ express?: boolean })` | `POST /api/checkout` | `{ redirectUrl: string }` |

Contract rules:

- Money is always `{ amount, currency }` in minor units.
- `tier` is always resolved server-side and included.
- Elite pieces are returned as `SealedProduct` unless the caller's unlock status is `unlocked`. The mock enforces this by reading the mock unlock state. A client-side mock cannot keep data secret; real concealment requires the backend. Elite fixtures are kept in a separate file that only the lazy Elite chunk imports, so they stay out of the entry bundle.
- Errors: `{ error: string; message?: string }` with an HTTP status. The mock throws an `ApiError` carrying the same fields.

---

## 11. Asset pipeline

| Asset | Rule |
|---|---|
| All images | Live under `public/assets/`. Nothing is loaded from another origin. Every file is listed in `docs/ASSETS_TODO.md` as TEMPORARY until brand photography replaces it |
| Product and editorial images | `public/assets/{products,editorial}/<id>/<role>-<width>.{avif,webp}` at 480, 960, 1600. `Media` renders `<picture>` (AVIF, then WebP) with `srcset`, `sizes`, `width`, `height`. Below the fold: `loading="lazy"`, `decoding="async"` |
| Remote originals | The ten photos the original build hot-linked are fetched once by `scripts/fetch-assets.mjs`, encoded with ffmpeg (`libsvtav1`, `libwebp`), and committed. Masters stay out of `public/` |
| Hero film | The whole 596-frame sequence is kept as a story (every caption beat). Encoded by `scripts/encode-hero.mjs` to `public/assets/hero/{desktop,mobile}/` as AVIF with WebP fallback: desktop 1280 px, mobile 720 px, every 2nd source frame by default. Budget: ≤ 6 MB desktop, ≤ 3 MB mobile (was 32.4 MB / 14.3 MB). A scrubbable all-intra video is measured as an alternative in Phase 3; the smaller at equal quality wins |
| Hero loading | Poster (`poster-<set>.avif`, ≤ 120 KB) is the LCP image and the only hero file preloaded. No other frame is requested before the first scroll. After it: every 12th frame, then 4th, 2nd, the rest; frames ahead of the scroll position first; loading stops when the hero is more than two viewports away. Runway length is the token `--hero-runway` (default `600vh`) |
| 360 spins | 36 frames at 10° steps, 1,200 px wide, `public/assets/spins/<id>/000.avif … 035.avif`, declared in `product.media.spin`. `Spin360` drives `FrameSequence` by drag. A piece without a set keeps the original perspective turn under the same control; the control is never removed (`DECISIONS.md` R9) |
| Video | Optional short loops, `preload="none"`, with a poster, muted, `playsinline` |
| Fonts | Self-hosted woff2 in `public/fonts`, `font-display: swap`, open licence. Only the landing pairing is preloaded; other faces load when text first uses them |
| Textures | CSS only (gradients and inline SVG noise). No image files |
| Icons | `lucide-react`, imported per icon |
| three.js, GSAP | Lazy chunks. Fetched when `#archive` / `#runway` near the viewport, or with the Luxury / Premium vault |

No remote image or font hosts.

---

## 12. Performance budget

### 12.1 Initial load (landing, before the first interaction)

| Item | Budget | Baseline build |
|---|---|---|
| Total transfer | ≤ 1.5 MB | up to 32.4 MB of frames, plus 10 remote photos |
| Requests to other origins | 0 | Unsplash, Google Fonts |
| Entry JS (gzip) | ≤ 150 KB | 287 KB, one chunk with three.js and GSAP |
| CSS total (gzip) | ≤ 25 KB | 9.6 KB |
| Hero | poster only, ≤ 120 KB | 596 frames queued at once |
| Fonts | ≤ 2 preloaded files, ≤ 120 KB | none loaded |
| Images above the fold | ≤ 400 KB | — |
| three.js, GSAP, vault chunks, Elite data | not requested | all in the entry chunk |

### 12.2 After interaction

| Metric | Budget |
|---|---|
| Hero film, complete | ≤ 6 MB desktop, ≤ 3 MB mobile |
| Hero first coarse pass (every 12th frame) | ≤ 600 KB |
| Each vault chunk (gzip) | ≤ 60 KB |
| three.js chunk (gzip) | ≤ 190 KB |
| GSAP + `Lookbook` chunk (gzip) | ≤ 60 KB |
| `DemoPanel` chunk | loaded only with `?demo=1` |
| Any single content image | ≤ 250 KB at 1600 px |

### 12.3 Experience

| Metric | Budget |
|---|---|
| LCP (mid-range phone, 4G) | ≤ 2.5 s; element is the hero poster |
| CLS | ≤ 0.05 on every route |
| INP | ≤ 200 ms |
| Hero scrub | 60 fps on a mid-range laptop; no React commit during scroll |

Enforced by `scripts/check-budget.mjs` in CI (sizes) and by the browser checks in `BUILD_PLAN.md` (timing).

Rules: animate `transform`, `opacity`, `clip-path` only. No React state updates inside scroll or pointer-move handlers; write to refs and the DOM. Off-screen sequences and WebGL pause through `IntersectionObserver`. Honour `navigator.connection.saveData` the same way as reduced motion for frame sequences.

---

## 13. Accessibility

Target: WCAG 2.2 AA.

- Every card is an `<a href>`. No `role="button"` on containers.
- Route change: focus moves to the new page's `<h1>` (`tabindex="-1"`); a polite live region in `RootLayout` announces the destination.
- Reduced motion per §8.4.
- State is never carried by colour alone. Locked/unlocking/unlocked differ by icon, text and border weight.
- Minimum text size 12 px. Body text ≥ 16 px.
- Focus indicator: `outline` using `--focus` and `--border-rule` width, visible on every surface.
- Contrast is a property of `palette.css`. Any palette must pass 4.5:1 for `--ink` on `--surface` and 3:1 for `--line-strong`. Phase 6 adds the check.
- Dialogs (zoom, rail inspect view, bag drawer) use native `<dialog>` with `showModal()`: focus trap, Esc and inert background come from the platform. Focus returns to the control that opened them.
- The marquee and the house banner pause on hover and focus and do not move under reduced motion.
- Drag carousel: arrow keys move by one item; items are focusable; a visible previous/next pair exists.
- `Spin360`: `role="slider"` with `aria-valuetext` such as "Back, 180 degrees"; arrow keys step one frame.
- `UnlockProgress`: `role="progressbar"` with `aria-valuenow` and `aria-valuetext`; state changes are announced once.
- Sealed content is absent from the DOM, not hidden with blur.
- Announcement bar rotation has a pause control and stops on hover and focus.
- Pointer targets ≥ 24 × 24 CSS px; primary actions ≥ 44 × 44.

---

## 14. SEO

- Unique `<title>`, description, canonical and Open Graph tags per route.
- `/piece/:id` canonicalises to `/vault/<tier>?piece=<id>`.
- `/vault/elite` and `/dev/*` carry `noindex`. Sealed data is never placed in markup.
- `Product` JSON-LD for the focused piece in open vaults.
- Real `public/robots.txt` and `public/sitemap.xml`. Today both URLs return the SPA shell.
- One `<h1>` per route. The hero `<h1>` is the wordmark.
- Known limit: a client-rendered SPA relies on crawlers running JavaScript. See `DECISIONS.md` Q9.

---

## 15. Analytics

`services/analytics.ts` exports `track(event, props)`, which pushes to `window.dataLayer`. No vendor script is included. Nothing fires before consent if a consent mechanism is chosen (`DECISIONS.md` Q11).

| Event | Props |
|---|---|
| `page_view` | `path`, `vault?` |
| `announcement_click` | `id` |
| `catalog_filter` | `category` |
| `vault_route_start` | `product_id`, `tier`, `origin` (`catalog` \| `rail` \| `inspect` \| `hero` \| `archive` \| `runway` \| `marquee` \| `tiles` \| `vault`) |
| `vault_route_complete` | `product_id`, `tier`, `duration_ms`, `reduced_motion`, `vt_supported` |
| `vault_enter` | `tier`, `entry` (`card` \| `nav` \| `direct`) |
| `premium_view_toggle` | `view` |
| `luxury_zoom_open`, `luxury_spin_interact`, `luxury_carousel_drag` | `product_id` |
| `elite_gate_view` | `percent` |
| `elite_milestone_reached` | `milestone_id`, `percent` |
| `elite_unlock_start`, `elite_unlock_complete`, `elite_enter` | `percent` |
| `rail_inspect_open` | `product_id` |
| `bag_add` | `product_id`, `variant_id`, `tier`, `price` |
| `bag_open` | `source` (`header` \| `runway` \| `add`) |
| `demo_mode` | `on` |
| `checkout_start` | `express`, `value` |

---

## 16. Hosting and CI/CD

- **Hosting:** any static host with an SPA fallback (`/* → /index.html`, status 200). Cache: `/assets/*` (build output and images) and `/fonts/*` immutable for one year; `index.html` no-cache. Provider choice: `DECISIONS.md` Q12.
- **Repository:** initialise git at the repo root in phase 1 (there is none today).
- **CI (GitHub Actions, on pull request and on `main`):** `npm ci` → `npm run lint` → `npm run lint:tokens` → `npx tsc -b` → `npm test` → `npm run build` → `node scripts/check-budget.mjs`.
- **CD:** `main` deploys to production; pull requests get preview URLs from the host.
- **Environment:** `VITE_API_BASE` (unset means mock API). No secrets in the client.
