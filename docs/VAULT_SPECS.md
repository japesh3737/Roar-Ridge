# Roar & Ridge — Vault Specifications

One section per vault. Tokens: `DESIGN_SYSTEM.md` §2. Components: `DESIGN_SYSTEM.md` §3. Transition into a vault: `ARCHITECTURE.md` §8.

---

## 0. Shared rules

**URL.** `/vault/<tier>` shows the vault. `/vault/<tier>?piece=<id>` shows it with one piece focused. There is no separate product page.

**Shell.** Every vault renders inside `VaultLayout`, which provides:

- `data-vault="<tier>"` on the root (binds tokens).
- `VaultThreshold` on entry.
- `AscentNav` — the four altitude stops. This is how a visitor moves between vaults and back to the landing page.
- Focus to `<h1>` and a live-region announcement on entry.
- `<title>` and meta for the route.

**Piece focus.** "Focused" is the state where one piece has the stage: full media, specs, size selection, acquire action. How focus looks differs per vault (below). Changing the focused piece updates `?piece=` with `replace` navigation inside the same vault, so Back leaves the vault instead of stepping through pieces.

**Acquire.** `AcquireButton` exists only inside vaults. A size must be chosen when the piece has more than one variant.

**Shared edge cases**

| Case | Behaviour |
|---|---|
| `?piece=` unknown | Show the vault unfocused and a one-line notice: "That piece is no longer listed." |
| `?piece=` belongs to another tier | Redirect to the correct vault, keep `?piece=` |
| Vault has no products | Vault shell with a single statement plate: "Nothing at this altitude yet." No empty grid |
| Variant out of stock | Size disabled with the text "Unavailable". All out → acquire replaced by "Allocated" |
| Product has no image | `Media` placeholder plate |
| Data fails to load | Route error element with retry. Shell and `AscentNav` stay usable |
| Reduced motion | Static threshold, no parallax, no inertia, no auto-play |
| Narrow viewport (< 640 px) | Single column in every vault. Vault-specific notes below |
| Direct load or reload | Threshold in short form; scroll position restored by the router |

---

## 1. Executive Vault — 2,400 m, Foothills

**Brief:** structured, authoritative, sharp geometric lines, crisp editorial layout. Open access. Swift card transitions, transparent specifications, direct checkout.

### Layout

- Strict 12-column grid, visible horizontal rules between rows.
- Header band: vault name (uppercase condensed), elevation, piece count.
- Product grid: 3 cards per row at ≥ 1024 px, 2 at ≥ 640 px, 1 below.
- Focused piece: the card's row expands in place into a full-width panel (media 6 columns, specs 6 columns). Other rows shift down. No overlay, no navigation.

### Interactions

| Interaction | Detail |
|---|---|
| Select a card | Row expands in `--dur-base` (200 ms), linear slide, no fade. `?piece=` updates |
| Select another card | Previous panel collapses as the new one expands; one motion |
| Specifications | Always fully visible in the panel as an aligned table. Nothing behind tabs or accordions |
| Size | Radio group inline |
| **Checkout now** | `AcquireButton mode="express"`: adds the variant and goes straight to `/bag?express=1`, which starts checkout |
| Add to bag | Secondary action, same row |
| Keyboard | Arrow keys move between cards in grid order; Enter expands; Esc collapses |

### Components

`VaultLayout`, `GarmentCard` (origin `vault`), `Media`, `SpecTable layout="table"`, `SizeSelect`, `Price`, `EditionMark`, `AcquireButton`.

### Edge cases

- Arriving with `?piece=`: that row is already expanded and scrolled into view; no expand animation.
- Expanded panel taller than the viewport: page scrolls; the acquire row is sticky at the bottom on narrow screens.
- Express checkout with no size chosen: focus moves to the size group with an inline message. No disabled button without explanation.
- More than 24 pieces: paginate with a "Next row set" link (`?page=`), not infinite scroll. The grid stays countable.

---

## 2. Premium Vault — 4,100 m, Alpine Ridge

**Brief:** heightened dimensional depth, layered scroll pacing, refined editorial cards. Open access. Dynamic view toggle: editorial lookbook mode vs technical material breakdown.

### Layout

- Two view modes over the same product set, chosen by `?view=lookbook` (default) or `?view=technical`.
- **Lookbook:** the depth-queued runway from `runway-lookbook.tsx`. Pieces stand in receding planes; scroll advances the queue; the front piece is the focused piece.
- **Technical:** alternating 7/5 and 5/7 rows. Each row: detail image with a doubled frame, materials list, spec table, edition and remaining count.
- Background: two or three fog layers moving at different scroll rates.

### Interactions

| Interaction | Detail |
|---|---|
| View toggle | Segmented control (`role="radiogroup"`). Cross-dissolve in `--dur-base` (480 ms); the focused piece stays focused and its media holds position during the switch |
| Scroll (lookbook) | Advances one piece per scroll step with layered parallax; `?piece=` follows the front piece |
| Scroll (technical) | Rows reveal with offset stagger |
| Select a piece | Brings it to the front (lookbook) or scrolls its row to centre (technical) |
| Acquire | `AcquireButton mode="bag"`, label "Add to bag" |
| Keyboard | Up/Down or PageUp/PageDown step the lookbook queue; toggle reachable before the content in tab order |

### Components

`VaultLayout`, `Lookbook`, `Media`, `SpecTable`, `EditionMark`, `SizeSelect`, `AcquireButton`, view toggle (local to `PremiumVault`).

### Edge cases

- Piece has no `lookbook` image: lookbook uses its `product` image. No `detail` image: technical uses `product`.
- Piece has no `materials`: technical row omits the list, keeps specs.
- Only one piece: lookbook shows it without a queue and without scroll-jacking.
- Invalid `?view=` value: treated as `lookbook`.
- Reduced motion: lookbook becomes a plain vertical list of the same pieces; toggle switches instantly.
- Narrow viewport: lookbook uses the component's existing narrow slots; technical rows stack image over text; side rail hidden.
- Limited run sold through: edition shows "120 / 120 allocated"; acquire replaced by "Allocated".

---

## 3. Luxury Vault — 5,800 m, High Glacier

**Brief:** dramatic framing, wide negative space, slow-inertia physics, gallery aesthetic. Direct access via tiered garments. Fullscreen zoom, 360-degree inspection, slow-drag carousels.

### Layout

- One piece per viewport. Media on 7 columns, text on 4, one column empty. Frame inset up to 160 px.
- Text is minimal: line, name in very large light serif, one sentence, edition, price.
- Below the stage: a horizontal drag strip of the vault's pieces (`ClothCarousel` when WebGL is available, `DragCarousel` otherwise).
- Specs sit under the stage after a long gap, not beside the media.

### Interactions

| Interaction | Detail |
|---|---|
| Drag carousel | Pointer drag with heavy lag (`--inertia: 0.06`), snaps to a piece, updates `?piece=`. The stage cross-fades over `--dur-slow` (1,400 ms). Wheel and trackpad horizontal scroll also drive it |
| 360 inspection | `Spin360` on the stage when `media.spin` exists. Horizontal drag rotates with inertia. A small "Rotate" hint appears once, then never again in the session |
| Fullscreen zoom | "Inspect" opens `ZoomViewer` in a `<dialog>`: starts fit-to-screen, wheel/pinch to 4×, drag to pan with inertia, Esc closes and returns focus |
| Acquire | `AcquireButton mode="bag"`, label "Reserve this piece". Appears after the visitor stops scrolling for a moment or focuses it; always reachable by keyboard |
| Keyboard | Left/Right change piece; on `Spin360` they rotate one frame; `+`/`-`/`0` in zoom |

### Components

`VaultLayout`, `ClothCarousel` (lazy), `DragCarousel`, `Spin360`, `ZoomViewer`, `Media`, `SpecTable layout="inline"`, `EditionMark`, `Price`, `SizeSelect`, `AcquireButton`.

### Edge cases

- **No spin data:** the 360 control is not rendered. The stage shows the still image. Never simulate a spin.
- **WebGL unavailable, context lost, or three.js chunk fails:** `DragCarousel` renders the same items as plain images. This is also the reduced-motion and `saveData` path.
- Spin frames still loading: stage shows the first frame; rotation unlocks when at least every 4th frame has loaded.
- Zoom image is smaller than 2× the viewport: cap zoom at the image's natural size; hide zoom when below 1.2×.
- Drag vs vertical scroll on touch: `touch-action: pan-y` on the strip; horizontal intent after 8 px locks the gesture.
- Drag vs spin on the same stage: spin owns drags that start on the media; the strip owns drags that start on the strip.
- One piece only: no strip.
- "Direct access via tiered garments" is read as: reachable by URL and `AscentNav` like the other open vaults (`DECISIONS.md` Q3).
- Narrow viewport: media full width, text below, frame inset 24 px; strip items at 70 % width.

---

## 4. Elite Vault — 8,848 m, Summit

**Brief:** deepest exclusivity, high-tension reveals, bespoke interface. Gated by a progress-bar unlock. Sensory restraint, concealed interfaces, high-impact reveals.

Unlock behaviour, states and API: `ELITE_UNLOCK_SPEC.md`. This section covers the vault around it.

### Layout

- Single centred column. One object on screen at a time.
- **Gate (locked or unlocking):** emblem, the word "Summit", `UnlockProgress`, one line of guidance. Nothing else. No product names, prices or images.
- **Vault (unlocked):** pieces one per viewport, revealed in sequence. Mono micro-labels; the piece name in large light italic appears only when its reveal completes.
- Controls (size, claim, `AscentNav`) are hidden until pointer rest of 600 ms, any key press, or focus. They are always in the tab order.

### Interactions

| Interaction | Detail |
|---|---|
| Arrive locked | From an Elite card, nav or URL. Ascent ends at the gate. Progress bar fills from 0 to the current value once |
| Arrive locked with `?piece=` | Gate also shows a sealed plate: edition label only ("Archive · 1 of 1") |
| Reach 100 % | `unlocking` sequence plays (spec §3), then the gate offers "Enter the summit" |
| Enter | Gate withdraws upward; first piece is uncovered by a rising mask over `--dur-reveal` (2,400 ms) |
| Move between pieces | Scroll snaps one piece per viewport; each reveal plays once per session |
| Claim | `AcquireButton mode="bag"`, label "Claim". Quantity fixed at 1 |
| Return visit, already unlocked | No gate, no unlocking sequence. Short threshold, then the vault |

### Components

`VaultLayout`, `EliteGate`, `UnlockProgress`, `Media`, `EditionMark`, `Price`, `SpecTable layout="inline"`, `SizeSelect`, `AcquireButton`.

### Edge cases

- **Data concealment:** locked visitors receive `SealedProduct` only. Elite fixtures are imported only by the Elite chunk and only after status is `unlocked`. Sealed content is not in the DOM; no blur-over-real-content.
- **Elite pieces in the open catalog:** rendered as `SealedCard` (edition and lock mark). Clicking routes to the gate. Confirm they should appear at all: `DECISIONS.md` Q4.
- Unlock state fails to load: gate shows the bar at 0 % in the `locked` state with "Clearance unavailable. Try again." and a retry. Never fail open.
- Unlock source reports a lower percent after unlock: stay unlocked for the session when `sticky` is true; re-gate on next load when the source says so (`ELITE_UNLOCK_SPEC.md` §5).
- Unlock completes in another tab: this tab updates through the source subscription and plays the sequence if the gate is on screen.
- A 1-of-1 is claimed by someone else while viewed: piece stays visible with "Claimed"; acquire removed.
- All pieces claimed: vault opens to a single plate, "The archive is resting."
- Reduced motion: gate bar renders at its value with no fill animation; unlocking is a text and icon change; reveals are cross-fades.
- Narrow viewport: same single column; milestones collapse to ticks with the nearest label only.
- `/vault/elite` is `noindex` and absent from `sitemap.xml`.
