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

/** Where her fingers are. Row 0 is the thinnest string. A flat finger goes on under the ones that press further up. */
export function fingers(frets: Fret[]) {
  const rows = [...frets].reverse();
  const found: { fret: number; row: number; size: number }[] = [];
  rows.forEach((fret, row) => {
    if (!fret || found.some((one) => one.fret === fret && row < one.row + one.size)) return;
    let size = 1;
    for (let next = row + 1; next < rows.length && (rows[next] ?? 0) >= fret; next++) {
      if (rows[next] === fret) size = next - row + 1;
    }
    found.push({ fret, row, size });
  });
  return found;
}
