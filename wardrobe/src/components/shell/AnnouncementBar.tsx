import * as React from "react";
import { ChevronRight, Pause, Play } from "lucide-react";
import { Link } from "react-router";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { usePrefersReducedMotion } from "@/components/media/use-media-query";
import { SITE } from "@/config/site";
import type { Announcement } from "@/domain/types";

export interface AnnouncementBarProps {
  items: Announcement[];
  intervalMs?: number;
  className?: string;
}

/**
 * Discreet announcement bar (brief §2, above the fold). Rotates one line at a time.
 * Stops on hover and focus; has a pause control; does not rotate under reduced motion (ARCHITECTURE §13).
 */
export function AnnouncementBar({ items, intervalMs = 5000, className }: AnnouncementBarProps) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const rotating = items.length > 1 && !paused && !held && !reduced;

  React.useEffect(() => {
    if (!rotating) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % items.length), intervalMs);
    return () => window.clearInterval(id);
  }, [rotating, items.length, intervalMs]);

  if (items.length === 0) return null;
  const item = items[index % items.length];

  return (
    <section
      aria-label="Announcements"
      className={`relative z-40 border-b border-line bg-surface text-ink ${className ?? ""}`}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <div className="mx-auto flex min-h-10 max-w-7xl items-center gap-4 px-[var(--frame-inset)]">
        <span className="hidden shrink-0 items-center gap-2 text-ink-muted type-data sm:inline-flex">
          <SnowLeopardEmblem className="size-4" />
          <span>{SITE.coordinates}</span>
        </span>

        <p key={item.id} className="m-0 min-w-0 flex-1 animate-in fade-in slide-in-from-bottom-3 truncate text-center [animation-duration:var(--dur-slow)] type-label motion-reduce:animate-none">
          {item.href ? (
            <Link to={item.href} className="text-ink underline-offset-4 hover:underline">
              {item.text}
            </Link>
          ) : (
            item.text
          )}
        </p>

        <Link
          to="/vault/executive"
          className="hidden min-h-8 shrink-0 items-center rounded-md border border-line px-2.5 text-ink no-underline type-label hover:border-line-strong md:inline-flex"
        >
          Enter vaults
        </Link>

        {items.length > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-ink-muted type-data sm:inline">
              {index + 1} / {items.length}
            </span>
            {reduced ? (
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % items.length)}
                aria-label="Next announcement"
                className="inline-flex size-8 items-center justify-center rounded-md border border-line text-ink"
              >
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play announcements" : "Pause announcements"}
                className="inline-flex size-8 items-center justify-center rounded-md border border-line text-ink"
              >
                {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default AnnouncementBar;
