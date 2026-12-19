// Domain model. See docs/ARCHITECTURE.md §9. Imports nothing from the app.

export type TierId = "executive" | "premium" | "luxury" | "elite";
export type Category = "hoodies" | "outerwear" | "structured" | "accessories";
export type CardRhythm = "oversized" | "technical" | "editorial";

/** Amount in minor units (cents). */
export interface Money {
  amount: number;
  currency: string;
}

export interface MediaImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  role: "product" | "lookbook" | "detail";
}

export interface SpinMedia {
  basePath: string;
  frames: number;
  ext: "webp" | "avif";
}

export interface Product {
  id: string;
  /** House line, e.g. "Foothill Line". Never a third-party brand. */
  line: string;
  /** House id from data/houses.json (Roar & Ridge or a fictional house). Shown on rail tags, marquee, archive, runway. */
  house?: string;
  name: string;
  category: Category;
  price: Money;
  tierOverride?: TierId;
  /** Resolved by the API. Read-only for the UI. */
  tier: TierId;
  edition: { label: string; run?: number; number?: number };
  summary: string;
  materials: string[];
  specs: { label: string; value: string }[];
  media: {
    images: MediaImage[];
    spin?: SpinMedia;
    video?: { src: string; poster: string };
  };
  variants: { id: string; size: string; stock: "in" | "low" | "out" }[];
  card: { rhythm: CardRhythm };
  /** Eligible for the hero teaser. */
  marquee?: boolean;
}

export type ProductSummary = Pick<
  Product,
  "id" | "line" | "house" | "name" | "category" | "price" | "tier" | "edition" | "card" | "marquee" | "summary" | "specs"
> & { image?: MediaImage };

/** A label house: Roar & Ridge or one of the fictional houses that stand in for the original build's brands. */
export interface House {
  id: string;
  name: string;
  /** Short uppercase form for hanger tags. */
  tag: string;
}

/** What a locked visitor receives for an Elite piece. */
export interface SealedProduct {
  id: string;
  tier: "elite";
  sealed: true;
  category: Category;
  edition: { label: string };
  card: { rhythm: CardRhythm };
}

export type CatalogEntry = ProductSummary | SealedProduct;

export interface Tier {
  id: TierId;
  rank: 1 | 2 | 3 | 4;
  /** Minor units, inclusive lower bound. */
  minPrice: number;
}

export interface TierConfig {
  baseCurrency: string;
  tiers: Tier[];
}

export interface Vault {
  id: TierId;
  name: string;
  elevation: { meters: number; label: string };
  access: "open" | "gated";
  path: string;
  checkout: "express" | "bag";
  description: string;
  /** One line on how the vault feels (the original "atmospheric cue", in customer words). */
  atmosphere: string;
}

export type UnlockStatus = "locked" | "unlocking" | "unlocked";

export interface UnlockMilestone {
  id: string;
  at: number;
  label: string;
  detail?: string;
}

export interface UnlockState {
  status: UnlockStatus;
  /** 0–100, may be fractional. */
  percent: number;
  milestones: (UnlockMilestone & { reached: boolean })[];
  /** ISO time; present once the unlocking sequence has been seen. */
  unlockedAt?: string;
  source: "mock" | "remote";
}

export interface Announcement {
  id: string;
  text: string;
  href?: string;
  audience: "all" | "members";
}

export interface BagLine {
  id: string;
  productId: string;
  variantId: string;
  qty: number;
  unitPrice: Money;
}

export interface Bag {
  lines: BagLine[];
  total: Money;
}

export function isSealed(entry: CatalogEntry | Product | SealedProduct): entry is SealedProduct {
  return "sealed" in entry && entry.sealed === true;
}
