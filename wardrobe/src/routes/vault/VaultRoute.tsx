import * as React from "react";
import { useLoaderData, useLocation, useNavigate, useSearchParams } from "react-router";
import { useRootContext } from "@/app/root-context";
import { VAULT_BY_ID } from "@/config/vaults";
import type { Product, TierId } from "@/domain/types";
import VaultChambers from "@/routes/vault/VaultChambers";
import { isAuthenticated, loginHref } from "@/state/auth";

// shortcut: renders the legacy VaultChambers for every tier until the per-vault routes land (Phases 3–5).
export default function VaultRoute() {
  const { tier, products } = useLoaderData() as { tier: TierId; products: Product[] };
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToBag, bagCount } = useRootContext();
  const pieceId = params.get("piece");
  const blockedPiecePreview = Boolean(pieceId) && typeof window !== "undefined" && !isAuthenticated();

  React.useEffect(() => {
    if (blockedPiecePreview) {
      navigate(loginHref(location.pathname + location.search), { replace: true });
    }
  }, [blockedPiecePreview, location.pathname, location.search, navigate]);

  if (blockedPiecePreview) return null;

  const onAddToBag = (product: Product, variantId?: string) => {
    const variant =
      (variantId ? product.variants.find((v) => v.id === variantId && v.stock !== "out") : undefined) ??
      product.variants.find((v) => v.stock !== "out");
    if (variant) void addToBag(variant.id);
  };

  return (
    <>
      <title>{`${VAULT_BY_ID[tier].name} · Roar & Ridge`}</title>
      <VaultChambers
        key={tier}
        activeVault={tier}
        products={products}
        focusedId={pieceId}
        bagCount={bagCount}
        onAddToBag={onAddToBag}
      />
    </>
  );
}
