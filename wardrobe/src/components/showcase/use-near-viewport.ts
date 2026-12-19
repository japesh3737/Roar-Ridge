import * as React from "react";

/** True once the element comes within `ahead` viewports of the screen. Never turns back to false. */
export function useNearViewport<T extends Element>(ahead = 1.5) {
  const ref = React.useRef<T | null>(null);
  const [near, setNear] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: `${ahead * 100}% 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ahead, near]);
  return [ref, near] as const;
}
