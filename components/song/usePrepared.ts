import { useEffect, useRef } from "react";
import { prepare, type Instrument } from "./pluck";

/** Loads the recordings when the thing that plays them comes near the screen, and not before. */
export function usePrepared<T extends Element>(instrument: Instrument, off = false) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (off || !ref.current) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      prepare(instrument).catch(() => {});
    }, { rootMargin: "200px" });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [instrument, off]);
  return ref;
}
