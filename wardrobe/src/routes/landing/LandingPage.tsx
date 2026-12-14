import * as React from "react";
import { useLoaderData, useNavigate, useSearchParams } from "react-router";
import { CATEGORIES } from "@/components/catalog/categories";
import CatalogStream from "@/components/catalog/CatalogStream";
import { VaultRouteContext } from "@/components/transition/vault-route";
import VaultTransitionOverlay from "@/components/transition/VaultTransitionOverlay";
import { vaultHref } from "@/config/vaults";
import { isSealed, type CatalogEntry, type Category, type ProductSummary } from "@/domain/types";
import housesJson from "@/data/houses.json";
import type { House } from "@/domain/types";
import { ChamberTiles } from "@/components/shell/ChamberTiles";
import { Archive } from "@/routes/landing/Archive";
import { Hero } from "@/routes/landing/Hero";
import { Runway } from "@/routes/landing/Runway";
import { Teaser } from "@/routes/landing/Teaser";

const HOUSES = housesJson as House[];

// shortcut: the legacy overlay's fixed hold before navigating; replaced by the transition director in Phase 3.
const OVERLAY_HOLD_MS = 900;

const isCategory = (v: string | null): v is Category => CATEGORIES.some((c) => c.id === v);

/** Landing (FEATURE_INVENTORY): announcement bar (in RootLayout) → hero → house banner and marquee → rail → catalog. */
export default function LandingPage() {
  const { entries } = useLoaderData() as { entries: CatalogEntry[] };
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [routing, setRouting] = React.useState<CatalogEntry | null>(null);
  const timer = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const raw = params.get("category");
  const category = isCategory(raw) ? raw : undefined;
  const shown = React.useMemo(() => (category ? entries.filter((e) => e.category === category) : entries), [entries, category]);
  const open = React.useMemo(() => entries.filter((e): e is ProductSummary => !isSealed(e)), [entries]);

  const route = React.useCallback(
    (entry: CatalogEntry) => {
      if (timer.current !== undefined) return; // a transition is already in flight
      setRouting(entry);
      timer.current = window.setTimeout(() => navigate(vaultHref(entry.tier, entry.id)), OVERLAY_HOLD_MS);
    },
    [navigate],
  );

  const setCategory = (next: Category | undefined) =>
    setParams(
      (p) => {
        if (next) p.set("category", next);
        else p.delete("category");
        return p;
      },
      { replace: true, preventScrollReset: true },
    );

  return (
    <VaultRouteContext value={route}>
      <title>Roar &amp; Ridge · Himalayan streetwear</title>
      <meta name="description" content="Roar & Ridge: luxury streetwear from the foothills to the summit. Choose a piece and ascend to its vault." />
      <Hero />
      <Teaser products={open} houses={HOUSES} />
      <CatalogStream entries={shown} category={category} onCategoryChange={setCategory} houses={HOUSES} />
      <ChamberTiles id="vaults" />
      <Archive products={open} />
      <Runway products={open} />
      <VaultTransitionOverlay entry={routing} />
    </VaultRouteContext>
  );
}
