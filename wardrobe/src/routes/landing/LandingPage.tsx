import * as React from "react";
import { useLoaderData, useNavigate } from "react-router";
import { ExploreVaults } from "@/components/shell/ExploreVaults";
import { VaultRouteContext } from "@/components/transition/vault-route";
import VaultTransitionOverlay from "@/components/transition/VaultTransitionOverlay";
import { vaultHref } from "@/config/vaults";
import housesJson from "@/data/houses.json";
import { isSealed, type CatalogEntry, type House, type ProductSummary } from "@/domain/types";
import { Archive } from "@/routes/landing/Archive";
import { Hero } from "@/routes/landing/Hero";
import { Teaser } from "@/routes/landing/Teaser";
import { isAuthenticated, loginHref } from "@/state/auth";

const HOUSES = housesJson as House[];

// shortcut: the legacy overlay's fixed hold before navigating; replaced by the transition director in Phase 3.
const OVERLAY_HOLD_MS = 900;

/**
 * Home page: Hero animation -> Wardrobe (house banner + clothes-on-hanger rail) -> Cloth Archive animation.
 * The four vaults live in the navbar; product previews gate to /login when unauthenticated.
 */
export default function LandingPage() {
  const { entries } = useLoaderData() as { entries: CatalogEntry[] };
  const navigate = useNavigate();
  const [routing, setRouting] = React.useState<CatalogEntry | null>(null);
  const timer = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const open = React.useMemo(() => entries.filter((e): e is ProductSummary => !isSealed(e)), [entries]);

  const route = React.useCallback(
    (entry: CatalogEntry) => {
      const target = vaultHref(entry.tier, entry.id);
      if (!isAuthenticated()) {
        navigate(loginHref(target));
        return;
      }
      if (timer.current !== undefined) return; // a transition is already in flight
      setRouting(entry);
      timer.current = window.setTimeout(() => navigate(target), OVERLAY_HOLD_MS);
    },
    [navigate],
  );

  return (
    <VaultRouteContext value={route}>
      <title>Roar &amp; Ridge · Himalayan streetwear</title>
      <meta name="description" content="Roar & Ridge: luxury streetwear from the foothills to the summit. Choose a piece and ascend to its vault." />
      <ExploreVaults variant="floating" />
      <Hero />
      <Teaser products={open} houses={HOUSES} />
      <Archive products={open} />
      <VaultTransitionOverlay entry={routing} />
    </VaultRouteContext>
  );
}
