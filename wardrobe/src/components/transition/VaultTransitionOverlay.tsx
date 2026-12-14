import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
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
      data-tone="night"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-scrim px-6 text-ink backdrop-blur-xl animate-in fade-in [animation-duration:var(--dur-swift)]"
    >
      <div className="w-full max-w-lg border border-line bg-surface p-8 text-center">
        <SnowLeopardEmblem className="mx-auto size-10" />
        <p className="mt-6 text-ink-muted type-label">Ascending</p>
        {!isSealed(entry) && <p className="mt-2 text-ink-muted type-data">{entry.name}</p>}
        <p className="mt-4 type-display [font-size:clamp(1.75rem,4vw,2.5rem)]">{vault.name}</p>
        <p className="mt-2 text-ink-muted type-data">{vault.elevation.label}</p>
        <div className="mt-7 h-px w-full overflow-hidden bg-line">
          <div className="h-full w-full origin-left bg-ink animate-in slide-in-from-left [animation-duration:var(--dur-reveal)]" />
        </div>
      </div>
    </div>
  );
}
