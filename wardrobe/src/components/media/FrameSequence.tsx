import * as React from "react";
import { usePrefersReducedMotion } from "@/components/media/use-media-query";

export interface FrameSequenceProps {
  /** Path prefix before the frame number, e.g. "/assets/hero/desktop/f_" for f_0001.webp. */
  basePath: string;
  /** Number of frames on disk. */
  count: number;
  /** Use every nth frame (default 1). */
  step?: number;
  /** Frame file extension (default "webp"). */
  ext?: string;
  /** 0–1, supplied by the parent (scroll or drag). A ref is read every animation frame without re-rendering. */
  progress: number | React.RefObject<number>;
  /** Positioning classes; defaults to `relative`. Give a box size. */
  className?: string;
  /** Still image shown only under reduced motion or Save-Data. */
  poster?: string;
  fit?: "cover" | "contain";
}

const BEHIND = 10;
const MAX_STEP = 5;
const EASE = 0.16;
const CONCURRENCY = 4;

const frameUrl = (basePath: string, n: number, ext: string) => `${basePath}${String(n).padStart(4, "0")}.${ext}`;

/**
 * Sliding-window ImageBitmap canvas player.
 * Fetches frames as compressed Blobs, decodes only a narrow sliding window (`BEHIND`..`AHEAD`)
 * into `ImageBitmap`s, clamps fast-flick steps (`MAX_STEP`), and draws crisp single frames onto
 * a desynchronized opaque `<canvas>` with GPU layer promotion.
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
    const ctx =
      canvas.getContext("2d", { alpha: false, desynchronized: true }) ??
      canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const frames = Array.from({ length: Math.ceil(count / step) }, (_, k) => k * step + 1);
    const total = frames.length;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const lowMem = window.innerWidth < 800 || (typeof mem === "number" && mem <= 4);
    const ahead = lowMem ? 20 : 28;

    const blobs: (Blob | undefined)[] = new Array(total);
    const bitmaps = new Map<number, ImageBitmap>();
    const pending = new Set<number>();

    let target = Math.min(1, Math.max(0, readProgress())) * (total - 1);
    let smooth = target;
    let shown = -1;
    let lastPumped = -1;
    let dir = 1;
    let winLo = 0;
    let winHi = 0;
    let raf = 0;
    let visible = true;
    let disposed = false;

    const nearest = (i: number): ImageBitmap | null => {
      for (let d = 0; d < 80; d++) {
        const b = bitmaps.get(i - d) || bitmaps.get(i + d);
        if (b) return b;
      }
      return null;
    };

    const draw = (i: number) => {
      const img = nearest(i);
      if (!img) return;
      const { width: W, height: H } = canvas;
      if (fit !== "cover") ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "medium";
      const s = fit === "cover" ? Math.max(W / img.width, H / img.height) : Math.min(W / img.width, H / img.height);
      ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
    };

    const fetchBlob = async (i: number) => {
      if (disposed || blobs[i]) return;
      try {
        const res = await fetch(frameUrl(basePath, frames[i], ext));
        if (res.ok) blobs[i] = await res.blob();
      } catch {
        // Ignore aborted/failed frame fetches; nearest() keeps playback seamless.
      }
    };

    const pump = (c: number) => {
      winLo = Math.max(0, c - BEHIND);
      winHi = Math.min(total - 1, c + ahead);
      for (const [k, b] of bitmaps) {
        if (k < winLo - 4 || k > winHi + 4) {
          b.close();
          bitmaps.delete(k);
        }
      }
      const want: number[] = [];
      for (let i = winLo; i <= winHi; i++) want.push(i);
      want.sort(
        (a, b) =>
          Math.abs(a - c) - Math.abs(b - c) + (dir > 0 ? (a > b ? -0.1 : 0.1) : a < b ? -0.1 : 0.1),
      );
      for (const i of want) {
        if (pending.size >= CONCURRENCY) break;
        const blob = blobs[i];
        if (bitmaps.has(i) || pending.has(i) || !blob) continue;
        pending.add(i);
        createImageBitmap(blob)
          .then((b) => {
            if (disposed || i < winLo - 4 || i > winHi + 4) {
              b.close();
            } else {
              bitmaps.set(i, b);
              if (i === Math.round(smooth) && shown !== i) {
                draw(i);
                shown = i;
              }
            }
          })
          .catch(() => {})
          .finally(() => pending.delete(i));
      }
    };

    const fetchAll = async () => {
      const order: number[] = [total - 1];
      const seen = new Set<number>([total - 1]);
      for (const stride of [12, 6, 1]) {
        for (let i = 0; i < total; i += stride) {
          if (!seen.has(i)) {
            seen.add(i);
            order.push(i);
          }
        }
      }
      for (let k = 0; k < order.length && !disposed; k += 3) {
        await Promise.all(order.slice(k, k + 3).map(fetchBlob));
        if (!disposed) await new Promise<void>((r) => window.setTimeout(r, 0));
      }
    };

    const loop = () => {
      raf = 0;
      if (disposed || !visible) return;
      target = Math.min(1, Math.max(0, readProgress())) * (total - 1);
      const diff = target - smooth;
      if (Math.abs(diff) < 0.02) {
        smooth = target;
      } else {
        const delta = Math.max(-MAX_STEP, Math.min(MAX_STEP, diff * EASE));
        smooth += delta;
        dir = delta > 0 ? 1 : -1;
      }
      const i = Math.round(smooth);
      if (i !== lastPumped || (pending.size === 0 && !bitmaps.has(i))) {
        lastPumped = i;
        pump(i);
      }
      if (i !== shown || bitmaps.size === 0) {
        draw(i);
        if (nearest(i)) shown = i;
      }
      raf = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(([entry]) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(entry.contentRect.width * dpr));
      canvas.height = Math.max(1, Math.round(entry.contentRect.height * dpr));
      shown = -1;
      draw(Math.round(smooth));
    });
    resize.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);

    void (async () => {
      await fetchBlob(0);
      if (disposed) return;
      pump(0);
      if (!raf) raf = requestAnimationFrame(loop);
      await Promise.all(Array.from({ length: Math.min(40, total) }, (_, i) => fetchBlob(i)));
      if (!disposed) void fetchAll();
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      io.disconnect();
      for (const b of bitmaps.values()) b.close();
      bitmaps.clear();
    };
  }, [still, basePath, count, step, ext, fit, readProgress]);

  return (
    <div className={`overflow-hidden ${className ?? "relative"}`}>
      {still && poster && (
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
      {!still && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 block size-full"
          style={{ willChange: "transform", transform: "translateZ(0)" }}
        />
      )}
    </div>
  );
}

export default FrameSequence;
