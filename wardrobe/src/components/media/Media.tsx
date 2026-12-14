import * as React from "react";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { srcSetFor } from "@/components/media/srcset";
import type { MediaImage } from "@/domain/types";

export interface MediaProps {
  image?: MediaImage;
  /** The <img sizes> attribute, e.g. "(min-width: 768px) 40vw, 100vw". */
  sizes: string;
  /** Above the fold: eager load, high fetch priority. */
  priority?: boolean;
  /** Text on the placeholder plate (no image, or the image failed), e.g. line and edition. */
  placeholderLabel?: string;
  /** CSS aspect-ratio, e.g. "4 / 5". Defaults to the image's own ratio. */
  ratio?: string;
  className?: string;
}

/** A product image as <picture> (AVIF, then WebP, with srcset), or a placeholder plate when it is absent or fails. */
export function Media({ image, sizes, priority = false, placeholderLabel, ratio, className }: MediaProps) {
  const aspectRatio = ratio ?? (image ? `${image.width} / ${image.height}` : "4 / 5");
  const [failed, setFailed] = React.useState(false);
  if (!image) {
    return (
      <div className={`relative overflow-hidden bg-surface-sunken ${className ?? ""}`} style={{ aspectRatio }}>
        <Plate label={placeholderLabel} />
      </div>
    );
  }
  const avif = srcSetFor(image, "avif");
  return (
    <div className={`relative overflow-hidden bg-surface-sunken ${className ?? ""}`} style={{ aspectRatio }}>
      {failed ? (
        <Plate label={placeholderLabel} />
      ) : (
        <picture>
          {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}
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
            onError={() => setFailed(true)}
            className="absolute inset-0 size-full object-cover"
          />
        </picture>
      )}
    </div>
  );
}

/** Token-styled stand-in for an image that is absent or failed to load. */
function Plate({ label }: { label?: string }) {
  return (
    <div className="grain absolute inset-0 flex items-center justify-center text-ink-faint">
      <div className="flex flex-col items-center gap-3 px-4 text-center">
        <SnowLeopardEmblem className="size-10" />
        {label && <span className="type-label">{label}</span>}
      </div>
    </div>
  );
}
