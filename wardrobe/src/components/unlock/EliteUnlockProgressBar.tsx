import { Check, Lock, Sparkles, Unlock } from "lucide-react";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";

export interface UnlockMilestone {
  percentage: number;
  label: string;
  elevation?: string;
}

export type UnlockVisualState = "locked" | "unlocking" | "unlocked";

export interface EliteUnlockProgressBarProps {
  /** Arbitrary percentage value (0 to 100). */
  percentage: number;
  /** Dynamic milestone indicators along the track. */
  milestones?: UnlockMilestone[];
  /** Optional explicit state override; otherwise derived from percentage. */
  state?: UnlockVisualState;
  /** Optional title & configurable threshold label (deferred business logic). */
  title?: string;
  thresholdLabel?: string;
  /** Triggered when the unlocking transition completes or user enters summit. */
  onEnterVault?: () => void;
  className?: string;
}

const DEFAULT_MILESTONES: UnlockMilestone[] = [
  { percentage: 25, label: "Basecamp", elevation: "2,400m" },
  { percentage: 50, label: "Ridge", elevation: "4,100m" },
  { percentage: 75, label: "Icefall", elevation: "5,800m" },
  { percentage: 100, label: "Summit", elevation: "8,848m" },
];

/**
 * Componentized Unlock System (Brief §3 & §4):
 * Self-contained UI module accepting arbitrary percentage values (0-100)
 * and dynamic milestone indicators, supporting:
 *   1. Locked state (0-99%)
 *   2. Unlocking transition state
 *   3. Fully unlocked access state
 */
export default function EliteUnlockProgressBar({
  percentage,
  milestones = DEFAULT_MILESTONES,
  state,
  title = "Elite Vault · Summit Clearance",
  thresholdLabel = "Configurable Allocation / Drop Participation",
  onEnterVault,
  className = "",
}: EliteUnlockProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const resolvedState: UnlockVisualState =
    state ?? (clamped >= 100 ? "unlocked" : "locked");

  const isLocked = resolvedState === "locked";
  const isUnlocking = resolvedState === "unlocking";
  const isUnlocked = resolvedState === "unlocked";

  return (
    <div
      data-unlock-state={resolvedState}
      className={`relative overflow-hidden border p-6 transition-all duration-700 sm:p-8 ${
        isUnlocked
          ? "border-amber-300/60 bg-gradient-to-br from-[#141210] via-[#1c1712] to-[#0b0a09] text-white shadow-[0_0_50px_rgba(245,158,11,0.14)]"
          : isUnlocking
          ? "border-red-500/70 bg-[#120d0e] text-white shadow-[0_0_40px_rgba(155,11,30,0.3)]"
          : "border-white/15 bg-[#0b0b0c] text-neutral-100"
      } ${className}`}
    >
      {/* Top Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex size-10 items-center justify-center border transition-all duration-500 ${
              isUnlocked
                ? "border-amber-300/60 bg-amber-400/15 text-amber-200"
                : isUnlocking
                ? "animate-pulse border-red-400 bg-red-500/20 text-red-300"
                : "border-white/15 bg-white/5 text-neutral-400"
            }`}
          >
            {isUnlocked ? (
              <Unlock className="size-4" />
            ) : isUnlocking ? (
              <Sparkles className="size-4 animate-spin" />
            ) : (
              <Lock className="size-4" />
            )}
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-neutral-400">
              {thresholdLabel}
            </p>
            <h4 className="mt-0.5 text-sm font-semibold uppercase tracking-[0.18em] text-white sm:text-base">
              {title}
            </h4>
          </div>
        </div>

        {/* Numeric Telemetry */}
        <div className="text-right">
          <span
            className={`text-2xl font-bold tabular-nums tracking-tight sm:text-3xl ${
              isUnlocked
                ? "text-amber-200"
                : isUnlocking
                ? "text-red-300"
                : "text-white"
            }`}
          >
            {clamped}%
          </span>
          <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-400">
            {isUnlocked
              ? "Access Granted"
              : isUnlocking
              ? "Unlocking Seal..."
              : `${100 - clamped}% Remaining`}
          </p>
        </div>
      </div>

      {/* Progress Track */}
      <div className="relative mt-8">
        <div className="h-2.5 w-full overflow-hidden bg-white/10">
          <div
            className={`h-full transition-all duration-700 ease-out ${
              isUnlocked
                ? "bg-gradient-to-r from-amber-500 via-amber-200 to-white"
                : isUnlocking
                ? "animate-pulse bg-gradient-to-r from-red-700 via-red-400 to-amber-200"
                : "bg-gradient-to-r from-neutral-500 via-neutral-200 to-white"
            }`}
            style={{ width: `${clamped}%` }}
          />
        </div>

        {/* Dynamic Milestone Indicators */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          {milestones.map((m) => {
            const reached = clamped >= m.percentage;
            return (
              <div
                key={`${m.label}-${m.percentage}`}
                className="relative flex flex-col items-start border-l border-white/15 pl-2.5"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex size-3.5 items-center justify-center rounded-full border text-[8px] transition-colors ${
                      reached
                        ? isUnlocked
                          ? "border-amber-300 bg-amber-300 text-black"
                          : "border-white bg-white text-black"
                        : "border-white/25 bg-transparent text-neutral-500"
                    }`}
                  >
                    {reached ? <Check className="size-2.5" /> : null}
                  </span>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
                      reached ? "text-white" : "text-neutral-500"
                    }`}
                  >
                    {m.percentage}%
                  </span>
                </div>
                <span
                  className={`mt-1 text-[10px] uppercase tracking-[0.16em] ${
                    reached ? "text-neutral-200" : "text-neutral-500"
                  }`}
                >
                  {m.label}
                </span>
                {m.elevation ? (
                  <span className="text-[9px] text-neutral-500">{m.elevation}</span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* State-Specific Footer */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
        <div className="flex items-center gap-2.5 text-xs text-neutral-300">
          <SnowLeopardEmblem className="size-5 shrink-0 text-neutral-400" />
          <span>
            {isLocked &&
              "Locked Chamber (0–99%): Ascend through lower Vaults or adjust allocation to unlock."}
            {isUnlocking &&
              "Unlocking Transition: Verifying summit credentials and unsealing 1-of-1 archive..."}
            {isUnlocked &&
              "Summit Unlocked (100%): Full access to ultra-rare prototypes and 1-of-1 archive drops."}
          </span>
        </div>

        {isUnlocked && onEnterVault ? (
          <button
            type="button"
            onClick={onEnterVault}
            className="inline-flex items-center gap-2 border border-amber-200/70 bg-amber-200 px-5 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-black transition hover:bg-white"
          >
            <span>Enter Summit Archive</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
