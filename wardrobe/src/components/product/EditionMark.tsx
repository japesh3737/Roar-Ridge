import type { Product } from "@/domain/types";

export interface EditionMarkProps {
  edition: Pick<Product["edition"], "label"> & Partial<Product["edition"]>;
  className?: string;
}

/** Edition label in the data face, e.g. "Drop 04 · 001 / 120" or "Archive · 1 of 1". */
export function EditionMark({ edition, className }: EditionMarkProps) {
  return <span className={`type-data ${className ?? ""}`}>{edition.label}</span>;
}
