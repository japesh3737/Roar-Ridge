import { describe, expect, it } from "vitest";
import { findColourLiterals } from "./lint-tokens.mjs";

const rules = (text) => findColourLiterals(text).map((h) => h.rule);

describe("lint-tokens findColourLiterals", () => {
  it.each([
    ["color: #fff;", "hex colour"],
    ['className="bg-[#0d0c0a]"', "hex colour"],
    ["background: rgba(0,0,0,.5)", "colour function"],
    ["color: oklch(0.5 0 0)", "colour function"],
    ['stopColor="black"', "named colour"],
    ["color-mix(in oklab, white 40%, transparent)", "named colour"],
    ["background: sienna;", "named colour"],
    ['className="text-white bg-neutral-950"', "Tailwind palette class"],
  ])("flags %s", (text, rule) => {
    expect(rules(text)).toContain(rule);
  });

  it.each([
    "color: currentColor; background: transparent;",
    "background: color-mix(in oklab, var(--ink) 10%, transparent);",
    '<a href="/#catalog">',
    'url(#grain) url("data:image/svg+xml,%23n")',
    "/* white comment */ // black comment",
    '"Snow leopard" and red-carpet text-ink bg-surface',
    "&#8211; entity",
  ])("allows %s", (text) => {
    expect(findColourLiterals(text)).toEqual([]);
  });

  it("reports the line number", () => {
    expect(findColourLiterals("a\nb\ncolor: #000;")[0].line).toBe(3);
  });
});
