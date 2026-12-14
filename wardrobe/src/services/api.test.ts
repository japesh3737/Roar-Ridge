import { describe, expect, it } from "vitest";
import { ApiError, createMockApi } from "./api";
import type { TierId } from "@/domain/types";

const api = createMockApi({ delayMs: 0 });

describe("mock CommerceApi fixtures", () => {
  it("meets the Phase 1 minimums per tier and covers every category", async () => {
    const counts: Record<TierId, number> = { executive: 0, premium: 0, luxury: 0, elite: 0 };
    const { items } = await api.getCatalog();
    for (const p of items) counts[p.tier]++;
    expect(items.length).toBeGreaterThanOrEqual(16);
    expect(counts.executive).toBeGreaterThanOrEqual(4);
    expect(counts.premium).toBeGreaterThanOrEqual(4);
    expect(counts.luxury).toBeGreaterThanOrEqual(4);
    expect(counts.elite).toBeGreaterThanOrEqual(3);
    expect(new Set(items.map((p) => p.category))).toEqual(
      new Set(["hoodies", "outerwear", "structured", "accessories"]),
    );
  });

  it("uses only placeholder house lines and unique ids", async () => {
    const { items } = await api.getCatalog();
    const lines = new Set(items.map((p) => ("line" in p ? p.line : "sealed")));
    expect([...lines].sort()).toEqual(["Foothill Line", "Glacier Line", "Ridge Line", "sealed"]);
    expect(new Set(items.map((p) => p.id)).size).toBe(items.length);
  });

  it("resolves tierOverride (an elite piece priced below the elite threshold)", async () => {
    const p = await api.getProduct("sa-ghost-balaclava");
    expect(p.tier).toBe("elite");
  });
});

describe("Elite concealment in the catalog", () => {
  it("returns Elite pieces sealed: no name, line, price or image", async () => {
    const { items } = await api.getCatalog();
    const elite = items.filter((p) => p.tier === "elite");
    expect(elite.length).toBeGreaterThanOrEqual(3);
    for (const e of elite) {
      expect(Object.keys(e).sort()).toEqual(["card", "category", "edition", "id", "sealed", "tier"]);
      expect(Object.keys(e.edition)).toEqual(["label"]);
    }
  });
});

describe("mock CommerceApi methods", () => {
  it("keeps the marquee flag and the lead image in catalog summaries", async () => {
    const { items } = await api.getCatalog();
    const marquee = items.filter((p) => "marquee" in p && p.marquee);
    expect(marquee.length).toBeGreaterThanOrEqual(3);
    expect(marquee.every((p) => !("sealed" in p) && p.image?.src.startsWith("/media/products/"))).toBe(true);
  });

  it("serves announcements", async () => {
    expect((await api.getAnnouncements()).length).toBeGreaterThan(0);
  });

  it("filters the catalog and pages it", async () => {
    const hoodies = await api.getCatalog({ category: "hoodies" });
    expect(hoodies.items.every((p) => p.category === "hoodies")).toBe(true);
    const page1 = await api.getCatalog({ limit: 5 });
    expect(page1.items).toHaveLength(5);
    const page2 = await api.getCatalog({ limit: 5, cursor: page1.nextCursor! });
    expect(page2.items[0].id).not.toBe(page1.items[0].id);
  });

  it("returns only the requested tier from getVaultProducts", async () => {
    const lux = await api.getVaultProducts("luxury");
    expect(lux.length).toBeGreaterThan(0);
    expect(lux.every((p) => p.tier === "luxury")).toBe(true);
  });

  it("rejects an unknown product with a 404 ApiError", async () => {
    await expect(api.getProduct("nope")).rejects.toMatchObject({ status: 404, error: "not_found" });
    await expect(api.getProduct("nope")).rejects.toBeInstanceOf(ApiError);
  });

  it("keeps bag totals in minor units", async () => {
    const fresh = createMockApi({ delayMs: 0 });
    await expect(fresh.startCheckout()).rejects.toMatchObject({ error: "bag_empty" });
    await fresh.addToBag("fl-storm-cap-os", 2);
    const bag = await fresh.addToBag("fl-khangri-hoodie-m", 1);
    expect(bag.total).toEqual({ amount: 19500 * 2 + 29000, currency: "USD" });
    const after = await fresh.removeFromBag(bag.lines[0].id);
    expect(after.total.amount).toBe(29000);
    await expect(fresh.addToBag("nope", 1)).rejects.toMatchObject({ status: 404 });
  });
});
