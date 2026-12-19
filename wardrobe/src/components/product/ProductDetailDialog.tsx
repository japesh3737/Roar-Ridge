import * as React from "react";
import { Check, Maximize2, Minimize2, RotateCw, ShieldCheck, ShoppingBag, Star, Truck, X } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Media } from "@/components/media/Media";
import { formatMoney } from "@/domain/money";
import type { MediaImage, Product, Vault } from "@/domain/types";

export interface ProductDetailDialogProps {
  product: Product | null;
  vault: Vault;
  houseName?: string;
  onClose: () => void;
  onAddToBag: (product: Product, variantId: string) => void;
}

/**
 * Full product detail modal built on native <dialog> (Top Layer, Esc, light-dismiss).
 * Shows gallery thumbnails, perspective turn control, zoom, size/stock variants, specs, materials, and INR pricing.
 */
export function ProductDetailDialog({
  product,
  vault,
  houseName,
  onClose,
  onAddToBag,
}: ProductDetailDialogProps) {
  const dialogRef = React.useRef<HTMLDialogElement | null>(null);
  const headingId = React.useId();

  // Sync native <dialog>.showModal() / close() with product prop
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (product) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [product]);

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const handleNativeClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = "";
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={headingId}
      onClose={handleNativeClose}
      className="m-auto max-h-[90dvh] w-[min(94vw,64rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl"
    >
      {product ? (
        <ProductDetailContent
          key={product.id}
          product={product}
          vault={vault}
          houseName={houseName}
          headingId={headingId}
          onRequestClose={() => dialogRef.current?.close()}
          onAddToBag={onAddToBag}
        />
      ) : null}
    </dialog>
  );
}

function ProductDetailContent({
  product,
  vault,
  houseName,
  headingId,
  onRequestClose,
  onAddToBag,
}: {
  product: Product;
  vault: Vault;
  houseName?: string;
  headingId: string;
  onRequestClose: () => void;
  onAddToBag: (product: Product, variantId: string) => void;
}) {
  const navigate = useNavigate();
  const [activeImageIdx, setActiveImageIdx] = React.useState(0);
  const [turnAngle, setTurnAngle] = React.useState(180);
  const [zoomed, setZoomed] = React.useState(false);
  const firstInStock = product.variants.find((v) => v.stock !== "out") ?? product.variants[0];
  const [selectedVariantId, setSelectedVariantId] = React.useState(firstInStock?.id ?? "");
  const [justAdded, setJustAdded] = React.useState(false);

  const images: MediaImage[] = product.media.images ?? [];
  const activeImage = images[activeImageIdx] ?? images[0];
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? firstInStock;
  const canAcquire = Boolean(selectedVariant && selectedVariant.stock !== "out");

  const handleAdd = () => {
    if (!selectedVariant || !canAcquire) return;
    onAddToBag(product, selectedVariant.id);
    setJustAdded(true);
  };

  const handleBuyNow = () => {
    if (!selectedVariant || !canAcquire) return;
    onAddToBag(product, selectedVariant.id);
    onRequestClose();
    navigate("/bag");
  };

  const perspectiveDeg = ((turnAngle - 180) / 180) * 16;
  const perspectiveScale = 1 + Math.abs(turnAngle - 180) / 1800;

  return (
    <div className="relative bg-surface p-5 sm:p-8">
      <button
        type="button"
        onClick={onRequestClose}
        aria-label="Close product details"
        className="sticky float-right top-0 z-20 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:bg-primary hover:text-primary-foreground"
      >
        <X className="size-4" aria-hidden="true" />
      </button>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Column: Image Gallery + Turn Control */}
            <div className="space-y-3 lg:col-span-6">
              <div className="relative overflow-hidden rounded-xl border border-line bg-surface-raised">
                <div
                  className={`relative overflow-hidden transition-all duration-300 ${
                    zoomed ? "aspect-square cursor-zoom-out" : "aspect-[4/5]"
                  }`}
                  style={{
                    transform: zoomed
                      ? "scale(1.18)"
                      : `perspective(900px) rotateY(${perspectiveDeg}deg) scale(${perspectiveScale})`,
                  }}
                >
                  <Media
                    image={activeImage}
                    ratio={zoomed ? "1 / 1" : "4 / 5"}
                    sizes="(min-width: 1024px) 44vw, 90vw"
                    priority
                    placeholderLabel={`${product.line} · ${product.edition.label}`}
                    className="size-full"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink backdrop-blur-sm transition hover:bg-primary hover:text-primary-foreground"
                >
                  {zoomed ? (
                    <>
                      <Minimize2 className="size-3.5" aria-hidden="true" />
                      <span>Reset Zoom</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="size-3.5" aria-hidden="true" />
                      <span>Zoom</span>
                    </>
                  )}
                </button>
              </div>

              {/* Turn control */}
              <div className="flex items-center gap-3 rounded-lg border border-line bg-surface-raised px-4 py-2.5">
                <RotateCw className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <label
                  htmlFor="product-turn-slider"
                  className="shrink-0 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted"
                >
                  Turn ({turnAngle}°)
                </label>
                <input
                  id="product-turn-slider"
                  type="range"
                  min={0}
                  max={360}
                  value={turnAngle}
                  onChange={(e) => setTurnAngle(Number(e.target.value))}
                  className="w-full cursor-pointer accent-ink"
                />
              </div>

              {/* Image Thumbnails */}
              {images.length > 1 ? (
                <div className="flex flex-wrap gap-2" role="group" aria-label="Product views">
                  {images.map((img, idx) => (
                    <button
                      key={`${img.role}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-pressed={idx === activeImageIdx}
                      className={`flex cursor-pointer items-center gap-2 overflow-hidden rounded-lg border p-1 pr-3 text-xs font-medium capitalize transition ${
                        idx === activeImageIdx
                          ? "border-line-strong bg-surface-sunken text-ink ring-1 ring-ink"
                          : "border-line bg-surface text-ink-muted hover:border-line-strong"
                      }`}
                    >
                      <img
                        src={img.src}
                        alt=""
                        className="size-10 rounded object-cover"
                      />
                      <span>{img.role}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Right Column: Full Product Information */}
            <div className="flex flex-col gap-5 lg:col-span-6">
              <div>
                <p className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                  {vault.name} · {houseName ? `${houseName} · ` : ""}
                  {product.line}
                </p>
                <h1
                  id={headingId}
                  className="mt-1.5 mb-0 font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl"
                >
                  {product.name}
                </h1>

                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-ink">
                    <span>4.8</span>
                    <span className="inline-flex text-star" aria-hidden="true">
                      <Star className="size-3.5 fill-current" />
                      <Star className="size-3.5 fill-current" />
                      <Star className="size-3.5 fill-current" />
                      <Star className="size-3.5 fill-current" />
                      <Star className="size-3.5 fill-current" />
                    </span>
                  </span>
                  <span className="rounded bg-deal-bg px-2 py-0.5 font-semibold text-deal-ink">
                    {product.edition.label}
                  </span>
                  <span className="rounded border border-line bg-surface-raised px-2 py-0.5 capitalize text-ink-muted">
                    {product.category}
                  </span>
                </div>
              </div>

              {/* Price block */}
              <div className="rounded-xl border border-line bg-surface-raised p-4">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-3xl font-bold tracking-tight text-ink">
                    {formatMoney(product.price)}
                  </span>
                  <span className="text-xs text-ink-muted">Inclusive of all taxes</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-savings-bg px-2.5 py-1 font-medium text-savings-ink">
                    <Truck className="size-3.5" aria-hidden="true" />
                    <span>FREE Insured Vault Delivery</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-ink-muted">
                    <ShieldCheck className="size-3.5 text-ink" aria-hidden="true" />
                    <span>Authentic {vault.elevation.label} provenance</span>
                  </span>
                </div>
              </div>

              {/* Full Summary */}
              <div>
                <h2 className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                  Overview
                </h2>
                <p className="mt-1.5 mb-0 text-sm leading-relaxed text-ink">{product.summary}</p>
              </div>

              {/* Size / Variant Selector */}
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    Select Size
                  </h2>
                  {selectedVariant ? (
                    <span className="text-xs font-medium text-ink">
                      {selectedVariant.stock === "in"
                        ? "In stock"
                        : selectedVariant.stock === "low"
                        ? "Low stock — few remaining"
                        : "Out of stock"}
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Available sizes">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant?.id;
                    const out = variant.stock === "out";
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={out}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setJustAdded(false);
                        }}
                        className={`inline-flex min-w-14 cursor-pointer items-center justify-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold transition ${
                          isSelected
                            ? "border-line-strong bg-primary text-primary-foreground"
                            : "border-line bg-surface text-ink hover:border-line-strong"
                        } disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through`}
                      >
                        {isSelected ? <Check className="size-3" aria-hidden="true" /> : null}
                        <span>{variant.size}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Technical Specifications */}
              {product.specs.length > 0 ? (
                <div>
                  <h2 className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    Product Specifications
                  </h2>
                  <dl className="mt-2 mb-0 grid grid-cols-2 gap-3 rounded-xl border border-line bg-surface-raised p-4 sm:grid-cols-3">
                    {product.specs.map((spec) => (
                      <div key={spec.label}>
                        <dt className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                          {spec.label}
                        </dt>
                        <dd className="m-0 mt-0.5 text-sm font-semibold text-ink">{spec.value}</dd>
                      </div>
                    ))}
                    {product.edition.run ? (
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                          Edition Run
                        </dt>
                        <dd className="m-0 mt-0.5 text-sm font-semibold text-ink">
                          {product.edition.run} pieces
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
              ) : null}

              {/* Materials & Craftsmanship */}
              {product.materials.length > 0 ? (
                <div>
                  <h2 className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    Materials &amp; Craftsmanship
                  </h2>
                  <ul className="mt-2 mb-0 list-disc space-y-1 pl-5 text-sm text-ink">
                    {product.materials.map((mat) => (
                      <li key={mat}>{mat}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Purchase Actions */}
              <div className="mt-auto flex flex-col gap-2.5 border-t border-line pt-4 sm:flex-row">
                <button
                  type="button"
                  disabled={!canAcquire}
                  onClick={handleAdd}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {justAdded ? (
                    <>
                      <Check className="size-4" aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="size-4" aria-hidden="true" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={!canAcquire}
                  onClick={handleBuyNow}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-md border border-line-strong bg-surface px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition hover:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Buy Now
                </button>
              </div>

              {justAdded ? (
                <p className="m-0 text-right text-xs text-ink-muted">
                  Added size {selectedVariant?.size} to your bag.{" "}
                  <Link
                    to="/bag"
                    onClick={onRequestClose}
                    className="font-semibold text-ink underline underline-offset-4"
                  >
                    Open Bag →
                  </Link>
                </p>
              ) : null}
            </div>
          </div>
        </div>
  );
}
