import * as React from "react";
import { Eye, Layers } from "lucide-react";
import { useNavigate } from "react-router";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { CATEGORIES } from "@/components/catalog/categories";
import { VaultProductCard } from "@/components/catalog/VaultProductCard";
import { ProductDetailDialog } from "@/components/product/ProductDetailDialog";
import { ChamberTiles } from "@/components/shell/ChamberTiles";
import { CoverflowCarousel, type CoverflowSlide } from "@/components/ui/coverflow-carousel";
import {
  FrostedFolderLookbook,
  type FolderSheet,
} from "@/components/ui/frosted-folder-lookbook";
import type { RunwayLook } from "@/components/ui/runway-lookbook";
import { VAULT_BY_ID, vaultHref } from "@/config/vaults";
import housesJson from "@/data/houses.json";
import railJson from "@/data/rail.json";
import { formatMoney } from "@/domain/money";
import type { Category, House, MediaImage, Product, TierId } from "@/domain/types";
import { isAuthenticated, loginHref } from "@/state/auth";

// GSAP stays in the lazy runway-lookbook chunk (CLAUDE.md).
const RunwayLookbook = React.lazy(() => import("@/components/ui/runway-lookbook"));

export interface VaultChambersProps {
  activeVault: TierId;
  /** Products of activeVault only. */
  products: Product[];
  focusedId: string | null;
  bagCount?: number;
  onAddToBag: (product: Product, variantId?: string) => void;
}

const HOUSES = housesJson as House[];
const HOUSE_BY_ID = new Map(HOUSES.map((h) => [h.id, h.name]));
const SWATCH_BY_ID = new Map(
  (railJson as { productId: string; color: string; trim: string }[]).map((r) => [
    r.productId,
    { color: r.color, trim: r.trim },
  ]),
);

/**
 * Pure-white Four-Vault layout using semantic tokens only.
 * Displays an Amazon-style 4-column clothing grid in every vault, with a full product detail <dialog> on click.
 */
export default function VaultChambers({
  activeVault,
  products,
  focusedId,
  bagCount = 0,
  onAddToBag,
}: VaultChambersProps) {
  const navigate = useNavigate();
  const vault = VAULT_BY_ID[activeVault];

  // Category filter inside vaults with multiple categories
  const [selectedCategory, setSelectedCategory] = React.useState<Category | undefined>(undefined);

  // Premium Vault: Editorial Lookbook vs. Technical Material Breakdown photo toggle
  const [premiumMode, setPremiumMode] = React.useState<"editorial" | "technical">("editorial");

  // Full product detail dialog state (supports authenticated ?piece= deep links across vaults)
  const [selectedItem, setSelectedItem] = React.useState<Product | null>(null);
  const [dismissedFocusedId, setDismissedFocusedId] = React.useState<string | null>(null);

  const focusedMatch =
    focusedId && focusedId !== dismissedFocusedId
      ? (products.find((p) => p.id === focusedId) ?? null)
      : null;

  const detailItem = selectedItem ?? focusedMatch;

  const handleOpenDetails = (item: Product) => {
    requireAuthForProduct(item, () => setSelectedItem(item));
  };

  const handleCloseDetails = () => {
    setSelectedItem(null);
    if (focusedId) setDismissedFocusedId(focusedId);
  };

  const requireAuthForProduct = React.useCallback(
    (item: Product, onAuthorized: () => void) => {
      if (!isAuthenticated()) {
        navigate(loginHref(vaultHref(activeVault, item.id)));
        return;
      }
      onAuthorized();
    },
    [activeVault, navigate],
  );

  const availableCategories = React.useMemo(
    () => CATEGORIES.filter((c) => products.some((p) => p.category === c.id)),
    [products],
  );

  const filteredProducts = React.useMemo(
    () => (selectedCategory ? products.filter((p) => p.category === selectedCategory) : products),
    [products, selectedCategory],
  );

  const cardImageRole: MediaImage["role"] =
    activeVault === "premium"
      ? premiumMode === "editorial"
        ? "lookbook"
        : "detail"
      : "product";

  const premiumCoverflowSlides = React.useMemo<CoverflowSlide[]>(() => {
    if (activeVault !== "premium") return [];
    return filteredProducts.map((item) => {
      const img =
        item.media.images.find((m) => m.role === cardImageRole) ??
        item.media.images.find((m) => m.role === "product") ??
        item.media.images[0];
      const house = item.house ? HOUSE_BY_ID.get(item.house) : undefined;
      return {
        src: img?.src ?? "",
        alt: img?.alt ?? item.name,
        title: item.name,
        subtitle: house ? `${house} · ${item.line}` : item.line,
        meta: [
          { label: "Price", value: formatMoney(item.price) },
          { label: "Edition", value: item.edition.label },
          ...(item.specs[0] ? [{ label: item.specs[0].label, value: item.specs[0].value }] : []),
        ],
      };
    });
  }, [activeVault, filteredProducts, cardImageRole]);

  const luxuryRunwayLooks = React.useMemo<RunwayLook[]>(() => {
    if (activeVault !== "luxury") return [];
    return filteredProducts.map((item) => {
      const img =
        item.media.images.find((m) => m.role === "lookbook") ??
        item.media.images.find((m) => m.role === "product") ??
        item.media.images[0];
      const productImg =
        item.media.images.find((m) => m.role === "product") ?? img;
      const house = item.house ? HOUSE_BY_ID.get(item.house) : undefined;
      const secondaryLabel = item.specs[0]
        ? `${item.specs[0].label}: ${item.specs[0].value}`
        : item.edition.label;
      return {
        src: img?.src ?? "",
        alt: img?.alt ?? item.name,
        products: [
          {
            name: item.name,
            price: formatMoney(item.price),
            src: productImg?.src ?? img?.src,
            crop: { top: 0, bottom: 1 },
          },
          {
            name: house ? `${house} · ${secondaryLabel}` : secondaryLabel,
            price: item.edition.label,
            src: img?.src ?? productImg?.src,
            crop: { top: 0.12, bottom: 0.92 },
          },
        ],
      };
    });
  }, [activeVault, filteredProducts]);

  const luxuryNavLabels = React.useMemo(
    () => ["All", ...availableCategories.map((c) => c.label)],
    [availableCategories],
  );

  const luxuryActiveNav = React.useMemo(() => {
    if (!selectedCategory) return 0;
    const idx = availableCategories.findIndex((c) => c.id === selectedCategory);
    return idx >= 0 ? idx + 1 : 0;
  }, [availableCategories, selectedCategory]);

  const [luxuryLookIndex, setLuxuryLookIndex] = React.useState(0);

  if (activeVault === "elite") {
    const eliteSheets: FolderSheet[] = [
      ...products.slice(0, 3).map((item, idx) => {
        const img = item.media.images[0];
        return {
          image: img?.src ?? "/assets/editorial/stripe-winter/editorial-1600.webp",
          alt: img?.alt ?? item.name,
          code: `Look ${String(idx + 1).padStart(2, "0")}`,
          title: item.name,
          detail: `${formatMoney(item.price)} · ${item.edition.label}`,
        };
      }),
      {
        image:
          products[0]?.media.images[1]?.src ??
          "/assets/editorial/moraine-studio/editorial-1600.webp",
        alt:
          products[0]?.media.images[1]?.alt ??
          "Summit Archive structural silhouette study",
        code: "Look 04",
        title: "Monolith Study",
        detail: `${vault.name} · 8,848 m`,
      },
    ];

    return (
      <section
        id="vaults"
        data-vault={activeVault}
        className="relative min-h-[100svh] bg-surface text-ink"
      >
        <h1 className="sr-only">{vault.name}</h1>

        <FrostedFolderLookbook
          title="File 01"
          subtitle="Summit Archive"
          line="8,848 m · Portal"
          footer="Private Vault"
          wordmark="Summit"
          sheets={eliteSheets}
          openLabel="Open archive"
          closeLabel="Close archive"
          onSelectSheet={(sheetIdx) => {
            const chosen = products[sheetIdx] ?? products[0];
            if (chosen) handleOpenDetails(chosen);
          }}
        />

        {/* Full Product Details Modal (native <dialog>) */}
        <ProductDetailDialog
          product={detailItem}
          vault={vault}
          houseName={detailItem?.house ? HOUSE_BY_ID.get(detailItem.house) : undefined}
          onClose={handleCloseDetails}
          onAddToBag={(selected, variantId) =>
            requireAuthForProduct(selected, () => onAddToBag(selected, variantId))
          }
        />
      </section>
    );
  }

  return (
    <section id="vaults" data-vault={activeVault} className="bg-surface px-[var(--frame-inset)] pb-20 pt-2 text-ink">
      {/* Centered 4-vault selector directly below the navbar */}
      <ChamberTiles activeVault={activeVault} className="mb-10" />

      <div className="mx-auto max-w-7xl">
        {/* Active Vault Heading */}
        <div
          data-vault-header=""
          className="flex flex-col items-center border-b border-line pb-8 text-center"
        >
          <p className="m-0 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-ink-muted">
            <SnowLeopardEmblem className="size-4 text-ink" />
            <span>Four-Vault Tiered Architecture</span>
          </p>
          <h1 className="mt-3 mb-0 font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
            {vault.name}
          </h1>
          <p className="mt-3 mb-0 max-w-2xl text-sm text-ink-muted">{vault.description}</p>
        </div>

        {/* Main White Chamber Container */}
        <div className="mt-8 rounded-xl border border-line bg-surface p-5 sm:p-8">
          {/* Chamber Toolbar */}
          <div
            data-vault-toolbar=""
            className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5"
          >
            <div>
              <h2 className="m-0 text-xl font-bold tracking-tight text-ink">Results</h2>
              <p className="mt-0.5 mb-0 text-xs text-ink-muted">
                {`Showing ${filteredProducts.length} ${filteredProducts.length === 1 ? "piece" : "pieces"} in ${vault.name}. Click any piece for full details, sizing, and specifications.`}
              </p>
            </div>

            {/* Premium View Mode Toggle */}
            {activeVault === "premium" && (
              <div className="inline-flex rounded-full border border-line bg-surface-raised p-1">
                <button
                  type="button"
                  onClick={() => setPremiumMode("editorial")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    premiumMode === "editorial"
                      ? "bg-primary text-primary-foreground"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Eye className="size-3.5" aria-hidden="true" />
                  <span>Editorial Lookbook</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPremiumMode("technical")}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    premiumMode === "technical"
                      ? "bg-primary text-primary-foreground"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Layers className="size-3.5" aria-hidden="true" />
                  <span>Technical Materials</span>
                </button>
              </div>
            )}
          </div>

          {/* Category Filter Row */}
          {availableCategories.length > 1 && (
            <div
              role="group"
              aria-label="Filter garments by category"
              className="mt-5 flex flex-wrap gap-2"
            >
              <button
                type="button"
                aria-pressed={selectedCategory === undefined}
                onClick={() => setSelectedCategory(undefined)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === undefined
                    ? "border-line-strong bg-primary text-primary-foreground"
                    : "border-line bg-surface-raised text-ink hover:border-line-strong hover:bg-surface-sunken"
                }`}
              >
                All ({products.length})
              </button>
              {availableCategories.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-line-strong bg-primary text-primary-foreground"
                        : "border-line bg-surface-raised text-ink hover:border-line-strong hover:bg-surface-sunken"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Premium Vault: 3D Coverflow Showcase */}
          {activeVault === "premium" && premiumCoverflowSlides.length > 0 && (
            <div className="mt-6 rounded-xl border border-line bg-surface-raised/60 py-6">
              <div className="px-4 text-center">
                <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
                  4,100m · Alpine Ridge Coverflow
                </p>
                <p className="mt-1 mb-0 text-xs text-ink-muted">
                  Drag, swipe, or use arrow keys to browse · Click the centre piece for full details
                </p>
              </div>
              <CoverflowCarousel
                key={`${selectedCategory ?? "all"}-${premiumMode}`}
                slides={premiumCoverflowSlides}
                showCaption
                showNavigation
                showPagination
                loop={premiumCoverflowSlides.length > 2}
                label="Premium Vault collection carousel"
                onSelectSlide={(idx) => {
                  const chosen = filteredProducts[idx];
                  if (chosen) handleOpenDetails(chosen);
                }}
              />
            </div>
          )}

          {/* Luxury Vault: Runway Lookbook Showcase */}
          {activeVault === "luxury" && luxuryRunwayLooks.length > 0 && (
            <div
              data-luxury-runway=""
              aria-label="Luxury Vault runway showcase"
              className="mt-6 rounded-xl border border-line bg-surface"
            >
              <div className="flex flex-col items-center gap-2 rounded-t-xl border-b border-line bg-surface-raised px-4 py-4 text-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-sm bg-savings-bg px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-savings-ink">
                    5,800m · High Glacier Runway
                  </span>
                  <span className="rounded-sm bg-deal-bg px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-deal-ink">
                    Glacier Line
                  </span>
                </div>
                <p className="m-0 text-xs text-ink-muted">
                  Scroll to advance the runway queue · Click any look or View full details to inspect
                </p>
              </div>
              <React.Suspense
                fallback={
                  <div className="flex min-h-[calc(100svh-var(--sticky-top))] items-center justify-center text-xs uppercase tracking-[0.2em] text-ink-muted">
                    Loading Luxury Runway…
                  </div>
                }
              >
                <RunwayLookbook
                  key={selectedCategory ?? "all"}
                  looks={luxuryRunwayLooks}
                  brand="Roar & Ridge · Luxury"
                  tabs={["Runway", "Glacier Line", "Atelier"]}
                  activeTab={0}
                  nav={luxuryNavLabels}
                  activeNav={luxuryActiveNav}
                  title="5,800m · High Glacier"
                  blurb="Cut for altitude and finished by hand. Scroll through the Glacier Line runway queue and open any look for full specifications."
                  ctaLabel="View full details"
                  cartCount={bagCount}
                  height="calc(100svh - var(--sticky-top))"
                  scrollPerLook={0.35}
                  loop={false}
                  ariaLabel="Luxury Vault runway lookbook"
                  onIndexChange={setLuxuryLookIndex}
                  onShopLook={(idx) => {
                    const chosen = filteredProducts[idx];
                    if (chosen) handleOpenDetails(chosen);
                  }}
                  onNavigate={(target) => {
                    if (target.kind === "nav") {
                      if (target.index === 0) setSelectedCategory(undefined);
                      else if (target.index !== undefined) {
                        const cat = availableCategories[target.index - 1];
                        if (cat) setSelectedCategory(cat.id);
                      }
                    } else if (target.kind === "cart") {
                      navigate("/bag");
                    } else if (target.kind === "login") {
                      navigate("/login");
                    } else if (target.kind === "search" || target.kind === "wishlist") {
                      const chosen = filteredProducts[luxuryLookIndex] ?? filteredProducts[0];
                      if (chosen) handleOpenDetails(chosen);
                    }
                  }}
                />
              </React.Suspense>
            </div>
          )}

          {/* Product Arrangement: Amazon-style 4-column grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((item) => (
              <VaultProductCard
                key={item.id}
                product={item}
                vault={vault}
                houseName={item.house ? HOUSE_BY_ID.get(item.house) : undefined}
                swatch={SWATCH_BY_ID.get(item.id)}
                imageRole={cardImageRole}
                highlighted={focusedId === item.id}
                onOpenDetails={handleOpenDetails}
                onAddToBag={(selected, variantId) =>
                  requireAuthForProduct(selected, () => onAddToBag(selected, variantId))
                }
              />
            ))}
          </div>
        </div>
      </div>

      {/* Full Product Details Modal (native <dialog>) */}
      <ProductDetailDialog
        product={detailItem}
        vault={vault}
        houseName={detailItem?.house ? HOUSE_BY_ID.get(detailItem.house) : undefined}
        onClose={handleCloseDetails}
        onAddToBag={(selected, variantId) =>
          requireAuthForProduct(selected, () => onAddToBag(selected, variantId))
        }
      />
    </section>
  );
}
