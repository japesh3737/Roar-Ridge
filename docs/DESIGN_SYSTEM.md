# Roar & Ridge — Design System

The brief gives no colour palette. Tier identity is built from **typography, layout, motion, border weight and texture**. Colour exists only as swappable semantic roles.

Paths are relative to `wardrobe/src/`.

**Re-plan, 2026-12-14.** Every component of the original build stays and is enhanced (`FEATURE_INVENTORY.md`). The original set pieces (rail, house banner, marquee, cloth archive, runway, chamber tiles) are in §3 with the tokens they must use. Each vault must be recognisable with the logo hidden: §2.5 is the test.

---

## 1. How tokens work

- Every visual value is a CSS custom property.
- `styles/tokens/base.css` defines defaults on `:root` (the landing, "Base Camp").
- Each vault file re-binds the same names under `[data-vault="<id>"]`. `VaultLayout` sets that attribute on its root element.
- Components use token names only. A component never knows which vault it is in.
- Tailwind utilities are bound to tokens in `styles/index.css` with `@theme inline`. Tailwind's default colour palette is removed (`--color-*: initial`), so classes such as `bg-red-500` or `text-white` do not exist.
- JavaScript that needs a motion value (drag inertia, GSAP durations) reads the token with `getComputedStyle`. Values are not duplicated in JS.

### 1.1 Colour roles

`styles/tokens/palette.css` is the **only** file that may contain a colour value. It defines a neutral ramp `--p-0` … `--p-9` and one optional `--p-signal`. Placeholder values are greyscale until a designer supplies a palette.

| Role | Use |
|---|---|
| `--surface` | Page background |
| `--surface-raised` | Cards, plates |
| `--surface-sunken` | Wells, media backing |
| `--ink` | Primary text |
| `--ink-muted` | Secondary text |
| `--ink-faint` | Tertiary text, disabled |
| `--line` | Hairlines |
| `--line-strong` | Structural rules, active borders |
| `--focus` | Focus outline |
| `--scrim` | Overlays |
| `--signal` | At most one emphasis role. Never the only carrier of meaning |
| `--shade-light`, `--shade-dark` | Light and shadow inside illustrated media (rail garments). Not for UI surfaces |
| `--material-wood`, `--material-chrome` | Illustrated hanger materials |

`[data-tone="night"]` re-binds the roles to dark ramp steps for dark bands on a light page (announcement bar, hero stage, sealed plates).

Vault files may map roles to different ramp steps (Elite is darkest). They may not introduce new colours.

Allowed outside `palette.css`: `currentColor`, `transparent`, `color-mix()` over role tokens. Product swatch colours are data, not UI.

`npm run lint:tokens` fails on hex, `rgb()`, `hsl()`, `oklch()` or named colours in `src/` outside `palette.css`.

### 1.2 Token names

| Group | Tokens |
|---|---|
| Type | `--font-display`, `--font-text`, `--font-data`, `--display-size`, `--display-weight`, `--display-tracking`, `--display-case`, `--display-leading`, `--display-stretch` (Executive condensed), `--display-style` (Elite italic), `--data-variant` (Luxury small caps), `--text-size`, `--label-size`, `--label-tracking`, `--type-ratio`, `--measure` |
| Border | `--border-hair`, `--border-rule`, `--border-frame`, `--radius` |
| Space | `--space-unit`, `--gutter`, `--rhythm-stack`, `--rhythm-section`, `--frame-inset`, `--grid-cols` |
| Motion | `--dur-swift`, `--dur-base`, `--dur-slow`, `--dur-reveal`, `--dur-threshold`, `--ease-standard`, `--ease-enter`, `--ease-exit`, `--stagger`, `--inertia`, `--marquee-dur` (30 s), `--banner-interval` (2.2 s), `--hero-runway` (600vh) |
| Texture | `--texture-image`, `--texture-opacity`, `--texture-size`, `--depth-blur` |

`--label-size` never goes below `0.75rem`.

---

## 2. Per-vault tokens

Fonts are open-licence placeholders, self-hosted. Confirm or replace in `DECISIONS.md` Q5.

### 2.1 Summary

| | Base Camp (landing) | Executive | Premium | Luxury | Elite |
|---|---|---|---|---|---|
| Altitude cue | Valley, approach | Foothills | Alpine ridge | High glacier | Summit |
| Display face | Fraunces | Archivo (condensed width) | Fraunces (high optical size) | Cormorant Garamond Light | Cormorant Garamond Light Italic |
| Text face | Inter | Inter | Inter | Inter | IBM Plex Mono |
| Data face | IBM Plex Mono | IBM Plex Mono | IBM Plex Mono | Inter small caps | IBM Plex Mono |
| Display treatment | Sentence case, 600, −0.02em | Uppercase, 700, +0.04em, tight leading 0.9 | Sentence case, 400, −0.01em | Sentence case, 300, 0, very large | Lowercase italic, 300, shown only on reveal |
| `--display-size` | `clamp(2.5rem, 7vw, 6rem)` | `clamp(2rem, 5vw, 4rem)` | `clamp(2.5rem, 6vw, 5rem)` | `clamp(3.5rem, 11vw, 10rem)` | `clamp(3rem, 9vw, 8rem)` |
| `--type-ratio` | 1.25 | 1.2 | 1.25 | 1.618 | 1.5 |
| `--label-tracking` | 0.16em | 0.12em | 0.18em | 0.3em | 0.24em |
| `--border-hair` | 1px | 1px | 1px | 1px | 0.5px |
| `--border-rule` | 1px | 2px | 1px | 1px | 0.5px |
| `--border-frame` | 1px | 2px | 1px doubled, 6px offset | 1px, set far from content | 3px (unlock track only) |
| `--radius` | 0 | 0 | 2px | 0 | 0 |
| `--space-unit` | 4px | 4px | 4px | 4px | 4px |
| `--grid-cols` | 12 | 12, strict | 12, with offset rows | 12, content uses 5–7 | 1 |
| `--gutter` | 24px | 24px | 32px | 64px | 0 |
| `--rhythm-stack` | 24px | 16px | 32px | 64px | 96px |
| `--rhythm-section` | 12vh | 8vh | 16vh | 28vh | 40vh |
| `--frame-inset` | 24px | 0 | 24px | `clamp(32px, 8vw, 160px)` | `clamp(24px, 12vw, 240px)` |
| `--dur-swift` | 180ms | 140ms | 240ms | 400ms | 600ms |
| `--dur-base` | 320ms | 200ms | 480ms | 900ms | 1200ms |
| `--dur-slow` | 600ms | 280ms | 720ms | 1400ms | 1800ms |
| `--dur-reveal` | 800ms | 320ms | 900ms | 1600ms | 2400ms |
| `--dur-threshold` | — | 200ms | 450ms | 800ms | 1100ms |
| `--ease-standard` | `cubic-bezier(.2,.8,.2,1)` | `cubic-bezier(.2,0,0,1)` | `cubic-bezier(.22,1,.36,1)` | `cubic-bezier(.16,1,.3,1)` | `cubic-bezier(.7,0,.2,1)` |
| `--stagger` | 60ms | 30ms | 80ms | 160ms | 400ms |
| `--inertia` (0–1, 1 = none) | 0.2 | 1 | 0.14 | 0.06 | 0.1 |
| Texture | Fine grain | Contour lines, wide spacing | Grain + fog depth layers | Stone grain + deep vignette | None until unlocked; then faint frost |
| `--depth-blur` | 0 | 0 | 6px | 0 | 12px (sealed plates only) |

### 2.2 Motion signatures

| Vault | Signature | Never |
|---|---|---|
| Executive | Cuts and short linear slides on one axis. Elements snap to the grid. No blur, no scale | Overshoot, parallax |
| Premium | Layers move at different rates on scroll (2–3 depth planes). Cross-dissolve between view modes. Slight focus pull (`--depth-blur`) on background layers | Hard cuts |
| Luxury | Long ease-out with pointer lag (`--inertia`). One element moves at a time. Large empty holds | Stagger of many items, fast hover effects |
| Elite | Stillness, then one decisive reveal. Long delay before anything responds. Mask and clip-path uncover content | Looping or ambient animation, pulse, spin |

All durations collapse under reduced motion (`ARCHITECTURE.md` §8.4).

**Landing ("Base Camp") motion.** The landing carries the original set pieces and their original timings, now as tokens:

| Piece | Motion | Token |
|---|---|---|
| Hero film | Frames follow scroll with easing toward the target frame | `--inertia`, `--hero-runway` |
| Hero captions and lockup | Rise 24 px and fade, one at a time, driven by the scroll value | `--dur-slow`, `--ease-standard` |
| House banner name | Rise, slight skew and unblur on each change | `--dur-base` (0.45 s in the original), `--banner-interval` |
| Marquee | Linear loop, pauses on hover and focus | `--marquee-dur` |
| Rail | Spring physics, swing, collisions; hangers turn forward | Spring constants stay in the component; damping reads `--inertia` |
| Rail inspect | Garment lifts off the rail in an arc and settles; flies back on close | 680 ms in, 560 ms out, as tokens `--dur-reveal`, `--dur-slow` |
| Cloth archive | Cloth simulation with pointer wind; Index tiles stagger in | `--stagger` |
| Runway | Pinned depth queue, one look per scroll step, rolling number | GSAP reads `--dur-slow`, `--ease-standard` |
| Ascent plate | Emblem pulse once, bar fills | `--dur-threshold` |

Every one of these can be interrupted and has a still version under reduced motion.

### 2.3 Layout cadence

| Vault | Cadence |
|---|---|
| Executive | Strict 12-column grid, equal 4-column cards, visible ruled rows, specs in aligned tables. Dense |
| Premium | Alternating 7/5 and 5/7 rows, every second card offset vertically, overlapping layers, double frames |
| Luxury | One piece per viewport. Media on 7 columns, text on 4, one empty column. Very large section gaps. Horizontal drag strip between pieces |
| Elite | Single centred column. One object on screen at a time. Interface hidden until needed (controls appear on focus or pointer rest) |

### 2.4 How the original features change per vault

The same original feature must feel different in each vault. Differences come from tokens and from the vault's own route component, never from `if (tier === …)` in a shared component.

| Original feature | Executive | Premium | Luxury | Elite |
|---|---|---|---|---|
| Chamber tiles | Ruled row, condensed caps, 2 px rules | Offset cards, double frame | Four small-caps words, wide spacing | Hidden until pointer rest; hairlines |
| Product cards | Equal grid cells, sharp, table of specs | 4:5 editorial cards, alternate rows offset | Not cards: one framed piece per viewport | No cards: one object, name only after reveal |
| Photo treatment | Square crop, no zoom on hover | Slow zoom, depth blur on back layers | Still; moves only on drag | Covered until revealed by a rising mask |
| Piece view | Row expands in place | Front of the depth queue / centred row | The stage itself | The reveal |
| Add to bag | "Checkout now" + "Add to bag", always visible | "Add to bag" | "Reserve this piece", appears on rest | "Claim", appears on rest |
| Set piece from the original | — | Runway depth carousel (lookbook mode) | Cloth archive strip, 360 view, drag carousel, zoom | Progress bar, classified plates, simulator (demo) |
| Entrance (ascent) | 450 ms, linear slide | 800 ms, layered dissolve | 1,400 ms, long ease, one element | 1,800 ms, hold, then one reveal |

### 2.5 Distinctness test

For each pair of vaults, a greyscale screenshot with the wordmark hidden must be told apart by at least three of: display face, case, grid, border weight, spacing rhythm, texture. A recording of the same action (open a piece) must differ in duration and in what moves. Checked at the end of Phases 4, 5 and 6.

### 2.6 Textures

Defined in `styles/textures.css`, all CSS:

| Name | Build |
|---|---|
| `grain` | Inline SVG `feTurbulence` as `background-image`, opacity from `--texture-opacity` |
| `contour` | `repeating-radial-gradient` lines in `--line`; spacing widens with altitude |
| `fog` | Two stacked `linear-gradient` layers of `--surface` with `backdrop-filter: blur(var(--depth-blur))`, moved by scroll |
| `stone` | `grain` at larger scale plus `radial-gradient` vignette of `--scrim` |
| `frost` | Fine `grain` masked by a radial gradient from the top edge |

Textures use `color-mix()` over role tokens so they follow any palette.

---

## 3. Component inventory

Props marked `?` are optional. All components accept `className`.

### 3.1 Brand

| Component | Props | Notes |
|---|---|---|
| `SnowLeopardEmblem` | `size?: number \| string`, `title?: string` | Existing SVG. `aria-hidden` unless `title` is given |
| `Wordmark` | `as?: "h1" \| "span" \| "a"`, `withEmblem?: boolean`, `size?: "nav" \| "hero"` | "Roar & Ridge" in `--font-display` |

### 3.2 Shell

| Component | Props | Notes |
|---|---|---|
| `SiteHeader` | `links: NavLink[]`, `right?: ReactNode` | From `folio-fold-menu`. Wordmark centred. Six links; sliding Menu / Close label; accent disc on the open burger; links stagger in |
| `AnnouncementBar` | `items: Announcement[]`, `intervalMs?: number`, `coordinates?: string`, `action?: { label: string; href: string }` | Original coordinates chip and "Enter vaults" button; rise entrance per notice. Pause control; stops on hover/focus and reduced motion |
| `ChamberTiles` | `vaults: Vault[]`, `current?: TierId`, `unlockStatus: UnlockStatus`, `facts?: boolean`, `orientation?: "horizontal" \| "vertical"` | The original "Ascend the Chambers" selector: four tiles numbered 01–04 with name, altitude and price band. Links, not buttons. `facts` adds the four-fact banner (Chamber, Elevation, Access, Atmosphere). The landing's `#vaults` section and the navigation between vaults. Elite shows a lock mark and the compact unlock bar |
| `BagButton` | `count: number`, `href?: string`, `onOpen?: () => void` | Link to `/bag`; a plain click opens `BagDrawer` instead. Never adds an item |
| `BagDrawer` | `open: boolean`, `onClose: () => void` | Native `<dialog>` from the right edge. Lines (photo, house, name, size, price), remove, total, "Checkout", "View bag". Drag to dismiss on touch. Reads `BagProvider` |

### 3.3 Catalog

| Component | Props | Notes |
|---|---|---|
| `CatalogStream` | `entries: CatalogEntry[]`, `category?: Category`, `onCategoryChange?`, `hasMore?: boolean`, `onLoadMore?` | Lays cards out by `card.rhythm`. Filter state lives in `?category=` |
| `GarmentCard` | `product: ProductSummary`, `rhythm: "oversized" \| "technical" \| "editorial"`, `origin: "catalog" \| "teaser" \| "vault"` | Wraps `VaultLink`. As in the original: photo with overlay name and price, edition chip, vault chip, house and altitude, summary, three-spec strip, footer "Enter {vault}" with an arrow; hover lift and slow zoom. No bag action |
| `SealedCard` | `entry: SealedProduct` | Same footprint as `GarmentCard`. Shows edition and a lock mark only. Links to `/vault/elite?piece=<id>`. Replaced by the real card once Elite is unlocked |

### 3.4 Transition

| Component | Props | Notes |
|---|---|---|
| `VaultLink` | `entry: CatalogEntry`, `origin`, `children`, `mediaRef?: RefObject<HTMLElement>` | Renders `<a>`. Calls `routeToVault` on plain activation |
| `VaultThreshold` | `vault: Vault`, `pieceName?: string`, `mode: "full" \| "short" \| "static"`, `onDone?: () => void` | Entry plate |
| `routeToVault` (function) | `{ entry, originEl?, origin, navigate }` → `Promise<void>` | In `transition-director.ts` |

### 3.5 Media

| Component | Props | Notes |
|---|---|---|
| `Media` | `image?: MediaImage`, `sizes: string`, `priority?: boolean`, `placeholderLabel?: string`, `ratio?: string` | `<picture>` with AVIF and WebP `srcset`; the placeholder plate only when the image is absent or fails |
| `FrameSequence` | `basePath: string`, `count: number`, `step?: number`, `ext?: string`, `progress: number \| RefObject<number>`, `poster?: string`, `fit?: "cover" \| "contain"` | Canvas player from `hero-scroll-frames`. Progress is supplied by the parent (scroll or drag) |
| `Spin360` | `spin?: SpinMedia`, `fallback: MediaImage`, `label: string`, `initialFrame?: number` | Drag + arrow keys + the original 0–360 slider. `role="slider"`. With `spin`: real frames. Without: the original perspective turn of `fallback` |
| `ZoomViewer` | `image: MediaImage`, `open: boolean`, `onClose: () => void`, `maxScale?: number` | Native `<dialog>`. Wheel/pinch zoom, drag pan, `+`/`-`/`0` keys |
| `DragCarousel` | `items: T[]`, `renderItem: (item: T, i: number) => ReactNode`, `index: number`, `onIndexChange: (i: number) => void`, `label: string` | Pointer drag with `--inertia`, snap, arrow keys, prev/next buttons |

### 3.6 Product

| Component | Props | Notes |
|---|---|---|
| `Price` | `money: Money`, `locale?: string` | `Intl.NumberFormat`. No hardcoded currency symbol |
| `EditionMark` | `edition: Product["edition"]` | "001 / 120", "1 of 1" |
| `SpecTable` | `specs: { label: string; value: string }[]`, `layout?: "table" \| "inline"` | `<dl>` |
| `SizeSelect` | `variants: Product["variants"]`, `value?: string`, `onChange: (variantId: string) => void` | Radio group; out-of-stock disabled with text |
| `AcquireButton` | `product: Product`, `variantId?: string`, `mode: "express" \| "bag"`, `label?: string` | The only component that touches the bag. Exists only inside vaults |

### 3.7 Unlock

| Component | Props | Notes |
|---|---|---|
| `UnlockProgress` | See `ELITE_UNLOCK_SPEC.md` §2 | Self-contained |
| `EliteGate` | `children: ReactNode`, `sealedPiece?: SealedProduct` | Reads `UnlockProvider`; renders the gate or `children` |
| `DemoPanel` | none | The original simulator, extended. Rendered only when demo mode is on (`?demo=1`). `ELITE_UNLOCK_SPEC.md` §10 |

### 3.8 Route-level

| Component | Props | Notes |
|---|---|---|
| `VaultLayout` | `vault: Vault`, `children` | Sets `data-vault`, mounts `VaultThreshold`, `ChamberTiles`, focus and announcement |
| `Hero` | `finale: ProductSummary` | Wordmark + emblem lockup, full leopard film in `FrameSequence`, mountain layer, the four original captions, "The Stripe" finale with its `VaultLink` button, skip link |
| `HouseBanner` | `houses: House[]`, `activeHouse?: RefObject<string \| null>` | Original "Featured house" / "On the hanger" band with the cycling house name, and the marquee under it. Each marquee name is a `VaultLink` |
| `Teaser` | `products: ProductSummary[]`, `onActiveChange?` | The hanging rail (`ClothingRail`) with house and price tags, the restored CTA ("Enter the vault with {piece}") and `RailInspect` |
| `RailInspect` | `item: RailGarment`, `index`, `total`, `source: () => DOMRect \| null`, `onClose`, `onEnterVault` | Original inspect view on `<dialog>`: lift from the rail, front/back turn by drag and buttons, counter, details. One action: enter the vault. No bag action |
| `Lookbook` | `looks: RunwayLook[]`, `index?: number`, `onIndexChange?`, `chrome?: boolean`, `cartCount?`, `onShopLook?`, `onNavigate?` | `components/showcase/`. The original runway depth carousel. `chrome` (default true) keeps its header strip for the landing; Premium passes `false`. Tokens only |
| `ClothGallery` | `works: ClothWork[]`, `height?`, `autoPlay?`, `defaultView?: "gallery" \| "index"`, `index?`, `onIndexChange?`, `hrefFor?: (work) => string` | `components/showcase/`. The original cloth archive with its Index grid. Lazy three.js; plain images without WebGL. Landing `#archive` and the Luxury piece strip |

---

## 4. Rules

1. No colour values outside `palette.css`.
2. No vault-specific branching inside shared components (`if (tier === "luxury")`). Differences come from tokens or from the vault's own route component.
3. A new visual value means a new token, added to every vault file.
4. Icons carry text or `aria-label`. State is never colour-only.
5. Text below 12 px is not allowed.
6. A component from the original build is never dropped. If it does not fit a vault's cadence, restyle it through tokens or wrap it in the vault's route component.
