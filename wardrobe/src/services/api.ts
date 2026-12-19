// Commerce API contract and its mock. See docs/ARCHITECTURE.md §10.
// A real backend replaces createMockApi behind the same interface (selected by VITE_API_BASE, later).
import tiersJson from "@/config/tiers.json";
import { VAULTS } from "@/config/vaults";
import announcementsJson from "@/data/announcements.json";
import productsJson from "@/data/products.json";
import eliteJson from "@/data/products.elite.json";
import { resolveTier, validateTierConfig } from "@/domain/tier-engine";
import type {
  Announcement,
  Bag,
  CatalogEntry,
  Category,
  Product,
  ProductSummary,
  SealedProduct,
  TierConfig,
  TierId,
  UnlockState,
  Vault,
} from "@/domain/types";

export interface CommerceApi {
  getTierConfig(): Promise<TierConfig>;
  getVaults(): Promise<Vault[]>;
  getCatalog(query?: { category?: Category; cursor?: string; limit?: number }): Promise<{
    items: CatalogEntry[];
    nextCursor: string | null;
  }>;
  getVaultProducts(tier: TierId): Promise<Product[]>;
  getProduct(id: string): Promise<Product | SealedProduct>;
  getAnnouncements(): Promise<Announcement[]>;
  getUnlock(): Promise<UnlockState>;
  getBag(): Promise<Bag>;
  addToBag(variantId: string, qty: number): Promise<Bag>;
  removeFromBag(lineId: string): Promise<Bag>;
  startCheckout(options?: { express?: boolean }): Promise<{ redirectUrl: string }>;
}

export class ApiError extends Error {
  name = "ApiError";
  readonly status: number;
  readonly error: string;
  constructor(status: number, error: string, message?: string) {
    super(message ?? error);
    this.status = status;
    this.error = error;
  }
}

/** Fixture shape: everything but the server-resolved tier. */
export type ProductFixture = Omit<Product, "tier">;

export function toSummary(p: Product): ProductSummary {
  const { id, line, house, name, category, price, tier, edition, card, marquee, summary, specs } = p;
  const image = p.media.images.find((i) => i.role === "product") ?? p.media.images[0];
  return {
    id, line, name, category, price, tier, edition, card, summary, specs,
    ...(house ? { house } : {}),
    ...(marquee ? { marquee } : {}),
    ...(image ? { image } : {}),
  };
}

/** What a locked visitor may see of an Elite piece: edition and footprint, nothing else (ARCHITECTURE §10). */
export function toSealed(p: Product): SealedProduct {
  return { id: p.id, tier: "elite", sealed: true, category: p.category, edition: { label: p.edition.label }, card: p.card };
}

export function createMockApi({
  fixtures = [...productsJson, ...eliteJson] as ProductFixture[],
  tierConfig = tiersJson as TierConfig,
  delayMs = 80,
}: { fixtures?: ProductFixture[]; tierConfig?: TierConfig; delayMs?: number } = {}): CommerceApi {
  const config = validateTierConfig(tierConfig);
  const products: Product[] = fixtures.map((f) => ({ ...f, tier: resolveTier(f, config) }));
  const byId = new Map(products.map((p) => [p.id, p]));
  const variantIndex = new Map(products.flatMap((p) => p.variants.map((v) => [v.id, p] as const)));
  let bag: Bag = { lines: [], total: { amount: 0, currency: config.baseCurrency } };
  let lineSeq = 0;

  const respond = <T,>(value: T): Promise<T> =>
    new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), delayMs));
  const fail = (status: number, error: string, message?: string): Promise<never> =>
    new Promise((_, reject) => setTimeout(() => reject(new ApiError(status, error, message)), delayMs));
  const withTotal = (lines: Bag["lines"]): Bag => ({
    lines,
    total: {
      amount: lines.reduce((sum, l) => sum + l.unitPrice.amount * l.qty, 0),
      currency: config.baseCurrency,
    },
  });

  return {
    getTierConfig: () => respond(config),
    getVaults: () => respond(VAULTS),

    getCatalog({ category, cursor, limit = 50 } = {}) {
      const all = products.filter((p) => !category || p.category === category);
      const start = cursor ? Number(cursor) : 0;
      if (!Number.isInteger(start) || start < 0) return fail(400, "bad_cursor");
      // The mock unlock state is always locked until Phase 5, so Elite pieces are always sealed here.
      const items = all.slice(start, start + limit).map((p) => (p.tier === "elite" ? toSealed(p) : toSummary(p)));
      const next = start + limit;
      return respond({ items, nextCursor: next < all.length ? String(next) : null });
    },

    // shortcut: Elite is returned unsealed until the unlock source exists (BUILD_PLAN Phase 5 task 6).
    getVaultProducts: (tier) => respond(products.filter((p) => p.tier === tier)),

    getProduct(id) {
      const p = byId.get(id);
      return p ? respond(p) : fail(404, "not_found", `No piece with id "${id}"`);
    },

    getAnnouncements: () => respond(announcementsJson as Announcement[]),

    // shortcut: fixed locked state until LocalUnlockSource lands in Phase 5.
    getUnlock: () => respond<UnlockState>({ status: "locked", percent: 0, milestones: [], source: "mock" }),

    getBag: () => respond(bag),

    addToBag(variantId, qty) {
      const p = variantIndex.get(variantId);
      if (!p) return fail(404, "variant_not_found");
      if (!Number.isInteger(qty) || qty < 1) return fail(400, "bad_quantity");
      const existing = bag.lines.find((l) => l.variantId === variantId);
      const lines = existing
        ? bag.lines.map((l) => (l === existing ? { ...l, qty: l.qty + qty } : l))
        : [...bag.lines, { id: `line-${++lineSeq}`, productId: p.id, variantId, qty, unitPrice: p.price }];
      bag = withTotal(lines);
      return respond(bag);
    },

    removeFromBag(lineId) {
      bag = withTotal(bag.lines.filter((l) => l.id !== lineId));
      return respond(bag);
    },

    startCheckout: ({ express = false } = {}) =>
      bag.lines.length === 0
        ? fail(409, "bag_empty")
        : respond({ redirectUrl: `/bag?checkout=stub${express ? "&express=1" : ""}` }),
  };
}

export const api: CommerceApi = createMockApi();
