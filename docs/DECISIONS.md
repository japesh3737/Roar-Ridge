# Roar & Ridge — Decisions, Assumptions and Open Questions

Each question lists the assumption the plan uses until you answer.

**Standing rule (2026-12-14, owner).** Never remove, hide or downgrade an existing feature, section, animation or asset. Everything in the original build (`8376c0e`) is kept and enhanced. Where a feature conflicts with the brief it is adapted, for example by routing it into a vault. Anything that seems to need removal is asked about first. Section 6 lists the earlier decisions this rule reverses. The full feature list is `FEATURE_INVENTORY.md`.

---

## 1. Questions you must confirm

| # | Question | Assumed until answered | Blocks |
|---|---|---|---|
| Q1 | **Tier price thresholds and currency.** What are the real boundaries? Is tier decided on one base currency? | USD; Executive < $350 ≤ Premium < $1,000 ≤ Luxury < $5,000 ≤ Elite (values from the current build). Config: `src/config/tiers.json` | Launch only |
| Q2 | **Elite unlock rule.** Spend, loyalty tier, drop tokens, or a mix? Is it per customer account? Is an unlock permanent? | All three, weighted 60/20/20, placeholder targets; progress stored in the browser; permanent (`sticky: true`). A real per-customer rule needs accounts and a backend, which the brief does not mention | Launch only |
| Q3 | **Luxury "Direct Access via Tiered Garments" and Premium "Elevated Routing".** Can a visitor open these vaults from navigation or a URL, or only by clicking a garment of that tier? | Both are open by URL and by the ascent navigation, like Executive | Phase 3 nav |
| Q4 | **Elite pieces in the open catalog.** Should they appear at all? If yes, how much is shown? | They appear as sealed cards: edition label and lock mark, no name, price or image. Clicking leads to the gate | Phase 2 |
| Q5 | **Typefaces.** Do you have licensed brand fonts? | Open-licence placeholders, self-hosted: Fraunces, Archivo, Cormorant Garamond, Inter, IBM Plex Mono | Phase 2 |
| Q6 | **Hero teaser.** Keep the hanging-rail component (illustrated garments) as the "curated teaser", or replace it with photographic cards? | **Answered 2026-12-14:** keep the rail **and** its front/back inspect view. The inspect view's action routes into the piece's vault (§6 R2) | Phase 2 |
| Q7 | **Checkout per vault.** The brief gives "direct checkout" to Executive only. What do the others do? | Executive: "Checkout now" skips bag review. Premium/Luxury/Elite: add to bag; labels "Add to bag" / "Reserve this piece" / "Claim". Checkout itself is a stub | Phase 3 |
| Q8 | **Hero footage.** The sequence is a snow leopard and a model on a studio backdrop. There is no Himalayan landscape. Is new mountain footage coming? | **Answered 2026-12-14:** keep the scroll-driven leopard film in full; add wordmark, emblem and a Himalayan layer (photo plus ridge line); cut the weight by re-encoding (§6 R6) | Phase 3 |
| Q9 | **SEO depth.** Is organic search a launch requirement? | No. Client-rendered SPA with per-route meta. Prerendering is a follow-up, not in the six phases | Phase 6 |
| Q10 | **Real product media.** Who supplies photography and 360 spin sets, and in what format? | Interim (2026-12-14, user request): free-licence Unsplash photos, self-hosted under `public/assets/` (was `public/media/`), credits in `public/assets/CREDITS.md`. Replace with brand photography when supplied. **Updated 2026-12-14:** every piece shows a real image; the ten photos the original build used are stored locally too; all are listed as TEMPORARY in `ASSETS_TODO.md` (§6 R3). The placeholder plate remains only as the failure state for an image that does not load. Spin sets: one generated set for testing, 36 frames | Phase 4 |
| Q11 | **Analytics vendor and consent.** Which tool, and which regions' consent rules apply? | Vendor-neutral `dataLayer` events, no vendor script, no consent banner | Phase 6 |
| Q12 | **Hosting.** Which host and domain? | Any static host with SPA fallback; GitHub Actions for CI | Phase 6 |
| Q13 | **Git.** The folder is not a repository. OK to `git init` at `r f/` in phase 1? | Yes, after asking once at the start of phase 1 | Phase 1 |
| Q15 | **"The drop collage."** No component in the original build has that name | Taken to be the archive gallery's Index grid (`FEATURE_INVENTORY.md` row 32) | Phase 2 |
| Q16 | **Runway Login, Search, Wishlist.** Visible in the original, wired to nothing | Kept. Search opens the catalog filter; Login and Wishlist show a "coming soon" note | Phase 2 |
| Q17 | **Fictional house names.** Nine invented names replace the nine third-party brands (`FEATURE_INVENTORY.md` §10). Are they acceptable, and who runs the trademark check? | Use them as placeholders | Launch only |
| Q18 | **Hero length.** The original film ran over 900vh of scroll | 600vh with every original beat and a "Skip the film" link; one token changes it | Phase 3 |
| Q19 | **Demo mode exposure.** `?demo=1` lets anyone who knows the flag open the Elite vault in production | Accepted while the unlock is a browser-side mock. Must be switched off or put behind the backend when a real unlock source exists | Launch only |
| Q20 | **360 without spin photography.** No spin sets exist | Real frames where a set exists; the original perspective turn stays as the fallback so the control never disappears | Phase 5 |
| Q21 | **Summit trunk photo.** The original Elite trunk photo (`photo-1548036328`) shows a third-party monogram bag | Held back: fetched to `.asset-masters/`, not published. The trunk keeps no photo until a replacement exists; it is sealed while locked anyway. Owner to confirm or supply a replacement | Phase 6 |
| Q22 | **Nocturne photo.** Archive work 3, runway look 3 and a Premium lookbook use a photo whose sweatshirt carries printed lettering and whose sleeve has a small logo | Kept as TEMPORARY, marked "replace first" in `ASSETS_TODO.md`. Owner to confirm it can stay until the shoot | Launch only |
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
- "Never a product page" means: no standalone product route. A piece's detail is the *focused* state inside its vault (`/vault/<tier>?piece=<id>`). The rail's inspect view is a preview on the landing page with no bag action; its only way forward is into the vault.
- `/piece/<id>` exists only as a stable share link that redirects.

**Experience**

- Vaults are separate routes with their own tokens, not sections of one page.
- Movement between vaults uses a four-stop "ascent" navigation.
- The unlocking sequence plays once per visitor. Return visits go straight in.
- Elite content is absent from the page while locked, not blurred.
- ~~The landing page shows hero, teaser and catalog only. The cloth gallery and runway move into Luxury and Premium.~~ **Reversed (§6 R1).** The landing keeps every original section. The cloth gallery and runway are on the landing *and* are reused inside Luxury and Premium.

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

1. Bag actions on the landing page skip vault routing (rail CTA, header bag button, runway "Shop the look"). **Resolution changed (§6):** the controls stay and are re-routed into vaults instead of being deleted. The rail's inspect view stays as a preview that leads into the vault.
2. Vaults are tabs in one section with one shared look, no URLs.
3. Elite gating is a public slider; Elite data is visible in the catalog and shipped to every visitor.
4. About 170 hardcoded colours; tiers distinguished by colour.
5. Nine third-party brands in data and copy.
6. Hero takes nine viewport heights and up to 34 MB before the catalog; no wordmark, no mountains.
7. Named fonts never load.
8. Luxury 360 and drag carousel are simulated. **Resolution changed:** both stay and are upgraded (Q20); neither is removed where real media is missing.
9. Two servers on port 8000.

---

## 5. Decision log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-14 | Keep Vite + React; do not migrate to Next.js/Astro | Client-driven experience; migration cost outweighs SEO gain at this stage |
| 2026-12-14 | Vaults are routes; piece focus is a query parameter | Deep links, Back button, code splitting, no product page |
| 2026-12-14 | View Transitions API for the ascent | Shared-element continuity and reduced-motion fallback from the platform; no new library |
| 2026-12-14 | React Router 8 + React's `<ViewTransition>` instead of React Router 7's `viewTransition` option | The option is deprecated since React Router 8.5.0; React 19.3.1 is installed. Cost: Back/Forward do not animate |
| 2026-12-14 | ~~Phase 1: catalog and vault cards show blank plates; archive gallery and runway leave the landing page early~~ **Reversed: §6 R1, R3** | Remote images removed before placeholder plates exist (Phase 2). Component files kept for Phase 4 |
| 2026-12-14 | ~~Phase 1: Elite threshold simulator kept, DEV builds only~~ **Reversed: §6 R4** | Dev panel arrives in Phase 5; until then this is the only way to view unlocked Elite |
| 2026-12-14 | UI reads `product.tier`; only the API layer runs the tier engine | Sealed pieces have no client-side price |
| 2026-12-14 | One palette file; Tailwind default colours removed | Makes "no fixed palette" enforceable |
| 2026-12-14 | No state library, no MSW, no SCSS | Not needed at this size |
| 2026-12-14 | Phase 2: interim product and landscape photos from Unsplash (Unsplash License), self-hosted at 480/960/1600 px (landscape 960/1600/2400) | User asked for real images now; no remote host. Several are rough matches (see `public/assets/CREDITS.md`) |
| 2026-12-14 | Phase 2: minimal `VaultLink` (an `<a href>`; plain click shows the legacy overlay, then navigates; modified clicks act as links). Phase 3 swaps in `routeToVault` | Cards had to be links before the director exists |
| 2026-12-14 | Phase 2: mock `getCatalog` returns `SealedProduct` for Elite pieces now; `getVaultProducts("elite")` stays open until Phase 5 | Acceptance needs sealed cards; the mock unlock is always locked |
| 2026-12-14 | Phase 2: hero frames beyond the poster load on the first scroll, not after first paint | Keeps the landing under 1.5 MB before interaction (measured 373 KB desktop, 285 KB mobile) |
| 2026-12-14 | Phase 2: rail migrated to tokens (not allowlisted). Palette gains `--p-light`, `--p-shadow`, `--p-wood`, `--p-chrome` for illustrated light and materials, bound to roles `--shade-light`, `--shade-dark`, `--material-wood`, `--material-chrome` | Allowlist holds only vault-phase files; no later phase migrates the rail |
| 2026-12-14 | Phase 2: `[data-tone="night"]` re-binds roles to dark ramp steps for the announcement bar, hero stage and sealed plates | Dark bands on the light landing without colour literals |
| 2026-12-14 | Branch `restore-and-enhance`; baseline `8376c0e` runs from a second worktree (`Desktop/rf-baseline`) on port 8001 for side-by-side comparison | Owner request. Port 8000 stays the current build |
| 2026-12-14 | Standing rule: never remove, hide or downgrade an existing feature; adapt to the brief instead | Owner instruction after Phase 1 removed or reduced original features. Recorded in `CLAUDE.md` |
| 2026-12-14 | `BUILD_PLAN.md` rewritten as Phases 2–7, each with restore tasks and enhance tasks | Recovery of original features comes before new vault work |
| 2026-12-14 | Image root becomes `public/assets/` (was `public/media/`); AVIF first, WebP fallback | Owner instruction. One move in Phase 2 |
| 2026-12-14 | Nine fictional houses replace the nine third-party brands one for one; `data/houses.json` | Keeps the marquee, rail tags, archive and runway captions at their original count and rhythm without third-party names |

---

## 6. Reversed decisions (2026-12-14)

These earlier decisions are withdrawn. Each row gives what replaces it and the phase that does the work.

| # | Earlier decision | Now | Phase |
|---|---|---|---|
| R1 | Archive gallery and runway were taken off the landing page (Phase 1 log; Phase 2 task 11; assumption "landing shows hero, teaser and catalog only") | Both are back on the landing at `#archive` and `#runway`, with local images and fictional house names. They are also reused inside the Luxury and Premium vaults. The "Featured house" banner, the brand marquee and the "Ascend the Chambers" section return to the landing as well | 2 |
| R2 | Rail inspect view removed (Q6; `ARCHITECTURE.md` §1.2 called it "a product page in disguise") | The inspect view is back: lift off the rail, front/back turn, details. Its primary action routes into the piece's vault with the piece focused. It has no bag action | 2 |
| R3 | Blank image plates (Phase 1), then substitute photos only (Phase 2) | Real imagery everywhere. The ten original photos are stored locally beside the thirteen current ones, in AVIF and WebP, each listed as TEMPORARY in `ASSETS_TODO.md` | 2 |
| R4 | Elite simulator in development builds only; `/dev/unlock` absent from production | The simulator ships in production behind a demo toggle: `?demo=1` turns it on for the tab, `?demo=0` turns it off. See `ELITE_UNLOCK_SPEC.md` §10 and Q19 | 6 |
| R5 | Rail "Add to bag" CTA and runway "Shop the look" removed (Phase 1 task 12) | Both controls return and route into the piece's vault, where add to bag lives. Add to bag is in every vault's piece view; Executive also has a direct checkout path. The header Bag opens a bag drawer with the items and never adds one | 2, 4 |
| R6 | Hero cut to 120 frames on a 250vh runway with two captions (Phase 2 tasks 6–7) | The full scroll-driven film and all four original captions return, including "The Stripe" finale and its button. Wordmark, emblem and the Himalayan layer stay. Weight is fixed by re-encoding, lazy loading and a poster, not by cutting frames | 3 |
| R7 | "Featured house" banner, brand marquee and `POPULAR_BRANDS` deleted (`ARCHITECTURE.md` §1.3) | Banner and marquee return with fictional house names | 2 |
| R8 | "Active Vault Telemetry Banner" deleted (`ARCHITECTURE.md` §1.3) | Returns with customer wording: Chamber, Elevation, Access, Atmosphere | 2 |
| R9 | "Never fake 360 inspection with CSS rotation. No spin data means no control." (`CLAUDE.md`) | The 360 control is never removed. Real frames where a spin set exists; the original perspective turn otherwise (Q20) | 5 |
| R10 | Runway chrome (tabs, links, Login, Search, Wishlist, Cart) to be stripped (old Phase 4 task 1) | Chrome stays on the landing runway and is wired up (Q16); the Premium vault uses the same component with the chrome switched off by a prop, since the vault has its own header | 2, 5 |
| R11 | Legacy `VaultChambers` and `EliteUnlockProgressBar` to be deleted with nothing carried over | Their features move into the per-vault routes one by one and are checked against `FEATURE_INVENTORY.md` rows 22–30 before the old file goes | 4–6 |

Still in force: no `/product` route; no bag action on a landing card, rail or runway; no third-party brand names; no remote image or font hosts; colour values only in `palette.css`; Elite data absent from the page while locked.
