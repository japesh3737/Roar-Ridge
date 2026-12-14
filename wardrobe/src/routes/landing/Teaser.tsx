import * as React from "react";
import { isPlainClick, useVaultRoute } from "@/components/transition/vault-route";
import { vaultHref } from "@/config/vaults";
import railJson from "@/data/rail.json";
import { formatMoney } from "@/domain/money";
import type { ProductSummary } from "@/domain/types";
import ClothingRailHero, { type GarmentKind, type RailGarment } from "@/routes/landing/ClothingRail";

/** Illustration swatches per piece. Garment colours are product data, not UI colour. */
type RailSwatch = { productId: string; kind: GarmentKind; color: string; trim: string };
const SWATCHES = new Map((railJson as RailSwatch[]).map((s) => [s.productId, s]));

export interface TeaserProps {
  products: ProductSummary[];
}

/** Curated teaser (DECISIONS Q6): the hanging rail, detail view removed; each hanger links to its vault. */
export function Teaser({ products }: TeaserProps) {
  const route = useVaultRoute();
  const shown = React.useMemo(() => products.filter((p) => SWATCHES.has(p.id)), [products]);
  const items = React.useMemo<RailGarment[]>(
    () =>
      shown.map((p) => {
        const { kind, color, trim } = SWATCHES.get(p.id)!;
        return { id: p.id, name: p.name, href: vaultHref(p.tier, p.id), tag: formatMoney(p.price), kind, color, trim };
      }),
    [shown],
  );
  if (items.length === 0) return null;

  return (
    <section id="teaser" aria-label="Curated pieces" className="bg-surface">
      <ClothingRailHero
        items={items}
        hanger="wood"
        autoplay
        eyebrow="Curated capsule"
        heading="Lift any piece. Enter its vault."
        caption="Hover or drag the rail. Select a hanger to ascend."
        onActivate={(i, event) => {
          if (!route || !isPlainClick(event)) return;
          event.preventDefault();
          route(shown[i], "teaser");
        }}
      />
    </section>
  );
}
