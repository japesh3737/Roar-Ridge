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
