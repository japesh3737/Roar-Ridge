import * as React from "react";

/**
 * Geometric Snow Leopard & Himalayan Ridge Emblem
 * Serves as the recurring brand anchor across the interface.
 */
export function SnowLeopardEmblem({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Himalayan Ridge Frame */}
      <path
        d="M4 31L13.5 14L20 22.5L26.5 11L36 31H4Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="miter"
      />
      {/* Snow Leopard Crest Geometry */}
      <path
        d="M15 21L17.5 17.5L20 19L22.5 17.5L25 21L22.5 25.5L20 27L17.5 25.5L15 21Z"
        stroke="currentColor"
        strokeWidth="1.25"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="18.2" cy="21" r="0.9" fill="currentColor" />
      <circle cx="21.8" cy="21" r="0.9" fill="currentColor" />
      <path d="M20 23.2V25" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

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
