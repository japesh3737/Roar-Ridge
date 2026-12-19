import type { MediaImage } from "@/domain/types";

/** Widths generated for every image (ARCHITECTURE §11): <role>-<width>.{avif,webp}. */
const WIDTHS = [480, 960, 1600];

/**
 * Builds a srcset from the "<base>-<width>.webp" naming convention, in the given format.
 * Every image in public/assets exists as both AVIF and WebP. Other names get no srcset.
 */
export function srcSetFor(image: MediaImage, format: "webp" | "avif" = "webp"): string | undefined {
  const base = image.src.match(/^(.*)-\d+\.webp$/)?.[1];
  if (!base) return undefined;
  return WIDTHS.filter((w) => w <= image.width)
    .map((w) => `${base}-${w}.${format} ${w}w`)
    .join(", ");
}
