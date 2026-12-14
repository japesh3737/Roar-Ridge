// Route table. See docs/ARCHITECTURE.md §4.
import { createBrowserRouter, data, redirect, type LoaderFunctionArgs } from "react-router";
import RootLayout from "@/app/RootLayout";
import { isTierId, vaultHref } from "@/config/vaults";
import { isSealed } from "@/domain/types";
import BagPage from "@/routes/bag/BagPage";
import LandingPage from "@/routes/landing/LandingPage";
import NotFound, { RouteError } from "@/routes/NotFound";
import VaultRoute from "@/routes/vault/VaultRoute";
import { ApiError, api } from "@/services/api";

async function landingLoader() {
  const { items } = await api.getCatalog();
  return { entries: items };
}

async function vaultLoader({ params, request }: LoaderFunctionArgs) {
  const tier = params.tier;
  if (!isTierId(tier)) throw data(null, { status: 404 });

  const pieceId = new URL(request.url).searchParams.get("piece");
  if (pieceId) {
    try {
      const piece = await api.getProduct(pieceId);
      if (piece.tier !== tier) throw redirect(vaultHref(piece.tier, pieceId));
    } catch (e) {
      // Unknown piece: show the vault unfocused (VAULT_SPECS §0).
      if (!(e instanceof ApiError && e.status === 404)) throw e;
    }
  }
  return { tier, products: await api.getVaultProducts(tier) };
}

async function pieceLoader({ params }: LoaderFunctionArgs) {
  try {
    const piece = await api.getProduct(params.id ?? "");
    return redirect(vaultHref(piece.tier, isSealed(piece) ? undefined : piece.id));
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) throw data(null, { status: 404 });
    throw e;
  }
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    hydrateFallbackElement: <div className="min-h-screen bg-background" />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, element: <LandingPage />, loader: landingLoader },
          { path: "vault/:tier", element: <VaultRoute />, loader: vaultLoader },
          { path: "piece/:id", loader: pieceLoader },
          { path: "bag", element: <BagPage /> },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);
