import * as React from "react";
import { Sparkles } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/media/use-media-query";
import { VaultLink } from "@/components/transition/VaultLink";
import type { CatalogEntry, House } from "@/domain/types";
import "./HouseBanner.css";

export interface HouseBannerProps {
  houses: House[];
  /** House of the piece turned forward on the rail; null when none is. */
  activeHouseId: string | null;
  /** Each house's lead piece. A marquee name links to it in its vault. */
  leadPiece: Record<string, CatalogEntry | undefined>;
}

/** Reads a duration token in milliseconds. */
function tokenMs(el: Element, name: string, fallback: number) {
  const raw = getComputedStyle(el).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? (raw.endsWith("ms") ? n : n * 1000) : fallback;
}

/**
 * The original "Featured house" band and brand marquee (FEATURE_INVENTORY F10–F12), with fictional houses.
 * The name cycles until a hanger turns forward on the rail, then shows that piece's house ("On the hanger").
 * Cycling stops on hover, focus, off screen and under reduced motion.
 */
export function HouseBanner({ houses, activeHouseId, leadPiece }: HouseBannerProps) {
  const reduced = usePrefersReducedMotion();
  const root = React.useRef<HTMLElement | null>(null);
  const [cycle, setCycle] = React.useState(0);
  const [held, setHeld] = React.useState(false);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      el.toggleAttribute("data-offscreen", !e.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cycling = activeHouseId === null && !held && visible && !reduced && houses.length > 1;
  React.useEffect(() => {
    if (!cycling || !root.current) return;
    const id = window.setInterval(() => setCycle((i) => (i + 1) % houses.length), tokenMs(root.current, "--banner-interval", 2200));
    return () => window.clearInterval(id);
  }, [cycling, houses.length]);

  const shown = (activeHouseId && houses.find((h) => h.id === activeHouseId)) || houses[cycle % houses.length];
  if (!shown) return null;

  return (
    <section
      ref={root}
      aria-label="Houses"
      data-tone="night"
      className="marquee border-y border-line bg-surface text-ink"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-[var(--frame-inset)] py-7 sm:flex-row">
        <p className="m-0 flex items-center gap-2 text-ink-muted type-label">
          <Sparkles className="size-3.5 text-signal" aria-hidden="true" />
          <span>{activeHouseId ? "On the hanger" : "Featured house"}</span>
        </p>
        <div className="h-12 overflow-hidden text-center sm:text-right" aria-live="off">
          <p key={shown.id} className="house-name m-0 font-display text-3xl font-[900] uppercase tracking-[0.14em] sm:text-4xl">
            {shown.name}
          </p>
        </div>
      </div>

      <div className="overflow-hidden border-t border-line py-2.5">
        <ul className="marquee-track m-0 list-none p-0" aria-label="All houses">
          {[0, 1].map((copy) =>
            houses.map((house) => {
              const piece = leadPiece[house.id];
              const on = house.id === shown.id;
              const label = (
                <span className={`mx-6 inline-block py-1 type-label ${on ? "text-ink underline underline-offset-4" : "text-ink-muted"}`}>
                  {house.name}
                </span>
              );
              return (
                <li key={`${copy}-${house.id}`} data-copy={copy === 1 ? "" : undefined} aria-hidden={copy === 1 ? true : undefined} aria-current={on && copy === 0 ? "true" : undefined}>
                  {piece ? (
                    <VaultLink entry={piece} origin="marquee" tabIndex={copy === 1 ? -1 : undefined} aria-label={`${house.name}: enter its vault`} className="no-underline">
                      {label}
                    </VaultLink>
                  ) : (
                    label
                  )}
                </li>
              );
            }),
          )}
        </ul>
      </div>
    </section>
  );
}
