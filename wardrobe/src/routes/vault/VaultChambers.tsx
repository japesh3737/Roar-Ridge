import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  Lock,
  Maximize2,
  RotateCw,
  ShoppingBag,
  X,
} from "lucide-react";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import EliteUnlockProgressBar, {
  type UnlockVisualState,
} from "@/components/unlock/EliteUnlockProgressBar";
import {
  CATALOG_STREAM_ITEMS,
  VAULT_META,
  VAULT_ORDER,
  evaluateVaultTier,
  type CatalogGarment,
  type VaultTierId,
} from "@/data/vaults";

export interface VaultChambersProps {
  activeVault: VaultTierId;
  selectedGarment: CatalogGarment | null;
  onSelectVault: (tier: VaultTierId) => void;
  onAddToBag: (garment: CatalogGarment) => void;
}

/**
 * The Four-Vault Tiered Architecture (Brief §3):
 * Each Vault functions as an independent aesthetic realm with distinct
 * spatial framing, layout cadence, typography treatments, and interactions.
 */
export default function VaultChambers({
  activeVault,
  selectedGarment,
  onSelectVault,
  onAddToBag,
}: VaultChambersProps) {
  const meta = VAULT_META[activeVault];

  // Premium Vault: Dynamic View Toggle (Editorial Lookbook vs. Technical Material Breakdown)
  const [premiumMode, setPremiumMode] = React.useState<"editorial" | "technical">(
    "editorial"
  );

  // Luxury Vault: 360-degree inspection angle, carousel index, and fullscreen zoom
  const luxuryItems = React.useMemo(
    () => CATALOG_STREAM_ITEMS.filter((i) => evaluateVaultTier(i.price) === "luxury"),
    []
  );
  const [luxuryIdx, setLuxuryIdx] = React.useState(0);
  const [inspectAngle, setInspectAngle] = React.useState(0);
  const [zoomOpen, setZoomOpen] = React.useState(false);

  // Elite Vault: Configurable progress bar state (0–99% locked, unlocking transition, 100% unlocked)
  const [elitePercent, setElitePercent] = React.useState(68);
  const [eliteStateOverride, setEliteStateOverride] =
    React.useState<UnlockVisualState | undefined>(undefined);

  React.useEffect(() => {
    if (!selectedGarment) return;
    const tier = evaluateVaultTier(selectedGarment.price);
    if (tier === "luxury") {
      const idx = luxuryItems.findIndex((i) => i.id === selectedGarment.id);
      if (idx >= 0) setLuxuryIdx(idx);
    }
  }, [selectedGarment, luxuryItems]);

  const vaultItems = React.useMemo(
    () =>
      CATALOG_STREAM_ITEMS.filter(
        (item) => evaluateVaultTier(item.price) === activeVault
      ),
    [activeVault]
  );

  const triggerUnlockSequence = () => {
    setEliteStateOverride("unlocking");
    setElitePercent(100);
    window.setTimeout(() => {
      setEliteStateOverride("unlocked");
    }, 1100);
  };

  const handleSliderChange = (nextVal: number) => {
    setEliteStateOverride(undefined);
    setElitePercent(nextVal);
  };

  const activeLuxuryItem = luxuryItems[luxuryIdx] ?? luxuryItems[0];
  const isEliteUnlocked =
    eliteStateOverride === "unlocked" ||
    (eliteStateOverride === undefined && elitePercent >= 100);

  return (
    <section
      id="vaults"
      className="border-t border-white/10 bg-[#0d0c0a] px-6 py-20 text-[#f3eee5]"
    >
      <div className="mx-auto max-w-7xl">
        {/* Vault Ascent Navigator */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-red-400">
              <SnowLeopardEmblem className="size-4 text-red-400" />
              <span>Four-Vault Tiered Architecture</span>
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Ascend the Chambers
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {VAULT_ORDER.map((tierId, index) => {
              const tier = VAULT_META[tierId];
              const isCurrent = tierId === activeVault;
              return (
                <button
                  key={tierId}
                  type="button"
                  onClick={() => onSelectVault(tierId)}
                  className={`flex flex-col items-start border px-4 py-3 text-left transition ${
                    isCurrent
                      ? "border-white bg-white text-black"
                      : "border-white/15 bg-white/[0.03] text-neutral-300 hover:border-white/40 hover:text-white"
                  }`}
                >
                  <span className="flex w-full items-center justify-between text-[9px] font-semibold uppercase tracking-[0.22em] opacity-75">
                    <span>0{index + 1}</span>
                    {tierId === "elite" && !isEliteUnlocked ? (
                      <Lock className="size-3" />
                    ) : null}
                  </span>
                  <span className="mt-1 text-xs font-bold uppercase tracking-[0.16em]">
                    {tier.name.replace(" Vault", "")}
                  </span>
                  <span className="mt-0.5 text-[10px] opacity-70">
                    {tier.priceBand}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Vault Telemetry Banner */}
        <div className="mt-8 grid gap-4 border border-white/10 bg-white/[0.02] p-6 md:grid-cols-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
              Chamber
            </span>
            <p className="mt-1 text-sm font-semibold uppercase tracking-[0.14em] text-white">
              {meta.name}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
              Elevation
            </span>
            <p className="mt-1 text-sm font-semibold uppercase tracking-[0.14em] text-neutral-200">
              {meta.elevation}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
              Gating & Logic
            </span>
            <p className="mt-1 text-xs text-neutral-300">{meta.gating}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-neutral-500">
              Atmospheric Cue
            </span>
            <p className="mt-1 text-xs text-neutral-300">{meta.atmosphericCue}</p>
          </div>
        </div>

        {/* ================================================================
            CHAMBER 1: EXECUTIVE VAULT
            Sharp geometric lines, crisp editorial layout, direct checkout
            ================================================================ */}
        {activeVault === "executive" && (
          <div className="mt-10 border border-white/15 bg-[#121213] p-6 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-400">
                  Foundation · Architectural Rigidity
                </p>
                <h3 className="mt-1 text-2xl font-bold uppercase tracking-[0.08em] text-white">
                  Executive Vault
                </h3>
              </div>
              <span className="border border-white/20 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-neutral-300">
                Open Access · Direct Checkout
              </span>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {vaultItems.map((item) => {
                const isHighlighted = selectedGarment?.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col border bg-[#0c0c0d] transition ${
                      isHighlighted ? "border-red-500" : "border-white/15"
                    }`}
                  >
                    <div className="aspect-[4/3] overflow-hidden border-b border-white/10">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                          <span>{item.brand}</span>
                          <span>{item.edition}</span>
                        </div>
                        <h4 className="mt-2 text-base font-semibold text-white">
                          {item.name}
                        </h4>
                        <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-white/10 pt-4">
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold text-white">
                            ${item.price}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAddToBag(item)}
                            className="inline-flex items-center gap-2 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-black transition hover:bg-neutral-200"
                          >
                            <ShoppingBag className="size-3.5" />
                            <span>Direct Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================
            CHAMBER 2: PREMIUM VAULT
            Layered dimensional depth + Dynamic View Toggles
            (Editorial Lookbook Mode vs. Technical Material Breakdowns)
            ================================================================ */}
        {activeVault === "premium" && (
          <div className="mt-10 border border-white/15 bg-gradient-to-b from-[#171513] to-[#0e0d0c] p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-400">
                  4,100m · Elevated Craftsmanship
                </p>
                <h3 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                  Premium Vault
                </h3>
              </div>

              {/* Dynamic View Toggle */}
              <div className="inline-flex rounded-full border border-white/15 bg-black/40 p-1">
                <button
                  type="button"
                  onClick={() => setPremiumMode("editorial")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition ${
                    premiumMode === "editorial"
                      ? "bg-white text-black"
                      : "text-neutral-300 hover:text-white"
                  }`}
                >
                  <Eye className="size-3.5" />
                  <span>Editorial Lookbook</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPremiumMode("technical")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition ${
                    premiumMode === "technical"
                      ? "bg-white text-black"
                      : "text-neutral-300 hover:text-white"
                  }`}
                >
                  <Layers className="size-3.5" />
                  <span>Technical Materials</span>
                </button>
              </div>
            </div>

            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {vaultItems.map((item, idx) => (
                <div
                  key={item.id}
                  style={{ transform: `translateY(${idx % 2 === 1 ? "12px" : "0px"})` }}
                  className="flex flex-col overflow-hidden rounded-sm border border-white/15 bg-[#12100e] shadow-2xl transition-all duration-500"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={
                        premiumMode === "editorial" ? item.lookbookImage : item.image
                      }
                      alt={item.name}
                      className="size-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 bg-black/70 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-white backdrop-blur-sm">
                      {premiumMode === "editorial" ? "Lookbook" : "Material Spec"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                        {item.brand} · {item.edition}
                      </p>
                      <h4 className="mt-1.5 text-lg font-semibold text-white">
                        {item.name}
                      </h4>

                      {premiumMode === "editorial" ? (
                        <p className="mt-2.5 text-xs leading-relaxed text-neutral-300">
                          {item.summary}
                        </p>
                      ) : (
                        <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-xs text-neutral-300">
                          {item.materials.map((mat) => (
                            <li key={mat} className="flex items-center gap-2">
                              <span className="size-1 rounded-full bg-red-400" />
                              <span>{mat}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                      <span className="text-base font-semibold text-white">
                        ${item.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddToBag(item)}
                        className="rounded-full border border-white/25 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-white hover:text-black"
                      >
                        Acquire Piece
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================
            CHAMBER 3: LUXURY VAULT
            Dramatic framing, wide negative space, 360° garment inspection,
            fullscreen zoom module, slow-drag carousel
            ================================================================ */}
        {activeVault === "luxury" && activeLuxuryItem && (
          <div className="mt-10 border border-white/10 bg-[#080809] p-6 sm:p-12">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-400">
                  5,800m · Alpine Isolation Gallery
                </p>
                <h3 className="mt-1 font-serif text-3xl tracking-wide text-white sm:text-4xl">
                  Luxury Vault
                </h3>
              </div>

              {/* Slow Carousel Switcher */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLuxuryIdx(
                      (i) => (i - 1 + luxuryItems.length) % luxuryItems.length
                    )
                  }
                  className="inline-flex size-9 items-center justify-center border border-white/20 text-white transition hover:bg-white hover:text-black"
                  aria-label="Previous collector piece"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <span className="px-2 text-[11px] uppercase tracking-[0.22em] text-neutral-400">
                  {luxuryIdx + 1} / {luxuryItems.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLuxuryIdx((i) => (i + 1) % luxuryItems.length)}
                  className="inline-flex size-9 items-center justify-center border border-white/20 text-white transition hover:bg-white hover:text-black"
                  aria-label="Next collector piece"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>

            {/* Gallery Frame + 360 Inspection */}
            <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
              <div className="relative overflow-hidden border border-white/10 bg-black lg:col-span-7">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={activeLuxuryItem.image}
                    alt={activeLuxuryItem.name}
                    style={{
                      transform: `perspective(900px) rotateY(${
                        ((inspectAngle - 180) / 180) * 16
                      }deg) scale(${1 + Math.abs(inspectAngle - 180) / 1800})`,
                    }}
                    className="size-full object-cover transition-transform duration-300 ease-out"
                  />
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="absolute bottom-4 right-4 inline-flex items-center gap-2 border border-white/25 bg-black/75 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-sm transition hover:bg-white hover:text-black"
                  >
                    <Maximize2 className="size-3.5" />
                    <span>Fullscreen Zoom</span>
                  </button>
                </div>

                {/* 360-Degree Garment Inspection Scrubber */}
                <div className="flex items-center gap-4 border-t border-white/10 bg-[#0d0d0f] px-5 py-3.5">
                  <RotateCw className="size-4 shrink-0 text-neutral-400" />
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                    360° Inspection ({inspectAngle}°)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={inspectAngle}
                    onChange={(e) => setInspectAngle(Number(e.target.value))}
                    aria-label="360-degree garment inspection angle"
                    className="w-full accent-white"
                  />
                </div>
              </div>

              <div className="space-y-6 lg:col-span-5">
                <p className="text-[10px] uppercase tracking-[0.28em] text-neutral-400">
                  {activeLuxuryItem.brand} · {activeLuxuryItem.edition}
                </p>
                <h4 className="font-serif text-3xl text-white">
                  {activeLuxuryItem.name}
                </h4>
                <p className="text-sm leading-relaxed text-neutral-300">
                  {activeLuxuryItem.summary}
                </p>

                <div className="grid grid-cols-3 gap-4 border-y border-white/10 py-4 text-[11px] uppercase tracking-[0.18em]">
                  {activeLuxuryItem.specs.map((spec) => (
                    <div key={spec.label}>
                      <span className="block text-neutral-500">{spec.label}</span>
                      <span className="mt-1 block font-semibold text-white">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-2xl font-semibold text-white">
                    ${activeLuxuryItem.price.toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAddToBag(activeLuxuryItem)}
                    className="border border-white bg-white px-6 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-black transition hover:bg-neutral-200"
                  >
                    Reserve Collector Piece
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            CHAMBER 4: ELITE VAULT (Progress-Gated Tier)
            Sensory restraint, concealed interfaces, componentized Progress Bar
            ================================================================ */}
        {activeVault === "elite" && (
          <div className="mt-10 border border-white/15 bg-[#070708] p-6 sm:p-12">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.32em] text-amber-300/80">
                  8,848m · The Summit · Member-Exclusive Drops
                </p>
                <h3 className="mt-1 font-serif text-3xl text-white sm:text-4xl">
                  Elite Vault
                </h3>
              </div>

              {/* Interactive State Simulator for Testing All 3 Progress Bar States */}
              <div className="flex flex-wrap items-center gap-3 border border-white/10 bg-white/[0.03] px-4 py-2.5">
                <label
                  htmlFor="elite-progress-sim"
                  className="text-[10px] uppercase tracking-[0.2em] text-neutral-400"
                >
                  Simulate Threshold ({elitePercent}%):
                </label>
                <input
                  id="elite-progress-sim"
                  type="range"
                  min={0}
                  max={100}
                  value={elitePercent}
                  onChange={(e) => handleSliderChange(Number(e.target.value))}
                  className="w-28 accent-amber-300"
                />
                <button
                  type="button"
                  onClick={triggerUnlockSequence}
                  className="border border-amber-300/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-200 transition hover:bg-amber-300 hover:text-black"
                >
                  Test Unlock
                </button>
              </div>
            </div>

            {/* Componentized Unlock System */}
            <div className="mt-8">
              <EliteUnlockProgressBar
                percentage={elitePercent}
                state={eliteStateOverride}
              />
            </div>

            {/* Concealed vs. Revealed 1-of-1 Archive Drops */}
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {vaultItems.map((item) => (
                <div
                  key={item.id}
                  className={`relative overflow-hidden border p-6 transition-all duration-700 ${
                    isEliteUnlocked
                      ? "border-amber-200/40 bg-[#100f0d]"
                      : "border-white/10 bg-[#0b0b0c]"
                  }`}
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-black">
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`size-full object-cover transition-all duration-700 ${
                        isEliteUnlocked
                          ? "scale-100 opacity-100 blur-0"
                          : "scale-105 opacity-25 blur-md"
                      }`}
                    />
                    {!isEliteUnlocked ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 p-6 text-center">
                        <Lock className="size-6 text-neutral-400" />
                        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-neutral-300">
                          Concealed Archive Prototype
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">
                          Reach 100% summit clearance to reveal pricing & allocation.
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.24em] text-amber-300/80">
                        {item.edition}
                      </p>
                      <h4 className="mt-1 text-lg font-semibold text-white">
                        {isEliteUnlocked ? item.name : "CLASSIFIED · SUMMIT ARCHIVE"}
                      </h4>
                      <p className="mt-1.5 text-xs text-neutral-400">
                        {isEliteUnlocked
                          ? item.summary
                          : "Material telemetry and 1-of-1 provenance sealed until unlock."}
                      </p>
                    </div>

                    {isEliteUnlocked ? (
                      <button
                        type="button"
                        onClick={() => onAddToBag(item)}
                        className="shrink-0 border border-amber-200 bg-amber-200 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-black transition hover:bg-white"
                      >
                        ${item.price.toLocaleString()} · Claim
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Zoom Modal for Luxury Vault */}
      {zoomOpen && activeLuxuryItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeLuxuryItem.name} fullscreen zoom`}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 p-6"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-6 top-6 inline-flex size-10 items-center justify-center border border-white/25 text-white hover:bg-white hover:text-black"
            aria-label="Close fullscreen zoom"
          >
            <X className="size-5" />
          </button>
          <img
            src={activeLuxuryItem.image}
            alt={activeLuxuryItem.name}
            className="max-h-[88vh] max-w-full object-contain"
          />
        </div>
      ) : null}
    </section>
  );
}
