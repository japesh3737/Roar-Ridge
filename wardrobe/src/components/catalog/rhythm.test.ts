import { describe, expect, it } from "vitest";
import { layoutSpans } from "./rhythm";

describe("layoutSpans", () => {
  it("fills every row to 12 columns without reordering", () => {
    const spans = layoutSpans(["oversized", "editorial", "technical", "technical", "technical", "oversized", "technical"]);
    expect(spans).toEqual([7, 5, 4, 4, 4, 7, 5]);
  });

  it("widens the last card of a row when the next does not fit", () => {
    expect(layoutSpans(["oversized", "technical", "oversized"])).toEqual([7, 5, 12]);
  });

  it("handles empty input", () => {
    expect(layoutSpans([])).toEqual([]);
  });
});
