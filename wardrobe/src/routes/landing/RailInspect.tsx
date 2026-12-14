import * as React from "react";
import { isPlainClick } from "@/components/transition/vault-route";
import type { RailGarment } from "@/routes/landing/ClothingRail";
import { Fabric, Hanger, Photo } from "./rail-art";
import { clamp, HOOK_TOP, mix, VB_H } from "./rail-geometry";

export interface RailInspectLabels {
  front: string;
  back: string;
  close: string;
}

export interface RailInspectProps {
  uid: string;
  item: RailGarment;
  index: number;
  total: number;
  hanger: "wood" | "matte" | "none";
  labels: RailInspectLabels;
  reduced: boolean;
  /** Where the garment hangs on the rail, for the lift-off and fly-back. */
  source: () => DOMRect | null;
  /** The rail hides its own copy while the garment is lifted. */
  onLift: (lifted: boolean) => void;
  onClose: () => void;
  /** The way forward: a VaultLink into the piece's vault. No bag action here (CLAUDE.md). */
  action?: React.ReactNode;
}

/** Reads a duration token (e.g. "800ms" or "0.8s") in milliseconds. */
function tokenMs(name: string, fallback: number) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith("ms") ? n : n * 1000;
}

/**
 * The rail's inspect view, restored from the original build (FEATURE_INVENTORY F15).
 * The garment lifts off the rail, turns front/back by drag, buttons or arrow keys, and flies back on close.
 * Native <dialog>: focus trap, Esc and inert background come from the platform.
 */
export function RailInspect({ uid, item, index, total, hanger, labels, reduced, source, onLift, onClose, action }: RailInspectProps) {
  const dialogRef = React.useRef<HTMLDialogElement | null>(null);
  const figureRef = React.useRef<HTMLDivElement | null>(null);
  const spinRef = React.useRef<HTMLDivElement | null>(null);
  const closeRef = React.useRef<HTMLButtonElement | null>(null);
  const [side, setSide] = React.useState<"front" | "back">("front");
  const [shown, setShown] = React.useState(false);
  const angle = React.useRef({ value: 0, target: 0, velocity: 0, raf: 0, last: 0, dragging: false, startX: 0, startAngle: 0 });
  const closing = React.useRef(false);
  const kind = item.kind ?? "tee";
  const color = item.color ?? "var(--ink-muted)";
  const trim = item.trim ?? mix(color, -0.12);
  const titleId = `${uid}-inspect-title`;

  const spin = React.useCallback(() => {
    const a = angle.current;
    const node = spinRef.current;
    const paint = () => { if (node) node.style.transform = `rotateY(${a.value.toFixed(2)}deg)`; };
    if (reduced) { a.value = a.target; paint(); return; }
    // Critically damped-ish spring toward the target face; interruptible by drag at any time.
    const loop = (now: number) => {
      const dt = a.last ? Math.min(0.034, (now - a.last) / 1000) : 1 / 60;
      a.last = now;
      a.velocity += (-90 * (a.value - a.target) - 2 * Math.sqrt(90) * 0.82 * a.velocity) * dt;
      a.value += a.velocity * dt;
      paint();
      if (Math.abs(a.value - a.target) < 0.05 && Math.abs(a.velocity) < 0.05) { a.value = a.target; paint(); a.raf = 0; a.last = 0; return; }
      a.raf = requestAnimationFrame(loop);
    };
    if (!a.raf) a.raf = requestAnimationFrame(loop);
  }, [reduced]);

  const turnTo = React.useCallback((next: "front" | "back") => {
    const a = angle.current;
    const base = Math.round(a.value / 360) * 360;
    a.target = base + (next === "back" ? 180 : 0);
    if (Math.abs(a.target - a.value) > 180) a.target -= 360 * Math.sign(a.target - a.value);
    setSide(next);
    spin();
  }, [spin]);

  // Open: modal dialog, then the garment lifts from its place on the rail.
  React.useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const figure = figureRef.current;
    if (!dialog) return;
    // React never writes the autofocus attribute; the dialog's own focusing steps need it to land on Close.
    closeRef.current?.setAttribute("autofocus", "");
    if (!dialog.open) dialog.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    let animation: Animation | null = null;
    const from = source();
    if (figure && from && !reduced && from.width > 0) {
      const to = figure.getBoundingClientRect();
      const scale = from.height / to.height;
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top - to.top;
      const lift = Math.min(90, Math.abs(dy) * 0.25 + 30);
      onLift(true);
      animation = figure.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
        { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - lift}px) scale(${((scale + 1) / 2) * 1.03}) rotate(${dx > 0 ? -2.5 : 2.5}deg)`, offset: 0.5 },
        { transform: "none" },
      ], { duration: tokenMs("--dur-reveal", 680), easing: "cubic-bezier(.22,.85,.3,1)" });
    }
    const raf = requestAnimationFrame(() => setShown(true));
    const a = angle.current;
    return () => {
      cancelAnimationFrame(raf);
      animation?.cancel();
      root.style.overflow = overflow;
      cancelAnimationFrame(a.raf);
      onLift(false);
      if (dialog.open) dialog.close();
    };
  }, [source, reduced, onLift]);

  // Close: the garment flies back to the rail, then the parent unmounts the dialog. A second close is ignored.
  const dismiss = React.useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setShown(false);
    const figure = figureRef.current;
    const to = source();
    if (!figure || !to || reduced || to.width === 0) { onClose(); return; }
    const from = figure.getBoundingClientRect();
    const scale = to.height / from.height;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top - from.top;
    const animation = figure.animate([
      { transform: "none" },
      { transform: `translate(${dx * 0.6}px, ${dy * 0.6 - 30}px) scale(${(scale + 1) / 2})`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
    ], { duration: tokenMs("--dur-slow", 560), easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" });
    animation.onfinish = () => onClose();
  }, [source, reduced, onClose]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      if ((event.target as HTMLElement).closest("a")) return;
      event.preventDefault();
      turnTo(side === "front" ? "back" : "front");
    }
  };

  const fade = `transition-opacity [transition-duration:var(--dur-base)] motion-reduce:transition-none ${shown ? "opacity-100" : "opacity-0"}`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="rail-inspect m-0 size-full max-h-none max-w-none bg-transparent p-0 text-ink backdrop:bg-transparent"
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onKeyDown={onKeyDown}
    >
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-6">
        <div aria-hidden="true" className={`absolute inset-0 bg-surface/90 backdrop-blur-xl ${fade}`} onClick={dismiss} />
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          className={`absolute right-5 top-5 z-10 inline-flex min-h-11 items-center gap-2 px-3 text-ink-muted type-label hover:text-ink ${fade}`}
        >
          {labels.close}
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>

        <div className="relative grid w-full max-w-5xl items-center gap-10 pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div ref={figureRef} className="relative mx-auto aspect-[200/310] h-[min(62vh,560px)] max-h-full origin-top">
            <div
              aria-hidden="true"
              className="absolute left-1/2 h-[40vh] w-[3px] -translate-x-1/2 rounded-full"
              style={{
                background: "linear-gradient(to right, color-mix(in oklab, var(--ink-muted) 50%, var(--shade-light)), var(--ink-muted), color-mix(in oklab, var(--ink-muted) 50%, var(--shade-dark)))",
                top: `calc(-40vh + ${(HOOK_TOP / VB_H) * 100}%)`,
              }}
            />
            <div
              className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
              style={{ perspective: "1400px" }}
              onPointerDown={(event) => { const a = angle.current; a.dragging = true; a.startX = event.clientX; a.startAngle = a.value; cancelAnimationFrame(a.raf); a.raf = 0; a.last = 0; event.currentTarget.setPointerCapture(event.pointerId); }}
              onPointerMove={(event) => { const a = angle.current; if (!a.dragging) return; a.value = clamp(a.startAngle + (event.clientX - a.startX) * 0.45, a.startAngle - 220, a.startAngle + 220); if (spinRef.current) spinRef.current.style.transform = `rotateY(${a.value.toFixed(2)}deg)`; }}
              onPointerUp={() => { const a = angle.current; if (!a.dragging) return; a.dragging = false; const facing = ((a.value % 360) + 360) % 360; turnTo(facing > 90 && facing < 270 ? "back" : "front"); }}
              onPointerCancel={() => { angle.current.dragging = false; turnTo(side); }}
            >
              <div ref={spinRef} className="absolute inset-0 [transform-style:preserve-3d]">
                {(["front", "back"] as const).map((face) => (
                  <div
                    key={face}
                    className="absolute inset-0 [backface-visibility:hidden]"
                    style={{ transform: face === "back" ? "rotateY(180deg)" : undefined, ["--garment-color" as string]: color, ["--garment-under" as string]: mix(color, -0.42) }}
                  >
                    <Hanger uid={uid} side={face} kind={item.image ? null : kind} material={hanger} />
                    {item.image
                      ? <Photo src={(face === "back" ? item.backImage : undefined) ?? item.image} alt={face === "front" ? item.name : ""} full={hanger === "none"} />
                      : <Fabric uid={uid} kind={kind} side={face} color={color} trim={trim} />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={`flex flex-col gap-4 text-center transition-[opacity,transform] delay-150 [transition-duration:var(--dur-slow)] motion-reduce:transition-none md:text-left ${shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
            <p className="m-0 text-ink-muted type-data">{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</p>
            <h2 id={titleId} className="m-0 font-display text-2xl font-medium tracking-tight sm:text-3xl">{item.name}</h2>
            {item.description && <p className="m-0 text-sm leading-relaxed text-ink-muted">{item.description}</p>}
            {item.details && item.details.length > 0 && (
              <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0 md:justify-start">
                {item.details.map((detail) => <li key={detail} className="border border-line px-3 py-1 text-xs text-ink-muted">{detail}</li>)}
              </ul>
            )}
            <div role="group" aria-label={`${labels.front} / ${labels.back}`} className="mt-2 inline-flex justify-center gap-6 md:justify-start">
              {(["front", "back"] as const).map((face) => (
                <button
                  key={face}
                  type="button"
                  aria-pressed={side === face}
                  onClick={() => turnTo(face)}
                  className={`relative min-h-11 pb-1.5 text-sm ${side === face ? "text-ink" : "text-ink-muted hover:text-ink"}`}
                >
                  {face === "front" ? labels.front : labels.back}
                  <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-px origin-left bg-ink transition-transform [transition-duration:var(--dur-base)] motion-reduce:transition-none ${side === face ? "scale-x-100" : "scale-x-0"}`} />
                </button>
              ))}
            </div>
            {action && (
              // Close the dialog before the ascent starts, so the transition plate is not under the top layer.
              <div className="mt-2" onClickCapture={(event) => { if (isPlainClick(event)) dialogRef.current?.close(); }}>
                {action}
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
