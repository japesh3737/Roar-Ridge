import { ShoppingBag, Star } from "lucide-react";
import { Media } from "@/components/media/Media";
import { formatMoney } from "@/domain/money";
import type { MediaImage, Product, Vault } from "@/domain/types";

export interface VaultProductCardProps {
  product: Product;
  vault: Vault;
  houseName?: string;
  swatch?: { color: string; trim: string };
  imageRole?: MediaImage["role"];
  highlighted?: boolean;
  onOpenDetails: (product: Product) => void;
  onAddToBag: (product: Product, variantId?: string) => void;
}

const imageOf = (p: Product, role: MediaImage["role"] = "product"): MediaImage | undefined =>
  p.media.images.find((i) => i.role === role) ??
  p.media.images.find((i) => i.role === "product") ??
  p.media.images[0];

/**
 * Amazon-style vertical product card on a crisp white surface.
 * Clicking the card opens the full product detail dialog; the footer buttons offer direct Add to Bag.
 */
export function VaultProductCard({
  product,
  vault,
  houseName,
  swatch,
  imageRole = "product",
  highlighted = false,
  onOpenDetails,
  onAddToBag,
}: VaultProductCardProps) {
  const displayImage = imageOf(product, imageRole);
  const firstAvailable = product.variants.find((v) => v.stock !== "out");
  const availableSizes = product.variants.filter((v) => v.stock !== "out").map((v) => v.size);
  const hasLowStock = product.variants.some((v) => v.stock === "low");
  const reviewCount = product.edition.run ?? 48;

  return (
    <article
      className={`vault-card group flex flex-col overflow-hidden rounded-lg border bg-surface text-ink transition-[transform,box-shadow,border-color] duration-300 hover:border-line-strong hover:shadow-md ${
        highlighted ? "border-line-strong ring-2 ring-ink ring-offset-2 ring-offset-surface" : "border-line"
      }`}
    >
      <button
        type="button"
        onClick={() => onOpenDetails(product)}
        className="flex flex-1 cursor-pointer flex-col text-left"
        aria-label={`View full details for ${product.name}`}
      >
        {/* Clean product image frame */}
        <div className="vault-card-frame relative aspect-[4/5] w-full overflow-hidden border-b border-line bg-surface-raised">
          <div
            key={vault.id === "premium" ? imageRole : "static"}
            className={vault.id === "premium" ? "vault-card-media-swap size-full" : "size-full"}
          >
            <Media
              image={displayImage}
              ratio="4 / 5"
              sizes="(min-width: 1024px) 22vw, (min-width: 640px) 46vw, 92vw"
              placeholderLabel={`${product.line} · ${product.edition.label}`}
              className="size-full transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          {imageRole === "detail" && (
            <span className="absolute left-3 top-3 rounded-md border border-line bg-surface/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">
              Material Spec
            </span>
          )}
        </div>

        {/* Amazon-style structured card body */}
        <div className="flex flex-1 flex-col gap-2 p-3.5">
          {/* Swatch dots & available sizes */}
          <div className="flex items-center justify-between gap-2">
            {swatch ? (
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span
                  className="size-4 rounded-full border border-line-strong"
                  style={{ backgroundColor: swatch.color }}
                />
                <span
                  className="size-4 rounded-full border border-line"
                  style={{ backgroundColor: swatch.trim }}
                />
              </div>
            ) : (
              <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                {product.category}
              </span>
            )}
            <span className="text-[11px] text-ink-muted">
              {availableSizes.length > 0 ? availableSizes.join(" · ") : "Waitlist"}
            </span>
          </div>

          {/* House & Title */}
          <div>
            <p className="m-0 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              {houseName ? `${houseName} · ` : ""}
              {product.line}
            </p>
            <h4 className="mt-0.5 mb-0 line-clamp-2 text-sm font-semibold leading-snug text-ink">
              {product.name}
            </h4>
          </div>

          {/* Rating & Edition badge */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-ink">4.8</span>
            <span className="inline-flex items-center gap-0.5 text-star" aria-hidden="true">
              <Star className="size-3.5 fill-current" />
              <Star className="size-3.5 fill-current" />
              <Star className="size-3.5 fill-current" />
              <Star className="size-3.5 fill-current" />
              <Star className="size-3.5 fill-current" />
            </span>
            <span className="text-ink-muted">({reviewCount})</span>
          </div>

          {/* Edition highlight badge */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-block rounded bg-deal-bg px-2 py-0.5 text-[11px] font-semibold text-deal-ink">
              {product.edition.label}
            </span>
            {product.specs[0] && (
              <span className="rounded border border-line bg-surface-raised px-2 py-0.5 text-[11px] text-ink-muted">
                {product.specs[0].label}: {product.specs[0].value}
              </span>
            )}
          </div>

          {/* Price in Rupees */}
          <div className="mt-auto pt-1">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-ink">
                {formatMoney(product.price)}
              </span>
              <span className="text-[11px] text-ink-muted">Incl. all taxes</span>
            </div>
            <p className="mt-1 mb-0 text-xs text-ink-muted">
              FREE delivery · <span className="font-medium text-ink">{vault.name}</span>
            </p>
            <p className="mt-0.5 mb-0 text-[11px] text-ink-muted">
              {firstAvailable
                ? hasLowStock
                  ? "Only a few left in stock"
                  : "In stock · Ready to dispatch"
                : "Currently out of stock"}
            </p>
          </div>
        </div>
      </button>

      {/* Independent Action Footer */}
      <footer className="flex items-center gap-2 border-t border-line bg-surface-raised/50 p-3">
        <button
          type="button"
          onClick={() => onOpenDetails(product)}
          className="flex-1 cursor-pointer rounded-md border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink transition hover:bg-surface-sunken"
        >
          Details
        </button>
        <button
          type="button"
          disabled={!firstAvailable}
          onClick={() => onAddToBag(product, firstAvailable?.id)}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ShoppingBag className="size-3.5" aria-hidden="true" />
          <span>Add to Bag</span>
        </button>
      </footer>
    </article>
  );
}
