import * as React from "react";
import { Eye, Layers, Lock } from "lucide-react";
import { useNavigate } from "react-router";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { CATEGORIES } from "@/components/catalog/categories";
import { VaultProductCard } from "@/components/catalog/VaultProductCard";
import { ProductDetailDialog } from "@/components/product/ProductDetailDialog";
import { ChamberTiles } from "@/components/shell/ChamberTiles";
import { CoverflowCarousel, type CoverflowSlide } from "@/components/ui/coverflow-carousel";
import EliteUnlockProgressBar, {
  type UnlockVisualState,
} from "@/components/unlock/EliteUnlockProgressBar";
import { VAULT_BY_ID, vaultHref } from "@/config/vaults";
import housesJson from "@/data/houses.json";
import railJson from "@/data/rail.json";
import { formatMoney } from "@/domain/money";
import type { Category, House, MediaImage, Product, TierId } from "@/domain/types";
import { isAuthenticated, loginHref } from "@/state/auth";

export interface VaultChambersProps {
  activeVault: TierId;
  /** Products of activeVault only. */
  products: Product[];
  focusedId: string | null;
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
  onAddToBag,
}: VaultChambersProps) {
  const navigate = useNavigate();
  const vault = VAULT_BY_ID[activeVault];

  // Category filter inside vaults with multiple categories
  const [selectedCategory, setSelectedCategory] = React.useState<Category | undefined>(undefined);

  // Premium Vault: Editorial Lookbook vs. Technical Material Breakdown photo toggle
  const [premiumMode, setPremiumMode] = React.useState<"editorial" | "technical">("editorial");

  // Elite Vault: Configurable progress bar state
  const [elitePercent, setElitePercent] = React.useState(68);
  const [eliteStateOverride, setEliteStateOverride] =
    React.useState<UnlockVisualState | undefined>(undefined);

  const isEliteUnlocked =
    eliteStateOverride === "unlocked" || (eliteStateOverride === undefined && elitePercent >= 100);

  // Full product detail dialog state (supports authenticated ?piece= deep links across vaults)
  const [selectedItem, setSelectedItem] = React.useState<Product | null>(null);
  const [dismissedFocusedId, setDismissedFocusedId] = React.useState<string | null>(null);

  const focusedMatch =
    focusedId &&
    focusedId !== dismissedFocusedId &&
    (activeVault !== "elite" || isEliteUnlocked)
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

  const triggerUnlockSequence = () => {
    setEliteStateOverride("unlocking");
    setElitePercent(100);
    window.setTimeout(() => {
      setEliteStateOverride("unlocked");
    }, 1100);
  };

  const handleSliderChange = (nextVal: number) => {
    setEliteStateOverride(undefined);
    setElitePercent(nextVal);
  };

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

  const showCatalogGrid = activeVault !== "elite" || isEliteUnlocked;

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
                {showCatalogGrid
                  ? `Showing ${filteredProducts.length} ${filteredProducts.length === 1 ? "piece" : "pieces"} in ${vault.name}. Click any piece for full details, sizing, and specifications.`
                  : "8,848m · The Summit · Member-Exclusive Drops"}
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

            {/* Elite Unlock Simulator (dev only) */}
            {activeVault === "elite" && import.meta.env.DEV && (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface-raised px-4 py-2.5">
                <label
                  htmlFor="elite-progress-sim"
                  className="text-xs font-medium text-ink-muted"
                >
                  Simulate Threshold ({elitePercent}%):
                </label>
                <input
                  id="elite-progress-sim"
                  type="range"
                  min={0}
                  max={100}
                  value={elitePercent}
                  onChange={(e) => handleSliderChange(Number(e.target.value))}
                  className="w-28 cursor-pointer accent-ink"
                />
                <button
                  type="button"
                  onClick={triggerUnlockSequence}
                  className="cursor-pointer rounded-md border border-line-strong bg-surface px-3 py-1 text-xs font-semibold text-ink transition hover:bg-primary hover:text-primary-foreground"
                >
                  Test Unlock
                </button>
              </div>
            )}
          </div>

          {/* Category Filter Row */}
          {showCatalogGrid && availableCategories.length > 1 && (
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
                    : "border-line bg-surface text-ink hover:border-line-strong"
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
                        : "border-line bg-surface text-ink hover:border-line-strong"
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

          {/* Elite Progress Bar (Pure White Layout) */}
          {activeVault === "elite" && (
            <div className="mt-6">
              <EliteUnlockProgressBar percentage={elitePercent} state={eliteStateOverride} />
            </div>
          )}

          {/* Product Arrangement: Amazon-style 4-column grid when open/unlocked, sealed cards when Elite locked */}
          {showCatalogGrid ? (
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
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {products.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col items-center justify-center rounded-xl border border-line bg-surface-raised p-8 text-center"
                >
                  <div className="flex size-12 items-center justify-center rounded-full border border-line bg-surface text-ink-muted">
                    <Lock className="size-5" aria-hidden="true" />
                  </div>
                  <p className="mt-4 mb-0 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
                    {item.edition.label}
                  </p>
                  <h3 className="mt-1.5 mb-0 text-base font-semibold text-ink">
                    Sealed Summit Archive
                  </h3>
                  <p className="mt-2 mb-0 text-xs leading-relaxed text-ink-muted">
                    Reach 100% summit clearance above to reveal garment details, specifications, and pricing.
                  </p>
                </div>
              ))}
            </div>
          )}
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
