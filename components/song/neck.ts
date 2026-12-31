import type { SongGuitar } from "@/lib/guitar";

export type Tuning = SongGuitar["tuning"];
/** null is a string that she doesn't play */
export type Fret = number | null;

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** Notes as numbers, one per fret: C4 is 60 */
export const midi = (note: string) =>
  SEMITONES[note[0]] + (note[1] === "b" ? -1 : note[1] === "#" ? 1 : 0) + 12 * (Number(note.at(-1)) + 1);
export const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
export const letter = (note: string) => note.slice(0, -1).replace("b", "♭");

/** "557755", or "10 10 10 9 0 0" when a fret has two digits */
export const toFrets = (shape: string): Fret[] =>
  (shape.includes(" ") ? shape.split(" ") : [...shape]).map((fret) => (fret === "x" ? null : Number(fret)));
