/** The drawing that scripts/ilustracion/strange-boy.py writes, and where everything is at each second of the song */

export interface Shape {
  /** The outline at each key: x and y one after the other, each point counted from the one before, in quarters of a unit */
  p: number[][];
  /** Its colour at each key, or one for all */
  c: string[];
  /** How strong it is where the shade begins and where it ends */
  a: [number, number][];
  /** From where to where the shade goes. With five numbers it goes from the centre outwards. */
  g?: number[][];
}
export interface Thing {
  /** How far it is: 1 for the pavement where he rides, less for what is behind */
  f: number;
  x: number;
  /** The seconds of the song at which it was drawn */
  k: number[];
  /** Its left and its right */
  r: [number, number];
  s?: Shape[];
  /** It goes with him, and not with the street */
  follow?: 1;
  me?: 1;
  her?: 1;
  /** It was dropped where he rides: he passes in front of it or behind */
  drop?: 1;
  /** It doesn't go up and down with the water */
  still?: 1;
  /** It goes up and down in one piece */
  rigid?: 1;
  ease?: 1;
  /** It turns into water, and what is ahead does it before */
  w?: 1;
  /** A band from side to side */
  y?: [number, number];
  c?: string[];
  sh?: { c: string[]; y: [number, number]; a: [number, number][] }[];
}
export interface Panorama { from: number; to: number; road: number[]; things: Thing[] }

export const ramp = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** How far he has gone at that second. The road was measured four times a second. */
export function cam({ road, from }: Panorama, seconds: number) {
  const at = Math.max(0, (seconds - from) * 4);
  const i = Math.min(Math.floor(at), road.length - 2);
  return road[i] + (road[i + 1] - road[i]) * (at - i);
}

/** The sea, seen from a place at `d` from him. It is flat while there is a street. */
export function swell(f: number, d: number, seconds: number, run: number) {
  const size = ramp(102.5, 115, seconds + d * 0.0035) * (1 - 0.35 * ramp(121, 127, seconds)) * 30 * f ** 1.4;
  if (!size) return 0;
  const x = d + run;
  return size * (0.65 * Math.sin(x / (250 * f + 50) + seconds * 0.55 + f * 9) + 0.35 * Math.sin(x / (105 * f + 34) - seconds * 0.8 + f * 5));
}

/** The wave that he rides: it grows behind him under the pavement, and he goes down its side */
export function bigWave(d: number, seconds: number) {
  const size = ramp(106, 113.5, seconds) * (1 - ramp(119.5, 125.5, seconds));
  if (!size) return 0;
  const crest = d + 310;
  return size * 178 * Math.exp(-((crest / (crest < 0 ? 380 : 350)) ** 2));
}
/** The bottom of the picture goes up less than the edge of the wave */
export const hold = (y: number) => 1 - 0.45 * ramp(690, 800, y);
/** The height of the ground where he rides, from the top of the picture */
export const groundAt = (d: number, near: number, seconds: number, run: number) =>
  690 + near + swell(1, d, seconds, run) - bigWave(d, seconds) * hold(690 + near);

/* ─── What he can get on: the benches of the yard, and the cars that end as waves ─── */
type Line = [number, number][];
/** The top of each thing in scripts/ilustracion/strange-boy.py: as a car, as a bench and as a wave, with the same points */
const ROOFS: Record<string, Line> = {
  sedan: [[-150, 130], [-118, 156], [-60, 164], [40, 164], [84, 156], [118, 130]],
  wagon: [[-262, 140], [-240, 164], [-100, 170], [40, 169], [84, 160], [118, 132]],
  beetle: [[-132, 136], [-88, 164], [-34, 177], [26, 174], [66, 154], [90, 128]],
  van: [[-268, 176], [-248, 222], [-120, 230], [60, 230], [196, 222], [230, 172]],
};
const BACK: Line = [[-204, 124], [-120, 127], [-40, 128], [40, 128], [120, 127], [204, 124]];
const LIP: Line = [[-128, 100], [-46, 154], [36, 190], [108, 190], [156, 160], [162, 122]];
const LANE = 0.74;
const [BENCH_HALF, BENCH_HIGH, BENCH_END] = [214, 72, 85];
/** Where each one is in its layer, and how big its wave is */
const ROWS: { x: number; roof?: string; high?: number }[] = [
  { x: -300 }, { x: 330 }, { x: 950 }, { x: 1570 },
  { x: 2230, roof: "wagon", high: 1.2 }, { x: 2850, roof: "beetle", high: 0.72 }, { x: 3440, roof: "sedan", high: 1.05 }, { x: 4080, roof: "van", high: 1.4 },
];
/** They were drawn at these seconds, and between them they change evenly */
const along = (keys: number[], value: (key: number) => number, x: number) => {
  const i = Math.min(keys.length - 2, Math.max(0, keys.findLastIndex((key) => x >= key)));
  const t = Math.min(1, Math.max(0, (x - keys[i]) / (keys[i + 1] - keys[i])));
  return value(keys[i]) + (value(keys[i + 1]) - value(keys[i])) * t;
};
const wetness = (x: number) => along([101.5, 104.6, 107.8, 111.4, 116], (t) => ramp(0.12, 0.82, (t - 101.5) / 14.5), x);
const benchness = (x: number) => along([84.5, 86.8, 89.2, 91.5], (t) => 1 - ramp(84.5, 91.5, t), x);

export interface Step { on: number; kind: "bench" | "roof"; y: number }
/** What there is to get on at that place, and the height of its top from the top of the picture */
export function stepAt(d: number, seconds: number, run: number, margin = 0): Step | null {
  for (const [on, { x, roof, high = 1 }] of ROWS.entries()) {
    const middle = x - run * LANE;
    const u = d - middle;
    if (Math.abs(u) > 300) continue;
    const foot = 612 + swell(LANE, middle, seconds, run * LANE);
    if (!roof) {
      if (seconds < BENCH_END && Math.abs(u) < BENCH_HALF - margin) return { on, kind: "bench", y: foot - BENCH_HIGH };
      continue;
    }
    // What is on the right is ahead of him, and it turns before: as in stage.ts
    const when = seconds + 0.0035 * d;
    const [wet, bench] = [wetness(when), benchness(when)];
    const top = ROOFS[roof].map(([px, py], i) => {
      const [bx, by] = [px + (BACK[i][0] - px) * bench, py + (BACK[i][1] - py) * bench];
      return [bx + (LIP[i][0] - bx) * wet, by + (LIP[i][1] * high - by) * wet];
    });
    if (u < top[0][0] + margin || u > top[5][0] - margin) continue;
    const i = Math.min(4, Math.max(0, top.findLastIndex(([px]) => u >= px)));
    const t = Math.min(1, Math.max(0, (u - top[i][0]) / (top[i + 1][0] - top[i][0] || 1)));
    return { on, kind: "roof", y: foot - top[i][1] - (top[i + 1][1] - top[i][1]) * t };
  }
  return null;
}
/** How much the ground goes down under his feet, in radians */
export const slope = (seconds: number, run: number, place = 0) => {
  const height = (d: number) => swell(1, d, seconds, run) - bigWave(d, seconds);
  return Math.atan2(height(place + 60) - height(place - 60), 120);
};
