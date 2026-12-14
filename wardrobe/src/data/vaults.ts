export type VaultTierId = "executive" | "premium" | "luxury" | "elite";

export type GarmentCategory =
  | "hoodies"
  | "outerwear"
  | "structured"
  | "accessories";

export interface CatalogGarment {
  id: string;
  brand: string;
  name: string;
  price: number;
  category: GarmentCategory;
  image: string;
  lookbookImage: string;
  edition: string;
  altitudeTag: string;
  summary: string;
  materials: string[];
  specs: { label: string; value: string }[];
  layoutRhythm: "oversized" | "technical" | "editorial";
}

export interface VaultMeta {
  id: VaultTierId;
  name: string;
  elevation: string;
  priceBand: string;
  classification: string;
  gating: string;
  atmosphericCue: string;
  sensoryDirection: string;
}

export const VAULT_META: Record<VaultTierId, VaultMeta> = {
  executive: {
    id: "executive",
    name: "Executive Vault",
    elevation: "2,400M · FOOTHILLS",
    priceBand: "Under $350",
    classification: "Entry-level luxury; foundational silhouettes and core tailoring.",
    gating: "Open Access (Public Tier)",
    atmosphericCue: "Balance, discipline, and architectural rigidity reflecting lower mountain foothills.",
    sensoryDirection: "Structured, authoritative, sharp geometric lines, crisp editorial layout.",
  },
  premium: {
    id: "premium",
    name: "Premium Vault",
    elevation: "4,100M · ALPINE RIDGE",
    priceBand: "$350 – $999",
    classification: "Mid-tier; elevated craftsmanship, limited production quantities.",
    gating: "Open Access / Elevated Routing",
    atmosphericCue: "Ascending altitude, enhanced depth of field, and nuanced transition states.",
    sensoryDirection: "Heightened dimensional depth, layered scroll pacing, refined editorial cards.",
  },
  luxury: {
    id: "luxury",
    name: "Luxury Vault",
    elevation: "5,800M · HIGH GLACIER",
    priceBand: "$1,000 – $4,999",
    classification: "High-tier; heavyweight statement garments and collector editions.",
    gating: "Direct Access via Tiered Garments",
    atmosphericCue: "Harsh alpine isolation, dramatic scale, and pronounced spatial luxury.",
    sensoryDirection: "Dramatic framing, wide negative space, slow-inertia physics, gallery aesthetic.",
  },
  elite: {
    id: "elite",
    name: "Elite Vault",
    elevation: "8,848M · THE SUMMIT",
    priceBand: "$5,000+ · 1-of-1 Archive",
    classification: "Pinnacle tier; ultra-rare prototypes and 1-of-1 archive releases.",
    gating: "Gated: Progress Bar Unlock Mechanism Required",
    atmosphericCue: "The summit; sensory restraint, concealed interfaces, and high-impact reveals.",
    sensoryDirection: "Deepest level of exclusivity, high-tension reveals, specialized bespoke interface.",
  },
};

export const VAULT_ORDER: VaultTierId[] = ["executive", "premium", "luxury", "elite"];

/**
 * Pricing-Based Smart Routing:
 * Evaluates a garment's price tier and returns its corresponding Vault ID.
 */
export function evaluateVaultTier(price: number): VaultTierId {
  if (price >= 5000) return "elite";
  if (price >= 1000) return "luxury";
  if (price >= 350) return "premium";
  return "executive";
}

export const CATALOG_STREAM_ITEMS: CatalogGarment[] = [
  {
    id: "rr-ridge-hoodie",
    brand: "ROAR & RIDGE",
    name: "Khangri Heavyweight Fleece Hoodie",
    price: 290,
    category: "hoodies",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=900&q=80",
    edition: "CORE · 01",
    altitudeTag: "2,400M",
    summary: "520 gsm organic brushed-back cotton fleece with architectural articulated raglan sleeves.",
    materials: ["520 gsm loopback cotton", "Double-layered storm hood", "Tonal snow leopard embroidery"],
    specs: [
      { label: "Weight", value: "520 GSM" },
      { label: "Cut", value: "Boxy Architectural" },
      { label: "Origin", value: "Kathmandu / Milan" },
    ],
    layoutRhythm: "technical",
  },
  {
    id: "carhartt-canvas-shell",
    brand: "CARHARTT WIP",
    name: "Detroit Canvas Field Jacket",
    price: 265,
    category: "outerwear",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80",
    edition: "CORE · 02",
    altitudeTag: "2,400M",
    summary: "12oz Dearborn organic canvas with triple-stitched seams and matte gunmetal hardware.",
    materials: ["12oz Dearborn canvas", "Corduroy collar", "Blanket-lined body"],
    specs: [
      { label: "Shell", value: "100% Organic Cotton" },
      { label: "Hardware", value: "Brushed Gunmetal" },
      { label: "Access", value: "Executive Vault" },
    ],
    layoutRhythm: "technical",
  },
  {
    id: "rr-snow-cap",
    brand: "ROAR & RIDGE",
    name: "Ridge Monogram Storm Balaclava & Cap",
    price: 195,
    category: "accessories",
    image: "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80",
    edition: "CORE · 03",
    altitudeTag: "2,400M",
    summary: "Wind-resistant ripstop crown with detachable merino storm gaiter.",
    materials: ["Japanese nylon ripstop", "Merino wool liner", "Laser-etched crest"],
    specs: [
      { label: "Membrane", value: "Windproof 3L" },
      { label: "Lining", value: "100% Merino" },
      { label: "Fit", value: "Adjustable Toggle" },
    ],
    layoutRhythm: "editorial",
  },
  {
    id: "rr-the-stripe",
    brand: "ROAR & RIDGE",
    name: "The Stripe Faux-Fur Statement Coat",
    price: 890,
    category: "outerwear",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    edition: "DROP 04 · 001/120",
    altitudeTag: "4,100M",
    summary: "Long-pile ivory faux fur engineered with obsidian tiger-stripe intarsia and silk-satin lining.",
    materials: ["High-density faux fur", "Cupro satin lining", "Concealed magnetic placket"],
    specs: [
      { label: "Edition", value: "120 Numbered" },
      { label: "Pile", value: "42mm Long-Pile" },
      { label: "Routing", value: "Premium Vault" },
    ],
    layoutRhythm: "oversized",
  },
  {
    id: "acne-mohair-knit",
    brand: "ACNE STUDIOS",
    name: "Brushed Alpine Mohair Crewneck",
    price: 540,
    category: "structured",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80",
    edition: "LIMITED · 45",
    altitudeTag: "4,100M",
    summary: "Lofty brushed kid-mohair and virgin wool knit with sculptural dropped shoulder.",
    materials: ["38% Kid Mohair", "32% Virgin Wool", "30% Polyamide"],
    specs: [
      { label: "Gauge", value: "5-Gauge Heavy" },
      { label: "Finish", value: "Hand-Brushed" },
      { label: "Routing", value: "Premium Vault" },
    ],
    layoutRhythm: "editorial",
  },
  {
    id: "balenciaga-boxy-tee",
    brand: "BALENCIAGA",
    name: "Sculpted Dry-Hand Structured Jersey",
    price: 650,
    category: "structured",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=900&q=80",
    edition: "STUDIO · 80",
    altitudeTag: "4,100M",
    summary: "Architectural 340 gsm dry-hand jersey with bonded seams and raw-cut hem.",
    materials: ["340 gsm Portuguese jersey", "Bonded shoulder tape", "Enzyme stonewash"],
    specs: [
      { label: "Fabric", value: "340 GSM Cotton" },
      { label: "Seam", value: "Ultrasonic Bonded" },
      { label: "Routing", value: "Premium Vault" },
    ],
    layoutRhythm: "technical",
  },
  {
    id: "rr-annapurna-down",
    brand: "ROAR & RIDGE",
    name: "Annapurna 900-Fill Expedition Parka",
    price: 3200,
    category: "outerwear",
    image: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80",
    edition: "COLLECTOR · 25",
    altitudeTag: "5,800M",
    summary: "Bespoke baffled silhouette packed with 900-fill RDS goose down and Dyneema-reinforced ripstop.",
    materials: ["Dyneema 3L Ripstop", "900-fill RDS Down", "Titanium-coated lining"],
    specs: [
      { label: "Thermal", value: "-35°C Rated" },
      { label: "Fill Power", value: "900 FP" },
      { label: "Routing", value: "Luxury Vault" },
    ],
    layoutRhythm: "oversized",
  },
  {
    id: "ysl-nocturne-blouson",
    brand: "SAINT LAURENT",
    name: "Nocturne Virgin Wool & Lambskin Blouson",
    price: 2790,
    category: "structured",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
    edition: "ATELIER · 18",
    altitudeTag: "5,800M",
    summary: "Italian virgin wool body framed with full-grain lambskin shoulder panels and silk lining.",
    materials: ["100% Virgin Wool", "Full-grain lambskin", "Made in Italy"],
    specs: [
      { label: "Tailoring", value: "Milan Atelier" },
      { label: "Trim", value: "Aniline Lambskin" },
      { label: "Routing", value: "Luxury Vault" },
    ],
    layoutRhythm: "editorial",
  },
  {
    id: "rr-summit-prototype",
    brand: "ROAR & RIDGE",
    name: "Prototype 001 · Snow Leopard Cashmere Monolith",
    price: 6800,
    category: "outerwear",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80",
    edition: "ARCHIVE · 1 OF 1",
    altitudeTag: "8,848M",
    summary: "Hand-loomed Himalayan pashmina-cashmere shell laminated to aerospace membrane. Serialized 1-of-1.",
    materials: ["Wild Himalayan Cashmere", "Aerospace ePTFE membrane", "Sterling silver leopard clasp"],
    specs: [
      { label: "Edition", value: "1 OF 1 PROTOTYPE" },
      { label: "Clasp", value: "925 Sterling Silver" },
      { label: "Routing", value: "Elite Vault (Gated)" },
    ],
    layoutRhythm: "oversized",
  },
  {
    id: "rr-summit-trunk",
    brand: "ROAR & RIDGE",
    name: "Summit Alpinist Carbon-Leather Trunk",
    price: 5400,
    category: "accessories",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
    lookbookImage: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
    edition: "ARCHIVE · 1 OF 3",
    altitudeTag: "8,848M",
    summary: "Forged carbon-fiber case wrapped in vegetable-tanned bridle leather with biometric-style clasp.",
    materials: ["Forged Carbon Fiber", "Bridle Leather", "Alcantara interior"],
    specs: [
      { label: "Edition", value: "3 Numbered" },
      { label: "Chassis", value: "Autoclave Carbon" },
      { label: "Routing", value: "Elite Vault (Gated)" },
    ],
    layoutRhythm: "technical",
  },
];
