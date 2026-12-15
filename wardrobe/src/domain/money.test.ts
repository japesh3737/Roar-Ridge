import { expect, it } from "vitest";
import { formatMoney } from "./money";

it.each([
  [{ amount: 2465000, currency: "INR" }, undefined, "₹24,650"],
  [{ amount: 57800000, currency: "INR" }, undefined, "₹5,78,000"],
  [{ amount: 89050, currency: "INR" }, undefined, "₹890.50"],
  [{ amount: 0, currency: "INR" }, undefined, "₹0"],
  [{ amount: 89000, currency: "USD" }, "en-US", "$890"],
  [{ amount: 5000, currency: "JPY" }, "en-US", "¥5,000"],
])("formats %o (%s) as %s", (money, locale, text) => {
  expect(formatMoney(money, locale)).toBe(text);
});
