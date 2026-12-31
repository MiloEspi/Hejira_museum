"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import { useSongClock } from "../song/clock";
import Spot from "../song/Spot";
import { LACE_ENDS, LACE_THREAD, LETTER_THREAD, MAP, PLACES, placeAt, SONG } from "./places";

interface Props {
  /** The place that is open; null while the lace is */
  open: number | null;
  /** The song is in the open place, and it leads the thread */
  led: boolean;
  /** She is naming the lace */
  lit: boolean;
  onChoose: (place: number) => void;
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

/**
 * The letter unfolded. A thread joins the places in the order she sings them, as far as the one that is open:
 * lace on the last stretch, and only a fine thread before it, so that the map can still be seen.
 */
export default function LetterMap({ open, led, lit, onChoose, large }: Props) {
  const t = useT();
  const sewn = useId();
  const lace = open === null;
  const { drawing, lengthTo, pointAt } = lace ? LACE_THREAD : LETTER_THREAD;
  const fine = useRef<SVGPathElement>(null);
  const shown = useRef<SVGPathElement>(null);
  const needle = useRef<SVGGElement>(null);
  /** Where the lace begins and ends, along the thread */
  const now = useRef([0, 0]);
  const goal = useRef([0, 0]);
  const frame = useRef(0);

  // The thread always goes after its goal, whoever moves it. It also does with reduced motion: it is small, and it says where you are.
  const pull = useCallback((place: number) => {
    goal.current = [lace ? 0 : lengthTo(Math.max(0, Math.ceil(place) - 1)), lengthTo(place)];
    if (frame.current) return;
    let last = performance.now();
    const step = (time: number) => {
      const near = 1 - Math.exp(-(time - last) / 320);
      last = time;
      now.current = now.current.map((length, i) => {
        const left = goal.current[i] - length;
        return Math.abs(left) < 0.5 ? goal.current[i] : length + left * near;
      });
      const [from, to] = now.current;
      const { x, y } = pointAt(to);
      if (fine.current) fine.current.style.strokeDasharray = `${to} 99999`;
      if (shown.current) shown.current.style.strokeDasharray = `0 ${from} ${Math.max(0, to - from)} 99999`;
      needle.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      frame.current = now.current.every((length, i) => length === goal.current[i]) ? 0 : requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [lace, lengthTo, pointAt]);
  // The other thread is sewn from its beginning
  useEffect(() => () => { cancelAnimationFrame(frame.current); frame.current = 0; now.current = [0, 0]; }, [lace]);

  useSongClock(SONG, (seconds) => { if (led) pull(placeAt(seconds)); });
  useEffect(() => { if (!led) pull(open ?? LACE_ENDS); }, [open, led, pull]);

  const [x, y] = PLACES[0].sewn;

  return (
    <div className={large ? "letter-map letter-map--large" : "letter-map"}>
      <Image src="/illustrations/sharon/letter-view.webp" {...MAP} sizes={large ? "(max-width: 1040px) 860px, 92vh" : "(max-width: 1040px) 92vw, 440px"} loading={large ? "eager" : "lazy"} className="letter-map__ground"
        alt={t("A letter unfolded as a map: New York harbour below, and above it a railway that goes to the prairie")} />
      <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden="true" className={lit || lace ? "letter-map__lace letter-map__lace--lit" : "letter-map__lace"}>
        <path ref={fine} d={drawing} className="letter-map__fine" strokeDasharray="0 99999" />
        <mask id={sewn} maskUnits="userSpaceOnUse" x="0" y="0" {...MAP}>
          <path ref={shown} d={drawing} fill="none" stroke="#fff" strokeWidth="27" strokeDasharray="0 99999" />
        </mask>
        <g mask={`url(#${sewn})`}>
          <path d={drawing} className="letter-map__shade" />
          <path d={drawing} className="letter-map__scallops" />
          <path d={drawing} className="letter-map__band" />
          <path d={drawing} className="letter-map__eyelets" />
        </g>
        <g ref={needle} transform={`translate(${x} ${y})`} className="letter-map__needle">
          <circle r="17" /><circle r="8" />
        </g>
      </svg>
      {PLACES.map(({ title, number }, i) => (
        <div key={title}>
          <Spot name={t(title)} open={open === i} onOpen={() => onChoose(i)} box={SPOTS[i]} />
          <span aria-hidden="true" className={`letter-map__number${open === i ? " letter-map__number--open" : ""}`}
            style={{ left: `${part(number[0], MAP.width)}%`, top: `${part(number[1], MAP.height)}%` }}>{i + 1}</span>
        </div>
      ))}
    </div>
  );
}
