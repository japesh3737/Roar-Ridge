import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { srcSetFor } from "@/components/media/srcset";
import type { MediaImage } from "@/domain/types";

export interface MediaProps {
  image?: MediaImage;
  /** The <img sizes> attribute, e.g. "(min-width: 768px) 40vw, 100vw". */
  sizes: string;
  /** Above the fold: eager load, high fetch priority. */
  priority?: boolean;
  /** Text on the placeholder plate when there is no image, e.g. line and edition. */
  placeholderLabel?: string;
  /** CSS aspect-ratio, e.g. "4 / 5". Defaults to the image's own ratio. */
  ratio?: string;
  className?: string;
}

/** A product image with srcset, or a token-styled placeholder plate when the image is missing. */
export function Media({ image, sizes, priority = false, placeholderLabel, ratio, className }: MediaProps) {
  const aspectRatio = ratio ?? (image ? `${image.width} / ${image.height}` : "4 / 5");
  if (!image) {
    return (
      <div
        className={`grain relative flex items-center justify-center overflow-hidden bg-surface-sunken text-ink-faint ${className ?? ""}`}
        style={{ aspectRatio }}
      >
        <div className="flex flex-col items-center gap-3 px-4 text-center">
          <SnowLeopardEmblem className="size-10" />
          {placeholderLabel && <span className="type-label">{placeholderLabel}</span>}
        </div>
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden bg-surface-sunken ${className ?? ""}`} style={{ aspectRatio }}>
      <img
        src={image.src}
        srcSet={srcSetFor(image)}
        sizes={sizes}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
    </div>
  );
}
