import type { ReactNode } from "react";
import { Link } from "react-router";
import { vaultHref } from "@/config/vaults";
import type { CatalogEntry } from "@/domain/types";
import { isPlainClick, useVaultRoute, type VaultLinkOrigin } from "./vault-route";

export interface VaultLinkProps {
  entry: CatalogEntry;
  origin: VaultLinkOrigin;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
  /** -1 for a visual duplicate (e.g. the marquee's second copy) that must still work on click. */
  tabIndex?: number;
}

/** The only way to link to a piece (CLAUDE.md). A real <a href="/vault/<tier>?piece=<id>">. */
export function VaultLink({ entry, origin, children, className, ...rest }: VaultLinkProps) {
  const route = useVaultRoute();
  return (
    <Link
      to={vaultHref(entry.tier, entry.id)}
      className={className}
      data-tier={entry.tier}
      aria-label={rest["aria-label"]}
      tabIndex={rest.tabIndex}
      onClick={(e) => {
        if (!route || !isPlainClick(e)) return;
        e.preventDefault();
        route(entry, origin);
      }}
    >
      {children}
    </Link>
  );
}
