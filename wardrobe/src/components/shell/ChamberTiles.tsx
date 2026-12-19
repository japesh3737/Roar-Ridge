import { Lock } from "lucide-react";
import { Link } from "react-router";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import tiersJson from "@/config/tiers.json";
import { VAULT_BY_ID, VAULT_ORDER } from "@/config/vaults";
import { formatMoney } from "@/domain/money";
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
 * Left-aligned compact pill switcher for the 4 Vaults (Executive white, Premium silver shine,
 * Luxury maroon shine, Elite gold/navy shine) followed by the active vault's fact banner.
 */
export function ChamberTiles({ activeVault, id, className }: ChamberTilesProps) {
  const shown = VAULT_BY_ID[activeVault ?? VAULT_ORDER[0]];

  return (
    <section
      id={id}
      aria-labelledby="chambers-title"
      className={`scroll-mt-24 border-b border-line bg-surface px-[var(--frame-inset)] py-6 text-ink ${className ?? ""}`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-start gap-5 border-b border-line pb-6 text-left">
          <nav
            aria-label="Vaults"
            className="flex flex-wrap items-center justify-start gap-2.5"
          >
            {VAULT_ORDER.map((tierId, index) => {
              const vault = VAULT_BY_ID[tierId];
              const band = priceBand(tierId, TIERS);
              const current = tierId === activeVault;
              const sealed = vault.access === "gated";
              const bandLabel =
                band.max && band.min.amount === 0
                  ? `Under ${formatMoney(band.max)}`
                  : band.max
                    ? `${formatMoney(band.min)} – ${formatMoney(band.max)}`
                    : `${formatMoney(band.min)} and above`;

              return (
                <Link
                  key={tierId}
                  to={vault.path}
                  title={`${vault.name} · ${bandLabel}`}
                  aria-current={current ? "page" : undefined}
                  aria-label={`${vault.name} (${bandLabel})${current ? ", current vault" : ""}`}
                  className={`vault-pill inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 whitespace-nowrap no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                    TILE_FINISH[tierId]
                  }`}
                >
                  <span className="text-[10px] leading-none opacity-75 type-data">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[11px] font-semibold leading-none tracking-[0.12em] uppercase">
                    {vault.name.replace(" Vault", "")}
                  </span>
                  {sealed && (
                    <Lock className="size-3 shrink-0 opacity-80" aria-hidden="true" />
                  )}
                  {current && (
                    <span
                      className="size-1.5 shrink-0 rounded-full bg-current opacity-85"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col items-start">
            <p className="m-0 inline-flex items-center gap-2 text-ink-muted type-label">
              <SnowLeopardEmblem className="size-4" />
              <span>Four vaults · one ascent</span>
            </p>
            <h2
              id="chambers-title"
              className="mt-1.5 mb-0 font-display text-[clamp(1.5rem,2.8vw,2.25rem)] leading-[1.08] font-semibold tracking-[-0.02em]"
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
