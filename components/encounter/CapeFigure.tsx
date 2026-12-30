import { blob, brush, type Point } from "./brush";

const NIGHT = "#1f1b25";
const FEATHER = "#2e2833";
const SOFT = "#37313d";
const EDGE = "#6b6270";
const GLINT = "#8b8290";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixAll = (a: Point[], b: Point[], t: number) => a.map(([x, y], i): Point => [mix(x, b[i][0], t), mix(y, b[i][1], t)]);
const clamp = (t: number) => Math.min(1, Math.max(0, t));
/** The same small irregularity every time, so the feathers don't flicker */
const uneven = (n: number) => 0.86 + 0.22 * Math.abs(Math.sin(n * 12.9898) * 43758.5453 % 1);

const SKIRT: Point[] = [[-19, -22], [19, -22], [25, 30], [36, 82], [44, 112], [24, 106], [8, 116], [-12, 106], [-36, 113], [-52, 102], [-36, 50], [-25, 10]];
const TAIL: Point[] = [[-16, -22], [16, -22], [15, 4], [20, 32], [34, 66], [17, 64], [2, 74], [-13, 65], [-30, 68], [-20, 34], [-16, 14], [-15, 0]];

/** The three rows of the cape: how many strands, how long, their colour and their lit edge */
const ROWS = [
  { count: 17, length: 1, fill: NIGHT, edge: "#4d4652" },
  { count: 13, length: 0.62, fill: FEATHER, edge: "#4d4652" },
  { count: 9, length: 0.36, fill: SOFT, edge: EDGE },
];

function Wing({ side, open }: { side: 1 | -1; open: number }) {
  const near = side < 0 ? 1 : 0.88;
  const upper = 1.12 - 1.5 * open * near;
  const fore = 1.35 - 1.72 * open * near;
  const shoulder: Point = [side * 15, -58];
  const elbow: Point = [shoulder[0] + side * (44 + 22 * open) * Math.cos(upper), shoulder[1] + (44 + 22 * open) * Math.sin(upper)];
  const hand: Point = [elbow[0] + side * (42 + 58 * open) * Math.cos(fore), elbow[1] + (42 + 58 * open) * Math.sin(fore)];
  const along = (u: number): Point => (u < 0.5 ? mixAll([shoulder], [elbow], u * 2)[0] : mixAll([elbow], [hand], u * 2 - 1)[0]);

  return (
    <g>
      <path
        fill={NIGHT}
        d={blob([[0, -66], shoulder, along(0.25), elbow, along(0.75), hand, [(hand[0] * 2 + side * 20) / 3, (hand[1] * 2 + 18 - 14 * open) / 3 + 16 * open], [side * 30, 6], [0, 14]])}
      />
      {ROWS.map((row, r) => Array.from({ length: row.count }, (_, i) => {
        const u = i / (row.count - 1);
        const root = along(u);
        // Closed, the fur hangs; open, the strands fan out like feathers
        const hanging = 1.45 + 0.25 * (1 - u);
        const fanned = mix(1.62, fore + 0.22, u ** 1.7);
        const angle = mix(hanging, fanned, clamp(open / 0.4));
        const length = row.length * (44 + 30 * open + (20 + 62 * open) * Math.sin(u * 2.3)) * uneven(r * 31 + i + (side > 0 ? 7 : 0));
        const tip: Point = [root[0] + side * length * Math.cos(angle), root[1] + length * Math.sin(angle)];
        const middle: Point = [(root[0] + tip[0]) / 2 + side * length * 0.09, (root[1] + tip[1]) / 2 - length * 0.05];
        return (
          <g key={`${r}-${i}`}>
            <path fill={row.fill} d={brush([root, middle, tip], 15 + 3 * open, 1, 0.12)} />
            <path fill={row.edge} d={brush([[root[0] + side * 4, root[1] + 2], [middle[0] + side * 4, middle[1]], tip], 1.9)} />
          </g>
        );
      }))}
      <path fill={FEATHER} d={brush([[side * 4, -64], shoulder, elbow, hand], 15, 1, 0.5)} />
      <path fill={GLINT} d={brush([[side * 10, -70], [shoulder[0], shoulder[1] - 5], [elbow[0], elbow[1] - 6], [hand[0], hand[1] - 3]], 4, 0.2)} />
    </g>
  );
}

/** Joni from behind, in the fur cape. `open` goes from 0, the skater, to 1, the crow. */
export default function CapeFigure({ open }: { open: number }) {
  const bird = clamp((open - 0.68) / 0.32);
  const woman = 1 - clamp(bird * 1.6);

  return (
    <g>
      <g opacity={woman}>
        {[[-9, -13], [11, 17]].map(([x, spread]) => {
          const foot: Point = [x + spread * 0.7, 137];
          return (
            <g key={x}>
              <path fill={NIGHT} d={brush([[x, 70], [x + spread * 0.4, 108], foot], 13, 1, 0.8)} />
              <path fill={NIGHT} d={blob([[-8, -10], [7, -10], [10, 1], [22, 6], [20, 11], [-8, 10]].map(([a, b]): Point => [foot[0] + a, foot[1] + b]))} />
              <path fill="#5d6f7e" d={brush([[foot[0] - 13, 152], [foot[0] + 6, 152.5], [foot[0] + 28, 149]], 3.6, 0.8, 0.4)} />
            </g>
          );
        })}
      </g>

      <path fill={FEATHER} d={blob(mixAll(SKIRT, TAIL, bird))} />
      {([[[-8, 0], [-16, 50], [-30, 104]], [[5, 0], [8, 55], [6, 108]], [[14, 0], [24, 50], [38, 104]]] as Point[][]).map((fold, i) => (
        <path key={i} fill="#4d4652" d={brush(fold.map(([x, y]): Point => [x * (1 - bird * 0.25), y * (1 - bird * 0.42)]), 4, 0, 1 - bird)} />
      ))}

      <Wing side={-1} open={open} />
      <Wing side={1} open={open} />

      <path fill={NIGHT} d={blob([[-17, -66], [0, -74], [17, -66], [19, -20], [0, -6], [-19, -20]])} />
      {[[-68, 25, "#4d4652"], [-60, 30, FEATHER], [-52, 27, SOFT]].map(([y, w, fill]) => Array.from({ length: 9 }, (_, i) => {
        const u = i / 4 - 1;
        const [top, width] = [Number(y), Number(w)];
        return <path key={`${y}-${i}`} fill={String(fill)} d={brush([[u * width * 0.7, top], [u * width, top + 9], [u * width * 1.12, top + 17]], 7, 1)} />;
      }))}

      {/* Her hair in the wind, and the beret */}
      <g opacity={woman}>
        <path fill="#b8935f" d={blob([[15, -95], [17, -80], [10, -62], [-8, -58], [-30, -62], [-58, -54], [-82, -60], [-56, -70], [-76, -78], [-44, -80], [-16, -94]])} />
        <path fill="#8a6741" d={blob([[16, -88], [17, -78], [10, -62], [-8, -58], [-26, -61], [-6, -68], [8, -76]])} opacity=".7" />
        {[[-90, -76, -70], [-86, -70, -60], [-80, -62, -78], [-74, -60, -52], [-86, -84, -52]].map(([y0, y1, x1]) => (
          <path key={`${y0}${x1}`} fill="#ecd3a0" d={brush([[8, y0], [-22, (y0 + y1) / 2 + 4], [x1, y1]], 3.6, 0.3)} />
        ))}
        <path fill={NIGHT} d={blob([[-20, -92], [-17, -108], [-2, -116], [17, -110], [23, -97], [14, -89], [-6, -87]])} />
        <path fill={GLINT} d={brush([[-10, -111], [4, -113], [17, -104]], 3.4)} />
      </g>

      {/* The crow's head */}
      <g opacity={clamp(bird * 1.6)}>
        <path fill={SOFT} d={blob([[12, -101], [30, -99], [48, -88], [51, -83], [32, -86], [12, -86]])} />
        <path fill={NIGHT} d={blob([[-16, -64], [-15, -88], [-4, -106], [12, -105], [20, -94], [16, -78], [17, -62], [0, -54]])} />
        <path fill={GLINT} d={brush([[-11, -92], [-2, -104], [12, -102]], 3)} />
        <circle cx="10" cy="-95" r="2.8" fill="#e9b45c" />
      </g>
    </g>
  );
}
