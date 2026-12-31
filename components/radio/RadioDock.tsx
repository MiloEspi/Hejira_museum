"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useT } from "@/components/i18n/hooks";
import { barePath } from "@/lib/i18n";
import { NIGHTS, stop, useRadio } from "@/lib/radio";
import NowPlaying from "@/components/song/NowPlaying";
import "@/styles/radio.css";

/** The place of the photo on this page, if there is one to be seen */
const findSlot = () =>
  [...document.querySelectorAll<HTMLElement>(".radio-slot")].find((slot) => slot.offsetWidth > 0);

/**
 * The video of the song, like a photo. It lies in a gap of the page (RadioSlot) and
 * scrolls away with it, or follows the visitor in the corner if they ask. It belongs to
 * the layout, so the music goes on when the visitor turns the page: that is why it
 * is laid over the gap and never moved into it, which would start the video again.
 */
export default function RadioDock() {
  const dock = useRef<HTMLElement>(null);
  const off = useRadio((r) => r.status === "off");
  const tap = useRadio((r) => r.status === "tap");
  const where = useRadio((r) => {
    const night = r.slug && NIGHTS[r.slug];
    return night ? `${night.place}, ${night.year}` : "Hejira, 1976";
  });
  const t = useT();
  const path = usePathname();

  const [follows, setFollows] = useState(false);
  // A video that needs a tap has to be at hand
  const down = !off && !follows && !tap;
  const [laid, setLaid] = useState(false);
  const [hasSlot, setHasSlot] = useState(false);
  const before = useRef<DOMRect | null>(null);

  useLayoutEffect(() => {
    const photo = dock.current;
    if (!photo || off) return;
    // The gaps of the map and the musicians open only for this
    document.documentElement.toggleAttribute("data-photo-down", down);

    const lay = () => {
      const slot = down ? findSlot() : undefined;
      const at = slot?.getBoundingClientRect();
      photo.style.left = at ? `${at.left + window.scrollX}px` : "";
      photo.style.top = at ? `${at.top + window.scrollY}px` : "";
      photo.toggleAttribute("data-laid", !!slot);
      return !!slot;
    };
    // Before anything is drawn, so it is never seen on its way
    lay();

    const place = () => {
      setLaid(lay());
      setHasSlot(!!document.querySelector(".radio-slot"));

      // After the button, it travels from where it was
      const from = before.current;
      before.current = null;
      if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const to = photo.getBoundingClientRect();
      photo.animate(
        [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }],
        { duration: 450, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" },
      );
    };

    // Again whenever the page around the gap changes
    const observer = new ResizeObserver(place);
    observer.observe(document.body);
    // What is beside the gap can push it without changing the size of the whole
    document.querySelectorAll(".radio-slot").forEach((slot) => {
      observer.observe(slot.parentElement!);
      for (const neighbour of slot.parentElement!.children) observer.observe(neighbour);
    });
    return () => {
      observer.disconnect();
      document.documentElement.removeAttribute("data-photo-down");
    };
  }, [down, off, path]);

  // The songs carry the buttons in their navigation, and the map in its heading while that is in sight
  const [headless, setHeadless] = useState(false);
  useEffect(() => {
    const head = document.querySelector(".map-head");
    if (!head) return;
    const observer = new IntersectionObserver(([entry]) => setHeadless(!entry.isIntersecting));
    observer.observe(head);
    return () => observer.disconnect();
  }, [path]);
  const page = barePath(path);
  const bar = !off && !page.startsWith("/song/") && (page !== "/the-map" || headless);

  const move = () => {
    before.current = dock.current!.getBoundingClientRect();
    setFollows(laid);
  };

  return (
    <>
      <aside ref={dock} className="radio-dock" aria-label={t("Music")} hidden={off}>
        <div id="radio-video" className="radio-dock__video" />
        <div className="radio-dock__caption">
          <span>{where}</span>
          {hasSlot && (
            <button
              type="button"
              className="radio-dock__button"
              onClick={move}
              aria-label={t(laid ? "Keep the photo in sight" : "Put the photo down on the page")}
              title={t(laid ? "Keep it in sight" : "Put it down on the page")}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={laid ? "M8 16L17 7M9.5 7H17v7.5" : "M6 18h12"} />
              </svg>
            </button>
          )}
          <button type="button" className="radio-dock__button" onClick={stop} aria-label={t("Stop the music")} title={t("Stop the music")}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
          </button>
        </div>
      </aside>
      {bar && <div className="radio-bar"><NowPlaying /></div>}
    </>
  );
}
