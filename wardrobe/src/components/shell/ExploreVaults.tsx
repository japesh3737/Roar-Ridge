import * as React from "react";
import { useLocation, useNavigate } from "react-router";
import {
  PixelSwarmDropdown,
  type PixelSwarmOption,
} from "@/components/ui/pixel-swarm-dropdown";
import { VAULT_BY_ID, VAULT_ORDER } from "@/config/vaults";
import type { TierId } from "@/domain/types";

const VAULT_SWARM_COLORS: Record<TierId, string> = {
  executive: "var(--p-tile-exec-ink)",
  premium: "var(--p-prem-slate)",
  luxury: "var(--p-lux-rubine)",
  elite: "var(--p-elite-gold)",
};

const VAULT_OPTIONS: PixelSwarmOption[] = VAULT_ORDER.map((tierId) => ({
  label: VAULT_BY_ID[tierId].name.replace(" Vault", ""),
  color: VAULT_SWARM_COLORS[tierId],
}));

export interface ExploreVaultsProps {
  /** "floating" renders an anchored pill on Home and Elite; "navbar" integrates into SiteHeader. */
  variant?: "floating" | "navbar";
  className?: string;
}

/**
 * "Explore" trigger rendered with PixelSwarmDropdown that reveals the four tiered Vaults
 * (Executive, Premium, Luxury, Elite) and adapts to the active vault or page surface tokens.
 */
export function ExploreVaults({ variant = "navbar", className }: ExploreVaultsProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);

  const currentIndex = React.useMemo(
    () => VAULT_ORDER.findIndex((tierId) => location.pathname === VAULT_BY_ID[tierId].path),
    [location.pathname]
  );

  const isFloating = variant === "floating";

  const handleSelect = React.useCallback(
    (index: number) => {
      const tierId = VAULT_ORDER[index];
      if (!tierId) return;
      const target = VAULT_BY_ID[tierId].path;
      if (target !== location.pathname) {
        navigate(target);
      }
    },
    [location.pathname, navigate]
  );

  return (
    <div
      className={`${
        isFloating
          ? "fixed right-5 top-5 z-50 h-11 w-[228px] sm:right-7 sm:top-6 sm:w-[244px]"
          : "relative h-11 w-[228px] sm:w-[244px]"
      } ${className ?? ""}`}
    >
      <span className="sr-only">Explore</span>
      <div
        aria-label="Explore Vaults"
        className={`absolute top-0 z-50 h-[232px] w-[244px] ${
          isFloating ? "right-0" : "left-0"
        }`}
        style={{
          clipPath: open ? "none" : "inset(0 0 184px 0)",
        }}
      >
        <PixelSwarmDropdown
          background="transparent"
          label="Explore"
          placeholder="Vaults"
          value={currentIndex}
          options={VAULT_OPTIONS}
          size={236}
          alignTop={true}
          alignX={isFloating ? "right" : "left"}
          cellSize={3}
          speed={24}
          autoplay={false}
          openSpeed={55}
          closeSpeed={55}
          font={{
            fontSize: 22,
            fontFamily: "Inter",
            fontWeight: 500,
            letterSpacing: "0.02em",
          }}
          advanced={{
            pillHeight: 83,
            labelInset: 30,
            menuGap: 14,
            rowPitch: 70,
            pillRadius: 42,
            menuRadius: 24,
            pillColor: "var(--surface)",
            pillBorder: "var(--line-strong)",
            menuColor: "var(--surface-raised)",
            menuBorder: "var(--line-strong)",
            hoverColor: "var(--surface-sunken)",
            labelColor: "var(--ink-muted)",
            valueColor: "var(--ink)",
            rowColor: "var(--ink)",
          }}
          onOpenChange={setOpen}
          onChange={handleSelect}
        />
      </div>
    </div>
  );
}
