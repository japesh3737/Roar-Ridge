import { Lock } from "lucide-react";
import { Link } from "react-router";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { Price } from "@/components/product/Price";
import tiersJson from "@/config/tiers.json";
import { VAULT_BY_ID, VAULT_ORDER } from "@/config/vaults";
import { priceBand } from "@/domain/tier-engine";
import type { TierConfig, TierId } from "@/domain/types";

const TIERS = tiersJson as TierConfig;

export interface ChamberTilesProps {
  /** The vault being shown; omitted on the landing page, where the first vault's facts are shown. */
  activeVault?: TierId;
  /** Anchor id, e.g. "vaults" on the landing page. */
  id?: string;
  className?: string;
}

/**
 * "Ascend the Chambers" (FEATURE_INVENTORY F22, F23): four numbered tiles with the price band each vault covers,
 * and a four-fact banner for the active vault. Links into each vault. Vault-agnostic: values come from config.
 */
export function ChamberTiles({ activeVault, id, className }: ChamberTilesProps) {
  const shown = VAULT_BY_ID[activeVault ?? VAULT_ORDER[0]];
  return (
    <section id={id} aria-labelledby="chambers-title" className={`scroll-mt-24 border-y border-line bg-surface px-[var(--frame-inset)] py-[calc(var(--rhythm-section)/2)] text-ink ${className ?? ""}`}>
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 border-b border-line pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="m-0 inline-flex items-center gap-2 text-ink-muted type-label">
              <SnowLeopardEmblem className="size-4" />
              <span>Four vaults · one ascent</span>
            </p>
            <h2 id="chambers-title" className="mt-3 mb-0 font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.02em]">
              Ascend the Chambers
            </h2>
          </div>

          <nav aria-label="Vaults" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                  className={`flex min-w-36 flex-col items-start border px-4 py-3 text-left no-underline transition-colors [transition-duration:var(--dur-swift)] ${
                    current ? "border-line-strong bg-ink text-surface" : "border-line text-ink hover:border-line-strong"
                  }`}
                >
                  <span className="flex w-full items-center justify-between opacity-75 type-data">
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
                  <span className="mt-1 font-semibold type-label">{vault.name.replace(" Vault", "")}</span>
                  <span className="mt-0.5 text-xs opacity-75">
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
        </div>

        <dl className="mt-8 mb-0 grid gap-4 border border-line p-6 md:grid-cols-4">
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
            <dd className="m-0 mt-1 text-sm">{shown.access === "gated" ? "Sealed: unlocks as you climb" : "Open to every visitor"}</dd>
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
