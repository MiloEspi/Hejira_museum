import type { Passage } from "@/lib/passages";

/** One stroke of her hand on the record. String 0 is the thickest, and force goes from 0 to 1. */
export interface Stroke { at: number; strings: number[]; force: number; /** Towards the floor: from the thickest string to the thinnest */ down: boolean }

export const strokesOf = ({ strokes, beats }: Passage): Stroke[] =>
  strokes.split(" ").map((stroke) => {
    const [time, strings, force] = stroke.split(":");
    const at = Number(time);
    const beat = beats.reduce((best, b, i) => (Math.abs(b - at) < Math.abs(beats[best] - at) ? i : best), 0);
    // Which way her hand went can't be heard well: down on the beat and up in between, as guitar players do
    return { at, strings: [...strings].map((string) => 6 - Number(string)), force: Number(force) / 9, down: beat % 2 === 0 };
  });

/** A stretch of the sample, and the moment each chord of a move arrives in it */
export interface Stretch { from: number; until: number; chords: { step: number; at: number }[] }

/** A hair before the chord, so that its first stroke is whole */
const BEFORE = 0.03;
const END = 30;

/**
 * Where she plays these chords, one after the other, in the thirty seconds of the sample. Sometimes she does it in
 * two goes. null: it isn’t there.
 */
export function stretches({ changes }: Passage, shapes: string[]): Stretch[] | null {
  const found: Stretch[] = [];
  for (let step = 0; step < shapes.length;) {
    let start = 0;
    let length = 0;
    changes.forEach((_, a) => {
      let n = 0;
      while (step + n < shapes.length && changes[a + n]?.[1] === shapes[step + n]) n++;
      if (n > length) [start, length] = [a, n];
    });
    // One chord on its own says nothing about how she goes from one to the next
    if (length < Math.min(2, shapes.length)) return null;
    found.push({
      from: Math.max(0, changes[start][0] - BEFORE),
      until: (changes[start + length]?.[0] ?? END + BEFORE) - BEFORE,
      chords: Array.from({ length }, (_, k) => ({ step: step + k, at: changes[start + k][0] })),
    });
    step += length;
  }
  return found;
}
