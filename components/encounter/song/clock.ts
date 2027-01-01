"use client";

import { useEffect, useRef, type RefObject } from "react";
import { LYRIC_TIMINGS } from "@/lib/lyric-timings";
import { playSong, seek, useRadio } from "@/lib/radio";

/** A song has one name in the player (lib/radio.ts) and another in the lyrics */
const LYRICS_OF: Record<string, string> = {
  "furry": "furry-sings-the-blues",
  "strange-boy": "a-strange-boy",
  "sharon": "song-for-sharon",
  "blue-motel": "blue-motel-room",
  "refuge": "refuge-of-the-roads",
};

/** When each line of a song begins on the record, in seconds. The slug is that of the player: "sharon". */
export const startsOf = (slug: string) => LYRIC_TIMINGS[LYRICS_OF[slug] ?? slug].map(([start]) => start);

/** The line she is singing now, counted from 0. In the silences it is still the last one; -1 before the first, or when this song isn't in the player. */
export function useSungLine(slug: string, starts: number[]) {
  return useRadio((r) => (r.slug === slug && r.status !== "off" ? starts.findLastIndex((start) => r.position >= start) : -1));
}

/** Further than this from the player, in seconds, the clock jumps instead of catching up */
const JUMP = 1;

/**
 * Calls `onFrame` with the second of the song at every frame of the screen while it plays, and once more when it is paused or moved.
 * The player only tells the time four times a second: moving a picture with useRadio alone would go in little jumps.
 * It says nothing when another song is in the player. Move things in `onFrame` with refs or style, not with state.
 */
export function useSongClock(slug: string, onFrame: (seconds: number) => void) {
  const playing = useRadio((r) => r.slug === slug && r.status === "playing");
  const position = useRadio((r) => (r.slug === slug && r.status !== "off" ? r.position : null));
  const told = useRef({ position: 0, at: 0 });
  const tell = useRef(onFrame);

  useEffect(() => { tell.current = onFrame; });
  useEffect(() => {
    if (position === null) return;
    told.current = { position, at: performance.now() };
    if (!playing) tell.current(position);
  }, [position, playing]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    let now = told.current.position;
    const step = (time: number) => {
      const passed = (time - last) / 1000;
      last = time;
      const should = told.current.position + (time - told.current.at) / 1000;
      const behind = should - now - passed;
      // A little faster or slower until it is right, and never backwards
      now = Math.abs(behind) > JUMP ? should : now + Math.max(0, passed + behind * Math.min(1, passed * 4));
      tell.current(now);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
}

/**
 * Takes the song to that second if it is the one in the player. True if it was, so that the piece knows whether to move by itself.
 * While something is dragged, call it only at the end.
 */
export function useMoveSong(slug: string) {
  const mine = useRadio((r) => r.slug === slug && (r.status === "playing" || r.status === "paused"));
  return (seconds: number) => {
    if (mine) seek(seconds);
    return mine;
  };
}

/** Plays the song from there to the end */
export const playFrom = (slug: string, seconds: number) => playSong(slug, seconds);

/** The bars of the song and of the player cover this much of the top of the window, in px. On a phone, a button covers the bottom. */
export const COVERED = 150;
export const BELOW = 90;

/** That, and whatever a page has pinned under the bars, over what is read: data-pinned, and --over-the-words in its styles */
export function coveredTop() {
  const pinned = document.querySelector<HTMLElement>("[data-pinned]");
  return COVERED + (pinned && getComputedStyle(pinned).getPropertyValue("--over-the-words") ? pinned.offsetHeight : 0);
}

export const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Goes down the page with the song. It only moves when what she sings next is out of sight,
 * and only for someone who was looking at what she sang before: whoever has scrolled away is left in peace.
 */
export function useFollow<T extends HTMLElement>(now: number, sheet: RefObject<HTMLElement | null>) {
  const places = useRef<(T | null)[]>([]);
  const before = useRef(-1);
  const playing = useRadio((r) => r.status === "playing");
  useEffect(() => {
    if (now < 0 || !playing) return;
    const place = places.current[now];
    if (!place) return;
    const next = place.getBoundingClientRect();
    const last = places.current[before.current] ?? sheet.current;
    // When a verse begins, its sheet can be a little below the button that was pressed, or a little above if the last one was longer
    const margin = before.current < 0 ? window.innerHeight * 0.5 : 0;
    before.current = now;
    const watched = last?.getBoundingClientRect();
    if (!watched || watched.bottom < -margin || watched.top > window.innerHeight + margin) return;
    const bottom = window.innerHeight - BELOW;
    const covered = coveredTop();
    if (next.top >= covered && next.bottom <= bottom) return;
    const gap = covered + Math.max(12, (bottom - covered - next.height) / 2);
    window.scrollBy({ top: next.top - gap, behavior: isStill() ? "auto" : "smooth" });
  }, [now, playing, sheet]);
  // When the verse stops, the next time begins anew
  useEffect(() => { if (now < 0) before.current = -1; }, [now]);
  return places;
}
