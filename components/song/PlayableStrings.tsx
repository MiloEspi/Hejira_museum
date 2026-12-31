"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { GuitarSound } from "@/lib/guitar-sound";
import { pluck, type Instrument } from "./pluck";
import { usePrepared } from "./usePrepared";

export interface PlayableString {
  /** Pitch in Hz */
  hz: number;
  from: [number, number];
  to: [number, number];
}

interface Props {
  strings: PlayableString[];
  instrument: Instrument;
  sound?: GuitarSound;
  /** What the drawing shows, for people who can't see it */
  label: string;
  /** Text on the button that plays all of them in turn */
  strum: string;
  /** Only the picture, nothing to play */
  still?: boolean;
  /** The rest of the drawing, behind and in front of the strings */
  children?: ReactNode;
  front?: ReactNode;
}

const STRUM_GAP = 0.13;

/** A drawing whose lines are strings: strum them all, or pluck them one at a time. */
export default function PlayableStrings({ strings, instrument, sound, label, strum, still, children, front }: Props) {
  const box = usePrepared<HTMLDivElement>(instrument, still);
  const [ringing, setRinging] = useState<ReadonlySet<number>>(new Set());
  const [awake, setAwake] = useState(false);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const later = (action: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      action();
    }, ms);
    timers.current.add(timer);
  };

  const ring = (i: number, delay = 0) => {
    setAwake(true);
    pluck(strings[i].hz, { instrument, sound, delay, string: `${instrument}/${i}` });
    later(() => setRinging((now) => new Set(now).add(i)), delay * 1000);
    later(
      () => setRinging((now) => { const next = new Set(now); next.delete(i); return next; }),
      delay * 1000 + 900,
    );
  };

  return (
    <div ref={box} className="strings">
      <svg viewBox="0 0 400 300" role="img" aria-label={label} className="ref__drawing">
        {children}
        {strings.map(({ from, to }, i) => (
          <g key={i} className={`strings__string${ringing.has(i) ? " strings__string--ringing" : ""}`}>
            <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} className="strings__line" />
            {/* A wider, invisible line to aim at */}
            {!still && (
              <line
                x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}
                className="strings__target"
                onPointerDown={() => ring(i)}
                onPointerEnter={(e) => { if (awake && e.pointerType === "mouse") ring(i); }}
              />
            )}
          </g>
        ))}
        {front}
      </svg>
      {!still && (
        <button type="button" className="strings__button" onClick={() => strings.forEach((_, i) => ring(i, i * STRUM_GAP))}>
          {strum}
        </button>
      )}
    </div>
  );
}
