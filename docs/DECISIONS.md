# Roar & Ridge — Decisions, Assumptions and Open Questions

Nothing here blocks phase 1. Each question lists the assumption the plan uses until you answer.

---

## 1. Questions you must confirm

| # | Question | Assumed until answered | Blocks |
|---|---|---|---|
| Q1 | **Tier price thresholds and currency.** What are the real boundaries? Is tier decided on one base currency? | USD; Executive < $350 ≤ Premium < $1,000 ≤ Luxury < $5,000 ≤ Elite (values from the current build). Config: `src/config/tiers.json` | Launch only |
| Q2 | **Elite unlock rule.** Spend, loyalty tier, drop tokens, or a mix? Is it per customer account? Is an unlock permanent? | All three, weighted 60/20/20, placeholder targets; progress stored in the browser; permanent (`sticky: true`). A real per-customer rule needs accounts and a backend, which the brief does not mention | Launch only |
| Q3 | **Luxury "Direct Access via Tiered Garments" and Premium "Elevated Routing".** Can a visitor open these vaults from navigation or a URL, or only by clicking a garment of that tier? | Both are open by URL and by the ascent navigation, like Executive | Phase 3 nav |
| Q4 | **Elite pieces in the open catalog.** Should they appear at all? If yes, how much is shown? | They appear as sealed cards: edition label and lock mark, no name, price or image. Clicking leads to the gate | Phase 2 |
| Q5 | **Typefaces.** Do you have licensed brand fonts? | Open-licence placeholders, self-hosted: Fraunces, Archivo, Cormorant Garamond, Inter, IBM Plex Mono | Phase 2 |
| Q6 | **Hero teaser.** Keep the hanging-rail component (illustrated garments) as the "curated teaser", or replace it with photographic cards? | Keep the rail, with its front/back detail view removed; each hanger routes to its vault | Phase 2 |
| Q7 | **Checkout per vault.** The brief gives "direct checkout" to Executive only. What do the others do? | Executive: "Checkout now" skips bag review. Premium/Luxury/Elite: add to bag; labels "Add to bag" / "Reserve this piece" / "Claim". Checkout itself is a stub | Phase 3 |
| Q8 | **Hero footage.** The sequence is a snow leopard and a model on a studio backdrop. There is no Himalayan landscape. Is new mountain footage coming? | Keep the footage; add the mountain as a CSS ridge-line layer and textures | Phase 2 |
| Q9 | **SEO depth.** Is organic search a launch requirement? | No. Client-rendered SPA with per-route meta. Prerendering is a follow-up, not in the six phases | Phase 6 |
| Q10 | **Real product media.** Who supplies photography and 360 spin sets, and in what format? | Interim (2026-12-14, user request): free-licence Unsplash photos, self-hosted under `public/media/`, credits in `public/media/CREDITS.md`. Replace with brand photography when supplied. Missing images still render the placeholder plate. Spin sets: one generated set for testing, 36 frames | Phase 4 |
| Q11 | **Analytics vendor and consent.** Which tool, and which regions' consent rules apply? | Vendor-neutral `dataLayer` events, no vendor script, no consent banner | Phase 6 |
| Q12 | **Hosting.** Which host and domain? | Any static host with SPA fallback; GitHub Actions for CI | Phase 6 |
| Q13 | **Git.** The folder is not a repository. OK to `git init` at `r f/` in phase 1? | Yes, after asking once at the start of phase 1 | Phase 1 |
| Q14 | **Port 8000.** A Python `http.server` is also listening on port 8000 (IPv4) and serves a listing of the repo folder. Is it needed? | No. Stop it; Vite takes the port with `strictPort` | Phase 1 |

---

## 2. Assumptions made

**Scope**

- The app stays in `wardrobe/`. The folder is not renamed.
- Front end only. Bag and checkout are mock stubs behind an interface.
- English, one currency, one region. No accounts, search, wishlist or reviews; the brief names none of them.
- Sound design ("optional" in the brief) is out of scope.
- A manual "reduce motion" switch in the UI is out of scope; the OS setting is honoured.

**Product model**

- Every piece is Roar & Ridge. The existing `brand` field becomes `line`, a placeholder house line.
- Tier comes from price, with an optional per-piece override so a low-priced archive piece can be Elite.
- Prices are integers in minor units.
- "Never a product page" means: no standalone product route. A piece's detail is the *focused* state inside its vault (`/vault/<tier>?piece=<id>`).
- `/piece/<id>` exists only as a stable share link that redirects.

**Experience**

- Vaults are separate routes with their own tokens, not sections of one page.
- Movement between vaults uses a four-stop "ascent" navigation.
- The unlocking sequence plays once per visitor. Return visits go straight in.
- Elite content is absent from the page while locked, not blurred.
- The landing page shows hero, teaser and catalog only. The cloth gallery and runway move into Luxury and Premium.

**Technical**

- Stack stays Vite + React + TypeScript + Tailwind + GSAP. Added: React Router, Vitest.
- View Transitions API drives page transitions. Browsers without it get plain navigation plus the vault threshold animation.
- Placeholder colours are greyscale in one file. A designer replaces that file.

---

## 3. Contradictions and gaps in the brief

| # | Issue | Resolution used |
|---|---|---|
| B1 | "Rather than opening a standard product detail page" vs Executive's "transparent product specifications, and direct checkout pathways". Specs and buying need somewhere to live | Focused-piece state inside the vault |
| B2 | Routing is "pricing-based", but Elite is defined by rarity ("1-of-1", "prototypes"), not price | `tierOverride` on the product |
| B3 | "Routes the user … into the Vault environment housing that specific **category** of garment" uses "category" for what is elsewhere "price tier". Categories (hoodies, outerwear…) cut across tiers | Tier decides the vault; category is only a catalog filter |
| B4 | Smart routing applies "anywhere in the open catalog", and Elite is gated. Whether Elite pieces are in the open catalog is not stated | Q4 |
| B5 | Unlock thresholds are "deferred", yet a per-customer progress value implies accounts, sign-in and a backend. None is in the brief | Q2; source interface in `ELITE_UNLOCK_SPEC.md` §7 |
| B6 | Bar states: "locked (0–99%)", "unlocking", "unlocked". Not stated: what triggers unlocking, whether it replays, whether access can be lost | State machine in `ELITE_UNLOCK_SPEC.md` §6 |
| B7 | Gating terms "Open Access / Elevated Routing" (Premium) and "Direct Access via Tiered Garments" (Luxury) are undefined | Q3 |
| B8 | No price thresholds, no currency. With several currencies a piece could change vault by region | Q1; tier resolved on one base currency |
| B9 | "Concealed interfaces" (Elite) and "slow-drag" (Luxury) conflict with accessibility unless every control is also reachable by keyboard and never hidden from assistive technology | `ARCHITECTURE.md` §13, `VAULT_SPECS.md` |
| B10 | "No prescribed palette" still needs some colours to render, and contrast must pass | Semantic roles with greyscale placeholders; contrast check in phase 6 |
| B11 | No mobile or touch guidance, though 360 inspection, zoom and drag are touch-sensitive | Narrow-viewport notes per vault in `VAULT_SPECS.md` |
| B12 | Bag, checkout, stock, sizes, sold-out 1-of-1s, returns and legal pages are not mentioned | Minimal bag stub; size and stock fields in the model; rest out of scope |
| B13 | Section 4 asks for "wireframes and interaction prototypes". Those are design deliverables, not code | The transition system in `ARCHITECTURE.md` §8 serves as the working prototype |
| B14 | 360 inspection and fullscreen zoom need capture assets (spin sets, high-resolution masters). No asset source is named | Q10 |

---

## 4. Contradictions and gaps in the current build

Full list with file references: `ARCHITECTURE.md` §1.4. The ones that change the plan most:

1. Bag actions on the landing page skip vault routing (rail CTA, header bag button, runway "Shop the look"); the rail's inspect view is a product page.
2. Vaults are tabs in one section with one shared look, no URLs.
3. Elite gating is a public slider; Elite data is visible in the catalog and shipped to every visitor.
4. About 170 hardcoded colours; tiers distinguished by colour.
5. Nine third-party brands in data and copy.
6. Hero takes nine viewport heights and up to 34 MB before the catalog; no wordmark, no mountains.
7. Named fonts never load.
8. Luxury 360 and drag carousel are simulated.
9. Two servers on port 8000.

---

## 5. Decision log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-14 | Keep Vite + React; do not migrate to Next.js/Astro | Client-driven experience; migration cost outweighs SEO gain at this stage |
| 2026-12-14 | Vaults are routes; piece focus is a query parameter | Deep links, Back button, code splitting, no product page |
| 2026-12-14 | View Transitions API for the ascent | Shared-element continuity and reduced-motion fallback from the platform; no new library |
| 2026-12-14 | React Router 8 + React's `<ViewTransition>` instead of React Router 7's `viewTransition` option | The option is deprecated since React Router 8.5.0; React 19.3.1 is installed. Cost: Back/Forward do not animate |
| 2026-12-14 | Phase 1: catalog and vault cards show blank plates; archive gallery and runway leave the landing page early | Remote images removed before placeholder plates exist (Phase 2). Component files kept for Phase 4 |
| 2026-12-14 | Phase 1: Elite threshold simulator kept, DEV builds only | Dev panel arrives in Phase 5; until then this is the only way to view unlocked Elite |
| 2026-12-14 | UI reads `product.tier`; only the API layer runs the tier engine | Sealed pieces have no client-side price |
| 2026-12-14 | One palette file; Tailwind default colours removed | Makes "no fixed palette" enforceable |
| 2026-12-14 | No state library, no MSW, no SCSS | Not needed at this size |
| 2026-12-14 | Phase 2: interim product and landscape photos from Unsplash (Unsplash License), self-hosted at 480/960/1600 px (landscape 960/1600/2400) | User asked for real images now; no remote host. Several are rough matches (see `public/media/CREDITS.md`) |
| 2026-12-14 | Phase 2: minimal `VaultLink` (an `<a href>`; plain click shows the legacy overlay, then navigates; modified clicks act as links). Phase 3 swaps in `routeToVault` | Cards had to be links before the director exists |
| 2026-12-14 | Phase 2: mock `getCatalog` returns `SealedProduct` for Elite pieces now; `getVaultProducts("elite")` stays open until Phase 5 | Acceptance needs sealed cards; the mock unlock is always locked |
| 2026-12-14 | Phase 2: hero frames beyond the poster load on the first scroll, not after first paint | Keeps the landing under 1.5 MB before interaction (measured 373 KB desktop, 285 KB mobile) |
| 2026-12-14 | Phase 2: rail migrated to tokens (not allowlisted). Palette gains `--p-light`, `--p-shadow`, `--p-wood`, `--p-chrome` for illustrated light and materials, bound to roles `--shade-light`, `--shade-dark`, `--material-wood`, `--material-chrome` | Allowlist holds only vault-phase files; no later phase migrates the rail |
| 2026-12-14 | Phase 2: `[data-tone="night"]` re-binds roles to dark ramp steps for the announcement bar, hero stage and sealed plates | Dark bands on the light landing without colour literals |
