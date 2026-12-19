import { describe, expect, it } from "vitest";
import tiersJson from "@/config/tiers.json";
import { priceBand, resolveTier, TierConfigError, validateTierConfig } from "./tier-engine";
import type { TierConfig } from "./types";

const config: TierConfig = {
  baseCurrency: "USD",
  tiers: [
    { id: "executive", rank: 1, minPrice: 0 },
    { id: "premium", rank: 2, minPrice: 35000 },
    { id: "luxury", rank: 3, minPrice: 100000 },
    { id: "elite", rank: 4, minPrice: 500000 },
  ],
};
const usd = (amount: number) => ({ price: { amount, currency: "USD" } });

describe("resolveTier", () => {
  it.each([
    [0, "executive"],
    [34999, "executive"],
    [35000, "premium"],
    [99999, "premium"],
    [100000, "luxury"],
    [499999, "luxury"],
    [500000, "elite"],
    [99_000_000, "elite"],
  ] as const)("routes %i to %s", (amount, tier) => {
    expect(resolveTier(usd(amount), config)).toBe(tier);
  });

  it("lets tierOverride win over price", () => {
    expect(resolveTier({ ...usd(19500), tierOverride: "elite" }, config)).toBe("elite");
    expect(resolveTier({ ...usd(900000), tierOverride: "executive" }, config)).toBe("executive");
  });

  it("rejects a currency mismatch", () => {
    expect(() => resolveTier({ price: { amount: 1000, currency: "EUR" } }, config)).toThrow(RangeError);
  });

  it("rejects negative or non-finite amounts", () => {
    expect(() => resolveTier(usd(-1), config)).toThrow(RangeError);
    expect(() => resolveTier(usd(Number.NaN), config)).toThrow(RangeError);
  });
});

describe("validateTierConfig", () => {
  const withTiers = (tiers: TierConfig["tiers"]): TierConfig => ({ baseCurrency: "USD", tiers });

  it("accepts the shipped config", () => {
    expect(() => validateTierConfig(tiersJson as TierConfig)).not.toThrow();
  });

  it.each<[string, TierConfig]>([
    ["empty", withTiers([])],
    ["first minPrice not 0", withTiers([{ id: "executive", rank: 1, minPrice: 100 }])],
    [
      "not ascending",
      withTiers([
        { id: "executive", rank: 1, minPrice: 0 },
        { id: "premium", rank: 2, minPrice: 5000 },
        { id: "luxury", rank: 3, minPrice: 5000 },
      ]),
    ],
    [
      "duplicate id",
      withTiers([
        { id: "executive", rank: 1, minPrice: 0 },
        { id: "executive", rank: 2, minPrice: 5000 },
      ]),
    ],
    [
      "duplicate rank",
      withTiers([
        { id: "executive", rank: 1, minPrice: 0 },
        { id: "premium", rank: 1, minPrice: 5000 },
      ]),
    ],
    ["unknown id", withTiers([{ id: "platinum" as never, rank: 1, minPrice: 0 }])],
    ["missing currency", { baseCurrency: "", tiers: config.tiers }],
  ])("rejects %s", (_name, bad) => {
    expect(() => validateTierConfig(bad)).toThrow(TierConfigError);
  });
});

describe("priceBand", () => {
  it("runs from a tier's threshold to the next one, and is open-ended at the top", () => {
    expect(priceBand("executive", config)).toEqual({ min: { amount: 0, currency: "USD" }, max: { amount: 35000, currency: "USD" } });
    expect(priceBand("luxury", config)).toEqual({ min: { amount: 100000, currency: "USD" }, max: { amount: 500000, currency: "USD" } });
    expect(priceBand("elite", config)).toEqual({ min: { amount: 500000, currency: "USD" } });
  });

  it("agrees with resolveTier at both edges of every band", () => {
    for (const t of config.tiers) {
      const { min, max } = priceBand(t.id, config);
      expect(resolveTier({ price: min }, config)).toBe(t.id);
      if (max) expect(resolveTier({ price: { ...max, amount: max.amount - 1 } }, config)).toBe(t.id);
    }
  });
});
