"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import { useSongClock } from "../song/clock";
import Spot from "../song/Spot";
import { ALL_OF_IT, both, CLOSE, leaveAt, nearer, onTheWay, placeAt, shot, type Pose, type View } from "./journey";
import LetterLife from "./LetterLife";
import { BEGINS, LACE_ENDS, LACE_THREAD, LETTER_THREAD, MAP, PLACES, SONG } from "./places";

interface Props {
  /** The place that is open; null while the lace is */
  open: number | null;
  /** The song is in the open place */
  led: boolean;
  /** All of the song is being heard: it takes the map to the next place */
  travels: boolean;
  /** She is naming the lace */
  lit: boolean;
  /** All of the map, and not the open place from close by */
  whole: boolean;
  /** Nobody has chosen how close to look: while the song is there, the camera comes and goes */
  follows?: boolean;
  /** What is drawn on the map is moving */
  moving: boolean;
  /** The place where the song is going now */
  going?: number;
  onChoose: (place: number) => void;
  /** Somebody has come to the map with the keyboard: every place has to be in sight */
  onReach?: () => void;
  /** On its own, as big as the window */
  large?: boolean;
}

const part = (value: number, of: number) => (value / of) * 100;

/** What can be tapped, in percent of the map: the drawing and its number, and never less than a finger needs on a phone */
const TOUCH = 130;
const NUMBER = 46;
const SPOTS = PLACES.map(({ box: [left, top, width, height], number: [x, y] }): [number, number, number, number] => {
  const side = (from: number, length: number, at: number) => {
    const [a, b] = [Math.min(from, at - NUMBER), Math.max(from + length, at + NUMBER)];
    const more = Math.max(0, TOUCH - (b - a)) / 2;
    return [a - more, b - a + more * 2];
  };
  const [[l, w], [t, h]] = [side(left, width, x), side(top, height, y)];
  return [part(l, MAP.width), part(t, MAP.height), part(w, MAP.width), part(h, MAP.height)];
});

/** How wide the picture is laid out, in px. The window shows it smaller than this, so that it is always sharp. */
const LAID = 1680;

/** How long it takes when it isn't the song that leads, in milliseconds: to go to another place, and to come closer or step back */
const TRIP = 3400;
const STEP = 1300;

/**
 * The letter unfolded, seen through a window. A thread joins the places in the order she sings them, as far as the one that is open:
 * lace on the last stretch, and only a fine thread before it, so that the map can still be seen.
 * From one place to the next, the window steps back until both are seen, the lace is sewn, and it comes closer again.
 */
export default function LetterMap({ open, led, travels, lit, whole, follows, moving, going, onChoose, onReach, large }: Props) {
  const t = useT();
  const mask = useId();
  const lace = open === null;
  const { drawing, lengthTo, pointAt } = lace ? LACE_THREAD : LETTER_THREAD;
  const glass = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const fine = useRef<SVGPathElement>(null);
  const shown = useRef<SVGPathElement>(null);
  const needle = useRef<SVGGElement>(null);
  const locator = useRef<HTMLDivElement>(null);
  const frameSeen = useRef<SVGRectElement>(null);
  const here = useRef<SVGCircleElement>(null);
  const pose = useRef<Pose>({ view: ALL_OF_IT, sewn: [0, 0] });
  const at = useRef(0);
  /** The frame that is coming, while it moves by itself; 0 when it doesn't */
  const frame = useRef(0);

  const draw = useCallback(() => {
    const { view: [x, y, width, height], sewn: [from, to] } = pose.current;
    if (!glass.current || !ground.current) return;
    const { clientWidth: w, clientHeight: h } = glass.current;
    if (!w) return;
    const zoom = Math.min(w / width, h / height);
    // Never beyond the edge of the letter; if it is smaller than the window, in the middle
    const place = (centre: number, size: number, room: number) =>
      size * zoom <= room ? (room - size * zoom) / 2 : Math.min(0, Math.max(room - size * zoom, room / 2 - centre * zoom));
    const scale = (zoom * MAP.width) / LAID;
    const [tx, ty] = [place(x, MAP.width, w), place(y, MAP.height, h)];
    ground.current.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${scale.toFixed(5)})`;
    // The small map in the corner, while the big one doesn't show everything
    const [seenW, seenH] = [Math.min(MAP.width, w / zoom), Math.min(MAP.height, h / zoom)];
    locator.current?.classList.toggle("letter-map__where--on", seenW * seenH < MAP.width * MAP.height * 0.7);
    frameSeen.current?.setAttribute("x", Math.max(0, -tx / zoom).toFixed(1));
    frameSeen.current?.setAttribute("y", Math.max(0, -ty / zoom).toFixed(1));
    frameSeen.current?.setAttribute("width", seenW.toFixed(1));
    frameSeen.current?.setAttribute("height", seenH.toFixed(1));
    // The numbers stay the same size
    ground.current.style.setProperty("--back", (1 / scale).toFixed(4));
    const { x: left, y: top } = pointAt(to);
    if (fine.current) fine.current.style.strokeDasharray = `${to} 99999`;
    if (shown.current) shown.current.style.strokeDasharray = `0 ${from} ${Math.max(0, to - from)} 99999`;
    needle.current?.setAttribute("transform", `translate(${left.toFixed(1)} ${top.toFixed(1)})`);
    here.current?.setAttribute("cx", left.toFixed(1));
    here.current?.setAttribute("cy", top.toFixed(1));
  }, [pointAt]);

  const poseAt = useCallback((place: number): Pose => ({
    view: whole || lace ? ALL_OF_IT : CLOSE[place],
    sewn: [lace ? 0 : lengthTo(Math.max(0, place - 1)), lengthTo(place)],
  }), [whole, lace, lengthTo]);

  // To the place that is open, unless the song has already brought it here. It also moves with reduced motion: it says where you are.
  useEffect(() => {
    const place = open ?? LACE_ENDS;
    const [from, to] = [pose.current, poseAt(place)];
    const same = [...from.view, ...from.sewn].every((value, i) => Math.abs(value - [...to.view, ...to.sewn][i]) < 12);
    if (same) return;
    const moves = at.current !== place;
    const middle: View | null = !moves ? null : whole || lace ? ALL_OF_IT : both(at.current, place);
    at.current = place;
    const began = performance.now();
    const step = (time: number) => {
      const part = Math.min(1, Math.max(0, (time - began) / (middle ? TRIP : STEP)));
      pose.current = part === 1 ? to : middle ? onTheWay(from, middle, to, part) : onTheWay(from, from.view, to, 0.68 + part * 0.32);
      draw();
      frame.current = part === 1 ? 0 : requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame.current); frame.current = 0; };
  }, [open, whole, lace, poseAt, draw]);

  /** When the song last told the time */
  const told = useRef(0);
  useSongClock(SONG, (seconds) => {
    const passed = performance.now() - told.current;
    told.current += passed;
    if (!led || open === null || frame.current) return;
    // Only as far as the next place: the page opens it when she begins to sing there
    const song = !travels ? open : Math.min(open + 1, Math.max(open, placeAt(seconds)));
    const next = Math.min(open + 1, PLACES.length - 1);
    const close = (place: number, at: number): Pose => (follows ? { ...poseAt(place), view: shot(place, at) } : poseAt(place));
    const goal = song === open ? close(open, seconds)
      : onTheWay(close(open, leaveAt(open)), whole && !follows ? ALL_OF_IT : both(open, next), close(next, BEGINS[next]), song - open);
    // It goes after the song softly: if somebody has just moved the song to the middle of a trip, it doesn't jump there
    pose.current = nearer(pose.current, goal, 1 - Math.exp(-passed / 160));
    at.current = song === open + 1 ? next : open;
    draw();
  });

  // The window changes size with the page
  useEffect(() => {
    if (!glass.current) return;
    const watch = new ResizeObserver(draw);
    watch.observe(glass.current);
    return () => watch.disconnect();
  }, [draw]);

  const [x, y] = PLACES[0].sewn;

  return (
    <div ref={glass} className={large ? "letter-map letter-map--large" : "letter-map"}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) onReach?.(); }}>
      <div ref={ground} className="letter-map__ground" style={{ width: LAID }}>
      <Image src="/illustrations/sharon/letter-view.webp" {...MAP} sizes={`${LAID}px`} loading={large ? "eager" : "lazy"}
        alt={t("A letter unfolded as a map: New York harbour below, and above it a railway that goes to the prairie")} />
      <LetterLife moving={moving} />
      <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden="true" className={lit || lace ? "letter-map__lace letter-map__lace--lit" : "letter-map__lace"}>
        <path ref={fine} d={drawing} className="letter-map__fine" strokeDasharray="0 99999" />
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" {...MAP}>
          <path ref={shown} d={drawing} fill="none" stroke="#fff" strokeWidth="27" strokeDasharray="0 99999" />
        </mask>
        <g mask={`url(#${mask})`}>
          <path d={drawing} className="letter-map__shade" />
          <path d={drawing} className="letter-map__scallops" />
          <path d={drawing} className="letter-map__band" />
          <path d={drawing} className="letter-map__eyelets" />
        </g>
        <g ref={needle} transform={`translate(${x} ${y})`} className="letter-map__needle">
          {/* In a group of its own: the styles of the needle count its circles */}
          <g>
          {moving && (
            <circle className="letter-map__pulse" r="17">
              <animate attributeName="r" values="17;46" dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;0" dur="1.8s" repeatCount="indefinite" />
            </circle>
          )}
          </g>
          <circle r="17" /><circle r="8" />
        </g>
      </svg>
      {PLACES.map(({ title, number }, i) => (
        <div key={title}>
          <Spot name={t(title)} open={open === i} onOpen={() => onChoose(i)} box={SPOTS[i]} />
          <span aria-hidden="true" className={`letter-map__number${open === i ? " letter-map__number--open" : ""}${going === i ? " letter-map__number--next" : ""}`}
            style={{ left: `${part(number[0], MAP.width)}%`, top: `${part(number[1], MAP.height)}%` }}>{i + 1}</span>
        </div>
      ))}
      </div>
      <div ref={locator} className="letter-map__where" aria-hidden="true">
        <Image src="/illustrations/sharon/letter-view.webp" {...MAP} sizes="120px" alt="" />
        <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`}>
          <rect ref={frameSeen} {...MAP} />
          <circle ref={here} cx={x} cy={y} r="46" />
        </svg>
      </div>
    </div>
  );
}
