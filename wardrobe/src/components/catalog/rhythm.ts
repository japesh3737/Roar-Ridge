import type { CardRhythm } from "@/domain/types";

/** Column spans on the 12-column stream (DESIGN_SYSTEM §3.3). Three distinct footprints. */
export const RHYTHM_SPAN: Record<CardRhythm, number> = { oversized: 7, editorial: 5, technical: 4 };

/**
 * Packs cards into 12-column rows in data order (no reordering, so focus order = visual order).
 * When the next card does not fit, the last card of the row widens to close the gap.
 */
export function layoutSpans(rhythms: CardRhythm[], cols = 12): number[] {
  const spans: number[] = [];
  let used = 0;
  rhythms.forEach((r, i) => {
    const span = Math.min(RHYTHM_SPAN[r], cols);
    if (used + span > cols) {
      spans[i - 1] += cols - used;
      used = 0;
    }
    spans.push(span);
    used += span;
  });
  if (used > 0 && used < cols && spans.length) spans[spans.length - 1] += cols - used;
  return spans;
}
