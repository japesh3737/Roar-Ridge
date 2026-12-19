import { Wordmark } from "@/components/brand/Wordmark";
import { ExploreVaults } from "@/components/shell/ExploreVaults";
import "./SiteHeader.css";

export type NavLink = {
  label: string;
  href: string;
};

export interface SiteHeaderProps {
  links?: NavLink[];
  /** Right-side slot, e.g. BagButton. */
  right?: React.ReactNode;
  className?: string;
}

/** Sticky bar on vault/bag pages: Explore button (reveals the 4 vaults), centred wordmark, right slot. */
export function SiteHeader({ right, className }: SiteHeaderProps) {
  return (
    <header className={`site-header ${className ?? ""}`}>
      <div className="site-header-bar">
        <div className="site-header-left">
          <ExploreVaults variant="navbar" />
        </div>

        <Wordmark as="a" withEmblem size="nav" className="site-header-brand" />

        <div className="site-header-right">{right}</div>
      </div>
    </header>
  );
}

export default SiteHeader;
