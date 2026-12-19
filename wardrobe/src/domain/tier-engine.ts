// Tier engine. See docs/ARCHITECTURE.md §7.
// The only place prices are compared to decide a tier. Thresholds live in src/config/tiers.json.
import type { Money, TierConfig, TierId } from "./types";

const TIER_IDS: readonly TierId[] = ["executive", "premium", "luxury", "elite"];

export class TierConfigError extends Error {
  name = "TierConfigError";
}

/** Throws TierConfigError when the config cannot route every price exactly once. */
export function validateTierConfig(config: TierConfig): TierConfig {
  const { tiers } = config;
  if (!config.baseCurrency) throw new TierConfigError("baseCurrency is required");
  if (!Array.isArray(tiers) || tiers.length === 0) throw new TierConfigError("tiers must not be empty");
  if (tiers[0].minPrice !== 0) throw new TierConfigError("first tier must start at minPrice 0");

  const ids = new Set<string>();
  const ranks = new Set<number>();
  tiers.forEach((tier, i) => {
    if (!TIER_IDS.includes(tier.id)) throw new TierConfigError(`unknown tier id "${tier.id}"`);
    if (ids.has(tier.id)) throw new TierConfigError(`duplicate tier id "${tier.id}"`);
    if (ranks.has(tier.rank)) throw new TierConfigError(`duplicate rank ${tier.rank}`);
    if (!Number.isInteger(tier.minPrice) || tier.minPrice < 0)
      throw new TierConfigError(`minPrice of "${tier.id}" must be a non-negative integer`);
    if (i > 0 && tier.minPrice <= tiers[i - 1].minPrice)
      throw new TierConfigError("minPrice must be strictly ascending");
    ids.add(tier.id);
    ranks.add(tier.rank);
  });
  return config;
}

/**
 * Highest tier whose minPrice <= price.amount. A price equal to a threshold belongs to the higher tier.
 * tierOverride wins when present. Assumes a config that passed validateTierConfig.
 */
export function resolveTier(
  input: { price: Money; tierOverride?: TierId },
  config: TierConfig,
): TierId {
  if (input.tierOverride) return input.tierOverride;
  const { amount, currency } = input.price;
  if (currency !== config.baseCurrency)
    throw new RangeError(`price currency ${currency} does not match base currency ${config.baseCurrency}`);
  if (!Number.isFinite(amount) || amount < 0) throw new RangeError(`invalid price amount ${amount}`);

  let tier = config.tiers[0].id;
  for (const t of config.tiers) if (amount >= t.minPrice) tier = t.id;
  return tier;
}

/** The price range a tier covers, read from the config: [min, next tier's min) in minor units; max is absent for the top tier. */
export function priceBand(tier: TierId, config: TierConfig): { min: Money; max?: Money } {
  const i = config.tiers.findIndex((t) => t.id === tier);
  if (i < 0) throw new RangeError(`unknown tier ${tier}`);
  const money = (amount: number): Money => ({ amount, currency: config.baseCurrency });
  const next = config.tiers[i + 1];
  return next ? { min: money(config.tiers[i].minPrice), max: money(next.minPrice) } : { min: money(config.tiers[i].minPrice) };
}
