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
/** How much the ground goes down under his feet, in radians */
export const slope = (seconds: number, run: number, place = 0) => {
  const height = (d: number) => swell(1, d, seconds, run) - bigWave(d, seconds);
  return Math.atan2(height(place + 60) - height(place - 60), 120);
};
