import * as React from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { FrameSequence } from "@/components/media/FrameSequence";
import { useMediaQuery } from "@/components/media/use-media-query";
import type { ProductSummary } from "@/domain/types";
import { Teaser } from "@/routes/landing/Teaser";
import "./Hero.css";

const FRAME_COUNT = 596;
/** Hero uses every 5th frame: 120 frames (ARCHITECTURE §11). */
const FRAME_STEP = 5;

const CAPTIONS = [
  { from: 0.25, to: 0.6, text: "Born wild." },
  { from: 0.6, to: 1.01, text: "Raised at altitude." },
];

export interface HeroProps {
  teaser: ProductSummary[];
}

/**
 * Landing hero (brief §2): wordmark and emblem as the <h1>, the leopard sequence on a short scroll runway,
 * a Himalayan ridge layer, then the teaser. The scroll handler writes to a ref and the DOM only.
 */
export function Hero({ teaser }: HeroProps) {
  const runway = React.useRef<HTMLElement | null>(null);
  const stage = React.useRef<HTMLDivElement | null>(null);
  const progress = React.useRef(0);
  const mobile = useMediaQuery("(max-width: 799px)");
  const frames = mobile ? "/frames-mobile/f_" : "/frames/f_";

  React.useEffect(() => {
    const el = runway.current;
    const st = stage.current;
    if (!el || !st) return;
    const captions = [...st.querySelectorAll<HTMLElement>("[data-caption]")];
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / max));
      progress.current = p;
      st.style.setProperty("--hero-p", p.toFixed(4));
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
              basePath={frames}
              count={FRAME_COUNT}
              step={FRAME_STEP}
              progress={progress}
              poster={`${frames}0001.webp`}
              className="absolute inset-0"
            />
            <picture>
              <source
                type="image/avif"
                srcSet="/assets/landscape/himalaya-960.avif 960w, /assets/landscape/himalaya-1600.avif 1600w, /assets/landscape/himalaya-2400.avif 2400w"
                sizes="100vw"
              />
              <img
              className="hero-range"
              src="/assets/landscape/himalaya-1600.webp"
              srcSet="/assets/landscape/himalaya-960.webp 960w, /assets/landscape/himalaya-1600.webp 1600w, /assets/landscape/himalaya-2400.webp 2400w"
              sizes="100vw"
              width={2400}
              height={1350}
              alt=""
              aria-hidden="true"
              decoding="async"
              />
            </picture>
            <div className="hero-grain grain" aria-hidden="true" />

            <div className="hero-title">
              <Wordmark as="h1" withEmblem size="hero" className="hero-wordmark" />
              <p className="hero-tagline type-label">Himalayan outerwear and streetwear · AW26</p>
            </div>

            {CAPTIONS.map((c) => (
              <p key={c.text} data-caption className="hero-caption">
                {c.text}
              </p>
            ))}
          </div>
          <div className="hero-ridge" aria-hidden="true" />
        </div>
      </section>
      <Teaser products={teaser} />
    </>
  );
}
