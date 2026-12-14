# Roar & Ridge

Luxury streetwear site. Brand anchors: snow leopard, Himalayan mountains. Visitors "ascend" through four price-tier Vaults: Executive, Premium, Luxury, Elite (gated).

The app lives in `wardrobe/`. Docs live in `docs/`. Work is done in six phases: `docs/BUILD_PLAN.md`.

## Stack

- Vite 8, React 19, TypeScript, Tailwind 4 (utilities bound to CSS custom-property tokens)
- React Router 8 (data mode, lazy vault routes; `RouterProvider` from `react-router/dom`)
- React's `<ViewTransition>` for catalog-to-vault transitions. Never React Router's deprecated `viewTransition` option
- GSAP + ScrollTrigger for scroll scenes; three.js lazy, Luxury vault only
- Vitest for domain logic; oxlint
- No state library. No SCSS. No backend: `src/services/api.ts` is a mock behind an interface

## Commands

Run from `wardrobe/`.

| Task | Command |
|---|---|
| Install | `npm install` |
| Dev server on port 8000 | `npm run dev -- --port 8000 --strictPort` |
| Lint | `npm run lint` |
| Token lint (from phase 2) | `npm run lint:tokens` |
| Type check | `npx tsc -b` |
| Tests (from phase 1) | `npm test` |
| Build | `npm run build` |
| Preview build on port 8000 | `npm run preview -- --port 8000 --strictPort` |
| Budget check (from phase 6) | `node scripts/check-budget.mjs` |

If port 8000 is taken, do not pick another port. Find what holds it and ask the user. A stray `python -m http.server` has been seen on it.

Open `http://localhost:8000`. If it shows a directory listing, the wrong server answered.

## Layout

```
wardrobe/src/
  app/         router, RootLayout, providers
  config/      tiers.json, unlock.json, vaults.ts, site.ts
  domain/      types, tier-engine, unlock-engine (pure, tested)
  services/    api (mock), unlock-source, analytics
  data/        JSON fixtures
  state/       bag, unlock providers
  styles/      index.css, tokens/, textures.css, transitions.css
  components/  brand, shell, catalog, transition, media, product, unlock
  routes/      landing, vault/{executive,premium,luxury,elite}, bag, dev
```

Imports flow `routes → components → domain`. `domain` imports nothing from the app.

## Conventions

- **Routing:** `/vault/<tier>` is a vault; `/vault/<tier>?piece=<id>` focuses a piece. URL holds vault, piece, Premium view mode and catalog filter.
- **Linking to a piece:** always `VaultLink`. It runs the transition director.
- **Tier:** read `product.tier`. Thresholds live only in `src/config/tiers.json`.
- **Theming:** `VaultLayout` sets `data-vault`; token files re-bind values. Shared components use token names and stay vault-agnostic.
- **Colour:** semantic roles only (`--surface`, `--ink`, `--line` …). Values live only in `src/styles/tokens/palette.css`.
- **Motion:** durations and easings come from tokens. Animate `transform`, `opacity`, `clip-path`. Every animation has a `prefers-reduced-motion` path.
- **Scroll/pointer handlers:** write to refs and the DOM, not React state.
- **Money:** `{ amount, currency }` in minor units; format with `Price`.
- **Media:** `Media` component; local files under `public/media`; missing image renders a placeholder plate.
- **Product data:** placeholder house lines ("Foothill Line", "Ridge Line", "Glacier Line", "Summit Archive").
- **Elite:** locked visitors get `SealedProduct`. Sealed content is not rendered at all.
- **`UnlockProgress`:** imports only React and its own CSS.
- **Accessibility:** cards are `<a>`; dialogs use native `<dialog>`; text ≥ 12 px; state never by colour alone; focus moves to `<h1>` on route change.
- **Tests:** any change to `domain/` comes with a Vitest case.
- **Copy:** customer language. No brief jargon ("smart routing", "gating logic") in the UI.

## Never do

- Never open a product detail page or add a `/product` route. A garment click routes to its Vault.
- Never put "Add to bag" or any bag action on a catalog, teaser or landing card. `AcquireButton` exists only inside vaults.
- Never compare prices in UI code to decide a tier.
- Never write a colour literal (hex, `rgb()`, `hsl()`, named, Tailwind palette class) outside `palette.css`.
- Never tell tiers or states apart by colour alone.
- Never use real third-party brand names, logos or remote image/font hosts.
- Never render Elite product data while locked, and never hide it with blur or CSS.
- Never fake 360 inspection with CSS rotation. No spin data means no control.
- Never hardcode unlock rules or percentages in components. They come from `unlock.json` or the unlock source.
- Never add vault-specific `if (tier === …)` branches to shared components.
- Never import three.js outside the Luxury lazy chunk.
- Never add a dependency for something the platform or an installed package already does.
- Never rebuild from scratch. Refactor the existing files as the build plan says.
- Never move the dev server off port 8000.

## Docs

| File | Read when |
|---|---|
| `docs/BUILD_PLAN.md` | Starting any phase |
| `docs/ARCHITECTURE.md` | Structure, routing, tier engine, transitions, data model, API, budgets |
| `docs/DESIGN_SYSTEM.md` | Tokens, per-vault type/border/space/motion/texture, component props |
| `docs/VAULT_SPECS.md` | Building or changing a vault |
| `docs/ELITE_UNLOCK_SPEC.md` | Progress module, unlock config, backend plug-in |
| `docs/DECISIONS.md` | Assumptions and open questions. Check before guessing |
| `docs/Roar & Ridge - Website Structure & Vault Architecture Brief.pdf` | The client brief |
