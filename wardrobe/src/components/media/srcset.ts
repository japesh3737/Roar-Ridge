import type { MediaImage } from "@/domain/types";

/** Widths generated for every image (ARCHITECTURE §11): <role>-<width>.webp. */
const WIDTHS = [480, 960, 1600];

/** Builds srcset from the "<base>-<width>.webp" naming convention. Other names get no srcset. */
export function srcSetFor(image: MediaImage): string | undefined {
  const base = image.src.match(/^(.*)-\d+\.webp$/)?.[1];
  if (!base) return undefined;
  return WIDTHS.filter((w) => w <= image.width)
    .map((w) => `${base}-${w}.webp ${w}w`)
    .join(", ");
}
