import * as React from "react";
import { useLoaderData, useNavigate } from "react-router";
import CatalogStream from "@/components/catalog/CatalogStream";
import VaultTransitionOverlay from "@/components/transition/VaultTransitionOverlay";
import { vaultHref } from "@/config/vaults";
import railJson from "@/data/rail.json";
import { formatMoney } from "@/domain/money";
import { isSealed, type CatalogEntry, type ProductSummary } from "@/domain/types";
import ClothingRailHero, { type GarmentKind, type RailGarment } from "@/routes/landing/ClothingRail";
import HeroScrollFrames from "@/routes/landing/HeroScrollFrames";

type RailSwatch = { productId: string; kind: GarmentKind; color: string; trim: string };

// shortcut: the legacy overlay's fixed hold before navigating; replaced by the transition director in Phase 3.
const OVERLAY_HOLD_MS = 900;

export default function LandingPage() {
  const { entries } = useLoaderData() as { entries: CatalogEntry[] };
  const navigate = useNavigate();
  const [routing, setRouting] = React.useState<ProductSummary | null>(null);
  const timer = React.useRef<number | undefined>(undefined);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const products = React.useMemo(() => entries.filter((e): e is ProductSummary => !isSealed(e)), [entries]);

  const railItems = React.useMemo<RailGarment[]>(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return (railJson as RailSwatch[]).flatMap(({ productId, ...swatch }) => {
      const p = byId.get(productId);
      return p
        ? [{ id: p.id, name: p.name, tag: formatMoney(p.price), details: [p.line, p.edition.label], ...swatch }]
        : [];
    });
  }, [products]);

  const handleRouteToVault = (entry: ProductSummary) => {
    if (routing) return; // a transition is already in flight
    setRouting(entry);
    timer.current = window.setTimeout(() => navigate(vaultHref(entry.tier, entry.id)), OVERLAY_HOLD_MS);
  };

  return (
    <>
      <title>Roar &amp; Ridge</title>
      <HeroScrollFrames />

      <section id="rail">
        <ClothingRailHero
          items={railItems}
          hanger="wood"
          autoplay
          eyebrow="Curated capsule"
          heading="Brush the rail. Lift any piece."
          caption="Hover or drag a hanger to turn it forward."
        />
      </section>

      <CatalogStream entries={products} onRouteToVault={handleRouteToVault} />

      <VaultTransitionOverlay garment={routing} targetTier={routing?.tier ?? null} active={routing !== null} />
    </>
  );
}
