import { expect, it } from "vitest";
import { formatMoney } from "./money";

it.each([
  [{ amount: 89000, currency: "USD" }, "$890"],
  [{ amount: 680000, currency: "USD" }, "$6,800"],
  [{ amount: 89050, currency: "USD" }, "$890.50"],
  [{ amount: 0, currency: "USD" }, "$0"],
  [{ amount: 5000, currency: "JPY" }, "¥5,000"],
])("formats %o as %s", (money, text) => {
  expect(formatMoney(money)).toBe(text);
});
