import { formatMoney } from "@/domain/money";
import type { Money } from "@/domain/types";

export interface PriceProps {
  money: Money;
  locale?: string;
  className?: string;
}

/** Minor-unit money, formatted by Intl. No hardcoded currency symbol. */
export function Price({ money, locale, className }: PriceProps) {
  return (
    <span className={`type-data ${className ?? ""}`}>{formatMoney(money, locale)}</span>
  );
}
