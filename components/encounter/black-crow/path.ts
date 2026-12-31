/**
 * The flight, second by second of the song. Everything that moves is worked out from that second alone:
 * going back, going on or stopping always gives the same picture, and nothing ever jumps.
 * x goes to the right and y goes forward, in the units of scripts/ilustracion/black_crow_ground.py.
 */

export const ramp = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const between = (a: number, b: number, t: number) => a + (b - a) * t;

/** A smooth curve through some points, that never goes past them */
function through(points: number[][], column: number) {
  const slope = points.slice(1).map((p, i) => (p[column] - points[i][column]) / (p[0] - points[i][0]));
  const tangent = points.map((p, i) => {
    const [a, b] = [slope[i - 1], slope[i]];
    if (a === undefined || b === undefined || a * b <= 0) return 0;
    const [before, after] = [p[0] - points[i - 1][0], points[i + 1][0] - p[0]];
    return (3 * (before + after)) / ((2 * after + before) / a + (after + 2 * before) / b);
  });
  return (t: number) => {
    const last = points.length - 1;
    if (t <= points[0][0]) return points[0][column];
    if (t >= points[last][0]) return points[last][column];
    let i = 0;
    while (points[i + 1][0] < t) i++;
    const h = points[i + 1][0] - points[i][0];
    const u = (t - points[i][0]) / h;
    return (1 + 2 * u) * (1 - u) ** 2 * points[i][column] + u * (1 - u) ** 2 * h * tangent[i]
      + u * u * (3 - 2 * u) * points[i + 1][column] - u * u * (1 - u) * h * tangent[i + 1];
  };
}
const curves = (points: number[][]) => points[0].slice(1).map((_, i) => through(points, i + 1));

/** What the camera looks at, how much ground fits in the height of the picture, and how steeply it looks down, in degrees */
const CAMERA = curves([
  // second, x, y, height of the picture, degrees
  [0, 4, 8, 58, 58],
  [6, 9, 52, 50, 58],
  [12, 3, 100, 46, 57],
  [17.4, -3, 148, 45, 58],
  [21.2, -2, 184, 58, 60],
  [22.6, 1, 204, 62, 62],
  [23.7, 6, 238, 34, 70],
  [25, 9, 260, 13, 76],
  [27.5, 9.4, 264.4, 9, 76],
  [31, 10, 266, 11, 74],
  [33.4, 22, 307, 23, 68],
  [35, 25, 312, 14.5, 70],
  [36.8, 26, 316, 16, 69],
  [39.5, 24, 346, 58, 58],
  [44, 6, 432, 118, 56],
  [47.5, 0, 510, 124, 57],
  [50.4, 0, 596, 82, 62],
  [52.6, 0, 637, 62, 63],
  [54, 2, 683, 43, 62],
  [55.7, 1, 741, 42, 62],
  [57.2, 1, 788, 50, 63],
  [58.6, 0, 836, 43, 62],
  [60, 2, 869, 40, 62],
  [61.2, 7, 902, 45, 62],
  [62.6, 9, 940, 60, 61],
  [66, 4, 1006, 92, 60],
  [72, 0, 1086, 118, 60],
]);
/** The height goes by its logarithm, so that going down feels the same from high and from low */
const TALL = through(Array.from({ length: 145 }, (_, i) => [i / 2, Math.log(CAMERA[2](i / 2))]), 1);

/** Where the crow is in the picture (0 is the middle, 1 the edge), how big, how folded, how fast it beats its wings and how deep, and its nose up or down */
const CROW = curves([
  // second, across, up, size, folded, beats per second, depth, nose
  [0, 0, -0.34, 0.6, 0, 1.1, 0.5, 0],
  [4, -0.04, -0.34, 0.6, 0, 2.2, 0.9, 4],
  [8, 0.05, -0.36, 0.6, 0.06, 0.8, 0.3, 0],
  [12, -0.05, -0.34, 0.6, 0, 2.3, 0.9, 4],
  [17, 0.03, -0.36, 0.6, 0.05, 0.7, 0.25, 0],
  [21, 0, -0.3, 0.62, 0, 2.4, 0.9, 6],
  [22.4, 0, -0.22, 0.6, 0.14, 1.6, 0.3, -4],
  [23.3, 0, -0.1, 0.5, 0.92, 0.2, 0.02, -34],
  [24.3, -0.02, -0.12, 0.42, 1, 0.2, 0.02, -36],
  [25.3, -0.2, -0.36, 0.52, 0.12, 3.6, 0.6, 26],
  [27.5, -0.3, -0.46, 0.6, 0, 3, 0.8, 16],
  [31, -0.3, -0.46, 0.6, 0, 2.6, 0.9, 10],
  [33.6, -0.4, -0.42, 0.52, 0.04, 1.2, 0.5, 2],
  [36.8, -0.4, -0.42, 0.5, 0, 1.4, 0.5, 4],
  [39, -0.12, -0.36, 0.56, 0, 3, 1, 16],
  [44, 0, -0.34, 0.6, 0, 1, 0.4, 2],
  [48, 0.03, -0.36, 0.58, 0.05, 0.6, 0.2, -4],
  [50.6, 0, -0.5, 0.44, 0.16, 1, 0.3, -6],
  [55, 0, -0.56, 0.4, 0.04, 2.2, 0.7, 0],
  [61, 0, -0.56, 0.4, 0.04, 2.2, 0.7, 0],
  [64, 0, -0.42, 0.52, 0, 1.2, 0.5, 4],
  [72, 0, -0.36, 0.58, 0, 0.8, 0.3, 0],
]);

/** The first minute of the flight, and until when it goes */
export const FROM = 0;
export const LAST = 70;

/** How many times the wings have beaten by then, so that they keep the time of the song too */
const STEP = 0.05;
const BEATS = [0];
for (let i = 0; i < 1500; i++) BEATS.push(BEATS[i] + CROW[4]((i + 0.5) * STEP) * STEP);

export interface View {
  x: number; y: number; tall: number; steep: number;
  /** Which way it is going, in radians: 0 is straight ahead, and more is to the right */
  heading: number;
  crow: { across: number; up: number; size: number; fold: number; beat: number; depth: number; nose: number };
}

export function viewAt(t: number): View {
  const [x, y, , steep] = CAMERA.map((curve) => curve(t));
  const [dx, dy] = [CAMERA[0](t + 0.4) - CAMERA[0](t - 0.4), CAMERA[1](t + 0.4) - CAMERA[1](t - 0.4)];
  const at = Math.min(BEATS.length - 2, Math.max(0, t / STEP));
  const i = Math.floor(at);
  const [across, up, size, fold, , depth, nose] = CROW.map((curve) => curve(t));
  return {
    x, y, tall: Math.exp(TALL(t)), steep: (steep * Math.PI) / 180,
    heading: Math.atan2(dx, Math.max(6, Math.abs(dy))),
    crow: { across, up, size, fold, beat: between(BEATS[i], BEATS[i + 1], at - i), depth, nose: (nose * Math.PI) / 180 },
  };
}

/* ───────── What she has to take, one after another: each one leaves when the one before has arrived ───────── */

/** second, x, y, how high */
const FERRY = curves([[36, 0, 470], [44, 0, 548], [49, 0, 596], [51.4, 0, 618.5], [53, 0, 629.4], [54.4, 0, 630], [80, 0, 630]]);
const CAR = curves([[53.05, 0, 651], [53.5, 1, 664], [54.1, 5, 686], [54.7, 2, 706], [55.3, -4, 726], [55.9, -3.4, 738], [80, -3.4, 738]]);
const PLANE = curves([[55.6, 7, 752, 0], [56.1, 7, 756, 0], [56.8, 5, 776, 5], [57.5, 2, 800, 11], [58.2, -6, 822, 3], [58.7, -11, 832, 0], [80, -11, 832.5, 0]]);
const TAXI = curves([[58.5, -1.6, 848], [59, -1.4, 855], [59.8, 1, 876], [60.7, 2, 896], [61.3, 3.4, 903], [80, 3.4, 903]]);
/** The front of the engine */
const TRAIN = curves([[60.4, 15, 938], [61.2, 15, 942], [62.6, 15, 965], [64.5, 15, 1010], [68, 15, 1120], [72, 15, 1290]]);

export interface Place { x: number; y: number; z: number; turn: number }
const placeOf = (curve: ((t: number) => number)[], still: number) => (t: number): Place => {
  const [dx, dy] = [curve[0](t + 0.06) - curve[0](t - 0.06), curve[1](t + 0.06) - curve[1](t - 0.06)];
  // Standing still, it keeps the way it was looking
  const moves = Math.hypot(dx, dy);
  return { x: curve[0](t), y: curve[1](t), z: curve[2]?.(t) ?? 0, turn: moves < 1e-4 ? still : -Math.atan2(dx, dy) * ramp(0, 0.3, moves) + still * (1 - ramp(0, 0.3, moves)) };
};
export const ferryAt = placeOf(FERRY, 0);
export const carAt = placeOf(CAR, 0);
export const planeAt = placeOf(PLANE, 0);
export const taxiAt = placeOf(TAXI, 0);
export const trainAt = placeOf(TRAIN, 0);

/** Where the bright thing is, and where she stands */
export const SHINY = { x: 9.4, y: 264.6 };
export const HER = { x: 28.5, y: 313.8 };
