import type { TierId, Vault } from "@/domain/types";

export const VAULT_ORDER: readonly TierId[] = ["executive", "premium", "luxury", "elite"];

export const VAULTS: Vault[] = [
  {
    id: "executive",
    name: "Executive Vault",
    elevation: { meters: 2400, label: "2,400 m · Foothills" },
    access: "open",
    path: "/vault/executive",
    checkout: "express",
    description: "Foundational silhouettes and core tailoring. Balance, discipline, structure.",
    atmosphere: "Clean lines and steady footing, like the lower foothills.",
  },
  {
    id: "premium",
    name: "Premium Vault",
    elevation: { meters: 4100, label: "4,100 m · Alpine Ridge" },
    access: "open",
    path: "/vault/premium",
    checkout: "bag",
    description: "Elevated materials in limited runs. Depth, layering, a slower ascent.",
    atmosphere: "Thinner air and deeper layers as the ridge rises.",
  },
  {
    id: "luxury",
    name: "Luxury Vault",
    elevation: { meters: 5800, label: "5,800 m · High Glacier" },
    access: "open",
    path: "/vault/luxury",
    checkout: "bag",
    description: "Heavyweight statement pieces and collector editions, shown in isolation.",
    atmosphere: "Alpine stillness: one piece at a time, at full scale.",
  },
  {
    id: "elite",
    name: "Elite Vault",
    elevation: { meters: 8848, label: "8,848 m · The Summit" },
    access: "gated",
    path: "/vault/elite",
    checkout: "bag",
    description: "Prototypes and one-of-one archive pieces. Clearance required.",
    atmosphere: "The summit: quiet, concealed, revealed only to those who climb.",
  },
];

export const VAULT_BY_ID = Object.fromEntries(VAULTS.map((v) => [v.id, v])) as Record<TierId, Vault>;

export function isTierId(value: string | undefined): value is TierId {
  return VAULT_ORDER.includes(value as TierId);
}

export const vaultHref = (tier: TierId, pieceId?: string) =>
  pieceId ? `/vault/${tier}?piece=${encodeURIComponent(pieceId)}` : `/vault/${tier}`;
