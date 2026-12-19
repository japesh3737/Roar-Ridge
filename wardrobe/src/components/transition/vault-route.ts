import { createContext, useContext, type MouseEvent } from "react";
import type { CatalogEntry } from "@/domain/types";

/** Where a journey into a vault started (ARCHITECTURE §15, vault_route_start). */
export type VaultLinkOrigin = "catalog" | "teaser" | "rail" | "inspect" | "hero" | "archive" | "runway" | "marquee" | "tiles" | "vault";

/**
 * Routes a piece to its vault on plain activation.
 * shortcut: Phase 2 provider is LandingPage (legacy overlay, then navigate); Phase 3 replaces it with routeToVault in transition-director.ts.
 */
export const VaultRouteContext = createContext<((entry: CatalogEntry, origin: VaultLinkOrigin) => void) | null>(null);

export const useVaultRoute = () => useContext(VaultRouteContext);

/** Primary-button click with no modifier: the only click a VaultLink takes over. Others open tabs as links do. */
export function isPlainClick(e: MouseEvent): boolean {
  return !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
