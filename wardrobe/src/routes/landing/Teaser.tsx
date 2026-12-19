import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router";
import { VaultLink } from "@/components/transition/VaultLink";
import { VAULT_BY_ID, vaultHref } from "@/config/vaults";
import railJson from "@/data/rail.json";
import { formatMoney } from "@/domain/money";
import type { House, ProductSummary } from "@/domain/types";
import ClothingRailHero, { type GarmentKind, type RailGarment } from "@/routes/landing/ClothingRail";
import { HouseBanner } from "@/routes/landing/HouseBanner";
import { isAuthenticated, loginHref } from "@/state/auth";

/** Illustration swatches per piece, in the original rail order. Garment colours are product data, not UI colour. */
type RailSwatch = { productId: string; kind: GarmentKind; color: string; trim: string };
const SWATCHES = railJson as RailSwatch[];

export interface TeaserProps {
  /** Catalog summaries; the rail shows the ones listed in data/rail.json, in that order. */
  products: ProductSummary[];
  houses: House[];
}

/**
 * The original house banner, brand marquee and hanging rail (FEATURE_INVENTORY F10–F16).
 * A hanger opens the inspect view; its action and the CTA under the rail route into the piece's vault.
 * Nothing here adds to the bag (CLAUDE.md).
 */
export function Teaser({ products, houses }: TeaserProps) {
  const navigate = useNavigate();
  const [active, setActive] = React.useState<number | null>(null);
  const byHouse = React.useMemo(() => new Map(houses.map((h) => [h.id, h])), [houses]);
  const shown = React.useMemo(
    () => SWATCHES.flatMap((s) => {
      const p = products.find((x) => x.id === s.productId);
      return p ? [{ product: p, swatch: s }] : [];
    }),
    [products],
  );
  const items = React.useMemo<RailGarment[]>(
    () =>
      shown.map(({ product: p, swatch }) => {
        const house = p.house ? byHouse.get(p.house) : undefined;
        return {
          id: p.id,
          name: house ? `${house.name} · ${p.name}` : p.name,
          href: `/vault/${p.tier}?piece=${encodeURIComponent(p.id)}`,
          tag: house ? `${house.tag} · ${formatMoney(p.price)}` : formatMoney(p.price),
          description: p.summary,
          details: [p.edition.label, ...p.specs.map((s) => `${s.label}: ${s.value}`)],
          kind: swatch.kind,
          color: swatch.color,
          trim: swatch.trim,
        };
      }),
    [shown, byHouse],
  );
  const leadPiece = React.useMemo(() => {
    const lead: Record<string, ProductSummary> = {};
    for (const { product } of shown) if (product.house && !lead[product.house]) lead[product.house] = product;
    return lead;
  }, [shown]);

  if (items.length === 0) return null;
  const focus = shown[active ?? 0].product;

  return (
    <>
      <HouseBanner houses={houses} activeHouseId={active === null ? null : (shown[active].product.house ?? null)} leadPiece={leadPiece} />
      <section id="rail" aria-label="The wardrobe rail" className="scroll-mt-24 bg-surface">
        <ClothingRailHero
          items={items}
          hanger="wood"
          autoplay
          eyebrow={`Curated capsule · ${houses.length} houses`}
          heading="Brush the rail. Lift any piece."
          caption="Hover or drag a hanger to turn it forward. Select it to inspect front and back."
          onActiveChange={setActive}
          onBeforeInspect={(i) => {
            if (isAuthenticated()) return true;
            const item = shown[i]?.product;
            if (item) navigate(loginHref(vaultHref(item.tier, item.id)));
            return false;
          }}
          inspectAction={(i) => (
            <VaultLink
              entry={shown[i].product}
              origin="inspect"
              className="inline-flex min-h-11 items-center gap-2 bg-ink px-6 text-surface no-underline type-label"
            >
              Enter the {VAULT_BY_ID[shown[i].product.tier].name} with this piece
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </VaultLink>
          )}
          action={
            <VaultLink
              entry={focus}
              origin="rail"
              className="group inline-flex min-h-11 items-center gap-2 bg-ink px-6 text-sm font-medium text-surface no-underline transition-transform [transition-duration:var(--dur-swift)] hover:-translate-y-px motion-reduce:transition-none"
            >
              <span>Enter the vault with {focus.name}</span>
              <ArrowUpRight className="size-4 transition-transform [transition-duration:var(--dur-swift)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </VaultLink>
          }
        />
      </section>
    </>
  );
}
