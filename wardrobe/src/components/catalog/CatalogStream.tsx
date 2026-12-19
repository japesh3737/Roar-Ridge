import type { CSSProperties } from "react";
import { Mountain } from "lucide-react";
import { GarmentCard } from "@/components/catalog/GarmentCard";
import { layoutSpans } from "@/components/catalog/rhythm";
import { CATEGORIES } from "@/components/catalog/categories";
import { SealedCard } from "@/components/catalog/SealedCard";
import { isSealed, type CatalogEntry, type Category, type House } from "@/domain/types";

export interface CatalogStreamProps {
  entries: CatalogEntry[];
  /** Current filter; undefined = all. The URL (?category=) owns it. */
  category?: Category;
  onCategoryChange?: (category: Category | undefined) => void;
  hasMore?: boolean;
  onLoadMore?: () => void;
  /** Houses, to name each piece's house on its card. */
  houses?: House[];
  className?: string;
}

/** Continuous catalog stream (brief §2): variable-rhythm link cards, each opening its vault. */
export default function CatalogStream({ entries, category, onCategoryChange, hasMore, onLoadMore, houses, className }: CatalogStreamProps) {
  const houseName = (id?: string) => houses?.find((h) => h.id === id)?.name;
  const spans = layoutSpans(entries.map((e) => e.card.rhythm));
  const filters: { id: Category | undefined; label: string }[] = [{ id: undefined, label: "All" }, ...CATEGORIES];

  return (
    <section id="catalog" aria-labelledby="catalog-title" className={`textured px-[var(--frame-inset)] py-[var(--rhythm-section)] ${className ?? ""}`}>
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col justify-between gap-6 border-b border-line pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="m-0 inline-flex items-center gap-2 text-ink-muted type-label">
              <Mountain className="size-3.5" aria-hidden="true" />
              <span>The catalog · Four vaults</span>
            </p>
            <h2 id="catalog-title" className="mt-3 mb-0 font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.02em]">
              Choose a piece. Ascend to the vault that holds it.
            </h2>
            <p className="mt-3 mb-0 max-w-[60ch] text-sm leading-relaxed text-ink-muted">
              Every piece lives in one of four vaults, from Executive at the foothills to Elite at the summit. Select one and you rise straight into its vault.
            </p>
          </div>

          {onCategoryChange && (
            <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
              {filters.map((f) => {
                const active = category === f.id;
                return (
                  <button
                    key={f.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onCategoryChange(f.id)}
                    className={`min-h-11 border px-4 type-label ${active ? "border-line-strong bg-ink text-surface" : "border-line text-ink hover:border-line-strong"}`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          )}
        </header>

        {entries.length === 0 ? (
          <p className="mt-12 text-ink-muted">Nothing in this category yet.</p>
        ) : (
          <ul className="mt-12 grid list-none grid-cols-1 gap-[var(--gutter)] p-0 md:grid-cols-12">
            {entries.map((entry, i) => (
              <li key={entry.id} style={{ "--span": spans[i] } as CSSProperties} className="md:col-span-[var(--span)]">
                {isSealed(entry) ? (
                  <SealedCard entry={entry} />
                ) : (
                  <GarmentCard product={entry} rhythm={entry.card.rhythm} origin="catalog" houseName={houseName(entry.house)} />
                )}
              </li>
            ))}
          </ul>
        )}

        {hasMore && onLoadMore && (
          <button type="button" onClick={onLoadMore} className="mx-auto mt-12 block min-h-11 border border-line-strong px-6 type-label">
            More pieces
          </button>
        )}
      </div>
    </section>
  );
}
