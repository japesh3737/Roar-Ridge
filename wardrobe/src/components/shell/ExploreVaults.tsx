import * as React from "react";
import { ArrowUpRight, Compass, Lock, X } from "lucide-react";
import { Link, useLocation } from "react-router";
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

export interface ExploreVaultsProps {
  /** "floating" renders an anchored pill on Home (no navbar); "navbar" integrates into SiteHeader. */
  variant?: "floating" | "navbar";
  className?: string;
}

/**
 * "Explore" trigger that reveals the four tiered Vaults
 * (Executive white, Premium silver shine, Luxury maroon shine, Elite gold shine).
 */
export function ExploreVaults({ variant = "navbar", className }: ExploreVaultsProps) {
  const location = useLocation();
  const [openOn, setOpenOn] = React.useState<string | null>(null);
  const open = openOn === location.key;
  const setOpen = (next: boolean) => setOpenOn(next ? location.key : null);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const btnRef = React.useRef<HTMLButtonElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const panelId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        btnRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpenOn(null);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const isFloating = variant === "floating";

  return (
    <div
      ref={rootRef}
      className={`${isFloating ? "fixed right-5 top-5 z-50 sm:right-7 sm:top-6" : "relative"} ${className ?? ""}`}
    >
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className={
          isFloating
            ? "inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-line-strong bg-surface/95 px-5 py-2.5 text-ink backdrop-blur-md transition-colors [transition-duration:var(--dur-swift)] hover:bg-ink hover:text-surface type-label"
            : "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-ink transition-opacity [transition-duration:var(--dur-swift)] hover:opacity-75 type-label"
        }
      >
        {open ? <X className="size-3.5" aria-hidden="true" /> : <Compass className="size-3.5" aria-hidden="true" />}
        <span>Explore</span>
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="region"
          aria-label="Explore Vaults"
          className={`absolute top-[calc(100%+10px)] z-50 w-[min(92vw,36rem)] rounded-xl border border-line-strong bg-surface p-5 text-ink shadow-sm ${
            isFloating ? "right-0" : "left-0"
          }`}
        >
          <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
            <span className="text-ink-muted type-label">Select a Vault</span>
            <span className="text-ink-muted type-data">01 — 04</span>
          </div>

          <nav aria-label="Vaults" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {VAULT_ORDER.map((tierId, index) => {
              const vault = VAULT_BY_ID[tierId];
              const band = priceBand(tierId, TIERS);
              const current = location.pathname === vault.path;
              const sealed = vault.access === "gated";

              return (
                <Link
                  key={tierId}
                  to={vault.path}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`group flex flex-col justify-between rounded-lg border px-4 py-3 text-left no-underline transition-transform [transition-duration:var(--dur-swift)] hover:-translate-y-0.5 ${
                    TILE_FINISH[tierId]
                  } ${current ? "ring-2 ring-ink ring-offset-2 ring-offset-surface" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2 opacity-85 type-data">
                    <span>
                      {String(index + 1).padStart(2, "0")}
                      {current && " · Here"}
                    </span>
                    {sealed ? (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="size-3" aria-hidden="true" />
                        Sealed
                      </span>
                    ) : (
                      <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                    )}
                  </div>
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
        </div>
      )}
    </div>
  );
}
