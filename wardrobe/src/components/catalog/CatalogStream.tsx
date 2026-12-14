import * as React from "react";
import { ArrowUpRight, Lock, Mountain } from "lucide-react";
import { VAULT_BY_ID } from "@/config/vaults";
import { formatMoney } from "@/domain/money";
import type { Category, ProductSummary } from "@/domain/types";

const CATEGORIES: { id: "all" | Category; label: string }[] = [
  { id: "all", label: "All Classifications" },
  { id: "outerwear", label: "Outerwear" },
  { id: "hoodies", label: "Hoodies" },
  { id: "structured", label: "Structured Garments" },
  { id: "accessories", label: "Accessories" },
];

export interface CatalogStreamProps {
  entries: ProductSummary[];
  onRouteToVault: (entry: ProductSummary) => void;
}

/**
 * Below-the-Fold Continuous Catalog Stream (Brief §2)
 * Variable layout rhythms (oversized lookbook shots + technical detail cards)
 * with Pricing-Based Smart Routing on click.
 */
export default function CatalogStream({ entries, onRouteToVault }: CatalogStreamProps) {
  const [category, setCategory] = React.useState<"all" | Category>("all");

  const filtered = React.useMemo(
    () =>
      category === "all"
        ? entries
        : entries.filter((item) => item.category === category),
    [category, entries]
  );

  return (
    <section
      id="catalog"
      className="border-t border-border bg-[#f6f1e9] px-6 py-20 text-[#111111]"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9b0b1e]">
              <Mountain className="size-3.5" />
              <span>The catalog</span>
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
              Select any garment to ascend into its Vault.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5c554c]">
              Every piece lives at its own altitude. Choose one and ascend into the vault that
              holds it.
            </p>
          </div>

          {/* Classification Filters */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition ${
                    active
                      ? "bg-[#111111] text-[#f6f1e9]"
                      : "border border-[#d8cfc1] bg-transparent text-[#4b453d] hover:border-[#111111] hover:text-[#111111]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Variable Rhythm Media Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
          {filtered.map((item) => {
            const tierId = item.tier;
            const tier = VAULT_BY_ID[tierId];
            const isOversized = item.card.rhythm === "oversized";
            const isTechnical = item.card.rhythm === "technical";
            const colSpan = isOversized
              ? "md:col-span-7"
              : isTechnical
              ? "md:col-span-5"
              : "md:col-span-6";

            return (
              <article
                key={item.id}
                onClick={() => onRouteToVault(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onRouteToVault(item);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`${item.name}, ${formatMoney(item.price)}. Opens the ${tier.name}`}
                className={`${colSpan} group relative flex cursor-pointer flex-col overflow-hidden border border-[#ddd4c6] bg-[#fffdf9] transition-all duration-500 hover:-translate-y-1 hover:border-[#111111] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-[#9b0b1e]`}
              >
                <div
                  className={`relative overflow-hidden bg-[#ebe4d8] ${
                    isOversized ? "aspect-[16/10]" : "aspect-[4/3]"
                  }`}
                >
                  {item.image ? (
                    <img
                      src={item.image.src}
                      alt={item.image.alt}
                      width={item.image.width}
                      height={item.image.height}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : null}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                  {/* Top Telemetry */}
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em] text-white">
                    <span className="bg-black/65 px-2.5 py-1 backdrop-blur-sm">
                      {item.edition.label}
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-black/65 px-2.5 py-1 backdrop-blur-sm">
                      {tierId === "elite" && <Lock className="size-3 text-amber-300" />}
                      <span>{tier.name}</span>
                    </span>
                  </div>

                  {/* Bottom Title Overlay for Oversized Lookbook Cards */}
                  <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4 text-white">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-neutral-300">
                        {item.line} · {tier.elevation.label}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">
                        {item.name}
                      </h3>
                    </div>
                    <span className="shrink-0 text-base font-semibold tracking-wide">
                      {formatMoney(item.price)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-end gap-4 p-5">
                  <div className="flex items-center justify-between border-t border-[#ebe4d8] pt-3 text-[11px] font-semibold uppercase tracking-[0.2em]">
                    <span className="text-[#9b0b1e]">
                      Enter the {tier.name}
                    </span>
                    <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
