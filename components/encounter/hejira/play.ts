/** What there is in the window at each second of the song. It depends on the second and on nothing else, so the song can jump anywhere. */

export const ramp = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The windscreen turns into the café when everything is white */
export const CHANGE = 29;
/** How long the wipers take to go and come back, and when they stop */
const [WIPE, STOPPED] = [3.2, 25.6];
/** When she turns up again in the people who go by, and how long each of them takes */
const [PASSING, CROSSING] = [87.4, 7.2];

export type Colour = [number, number, number];
export interface Scene {
  road: boolean;
  /** How far the car has gone. 1 is as far as from a telegraph pole to the next. */
  gone: number;
  /** Snow on the glass, on the whole picture, and which way that one goes: from the middle (1), or towards it (-1) */
  glass: number;
  veil: number;
  opens: number;
  /** Times that the wipers have gone and come back, and how long they have been still, in the same measure */
  wipes: number;
  still: number;
  mist: number;
  clouds: number;
  light: Colour;
  dusk: number;
  her: number;
  him: number;
  /** How much the glass reflects where it is light outside, and how much more where it is dark */
  mirror: [number, number];
  falling: number;
  walkers: { which: number; x: number; step: number; flip: boolean }[];
  /** How far the lace has come down, and how much of it has gone */
  lace: number;
  torn: number;
  dancer: number;
}

const between = (a: Colour, b: Colour, t: number): Colour => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export function sceneAt(t: number): Scene {
  const road = t < CHANGE;
  const grey = ramp(41, 58, t);
  const evening = ramp(95.5, 103, t);
  const people = [0, 2, 1, 3].map((which, i) => ({ which, left: i % 2 === 1, at: (t - PASSING - i * 2.5) / CROSSING }));
  return {
    road,
    gone: t * 0.62 - 0.31 * Math.max(0, t - 24) * ramp(24, 28.5, t),
    glass: road ? Math.max(mix(0.92, 0.4, ramp(0, 5, t)), ramp(25.8, 28.7, t)) : mix(1, 0.13, ramp(29.2, 31.8, t)) + 0.1 * ramp(99, 106, t),
    veil: road ? ramp(27.5, 28.9, t) : 1 - ramp(29.1, 31, t),
    opens: road ? 1 : -1,
    wipes: Math.min(t, STOPPED) / WIPE,
    still: Math.max(0, t - STOPPED) / WIPE,
    mist: road ? 0 : 1 - ramp(30, 33, t),
    clouds: grey,
    light: between(between([1, 1, 1], [0.77, 0.83, 0.91], grey), [0.42, 0.5, 0.68], evening),
    dusk: evening,
    her: road ? 0 : mix(0.4, 1, ramp(65.5, 68, t)) * mix(1, 0.55, evening),
    him: ramp(66.4, 69.5, t) * (1 - ramp(76, 83, t)),
    mirror: [mix(0.02, 0.44, ramp(65.5, 69, t)) * mix(1, 0.3, ramp(86, 89, t)), mix(0.55, 0.78, ramp(65.5, 69, t))],
    falling: road ? 0.75 : 0.16 + 0.2 * ramp(56, 62, t) + 0.5 * ramp(97, 101, t),
    walkers: people.filter(({ at }) => at > 0 && at < 1).map(({ which, at, left }) => ({ which, x: left ? mix(1720, -420, at) : mix(-420, 1720, at), step: at * CROSSING, flip: left })),
    lace: ramp(99.4, 104.6, t),
    torn: ramp(104.8, 107.6, t),
    dancer: ramp(104.6, 107, t),
  };
}
