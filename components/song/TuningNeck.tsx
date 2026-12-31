"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { NORMAL_TUNING, type SongGuitar } from "@/lib/guitar";
import { pluck } from "./pluck";

type Tuning = SongGuitar["tuning"];
type Mode = "hers" | "normal" | "finger";

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** Notes as numbers, one per fret: C4 is 60 */
const midi = (note: string) =>
  SEMITONES[note[0]] + (note[1] === "b" ? -1 : 0) + 12 * (Number(note.at(-1)) + 1);
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
export const letter = (note: string) => note.slice(0, -1).replace("b", "♭");

const FINGER = 5;
const FRETS = [1, 2, 3, 4, 5, 6, 7];
/** Where a fret goes on the part of the neck that shows, in % */
const at = (fret: number) => (1 - 2 ** (-fret / 12)) * 277;
/** Rounded, so that the server and the browser write the same */
const percent = (n: number) => `${n.toFixed(2)}%`;
const STRUM_GAP = 0.13;

const EXPLAIN: Record<Mode, string> = {
  hers: "Her strings, with nothing pressed. The numbers say how many frets each one moved. Touch a string to hear it alone.",
  normal: "How most guitars are tuned. With nothing pressed, it isn’t a chord yet.",
  finger: "One finger flat across all six of her strings, and the whole chord moves up.",
};

function moved(frets: number) {
  if (!frets) return "same";
  return `${Math.abs(frets)} ${frets < 0 ? "down" : "up"}`;
}

/** The neck of her guitar: six strings to play, and how far each one is from a normal guitar. */
export default function TuningNeck({ tuning }: { tuning: Tuning }) {
  const [mode, setMode] = useState<Mode>("hers");
  const [ringing, setRinging] = useState<ReadonlySet<number>>(new Set());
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

  const ring = (i: number, now: Mode, delay = 0) => {
    const open = midi((now === "normal" ? NORMAL_TUNING : tuning)[i]);
    pluck(hz(open + (now === "finger" ? FINGER : 0)), delay);
    later(() => setRinging((on) => new Set(on).add(i)), delay * 1000);
    later(() => setRinging((on) => new Set([...on].filter((n) => n !== i))), delay * 1000 + 900);
  };

  const strum = (next: Mode) => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    setRinging(new Set());
    setMode(next);
    tuning.forEach((_, i) => ring(i, next, i * STRUM_GAP));
  };

  const shown = mode === "normal" ? NORMAL_TUNING : tuning;

  return (
    <div className="tuning">
      <div className="tuning__body">
        <div className="tuning__wood" aria-hidden="true">
          {FRETS.map((fret) => <i key={fret} className="tuning__fret" style={{ left: percent(at(fret)) }} />)}
          {[3, 5, 7].map((fret) => <i key={fret} className="tuning__dot" style={{ left: percent((at(fret - 1) + at(fret)) / 2) }} />)}
          <i className={`tuning__finger${mode === "finger" ? " tuning__finger--down" : ""}`} style={{ left: percent((at(FINGER - 1) + 2 * at(FINGER)) / 3) }} />
        </div>
        {/* The thinnest string on top, as guitar players write it */}
        {[5, 4, 3, 2, 1, 0].map((i) => {
          const frets = midi(shown[i]) - midi(NORMAL_TUNING[i]);
          return (
            <button
              key={i}
              type="button"
              className={`tuning__string${ringing.has(i) ? " tuning__string--ringing" : ""}`}
              style={{ "--thick": `${1.4 + (5 - i) * 0.55}px`, "--turn": `${frets * 28}deg` } as CSSProperties}
              onClick={() => ring(i, mode)}
              aria-label={`Play ${letter(shown[i])}, ${frets ? `${moved(frets)} from a normal guitar` : "the same as on a normal guitar"}`}
            >
              <span className="tuning__peg"><b>{letter(shown[i])}</b></span>
              <span className="tuning__line" />
              <span className={`tuning__moved${frets ? "" : " tuning__moved--same"}`}>{moved(frets)}</span>
            </button>
          );
        })}
      </div>
      <div className="tuning__buttons">
        {([["hers", "Her tuning"], ["normal", "Normal"], ["finger", "One finger"]] as const).map(([id, text]) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => strum(id)}><span aria-hidden="true">▶ </span>{text}</button>
        ))}
      </div>
      <p className="tuning__explain" aria-live="polite">{EXPLAIN[mode]}</p>
    </div>
  );
}
