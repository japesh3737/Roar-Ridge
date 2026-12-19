import { ShoppingBag } from "lucide-react";
import { Link } from "react-router";

export interface BagButtonProps {
  count: number;
  href?: string;
  className?: string;
}

/** Link to the bag. Never adds an item (ARCHITECTURE §1.4 item 2). */
export function BagButton({ count, href = "/bag", className }: BagButtonProps) {
  return (
    <Link
      to={href}
      aria-label={`Bag, ${count} ${count === 1 ? "piece" : "pieces"}`}
      className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md border border-line-strong px-3 text-ink no-underline type-label transition-colors hover:bg-surface-raised ${className ?? ""}`}
    >
      <ShoppingBag className="size-4" aria-hidden="true" />
      <span aria-hidden="true">Bag ({count})</span>
    </Link>
  );
}
