import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { useNearViewport } from "@/components/showcase/use-near-viewport";
import { VaultLink } from "@/components/transition/VaultLink";
import archiveJson from "@/data/archive.json";
import type { ProductSummary } from "@/domain/types";

// three.js stays in this lazy chunk (CLAUDE.md); it loads only as the archive nears the screen.
const ClothGallery = React.lazy(() => import("@/components/showcase/ClothGallery"));

type ArchiveWork = (typeof archiveJson)[number];
const HEIGHT = "92svh";

export interface ArchiveProps {
  /** Open pieces, to link each work into its vault. */
  products: ProductSummary[];
}

/** The cloth archive (FEATURE_INVENTORY F31, F32): six editorial works on cloth, each a way into a vault. */
export function Archive({ products }: ArchiveProps) {
  const [ref, near] = useNearViewport<HTMLElement>(1.5);
  const works = React.useMemo(
    () =>
      (archiveJson as ArchiveWork[]).map((w) => {
        const piece = products.find((p) => p.id === w.productId);
        return {
          src: w.image,
          title: w.title,
          description: w.description,
          tags: w.tags,
          action: piece ? (
            <VaultLink entry={piece} origin="archive" className="inline-flex min-h-11 items-center gap-2 text-ink type-label">
              Enter the vault with {piece.name}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </VaultLink>
          ) : undefined,
        };
      }),
    [products],
  );

  return (
    <section ref={ref} id="archive" aria-label="Cloth archive" className="scroll-mt-16 border-t border-line pt-14">
      {/* Sized shell: holds the gallery's height so nothing shifts when it loads. */}
      <div style={{ height: HEIGHT }}>
        {near && (
          <React.Suspense fallback={null}>
            <ClothGallery
              height={HEIGHT}
              works={works}
              autoPlay
              links={[
                { label: "Wardrobe", href: "#rail" },
                { label: "Cloth Archive", href: "#archive", active: true },
              ]}
            />
          </React.Suspense>
        )}
      </div>
    </section>
  );
}
