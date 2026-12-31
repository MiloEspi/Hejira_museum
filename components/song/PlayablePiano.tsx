"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/hooks";
import { pluck } from "./pluck";
import { usePrepared } from "./usePrepared";

const WHITE = [
  { name: "C", hz: 261.63 }, { name: "D", hz: 293.66 }, { name: "E", hz: 329.63 }, { name: "F", hz: 349.23 },
  { name: "G", hz: 392 }, { name: "A", hz: 440 }, { name: "B", hz: 493.88 }, { name: "high C", hz: 523.25 },
];
const BLACK = [
  { name: "C sharp", hz: 277.18, after: 0 }, { name: "D sharp", hz: 311.13, after: 1 }, { name: "F sharp", hz: 369.99, after: 3 },
  { name: "G sharp", hz: 415.3, after: 4 }, { name: "A sharp", hz: 466.16, after: 5 },
];
/** A wide C chord, rolled from the bottom up */
const CHORD = [261.63, 392, 523.25, 659.25, 783.99];

/** The old piano in the cellar of the inn, with the dolls watching. */
export default function PlayablePiano({ still }: { still?: boolean }) {
  const t = useT();
  const box = usePrepared<HTMLDivElement>("piano", still);
  const [pressed, setPressed] = useState<string | null>(null);

  const press = (name: string, hz: number) => {
    setPressed(name);
    pluck(hz, { instrument: "piano" });
  };
  const keyProps = (name: string, hz: number) => (still ? {} : {
    onPointerDown: () => press(name, hz),
    onPointerUp: () => setPressed(null),
    onPointerLeave: () => setPressed(null),
    style: { cursor: "pointer" },
  });

  return (
    <div ref={box} className="strings">
      <svg viewBox="0 0 400 300" role="img" aria-label={t("Drawing: an old upright piano in a dark cellar, under two shelves of antique dolls with glass eyes")} className="ref__drawing">
        <image href="/illustrations/ref/cellar-piano.svg" width="400" height="300" />
        {WHITE.map(({ name, hz }, i) => (
          <rect key={name} x={48 + i * 38} y="198" width="36.5" height="66" rx="2" fill={pressed === name ? "#e9c98a" : "#f6ecd4"} stroke="#3b2418" strokeWidth="1.5" {...keyProps(name, hz)} />
        ))}
        {BLACK.map(({ name, hz, after }) => (
          <rect key={name} x={74 + after * 38} y="198" width="22" height="40" rx="2" fill={pressed === name ? "#7a5433" : "#1c130f"} {...keyProps(name, hz)} />
        ))}
      </svg>
      {!still && (
        <button type="button" className="strings__button" onClick={() => CHORD.forEach((hz, i) => pluck(hz, { instrument: "piano", delay: i * 0.09 }))}>
          {t("Play a sweet chord")}
        </button>
      )}
    </div>
  );
}
