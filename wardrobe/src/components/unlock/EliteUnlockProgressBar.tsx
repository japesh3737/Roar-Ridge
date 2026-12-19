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
  /** Optional title & configurable threshold label. */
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
 * Pure-white Elite Vault summit clearance progress module using semantic design tokens.
 * Supports locked (0–99%), unlocking transition, and unlocked (100%) states.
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
      className={`relative overflow-hidden rounded-xl border bg-surface p-6 text-ink transition-all duration-700 sm:p-8 ${
        isUnlocked
          ? "border-line-strong shadow-sm"
          : isUnlocking
          ? "border-line-strong bg-surface-raised"
          : "border-line"
      } ${className}`}
    >
      {/* Top Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex size-10 items-center justify-center rounded-lg border transition-all duration-500 ${
              isUnlocked
                ? "border-line-strong bg-primary text-primary-foreground"
                : isUnlocking
                ? "animate-pulse border-line-strong bg-surface-sunken text-ink"
                : "border-line bg-surface-raised text-ink-muted"
            }`}
          >
            {isUnlocked ? (
              <Unlock className="size-4" aria-hidden="true" />
            ) : isUnlocking ? (
              <Sparkles className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Lock className="size-4" aria-hidden="true" />
            )}
          </div>

          <div>
            <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
              {thresholdLabel}
            </p>
            <h4 className="mt-0.5 mb-0 text-sm font-semibold uppercase tracking-[0.16em] text-ink sm:text-base">
              {title}
            </h4>
          </div>
        </div>

        {/* Numeric Telemetry */}
        <div className="text-right">
          <span className="text-2xl font-bold tabular-nums tracking-tight text-ink sm:text-3xl">
            {clamped}%
          </span>
          <p className="m-0 text-[11px] uppercase tracking-[0.2em] text-ink-muted">
            {isUnlocked
              ? "Access Granted"
              : isUnlocking
              ? "Unlocking Seal..."
              : `${100 - clamped}% Remaining`}
          </p>
        </div>
      </div>

      {/* Progress Track */}
      <div className="relative mt-7">
        <div className="h-2.5 w-full overflow-hidden rounded-full border border-line bg-surface-sunken">
          <div
            className={`h-full rounded-full bg-primary transition-all duration-700 ease-out ${
              isUnlocking ? "animate-pulse" : ""
            }`}
            style={{ width: `${clamped}%` }}
          />
        </div>

        {/* Dynamic Milestone Indicators */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {milestones.map((m) => {
            const reached = clamped >= m.percentage;
            return (
              <div
                key={`${m.label}-${m.percentage}`}
                className="relative flex flex-col items-start border-l border-line pl-3"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex size-4 items-center justify-center rounded-full border text-[10px] transition-colors ${
                      reached
                        ? "border-line-strong bg-primary text-primary-foreground"
                        : "border-line bg-surface text-ink-muted"
                    }`}
                  >
                    {reached ? <Check className="size-2.5" aria-hidden="true" /> : null}
                  </span>
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                      reached ? "text-ink" : "text-ink-muted"
                    }`}
                  >
                    {m.percentage}%
                  </span>
                </div>
                <span
                  className={`mt-1 text-xs font-medium uppercase tracking-[0.12em] ${
                    reached ? "text-ink" : "text-ink-muted"
                  }`}
                >
                  {m.label}
                </span>
                {m.elevation ? (
                  <span className="text-[11px] text-ink-muted">{m.elevation}</span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* State-Specific Footer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
        <div className="flex items-center gap-2.5 text-xs text-ink-muted">
          <SnowLeopardEmblem className="size-5 shrink-0 text-ink" />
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
            className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition hover:opacity-90"
          >
            <span>Enter Summit Archive</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
