import * as React from "react";
import { Link, useLocation } from "react-router";
import { Wordmark } from "@/components/brand/Wordmark";
import "./SiteHeader.css";

export type NavLink = {
  label: string;
  href: string;
};

export interface SiteHeaderProps {
  links: NavLink[];
  /** Right-side slot, e.g. BagButton. */
  right?: React.ReactNode;
  className?: string;
}

/** Sticky bar: menu toggle, centred wordmark, right slot. The menu panel drops below the bar. */
export function SiteHeader({ links, right, className }: SiteHeaderProps) {
  const location = useLocation();
  // The menu is open only for the location it was opened on, so any navigation closes it.
  const [openOn, setOpenOn] = React.useState<string | null>(null);
  const open = openOn === location.key;
  const setOpen = (next: boolean) => setOpenOn(next ? location.key : null);
  const root = React.useRef<HTMLElement | null>(null);
  const menu = React.useRef<HTMLElement | null>(null);
  const btn = React.useRef<HTMLButtonElement | null>(null);
  const byKey = React.useRef(false);
  const id = React.useId();

  React.useEffect(() => {
    menu.current?.toggleAttribute("inert", !open);
    if (open && byKey.current) menu.current?.querySelector("a")?.focus({ preventScroll: true });
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      btn.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpenOn(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <header ref={root} className={`site-header ${className ?? ""}`} data-open={open ? "" : undefined}>
      <div className="site-header-bar">
        <button
          ref={btn}
          type="button"
          className="site-header-toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={(e) => {
            byKey.current = e.detail === 0;
            setOpen(!open);
          }}
        >
          <span className="site-header-burger" aria-hidden="true">
            <i />
            <i />
          </span>
          {/* Original sliding label: "Menu" rolls up to "Close". The button's state is aria-expanded. */}
          <span className="site-header-label">
            <span>Menu</span>
            <span aria-hidden="true">Close</span>
          </span>
        </button>

        <Wordmark as="a" withEmblem size="nav" className="site-header-brand" />

        <div className="site-header-right">{right}</div>
      </div>

      <nav ref={menu} id={id} className="site-header-menu" aria-label="Main">
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <Link className="site-header-link" to={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export default SiteHeader;
