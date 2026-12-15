import { Lock } from "lucide-react";
import { Link } from "react-router";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { Price } from "@/components/product/Price";
import tiersJson from "@/config/tiers.json";
import { VAULT_BY_ID, VAULT_ORDER } from "@/config/vaults";
import { priceBand } from "@/domain/tier-engine";
import type { TierConfig, TierId } from "@/domain/types";

const TIERS = tiersJson as TierConfig;

const TILE_FINISH: Record<TierId, string> = {
  executive: "vault-tile-executive",
  premium: "vault-tile-premium",
  luxury: "vault-tile-luxury",
  elite: "vault-tile-elite",
};

export interface ChamberTilesProps {
  /** The vault being shown; omitted when no active vault is selected. */
  activeVault?: TierId;
  /** Anchor id, e.g. "vaults". */
  id?: string;
  className?: string;
}

/**
 * Centered top 4-Vault selector (Executive white, Premium silver shine, Luxury maroon shine, Elite gold shine)
 * followed by the four-fact banner for the active vault.
 */
export function ChamberTiles({ activeVault, id, className }: ChamberTilesProps) {
  const shown = VAULT_BY_ID[activeVault ?? VAULT_ORDER[0]];

  return (
    <section
      id={id}
      aria-labelledby="chambers-title"
      className={`scroll-mt-24 border-b border-line bg-surface px-[var(--frame-inset)] py-8 text-ink ${className ?? ""}`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center gap-6 border-b border-line pb-8 text-center">
          <nav
            aria-label="Vaults"
            className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {VAULT_ORDER.map((tierId, index) => {
              const vault = VAULT_BY_ID[tierId];
              const band = priceBand(tierId, TIERS);
              const current = tierId === activeVault;
              const sealed = vault.access === "gated";
              return (
                <Link
                  key={tierId}
                  to={vault.path}
                  aria-current={current ? "page" : undefined}
                  className={`flex flex-col items-start rounded-lg border px-4 py-3.5 text-left no-underline transition-transform [transition-duration:var(--dur-swift)] hover:-translate-y-0.5 ${
                    TILE_FINISH[tierId]
                  } ${current ? "ring-2 ring-ink ring-offset-2 ring-offset-surface" : ""}`}
                >
                  <span className="flex w-full items-center justify-between opacity-85 type-data">
                    <span>
                      {String(index + 1).padStart(2, "0")}
                      {current && " · Here"}
                    </span>
                    {sealed && (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="size-3" aria-hidden="true" />
                        Sealed
                      </span>
                    )}
                  </span>
                  <span className="mt-1.5 font-semibold type-label">
                    {vault.name.replace(" Vault", "")}
                  </span>
                  <span className="mt-0.5 text-xs opacity-85">
                    {band.max && band.min.amount === 0 ? (
                      <>
                        Under <Price money={band.max} />
                      </>
                    ) : band.max ? (
                      <>
                        <Price money={band.min} /> – <Price money={band.max} />
                      </>
                    ) : (
                      <>
                        <Price money={band.min} /> and above
                      </>
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col items-center">
            <p className="m-0 inline-flex items-center gap-2 text-ink-muted type-label">
              <SnowLeopardEmblem className="size-4" />
              <span>Four vaults · one ascent</span>
            </p>
            <h2
              id="chambers-title"
              className="mt-2 mb-0 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.08] font-semibold tracking-[-0.02em]"
            >
              Ascend the Chambers
            </h2>
          </div>
        </div>

        <dl className="mt-6 mb-0 grid gap-4 rounded-lg border border-line bg-surface p-5 md:grid-cols-4">
          <div>
            <dt className="text-ink-muted type-label">Chamber</dt>
            <dd className="m-0 mt-1 font-semibold type-label">{shown.name}</dd>
          </div>
          <div>
            <dt className="text-ink-muted type-label">Elevation</dt>
            <dd className="m-0 mt-1 font-semibold type-label">{shown.elevation.label}</dd>
          </div>
          <div>
            <dt className="text-ink-muted type-label">Access</dt>
            <dd className="m-0 mt-1 text-sm">
              {shown.access === "gated" ? "Sealed: unlocks as you climb" : "Open to every visitor"}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted type-label">Atmosphere</dt>
            <dd className="m-0 mt-1 text-sm">{shown.atmosphere}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
