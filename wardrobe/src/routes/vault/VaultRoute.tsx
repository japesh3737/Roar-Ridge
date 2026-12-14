import { useLoaderData, useSearchParams } from "react-router";
import { useRootContext } from "@/app/root-context";
import { VAULT_BY_ID } from "@/config/vaults";
import type { Product, TierId } from "@/domain/types";
import VaultChambers from "@/routes/vault/VaultChambers";

// shortcut: renders the legacy VaultChambers for every tier until the per-vault routes land (Phases 3–5).
export default function VaultRoute() {
  const { tier, products } = useLoaderData() as { tier: TierId; products: Product[] };
  const [params] = useSearchParams();
  const { addToBag } = useRootContext();

  const onAddToBag = (product: Product) => {
    const variant = product.variants.find((v) => v.stock !== "out");
    if (variant) void addToBag(variant.id);
  };

  return (
    <>
      <title>{`${VAULT_BY_ID[tier].name} · Roar & Ridge`}</title>
      <VaultChambers
        key={tier}
        activeVault={tier}
        products={products}
        focusedId={params.get("piece")}
        onAddToBag={onAddToBag}
      />
    </>
  );
}
