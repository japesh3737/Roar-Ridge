import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { Price } from "@/components/product/Price";
import { VAULT_BY_ID } from "@/config/vaults";
import { isSealed, type CatalogEntry } from "@/domain/types";

export interface VaultTransitionOverlayProps {
  entry: CatalogEntry | null;
}

/**
 * Legacy ascent plate shown between a card click and navigation.
 * shortcut: deleted in Phase 3 (BUILD_PLAN task 6) when the transition director lands.
 */
export default function VaultTransitionOverlay({ entry }: VaultTransitionOverlayProps) {
  if (!entry) return null;
  const vault = VAULT_BY_ID[entry.tier];

  return (
    <div
      role="status"
      aria-live="polite"
      data-tone="night"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-scrim px-6 text-ink backdrop-blur-xl animate-in fade-in [animation-duration:var(--dur-swift)]"
    >
      <div className="w-full max-w-lg border border-line bg-surface p-8 text-center">
        <div className="mx-auto flex size-14 items-center justify-center border border-line">
          <SnowLeopardEmblem className="size-8 animate-pulse motion-reduce:animate-none" />
        </div>
        <p className="mt-6 text-ink-muted type-label">Ascending</p>
        {!isSealed(entry) && (
          <p className="mt-2 text-ink-muted type-data">
            {entry.name} · <Price money={entry.price} />
          </p>
        )}
        <p className="mt-4 type-display [font-size:clamp(1.75rem,4vw,2.5rem)]">{vault.name}</p>
        <p className="mt-2 text-ink-muted type-data">{vault.elevation.label}</p>
        <div className="mt-7 h-1 w-full overflow-hidden bg-line">
          <div className="h-full w-full origin-left bg-linear-to-r from-signal via-ink to-ink animate-in slide-in-from-left [animation-duration:var(--dur-reveal)] motion-reduce:animate-none" />
        </div>
        <p className="mt-4 text-sm text-ink-muted">{vault.atmosphere}</p>
      </div>
    </div>
  );
}
