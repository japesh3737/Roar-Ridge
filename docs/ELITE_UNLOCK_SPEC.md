# Roar & Ridge — Elite Unlock Specification

The brief asks for the Elite progress bar as "a self-contained UI module capable of accepting arbitrary percentage values and dynamic milestone indicators", with three visual states, and says the unlock rule (spend, loyalty tier, drop tokens) is "intentionally deferred".

So the system has three separable layers:

| Layer | File | Knows about |
|---|---|---|
| `UnlockProgress` — the visual module | `src/components/unlock/UnlockProgress.tsx` (+ `.css`) | A number, milestones, a state. Nothing else |
| Unlock engine — rule arithmetic | `src/domain/unlock-engine.ts` | Config and inputs. No React, no network |
| Unlock source — where truth comes from | `src/services/unlock-source.ts` | Mock storage today, backend later |

`UnlockProvider` (`src/state/unlock.tsx`) connects source to UI. `EliteGate` places the module in the vault.

---

## 1. Existing component

`elite-unlock-progress-bar.tsx` already takes `percentage`, `milestones`, an optional `state` override and `onEnterVault`. Keep that shape. Fix:

- Milestones sit in `grid-cols-4`; a fifth milestone or one at 10 % breaks the layout. Position by percentage.
- States differ by colour only (amber, red). Use icon, text and border weight.
- No `role="progressbar"`, no announcements.
- `Math.round` turns 99.6 into 100 and shows "unlocked" early. Floor for display.
- Imports the app emblem. Take an `icon` slot instead.
- The `unlocking` state is driven by a `setTimeout` in the parent. Move the sequence inside the module.

---

## 2. Component API

```ts
export type UnlockStatus = "locked" | "unlocking" | "unlocked";

export interface UnlockMilestone {
  id: string;
  at: number;            // 0–100, any value, any count, any order
  label: string;
  detail?: string;       // e.g. "5,800 m"
}

export interface UnlockProgressProps {
  /** Any number. Clamped to 0–100. NaN is treated as 0. */
  value: number;
  milestones?: UnlockMilestone[];
  /**
   * Controlled status. When omitted the module derives it:
   * value < 100 → "locked"; crossing to 100 while mounted → "unlocking" → "unlocked";
   * mounted at 100 → "unlocked" (no sequence).
   */
  status?: UnlockStatus;
  /** Length of the unlocking sequence. Default: token --dur-reveal. */
  unlockingDurationMs?: number;
  /** Fill from 0 to value on first paint. Default true. */
  animateOnMount?: boolean;
  orientation?: "horizontal" | "vertical";     // default horizontal
  size?: "full" | "compact";                   // compact = bar + percent only (AscentNav, cards)
  labels?: Partial<UnlockLabels>;
  icon?: React.ReactNode;                      // emblem slot
  onMilestoneReached?: (m: UnlockMilestone, value: number) => void;
  onStatusChange?: (next: UnlockStatus, prev: UnlockStatus) => void;
  onUnlockComplete?: () => void;               // unlocking sequence finished
  onEnter?: () => void;                        // "Enter" pressed; button renders only when unlocked and this is set
  className?: string;
}

export interface UnlockLabels {
  title: string;                               // "Summit clearance"
  locked: (remaining: number) => string;       // "32% remaining"
  unlocking: string;                           // "Unsealing"
  unlocked: string;                            // "Access granted"
  enter: string;                               // "Enter the summit"
  valueText: (value: number, status: UnlockStatus) => string;   // aria-valuetext
}
```

**Self-contained means:**

- Imports only React and its own CSS file.
- No context, no router, no app data, no analytics.
- Styles use design tokens with fallbacks (`var(--line, currentColor)`), so it renders correctly on a page with no token files.
- No colour values in its CSS.
- Renders correctly for `value` of `-5`, `0`, `37.5`, `99.99`, `100`, `250`, and for 0, 1 or 12 milestones.

---

## 3. States

| | Locked (0–99 %) | Unlocking | Unlocked |
|---|---|---|---|
| When | `value < 100` | The moment `value` reaches 100 while mounted, or `status="unlocking"` | Sequence finished, or mounted at 100, or `status="unlocked"` |
| Track | `--border-frame` thick, fill to `value` | Fill completes to 100; track thins to a hairline | Hairline at full width |
| Milestones | Reached = solid mark; ahead = hollow mark | Marks resolve left to right with `--stagger` | All solid |
| Icon | Closed lock | Lock opens (one motion, no loop) | Open mark |
| Text | `labels.locked(remaining)` | `labels.unlocking` | `labels.unlocked` |
| Number | Floored integer percent | Counts to 100 | Hidden or "100" |
| Action | None | None | Enter button, if `onEnter` |
| Container border | Hairline | `--border-rule` | Frame doubles outward |
| `data-status` | `locked` | `unlocking` | `unlocked` |

Display rules:

- The shown percent is `Math.floor(value)` for `value < 100`. 99.99 shows "99%" and is locked.
- A milestone is reached when `value >= at`.
- A milestone at 100 is reached only in `unlocking` and `unlocked`.

**Unlocking sequence** (default 2,400 ms, split by proportion): fill completes (30 %) → hold, nothing moves (25 %) → lock opens and milestones resolve (25 %) → track thins and the frame opens (20 %) → `onUnlockComplete`, status becomes `unlocked`.

The sequence plays once per mount. If `value` drops below 100 during it, it aborts to `locked`.

**Reduced motion:** no fill animation, no count-up. `unlocking` lasts 300 ms as a text and icon swap, then `unlocked`. All callbacks still fire.

**Accessibility:** root has `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow`, `aria-valuetext`, `aria-label` from `labels.title`. Milestones are a `<ol>`; each item states "reached" or "not reached" in text. A polite live region announces status changes once each. The Enter control is a real `<button>` and receives focus when it appears.

---

## 4. Events

| Callback | Fires | Fires once per |
|---|---|---|
| `onMilestoneReached(m, value)` | `value` crosses `m.at` upward | Milestone per mount. Not on mount for milestones already passed |
| `onStatusChange(next, prev)` | Any status change | Change |
| `onUnlockComplete()` | Unlocking sequence ends | Mount |
| `onEnter()` | Enter button activated | Activation |

The module emits nothing else. `EliteGate` maps these to analytics (`elite_milestone_reached`, `elite_unlock_start`, `elite_unlock_complete`, `elite_enter`) and to navigation.

---

## 5. Config schema

`src/config/unlock.json`. All numbers are **placeholders**. The rule is undecided (`DECISIONS.md` Q2); the schema covers the three candidates the brief names, alone or combined.

```json
{
  "version": 1,
  "combine": "weighted",
  "rules": [
    { "id": "spend",   "type": "cumulative_spend", "target": 1000000, "currency": "USD", "weight": 0.6 },
    { "id": "loyalty", "type": "loyalty_tier",     "target": 3,                          "weight": 0.2 },
    { "id": "tokens",  "type": "drop_tokens",      "target": 5,                          "weight": 0.2 }
  ],
  "milestones": [
    { "id": "basecamp", "at": 25,  "label": "Base camp", "detail": "2,400 m" },
    { "id": "ridge",    "at": 50,  "label": "Ridge",     "detail": "4,100 m" },
    { "id": "icefall",  "at": 75,  "label": "Icefall",   "detail": "5,800 m" },
    { "id": "summit",   "at": 100, "label": "Summit",    "detail": "8,848 m" }
  ],
  "sticky": true,
  "unlockingDurationMs": 2400
}
```

| Field | Meaning |
|---|---|
| `rules[].type` | `cumulative_spend` (minor units), `loyalty_tier` (integer level), `drop_tokens` (count). New types need one line in the engine |
| `rules[].target` | Input value at which that rule alone is complete |
| `rules[].weight` | Share of the total under `weighted`. Must sum to 1 |
| `combine` | `weighted`: sum of `min(input/target, 1) × weight`. `any`: highest single rule. `all`: lowest single rule |
| `milestones` | Passed straight to `UnlockProgress` |
| `sticky` | Once unlocked, stays unlocked even if progress later reads below 100 |
| `unlockingDurationMs` | Passed to `UnlockProgress` |

To use one rule only, list one rule with `weight: 1`.

### Engine

```ts
// src/domain/unlock-engine.ts — pure
validateUnlockConfig(config): UnlockConfig        // throws: no rules, target <= 0, weights not summing to 1 (weighted),
                                                  // milestone.at outside 0–100, duplicate ids
computeProgress(inputs: Record<string, number>, config: UnlockConfig):
  { percent: number; perRule: { id: string; ratio: number }[] }

nextStatus(prev: UnlockState, percent: number, config: UnlockConfig): UnlockStatus
```

`computeProgress` returns 0–100. Missing inputs count as 0. Tests cover each `combine` mode, over-target inputs, missing inputs, invalid configs, and `sticky`.

---

## 6. State machine

```
            percent reaches 100, sequence not yet seen
 locked ───────────────────────────────────────────────▶ unlocking
   ▲                                                         │ sequence ends → unlockedAt saved
   │ percent < 100 and (sticky = false, or never unlocked)   ▼
   └────────────────────────────────────────────────────  unlocked
```

- `unlockedAt` is recorded when the sequence finishes. If it exists on load, status starts at `unlocked` and the sequence does not replay.
- If the source already reports 100 on first load and `unlockedAt` is absent, the visitor sees the sequence once at the gate. They earned it elsewhere; the reveal still happens.
- With `sticky: false`, a percent below 100 returns the visitor to `locked` on next load and clears `unlockedAt`.

---

## 7. Source interface and backend plug-in

```ts
// src/services/unlock-source.ts
export interface UnlockSnapshot {
  percent: number;                       // authoritative when source is remote
  inputs?: Record<string, number>;       // per-rule raw values, optional
  unlockedAt?: string;
  milestones?: UnlockMilestone[];        // optional server override of config milestones
}
export interface UnlockSource {
  get(): Promise<UnlockSnapshot>;
  subscribe(listener: (s: UnlockSnapshot) => void): () => void;
  markUnlockSeen(): Promise<void>;       // persists unlockedAt
}
```

**Today — `LocalUnlockSource`.** Stores `inputs` and `unlockedAt` in `localStorage` (`rr.unlock.v1`). Computes `percent` with `computeProgress`. Subscribes to the `storage` event so tabs stay in step. The dev panel at `/dev/unlock` writes inputs through it. Default inputs put a new visitor at a placeholder 0 %.

**Later — `RemoteUnlockSource`.** Selected when `VITE_API_BASE` is set.

| Call | Contract |
|---|---|
| `GET /api/unlock` | `200 { percent, status, unlockedAt?, milestones?, perRule? }`. `401` → treat as 0 %, locked, and show a sign-in prompt at the gate |
| `POST /api/unlock/seen` | Records that the visitor saw the unlocking sequence. `204` |
| Updates | Poll on window focus and after `bag`/`checkout` events. A push channel can replace polling behind `subscribe` without UI changes |

Rules for the real backend:

1. **The server decides.** With a remote source the client does not compute eligibility; it displays `percent` and `status`. `unlock.json` rules become mock-only. Milestones may still come from config or from the response.
2. **The server conceals.** `GET /api/vaults/elite/products` and `GET /api/products/:id` return `403 vault_locked` or `SealedProduct` until the account is unlocked. The client gate is presentation, not protection.
3. **Identity is required.** Per-customer progress needs an account. The brief does not mention authentication (`DECISIONS.md` Q2).
4. **Nothing in the component changes.** Swapping sources touches `providers.tsx` only.

---

## 8. Usage

```tsx
// routes/vault/elite — via EliteGate
const { state, markUnlockSeen } = useUnlock();

<UnlockProgress
  value={state.percent}
  milestones={state.milestones}
  status={state.status === "unlocked" ? "unlocked" : undefined}
  icon={<SnowLeopardEmblem />}
  onMilestoneReached={(m, v) => track("elite_milestone_reached", { milestone_id: m.id, percent: v })}
  onUnlockComplete={markUnlockSeen}
  onEnter={enterVault}
/>
```

Standalone, with nothing else from the app:

```tsx
<UnlockProgress value={42} />
<UnlockProgress value={100} status="unlocking" milestones={[{ id: "a", at: 10, label: "First drop" }]} />
```

---

## 9. Acceptance

- Renders in isolation at `/dev/unlock` with a slider (−10 to 110, step 0.01), a status override, and an editable milestone list.
- All three states are distinguishable in a greyscale screenshot.
- 0, 1, 4 and 12 milestones lay out without overlap at 320 px and 1440 px wide (labels collapse to ticks when they would collide).
- Sliding from 99.99 to 100 plays the sequence once; reloading at 100 after `markUnlockSeen` does not.
- With reduced motion on, no element animates position or size.
- Screen reader output on unlock: one announcement.
- Engine tests pass for `weighted`, `any`, `all`.
