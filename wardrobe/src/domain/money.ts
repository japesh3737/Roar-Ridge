import type { Money } from "./types";

/** Formats minor units, e.g. { 2465000, "INR" } → "₹24,650", { 89050, "INR" } → "₹890.50". */
export function formatMoney({ amount, currency }: Money, locale = "en-IN"): string {
  // The currency's minor-unit exponent (USD 2, JPY 0) is Intl's default fraction digits.
  const exponent = new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions()
    .maximumFractionDigits!;
  const whole = amount % 10 ** exponent === 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: whole ? 0 : exponent,
    maximumFractionDigits: whole ? 0 : exponent,
  }).format(amount / 10 ** exponent);
}
