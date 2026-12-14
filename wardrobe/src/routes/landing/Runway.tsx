import * as React from "react";
import { useNavigate } from "react-router";
import { useRootContext } from "@/app/root-context";
import type { RunwayLook } from "@/components/showcase/Lookbook";
import { useNearViewport } from "@/components/showcase/use-near-viewport";
import { useVaultRoute } from "@/components/transition/vault-route";
import runwayJson from "@/data/runway.json";
import { formatMoney } from "@/domain/money";
import type { Money, ProductSummary } from "@/domain/types";

// GSAP stays in this lazy chunk (CLAUDE.md); it loads only as the runway nears the screen.
const Lookbook = React.lazy(() => import("@/components/showcase/Lookbook"));

type Crop = { top: number; bottom: number; x?: number };
type RunwayData = {
  image: string;
  alt: string;
  lead: string;
  products: ({ productId: string; crop: Crop } | { name: string; price: Money; crop: Crop })[];
};
const LOOKS = runwayJson as RunwayData[];
const HEIGHT = "calc(100svh - var(--sticky-top))";

export interface RunwayProps {
  /** Open pieces, for names, prices and the vault each look leads to. */
  products: ProductSummary[];
}

/**
 * The runway lookbook (FEATURE_INVENTORY F33). "Shop the look" rises into the vault of the look's lead piece;
 * nothing here adds to the bag (CLAUDE.md). Cart opens the bag; Search opens the catalog filter;
 * Login and Wishlist say they are coming (DECISIONS Q16).
 */
export function Runway({ products }: RunwayProps) {
  const [ref, near] = useNearViewport<HTMLElement>(1.5);
  const route = useVaultRoute();
  const navigate = useNavigate();
  const { bagCount } = useRootContext();
  const [note, setNote] = React.useState<string | null>(null);
  const byId = React.useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const looks = React.useMemo<RunwayLook[]>(
    () =>
      LOOKS.map((l) => ({
        src: l.image,
        alt: l.alt,
        products: l.products.flatMap((p) => {
          if ("productId" in p) {
            const piece = byId.get(p.productId);
            return piece ? [{ name: piece.name, price: formatMoney(piece.price), crop: p.crop }] : [];
          }
          return [{ name: p.name, price: formatMoney(p.price), crop: p.crop }];
        }),
      })),
    [byId],
  );

  const shopLook = (index: number) => {
    const lead = byId.get(LOOKS[index]?.lead ?? "");
    if (lead && route) route(lead, "runway");
  };

  const onNavigate = (target: { kind: string }) => {
    if (target.kind === "cart") navigate("/bag");
    else if (target.kind === "search") {
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
      document.querySelector<HTMLButtonElement>('#catalog [aria-label="Filter by category"] button')?.focus({ preventScroll: true });
    } else if (target.kind === "login") setNote("Accounts are coming soon.");
    else if (target.kind === "wishlist") setNote("Wishlists are coming soon.");
  };

  React.useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(null), 2600);
    return () => window.clearTimeout(id);
  }, [note]);

  return (
    <section ref={ref} id="runway" aria-label="Runway" className="relative scroll-mt-16 border-t border-line pt-14">
      {/* Sized shell: holds a viewport until the lookbook mounts and sets its own scroll length. */}
      <div style={{ minHeight: HEIGHT }}>
        {near && (
          <React.Suspense fallback={null}>
            <Lookbook
              looks={looks}
              brand="Roar & Ridge"
              title="Runway · 2026"
              blurb="Scroll through the runway lineup across Roar & Ridge, Maison Moraine, Nocturne Col, Gable & Tarn and Firn Studios."
              cartCount={bagCount}
              loop={false}
              height={HEIGHT}
              scrollPerLook={0.45}
              onShopLook={shopLook}
              onNavigate={onNavigate}
            />
          </React.Suspense>
        )}
      </div>
      <p role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 m-0 text-center">
        {note && <span className="inline-block bg-ink px-4 py-2 text-surface type-label">{note}</span>}
      </p>
    </section>
  );
}
