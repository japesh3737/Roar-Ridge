import * as React from "react";

const FRAME_COUNT = 596;

const CAPTIONS = [
  { from: 0, to: 0.28, title: "Faux fur.\nReal attitude.", isH1: true },
  { from: 0.3, to: 0.55, title: "Born wild." },
  { from: 0.58, to: 0.82, title: "Walk it like\nyou own it." },
  { from: 0.86, to: 1.01, title: "The Stripe", cta: { label: "Discover the Stripe", href: "/piece/rl-the-stripe-coat" } },
];

export function HeroScrollFrames() {
  const heroRef = React.useRef<HTMLElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const frameDir = window.innerWidth < 800 ? "/frames-mobile" : "/frames";
    const framePath = (i: number) => `${frameDir}/f_${String(i).padStart(4, "0")}.webp`;

    const images: (HTMLImageElement | undefined)[] = new Array(FRAME_COUNT);
    let current = -1;
    let target = 0;
    let smooth = 0;
    let rafId = 0;
    let disposed = false;

    const draw = (i: number) => {
      let img = images[i];
      if (!img) {
        for (let k = i; k >= 0; k--) {
          if (images[k]) {
            img = images[k];
            break;
          }
        }
      }
      const W = canvas.width;
      const H = canvas.height;
      if (!img) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, W, H);
        return;
      }
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const s = Math.max(W / img.width, H / img.height);
      ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      current = -1;
      draw(Math.max(0, Math.round(smooth)));
    };

    const onScroll = () => {
      const r = hero.getBoundingClientRect();
      const maxScroll = Math.max(1, hero.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / maxScroll));
      target = p * (FRAME_COUNT - 1);
      setProgress(p);
    };

    const loop = () => {
      if (disposed) return;
      smooth += (target - smooth) * 0.12;
      const i = Math.round(smooth);
      if (i !== current) {
        current = i;
        draw(i);
      }
      rafId = requestAnimationFrame(loop);
    };

    const load = (i: number) =>
      new Promise<void>((res) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          images[i] = img;
          res();
        };
        img.onerror = () => res();
        img.src = framePath(i + 1);
      });

    // Priority loading: every 12th frame first, then 4th, 2nd, then all
    const order: number[] = [];
    for (let step = 12; step >= 1; step = step === 12 ? 4 : step === 4 ? 2 : step === 2 ? 1 : 0) {
      for (let i = 0; i < FRAME_COUNT; i += step) {
        if (!order.includes(i)) order.push(i);
      }
      if (step === 1) break;
    }

    (async () => {
      await load(0);
      if (disposed) return;
      resize();
      for (let k = 0; k < order.length; k += 10) {
        if (disposed) return;
        await Promise.all(order.slice(k, k + 10).map(load));
      }
    })();

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    resize();
    onScroll();
    rafId = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section ref={heroRef} id="hero" className="relative h-[900vh] bg-black">
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas ref={canvasRef} className="block size-full" />

        {CAPTIONS.map((cap) => {
          const on = progress >= cap.from && progress <= cap.to;
          return (
            <div
              key={cap.title}
              className={`absolute bottom-[12vh] left-[6vw] max-w-[520px] text-white transition-all duration-500 ${
                on ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
              }`}
              style={{ textShadow: "0 2px 24px rgba(0,0,0,0.45)" }}
            >
              {cap.isH1 ? (
                <h1 className="whitespace-pre-line text-[clamp(40px,7vw,96px)] font-bold leading-[0.95] tracking-[-0.03em]">
                  {cap.title}
                </h1>
              ) : (
                <h2 className="whitespace-pre-line text-[clamp(40px,7vw,96px)] font-bold leading-[0.95] tracking-[-0.03em]">
                  {cap.title}
                </h2>
              )}
              {cap.cta && (
                <a
                  href={cap.cta.href}
                  className="mt-5 inline-block rounded-full bg-white px-6 py-3 text-sm font-semibold text-neutral-900 transition-transform hover:-translate-y-0.5"
                >
                  {cap.cta.label}
                </a>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default HeroScrollFrames;
