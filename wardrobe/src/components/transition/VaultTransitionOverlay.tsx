import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { VAULT_BY_ID } from "@/config/vaults";
import { formatMoney } from "@/domain/money";
import type { ProductSummary, TierId } from "@/domain/types";

export interface VaultTransitionOverlayProps {
  garment: ProductSummary | null;
  targetTier: TierId | null;
  active: boolean;
}

/**
 * Transition Choreography (Brief §2 & §4):
 * Animated ascent overlay triggered when a user selects a garment in the catalog,
 * evaluating its price tier and routing seamlessly into the target Vault.
 */
export default function VaultTransitionOverlay({
  garment,
  targetTier,
  active,
}: VaultTransitionOverlayProps) {
  if (!active || !targetTier) return null;
  const meta = VAULT_BY_ID[targetTier];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#09090b]/95 px-6 text-white backdrop-blur-xl animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg border border-white/15 bg-black/70 p-8 text-center shadow-2xl">
        <div className="mx-auto flex size-14 items-center justify-center border border-white/20 bg-white/5">
          <SnowLeopardEmblem className="size-8 animate-pulse text-white" />
        </div>

        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.32em] text-red-400">
          Ascending
        </p>

        {garment ? (
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
            {garment.name} · {formatMoney(garment.price)}
          </p>
        ) : null}

        <h2 className="mt-4 text-3xl font-bold uppercase tracking-[0.14em] sm:text-4xl">
          {meta.name}
        </h2>
        <p className="mt-2 text-xs font-medium uppercase tracking-[0.28em] text-neutral-300">
          {meta.elevation.label}
        </p>

        {/* Ascent progress bar */}
        <div className="mt-7 h-1 w-full overflow-hidden bg-white/10">
          <div className="h-full w-full origin-left animate-[vault-ascent_0.85s_cubic-bezier(0.22,1,0.36,1)_forwards] bg-gradient-to-r from-red-600 via-white to-white" />
        </div>

        <p className="mt-4 text-[11px] text-neutral-400">{meta.description}</p>
      </div>
    </div>
  );
}
