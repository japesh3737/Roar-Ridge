import * as React from "react";
import { usePrefersReducedMotion } from "@/components/media/use-media-query";

export interface FrameSequenceProps {
  /** Path prefix before the frame number, e.g. "/frames/f_" for /frames/f_0001.webp. */
  basePath: string;
  /** Number of frames on disk. */
  count: number;
  /** Use every nth frame (the hero uses 5: 596 → 120 frames). */
  step?: number;
  ext?: string;
  /** 0–1, supplied by the parent (scroll or drag). A ref is read every animation frame without re-rendering. */
  progress: number | React.RefObject<number>;
  /** Positioning classes; defaults to `relative`. Give a box size. */
  className?: string;
  /** Still image shown first, and the only image under reduced motion or Save-Data. */
  poster?: string;
  fit?: "cover" | "contain";
}

// shortcut: frame names are 1-based and 4-digit (the hero sets); Phase 4's spin sets (000.webp) need a naming option.
const frameUrl = (basePath: string, n: number, ext: string) => `${basePath}${String(n).padStart(4, "0")}.${ext}`;

/** Load order over the used frames: every 12th, then 4th, 2nd, then the rest (coarse to fine). */
function loadOrder(total: number): number[] {
  const seen = new Set<number>();
  for (const stride of [12, 4, 2, 1]) {
    for (let i = 0; i < total; i += stride) seen.add(i);
  }
  return [...seen];
}

/** Reads the --inertia token (0–1, 1 = no smoothing) from the element (DESIGN_SYSTEM §1). */
function inertiaOf(el: Element): number {
  const v = parseFloat(getComputedStyle(el).getPropertyValue("--inertia"));
  return Number.isFinite(v) && v > 0 ? Math.min(1, v) : 1;
}

/**
 * Canvas frame player. The parent owns progress; this component draws.
 * Frames beyond the poster start loading on the first progress change (first scroll or drag),
 * so the initial page load stays within budget (ARCHITECTURE §12). No React state per frame.
 */
export function FrameSequence({
  basePath,
  count,
  step = 1,
  ext = "webp",
  progress,
  poster,
  fit = "cover",
  className,
}: FrameSequenceProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [saveData] = React.useState(
    () =>
      typeof navigator !== "undefined" &&
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true,
  );
  const still = reduced || saveData;

  const readProgress = React.useCallback(
    () => (typeof progress === "number" ? progress : (progress.current ?? 0)),
    [progress],
  );

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (still || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const frames = Array.from({ length: Math.ceil(count / step) }, (_, k) => k * step + 1);
    const images: (HTMLImageElement | undefined)[] = new Array(frames.length);
    const inertia = inertiaOf(canvas);
    let current = -1;
    let smooth = 0;
    let raf = 0;
    let visible = true;
    let loading = false;
    let disposed = false;

    const draw = (i: number) => {
      let img: HTMLImageElement | undefined;
      for (let k = i; k >= 0 && !img; k--) img = images[k];
      const { width: W, height: H } = canvas;
      ctx.clearRect(0, 0, W, H);
      if (!img) return; // the poster underneath stays visible
      const s = fit === "cover" ? Math.max(W / img.width, H / img.height) : Math.min(W / img.width, H / img.height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
    };

    const load = (k: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          images[k] = img;
          if (k <= Math.round(smooth)) current = -1; // redraw with the better frame
          resolve();
        };
        img.onerror = () => resolve();
        img.src = frameUrl(basePath, frames[k], ext);
      });

    const startLoading = async () => {
      loading = true;
      const order = loadOrder(frames.length);
      for (let k = 0; k < order.length && !disposed; k += 8) {
        await Promise.all(order.slice(k, k + 8).map(load));
      }
    };

    const tick = () => {
      raf = 0;
      if (disposed || !visible) return;
      const p = Math.min(1, Math.max(0, readProgress()));
      if (!loading && p > 0) void startLoading();
      const target = p * (frames.length - 1);
      smooth += (target - smooth) * inertia;
      if (Math.abs(target - smooth) < 0.01) smooth = target;
      const i = Math.round(smooth);
      if (i !== current) {
        current = i;
        draw(i);
      }
      raf = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(([entry]) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(entry.contentRect.width * dpr);
      canvas.height = Math.round(entry.contentRect.height * dpr);
      current = -1;
    });
    resize.observe(canvas);

    // Off-screen sequences stop drawing (ARCHITECTURE §12).
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);

    void load(0); // frame 1 is the poster, already cached by the preload
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      io.disconnect();
    };
  }, [still, basePath, count, step, ext, fit, readProgress]);

  return (
    <div className={`overflow-hidden ${className ?? "relative"}`}>
      {poster && (
        <img
          src={poster}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full"
          style={{ objectFit: fit }}
        />
      )}
      {!still && <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />}
    </div>
  );
}

export default FrameSequence;
