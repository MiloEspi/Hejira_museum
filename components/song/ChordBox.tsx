import { fingers, toFrets } from "./neck";

/** Strings and frets, in the units of the drawing */
const STRING = 9;
const FRET = 13;
const LEFT = 16;
const TOP = 13;
/** How many frets fit in a box */
const ROWS = 4;

/**
 * A chord as guitar players draw it: the neck seen from the front, standing up, with the thickest string on the
 * left. A dot or a bar is a finger, a circle is a string left open and a cross is a string not played.
 */
export default function ChordBox({ frets }: { frets: string }) {
  const pressed = toFrets(frets);
  const used = pressed.filter((fret): fret is number => !!fret);
  // Near the end of the neck the box starts there; higher up, it says at which fret
  const first = Math.max(0, ...used) <= ROWS ? 1 : Math.min(...used);
  const x = (string: number) => LEFT + string * STRING;
  const y = (fret: number) => TOP + (fret - first + 0.5) * FRET;
  return (
    <svg className="chord" viewBox={`0 0 ${LEFT + 5 * STRING + 6} ${TOP + ROWS * FRET + 2}`} aria-hidden="true">
      {pressed.map((_, string) => <path key={string} className="chord__line" d={`M${x(string)} ${TOP}v${ROWS * FRET}`} />)}
      {Array.from({ length: ROWS + 1 }, (_, row) => (
        <path key={row} className={row === 0 && first === 1 ? "chord__nut" : "chord__line"} d={`M${x(0)} ${TOP + row * FRET}h${5 * STRING}`} />
      ))}
      {first > 1 && <text x={LEFT - 6} y={y(first) + 3.5} textAnchor="end">{first}</text>}
      {pressed.map((fret, string) => fret === 0
        ? <circle key={string} className="chord__open" cx={x(string)} cy={TOP - 6} r="3" />
        : fret === null && <path key={string} className="chord__off" d={`M${x(string) - 3} ${TOP - 9}l6 6m0-6l-6 6`} />)}
      {fingers(pressed).map(({ fret, row, size }) => (
        // Row 0 is the thinnest string, which here is on the right
        <rect key={`${fret}-${row}`} x={x(6 - row - size) - 4} y={y(fret) - 4} width={(size - 1) * STRING + 8} height="8" rx="4" />
      ))}
    </svg>
  );
}
