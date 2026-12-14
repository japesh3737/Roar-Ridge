import * as React from "react";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";

/**
 * Discreet Announcement & Editorial Bar (Brief §2: Above the Fold)
 */
export function EditorialAnnouncementBar({
  onOpenVaults,
}: {
  onOpenVaults?: () => void;
}) {
  const notices = [
    "AW26 · HIMALAYAN ASCENT — DROP 04 NOW OPEN",
    "PRICING-BASED SMART ROUTING ACTIVE ACROSS ALL 4 VAULTS",
    "ELITE VAULT (8,848M) · PROGRESS-GATED ARCHIVE ALLOCATION",
  ];
  const [idx, setIdx] = React.useState(0);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % notices.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [notices.length]);

  return (
    <div className="relative z-40 border-b border-white/10 bg-[#0d0c0a] px-4 pt-[63px] text-[10px] uppercase tracking-[0.24em] text-neutral-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 py-2">
        <span className="hidden items-center gap-2 text-neutral-500 sm:inline-flex">
          <SnowLeopardEmblem className="size-4 text-red-500" />
          <span>27.9881° N · 86.9250° E</span>
        </span>

        <p key={idx} className="animate-brand-word mx-auto truncate text-center font-medium text-neutral-200">
          {notices[idx]}
        </p>

        {onOpenVaults ? (
          <button
            type="button"
            onClick={onOpenVaults}
            className="hidden shrink-0 border border-white/15 px-2.5 py-0.5 text-[9px] tracking-[0.22em] text-neutral-200 transition hover:border-white hover:bg-white hover:text-black sm:inline-flex"
          >
            ENTER VAULTS
          </button>
        ) : null}
      </div>
    </div>
  );
}
