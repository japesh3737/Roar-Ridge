import * as React from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { FrameSequence } from "@/components/media/FrameSequence";
import { useMediaQuery } from "@/components/media/use-media-query";
import "./Hero.css";

const FRAME_COUNT = 477;
const FRAME_STEP = 1;

const CAPTIONS = [
  { from: 0.25, to: 0.6, text: "Born wild." },
  { from: 0.6, to: 1.01, text: "Raised at altitude." },
];

/**
 * Landing hero (brief §2): wordmark and emblem as the <h1> and the leopard sequence on a short scroll runway.
 * The scroll handler writes to a ref and the DOM only.
 */
export function Hero() {
  const runway = React.useRef<HTMLElement | null>(null);
  const stage = React.useRef<HTMLDivElement | null>(null);
  const titleRef = React.useRef<HTMLDivElement | null>(null);
  const progress = React.useRef(0);
  const mobile = useMediaQuery("(max-width: 799px)");
  const basePath = mobile ? "/assets/hero/mobile/f_" : "/assets/hero/desktop/f_";
  const posterWebp = mobile ? "/assets/hero/poster-mobile.webp" : "/assets/hero/poster-desktop.webp";

  React.useEffect(() => {
    const el = runway.current;
    const st = stage.current;
    const titleEl = titleRef.current;
    if (!el || !st) return;
    const captions = [...st.querySelectorAll<HTMLElement>("[data-caption]")];
    let raf = 0;
    let lastP = -1;
    let titleHidden = false;
    const update = () => {
      raf = 0;
      const max = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / max));
      if (p === lastP) return;
      lastP = p;
      progress.current = p;
      if (titleEl) {
        const hidden = p >= 0.14;
        if (!hidden || !titleHidden) {
          titleEl.style.setProperty("--hero-p", p.toFixed(4));
          titleHidden = hidden;
        }
      }
      captions.forEach((c, i) => c.toggleAttribute("data-on", p >= CAPTIONS[i].from && p < CAPTIONS[i].to));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <section ref={runway} id="hero" className="hero">
        <div ref={stage} className="hero-stage">
          <div data-tone="night" className="hero-night">
            <FrameSequence
              basePath={basePath}
              count={FRAME_COUNT}
              step={FRAME_STEP}
              ext="webp"
              progress={progress}
              poster={posterWebp}
              className="absolute inset-0"
            />

            <div ref={titleRef} className="hero-title">
              <Wordmark as="h1" withEmblem size="hero" className="hero-wordmark" />
              <p className="hero-tagline type-label">Himalayan outerwear and streetwear · AW26</p>
            </div>

            {CAPTIONS.map((c) => (
              <p key={c.text} data-caption className="hero-caption">
                {c.text}
              </p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
