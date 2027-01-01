/** What there is in the window at each second of the song. It depends on the second and on nothing else, so the song can jump anywhere. */

export const ramp = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** When everything is white and the window becomes another one */
export const CHANGE = { cafe: 29, roads: 111.9, rock: 145.7, hand: 169.7, steps: 193.2, church: 249.4, hotel: 291, again: 324.5 };
/** The last verse is the first one, this much later: the same road and the same café */
const AGAIN = 305;
/** How long the wipers take to go and come back, and when they stop */
const [WIPE, STOPPED] = [3.2, 25.6];
/** When she turns up again in the people who go by, and how long each of them takes */
const [PASSING, CROSSING] = [87.4, 7.2];
/** How many candles there are in the church, and how many get lit */
const [CANDLES, LIT] = [30, 23];

export type Colour = [number, number, number];
export type Place = "road" | "cafe" | "car" | "table" | "room" | "church" | "hotel";
export interface Scene {
  second: number;
  /** Where she is sitting, which is the frame of the window */
  place: Place;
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
  /** Landscapes as wide as two windows: 0 is the first half, and 1 the second */
  pan: number;
  /** The two cars, on the straight road and on the one that winds: how much of the way they have done */
  cars: [number, number];
  /** The music that comes through the trees */
  music: number;
  /** His hand: 0 is out of sight, and 1 is touching hers. And what hers does then. */
  hand: number;
  tremble: number;
  /** How far the steps have got, on the wide landscape */
  steps: number;
  notebook: number;
  /** How alive the flame of each candle is */
  flames: number[];
  /** The church turns into space; two worlds are tied; and we come down to them */
  space: number;
  tied: number;
  near: number;
  flags: number;
  /** The steps that go back, and the two halves of the last window */
  back: number;
  halves: number;
}

const between = (a: Colour, b: Colour, t: number): Colour => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];


const NOTHING = {
  gone: 0, glass: 0.12, veil: 0, opens: -1, wipes: 0, still: 9, mist: 0, clouds: 0, light: [1, 1, 1] as Colour, dusk: 0, her: 0, him: 0, mirror: [0.02, 0.55] as [number, number], falling: 0,
  walkers: [], lace: 0, torn: 0, dancer: 0, pan: 0, cars: [0, 0] as [number, number], music: 0, hand: 0, tremble: 0, steps: 0, notebook: 0, flames: [], space: 0, tied: 0, near: 0, flags: 0, back: 0, halves: 0,
};

/** The snow that hides a change: first on the glass, and then on everything. Before the change it grows from the middle; after it, it goes away from there. */
function snow(t: number, from: number, to: number, glass: number) {
  const begins = ramp(from - 0.05, from + 1.9, t);
  const ends = ramp(to - 1.5, to - 0.1, t);
  return {
    glass: Math.max(mix(1, glass, ramp(from + 0.2, from + 2.8, t)), ramp(to - 3.2, to - 0.3, t)),
    veil: Math.max(from > 0 ? 1 - begins : 0, ends),
    opens: ends > 0 ? 1 : -1,
  };
}

/** From the car on the road to the lace in front of the café. The last verse goes through the first part of this again. */
function firstScene(t: number): Scene {
  const road = t < CHANGE.cafe;
  const grey = ramp(41, 58, t);
  const evening = ramp(95.5, 103, t);
  const people = [0, 2, 1, 3].map((which, i) => ({ which, left: i % 2 === 1, at: (t - PASSING - i * 2.5) / CROSSING }));
  const leaving = ramp(CHANGE.roads - 1.5, CHANGE.roads - 0.1, t);
  return {
    ...NOTHING,
    second: t,
    place: road ? "road" : "cafe",
    gone: t * 0.62 - 0.31 * Math.max(0, t - 24) * ramp(24, 28.5, t),
    glass: road ? Math.max(mix(0.92, 0.4, ramp(0, 5, t)), ramp(25.8, 28.7, t)) : Math.max(mix(1, 0.13, ramp(29.2, 31.8, t)) + 0.1 * ramp(99, 106, t), ramp(CHANGE.roads - 3, CHANGE.roads - 0.3, t)),
    veil: road ? ramp(27.5, 28.9, t) : Math.max(1 - ramp(29.1, 31, t), leaving),
    opens: road || leaving > 0 ? 1 : -1,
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

/** One candle after another, in no order. Some are never lit, and some go out. */
const flame = (i: number, t: number) => {
  const turn = (i * 13 + 5) % CANDLES;
  if (turn >= LIT) return 0;
  return ramp(0, 0.9, t - 251.2 - turn * 0.42) * (turn % 5 === 2 ? 1 - ramp(0, 0.7, t - 261.8 - turn * 0.16) : 1);
};

export function sceneAt(t: number): Scene {
  const at = { ...NOTHING, second: t };
  if (t < CHANGE.roads) return firstScene(t);
  if (t < CHANGE.rock) return {
    ...at, ...snow(t, CHANGE.roads, CHANGE.rock, 0.1), place: "car", falling: 0.13,
    light: between([1, 1, 1], [1, 0.95, 0.91], ramp(125, 140, t)),
    cars: [(t - 109) / 42, (t - 107) / 42],
  };
  if (t < CHANGE.hand) return {
    ...at, ...snow(t, CHANGE.rock, CHANGE.hand, 0.1), place: "car", pan: ramp(156, 160.6, t),
    // The sun almost comes out for them, and then it doesn’t
    light: between(between([0.9, 0.94, 1], [1.02, 0.98, 0.91], ramp(147, 152, t)), [0.78, 0.85, 0.97], ramp(152.5, 158, t)),
    falling: 0.1 + 0.16 * ramp(152, 157, t), music: ramp(159.6, 162.5, t) * (1 - ramp(167.4, 169, t)),
  };
  if (t < CHANGE.steps) return {
    ...at, ...snow(t, CHANGE.hand, CHANGE.steps, 0.1), place: "table", falling: 0.12, light: [0.86, 0.9, 0.96],
    hand: ramp(177.5, 182, t) - 0.9 * ramp(184.6, 188.6, t), tremble: ramp(181.9, 182.3, t) * (1 - 0.75 * ramp(186, 191.5, t)),
  };
  if (t < CHANGE.church) return {
    ...at, ...snow(t, CHANGE.steps, CHANGE.church, 0.1), place: "room", falling: 0.08, her: 0.45, pan: ramp(213.5, 228, t),
    light: between([1, 1, 1], [0.93, 0.89, 0.93], ramp(215, 240, t)),
    steps: mix(540, 2460, Math.min(1, Math.max(0, (t - 194.5) / 33.5))), notebook: ramp(236.6, 239.6, t),
  };
  if (t < CHANGE.hotel) {
    const space = ramp(268.6, 274, t);
    return {
      ...at, ...snow(t, CHANGE.church, CHANGE.hotel, 0), place: "church", light: between([0.62, 0.66, 0.78], [1, 1, 1], ramp(251, 262, t)),
      flames: Array.from({ length: CANDLES }, (_, i) => flame(i, t)), space, tied: ramp(279.6, 282.4, t), near: ramp(278.5, 288, t),
    };
  }
  if (t < CHANGE.again) return {
    ...at, ...snow(t, CHANGE.hotel, CHANGE.again, 0.1), place: "hotel", falling: 0.14, her: 0.38, mirror: [0.05, 0.5], flags: ramp(292.5, 298.5, t),
  };
  const same = firstScene(Math.min(t - AGAIN, 40.5));
  const late = ramp(385, 398, t);
  return {
    ...same, second: t,
    veil: Math.max(same.veil, 1 - ramp(CHANGE.again - 0.05, CHANGE.again + 1.9, t)), opens: t < 327 ? -1 : same.opens,
    back: ramp(340.6, 347, t), him: 0.5 * ramp(341, 345.2, t) * (1 - ramp(349, 353, t)), mirror: [mix(0.02, 0.3, ramp(340, 345, t)) * (1 - ramp(349, 353, t)), 0.6],
    halves: ramp(351, 356.5, t), falling: same.falling + 0.5 * ramp(346, 372, t), glass: Math.max(same.glass, 0.8 * late),
  };
}
