/**
 * The flight, second by second of the song. Everything that moves is worked out from that second alone:
 * going back, going on or stopping always gives the same picture, and nothing ever jumps.
 * x goes to the right and y goes forward, in the units of scripts/ilustracion/black_crow_ground.py.
 */

import { LYRIC_TIMINGS } from "@/lib/lyric-timings";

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
  [11.6, 3, 97, 46, 57],
  // Tree to tree
  [13.9, 0, 113, 33, 60],
  [14.7, 1, 117, 32, 60],
  [16, 7, 136, 32, 60],
  [16.6, 6, 139, 33, 60],
  [18, -3, 153, 45, 58],
  [21.2, -2, 184, 58, 60],
  [22.6, 1, 204, 62, 62],
  [23.7, 6, 238, 34, 70],
  [25, 9, 261, 13, 76],
  [27.5, 9, 264, 9.4, 76],
  [30.4, 9, 264.7, 8.6, 76],
  [31.4, 10, 267, 11, 74],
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
  [64.4, 6, 976, 84, 60],
  // Is it this one? He goes down to look, and then to another
  [66.2, -2, 1006, 72, 60],
  [67.9, -11, 1030, 42, 62],
  [69.4, 0, 1052, 76, 60],
  [71.1, 12, 1070, 44, 62],
  [73, 4, 1090, 98, 60],
  [78.5, -8, 1118, 150, 58],
  [86, -16, 1138, 172, 57],
  [93, -24, 1156, 184, 58],
  [98.8, -25, 1184, 190, 64],
  // Diving, diving, diving, diving
  [99.5, -24, 1186, 181, 65],
  [99.95, -21, 1188, 122, 67],
  [100.2, -20, 1188, 114, 67],
  [100.65, -17, 1189, 70, 69],
  [100.9, -16, 1189, 65, 70],
  [101.5, -13, 1189.5, 36, 73],
  [102.4, -11, 1190, 13.5, 75],
  [103.3, -11, 1190.6, 12.6, 75],
  [104.4, -24, 1202, 36, 70],
  [105.4, -40, 1213.6, 13.5, 75],
  [106.2, -40, 1214.4, 12.8, 75],
  [107.2, -27, 1226, 34, 70],
  [108.1, -9.4, 1238.6, 13.5, 75],
  [108.9, -9, 1239.4, 12.8, 75],
  [109.9, -24, 1251, 32, 70],
  [110.8, -40, 1262.8, 13, 75],
  [111.9, -40, 1263.6, 11.4, 75],
  [113.4, -37, 1272, 34, 70],
  [117, -29, 1288, 108, 61],
  [121, -23, 1302, 114, 60],
  [125, -20, 1320, 78, 62],
  [127.8, -21, 1334, 25, 70],
  [129.3, -21.6, 1336, 13, 74],
  [131.6, -21.6, 1336.2, 4.2, 78],
]);
/** The height goes by its logarithm, so that going down feels the same from high and from low */
const TALL = through(Array.from({ length: 265 }, (_, i) => [i / 2, Math.log(CAMERA[2](i / 2))]), 1);

/**
 * Where the crow is in the picture (0 is the middle, 1 the edge), how big, how folded, how many times it beats its wings in a second and how deep,
 * its nose up or down, and how high it is over what is below: 0 is standing on it.
 */
const CROW = curves([
  // second, across, up, size, folded, beats per second, depth, nose, high
  [0, -0.3, -0.3, 0.56, 0, 1.4, 0.6, 2, 1],
  [3, 0.22, -0.16, 0.56, 0, 2.8, 0.9, 5, 1],
  [6, -0.14, -0.26, 0.58, 0.04, 0.7, 0.4, 0, 1],
  [8.5, 0.34, -0.1, 0.54, 0, 1.4, 0.7, 3, 1],
  [11, -0.16, -0.26, 0.58, 0, 2.8, 0.95, 6, 1],
  // From tree to tree
  [12.6, -0.05, -0.1, 0.5, 0.1, 1.4, 0.7, 0, 0.9],
  [13.5, 0, -0.05, 0.46, 0.15, 2.8, 0.6, 26, 0.35],
  [13.95, 0, 0, 0.44, 1.3, 0.5, 0.03, 0, 0],
  [14.6, 0, 0, 0.44, 1.3, 0.5, 0.03, 0, 0],
  [14.95, 0, 0, 0.47, 0, 2.8, 1, 16, 0.25],
  [15.45, 0, 0, 0.44, 0.08, 2.8, 0.8, 4, 0.45],
  [15.8, 0, 0, 0.46, 0.2, 2.8, 0.6, 28, 0.2],
  [16.05, 0, 0, 0.44, 1.3, 0.5, 0.03, 0, 0],
  [16.6, 0, 0, 0.44, 1.3, 0.5, 0.03, 0, 0],
  [17, 0, -0.05, 0.48, 0, 2.8, 1, 18, 0.3],
  // Along the road
  [18.2, -0.3, -0.28, 0.56, 0, 2.8, 0.9, 8, 1],
  [20, -0.14, -0.1, 0.58, 0.03, 0.7, 0.4, 0, 1],
  [21.2, -0.24, -0.1, 0.56, 0, 2.8, 0.9, 8, 1],
  [22.4, -0.05, -0.06, 0.56, 0.1, 1.4, 0.4, -4, 1],
  [23.3, 0, 0, 0.48, 0.92, 0.2, 0.02, -34, 0.7],
  [24.3, -0.02, -0.08, 0.42, 1, 0.2, 0.02, -36, 0.3],
  [25.2, -0.15, -0.2, 0.46, 0.1, 2.8, 0.7, 28, 0.15],
  // On his feet
  [25.7, -0.2, -0.2, 0.44, 1.3, 0.5, 0.03, 0, 0],
  [30.9, -0.2, -0.2, 0.44, 1.3, 0.5, 0.03, 0, 0],
  [31.4, -0.1, -0.2, 0.46, 0, 2.8, 1, 22, 0.2],
  [32.6, -0.55, -0.06, 0.5, 0, 2.8, 0.9, 12, 0.5],
  [34, -0.72, -0.3, 0.5, 0.04, 0.7, 0.4, 0, 0.5],
  [35.4, -0.42, -0.02, 0.48, 0.03, 1.4, 0.6, 2, 0.6],
  [36.8, -0.5, -0.26, 0.5, 0, 2.8, 0.9, 10, 0.8],
  // In a blue sky
  [38.5, -0.1, -0.2, 0.5, 0, 2.8, 0.95, 14, 1],
  [40.5, 0.45, -0.04, 0.46, 0.03, 0.7, 0.4, 0, 1],
  [42.5, -0.4, -0.26, 0.54, 0, 1.4, 0.8, 4, 1],
  [44.5, 0.24, -0.08, 0.5, 0, 2.8, 0.9, 8, 1],
  [46.6, -0.1, -0.26, 0.54, 0.08, 1.4, 0.4, -10, 1],
  [49, 0.36, -0.14, 0.48, 0.08, 1.4, 0.5, -8, 1],
  // From one side to the other of what she takes
  [50.8, -0.5, -0.3, 0.42, 0.08, 1.4, 0.5, -8, 0.8],
  [52, 0.72, -0.1, 0.36, 0, 2.8, 0.8, 4, 0.7],
  [53.3, 0.1, -0.5, 0.38, 0.05, 1.4, 0.6, -4, 0.7],
  [54.5, -0.7, 0, 0.36, 0, 2.8, 0.8, 4, 0.7],
  [55.7, -0.3, -0.46, 0.38, 0, 1.4, 0.6, 0, 0.7],
  // He flies beside the plane, and crosses behind it
  [57, -0.96, -0.02, 0.35, 0, 1.4, 0.6, 2, 0.6],
  [58.3, 0.62, -0.5, 0.37, 0, 2.8, 0.9, 4, 0.7],
  [59.7, -0.6, -0.04, 0.36, 0, 1.4, 0.7, 2, 0.7],
  [61, -0.66, -0.4, 0.38, 0, 2.8, 0.8, 4, 0.7],
  [62.2, -0.3, -0.1, 0.44, 0, 1.4, 0.7, 4, 0.8],
  [64.5, 0.3, -0.26, 0.54, 0, 1.4, 0.6, 4, 1],
  [66.5, -0.45, 0, 0.48, 0.3, 0.7, 0.3, -14, 0.7],
  [67.9, -0.26, -0.22, 0.46, 0, 2.8, 0.8, 14, 0.35],
  [69.4, 0.5, 0, 0.5, 0.05, 1.4, 0.6, 0, 0.8],
  [71.2, 0.3, -0.22, 0.46, 0, 2.8, 0.8, 14, 0.35],
  [73, -0.2, -0.16, 0.54, 0, 2.8, 0.95, 12, 1],
  [76, -0.42, -0.06, 0.5, 0, 1.4, 0.6, 4, 1],
  // In a blue blue sky
  [79, 0.1, -0.24, 0.52, 0, 2.8, 0.9, 10, 1],
  [81.5, 0.5, -0.04, 0.5, 0.03, 0.7, 0.4, 0, 1],
  [84, -0.45, -0.2, 0.54, 0, 1.4, 0.7, 3, 1],
  [86.5, 0.15, -0.06, 0.52, 0, 2.8, 0.9, 8, 1],
  [89.5, 0.4, -0.24, 0.5, 0, 1.4, 0.5, 0, 1],
  [92.3, -0.4, -0.12, 0.52, 0, 1.4, 0.7, 2, 1],
  [95, 0.3, -0.28, 0.5, 0.03, 1.4, 0.5, 0, 1],
  [97, -0.05, -0.16, 0.52, 0, 2.8, 0.9, 8, 1],
  [98.7, 0, -0.16, 0.54, 0, 2.8, 0.95, 12, 1],
  [99.5, 0, -0.1, 0.48, 0.9, 0.2, 0.02, -34, 0.85],
  [100.1, 0.12, -0.16, 0.5, 0.5, 1.4, 0.3, -8, 0.7],
  [100.6, 0, -0.08, 0.45, 1, 0.2, 0.02, -36, 0.5],
  [101.6, -0.05, -0.12, 0.42, 1, 0.2, 0.02, -36, 0.35],
  [102.3, -0.82, -0.26, 0.46, 0.08, 2.8, 0.7, 26, 0.16],
  [103.3, -0.68, -0.5, 0.46, 0, 2.8, 0.8, 14, 0.12],
  [104.4, -0.02, -0.06, 0.46, 0.5, 0.8, 0.2, -18, 0.5],
  [105.3, 0.86, -0.26, 0.46, 0.08, 2.8, 0.7, 26, 0.16],
  [106.2, 0.74, -0.5, 0.46, 0, 2.8, 0.8, 14, 0.12],
  [107.2, 0.02, -0.06, 0.46, 0.5, 0.8, 0.2, -18, 0.5],
  [108, -0.86, -0.22, 0.46, 0.08, 2.8, 0.7, 26, 0.16],
  [108.9, -0.74, -0.46, 0.46, 0, 2.8, 0.8, 14, 0.12],
  [109.9, -0.02, -0.06, 0.46, 0.5, 0.8, 0.2, -18, 0.5],
  [110.7, 0.9, -0.3, 0.44, 0.08, 2.8, 0.7, 26, 0.16],
  [111.9, 0.8, -0.56, 0.44, 0, 2.8, 0.9, 16, 0.14],
  [113.6, 0.2, -0.2, 0.52, 0, 2.8, 1, 20, 0.7],
  [115.6, -0.42, -0.06, 0.52, 0, 1.4, 0.7, 4, 1],
  [118, 0.34, -0.26, 0.56, 0, 1.4, 0.6, 2, 1],
  // In a blue sky, at night
  [120.4, -0.25, -0.16, 0.52, 0, 2.8, 0.9, 8, 1],
  [122.6, 0.45, -0.04, 0.48, 0.03, 0.7, 0.4, 0, 1],
  [124.6, -0.3, -0.24, 0.54, 0, 1.4, 0.8, 4, 1],
  [126.2, 0.1, -0.14, 0.5, 0.1, 1.4, 0.5, -8, 1],
  [127.7, 0.24, -0.3, 0.42, 0.15, 2.8, 0.6, 18, 0.4],
  // He shuts his wings, on the roof with the light
  [129.2, 0.54, -0.44, 0.3, 1.45, 0.6, 0.02, 0, 0],
  [131.6, 1.5, -1.3, 0.5, 1.5, 0.1, 0.02, 0, 0],
  [150, 0.1, -0.1, 0.34, 0, 2.8, 0.8, 10, 1],
  [153, -0.3, -0.26, 0.5, 0, 1.4, 0.7, 4, 1],
  // The guitar and the bass, alone: he can go wherever he wants
  [156, 0.35, -0.1, 0.52, 0, 2.8, 0.9, 8, 1],
  [158.6, -0.2, -0.26, 0.54, 0.03, 0.7, 0.4, 0, 1],
  [162, -0.5, -0.02, 0.5, 0, 2.8, 0.95, 14, 1],
  [165.5, 0.12, 0.06, 0.44, 0.85, 0.3, 0.04, -28, 1],
  [168, 0.5, -0.24, 0.52, 0, 2.8, 1, 22, 1],
  [172, -0.5, -0.06, 0.5, 0, 1.4, 0.7, 2, 1],
  [176, 0, 0.06, 0.42, 0.9, 0.2, 0.03, -30, 1],
  [179, 0.45, -0.26, 0.54, 0, 2.8, 1, 24, 1],
  [184, -0.3, -0.16, 0.5, 0, 1.4, 0.7, 6, 1],
  [190, 0.16, 0, 0.2, 0, 1.4, 0.7, 6, 1],
  [196, 0.04, 0.02, 0.06, 0, 1.4, 0.6, 4, 1],
  [202, 0, 0, 0.022, 0, 1.4, 0.4, 0, 1],
  [204.6, 0, 0, 0.018, 0, 1.4, 0.4, 0, 1],
  // Over the ice he comes from behind, and goes beside her
  [221, -0.7, -1.9, 0.5, 0, 1.4, 0.6, 4, 0.6],
  [228, -0.5, -0.5, 0.48, 0, 2.8, 0.8, 6, 0.6],
  [232, -0.62, -0.06, 0.46, 0, 0.7, 0.4, 0, 0.6],
  [236, -0.44, -0.24, 0.47, 0, 1.4, 0.6, 2, 0.6],
  [240.5, -0.64, 0.02, 0.46, 0, 0.7, 0.4, 0, 0.6],
  [245, -0.46, -0.1, 0.46, 0, 1.4, 0.6, 2, 0.6],
  [250, -0.4, 0.6, 0.46, 0, 2.8, 0.9, 6, 0.6],
  [255, -0.1, 1.9, 0.44, 0, 2.8, 0.9, 6, 0.6],
  [260, 0, 2.2, 0.44, 0, 1.4, 0.5, 0, 0.6],
]);

/** When he is on something: where, how high it is, which way he looks (to the left is more), and how much he belongs to it and not to the picture */
const TREES = [{ x: -1.4, y: 111.9, size: 8.9 }, { x: 10.6, y: 138.1, size: 9.2 }];
const TOP = 1.45;
export const PERCHES = TREES.map((tree, i) => ({ ...tree, top: tree.size * TOP, lands: [13.9, 15.95][i], leaves: [14.72, 16.65][i] }));
const [A, B] = PERCHES;
const FEET = curves([
  [12.5, A.x, A.y, A.top, 0, 0],
  [13.9, A.x, A.y, A.top, -0.1, 1],
  [14.65, A.x, A.y, A.top, -0.45, 1],
  [15.95, B.x, B.y, B.top, -0.3, 1],
  [16.6, B.x, B.y, B.top, 0.5, 1],
  [17.9, B.x - 3, B.y + 8, B.top, 0.3, 0],
  // Here, and until he goes, it is his beak
  [24.5, 8.2, 263.1, 0, -0.4, 0],
  [25.7, 8.2, 263.1, 0, -0.6, 1],
  [26.5, 8.2, 263.1, 0, -0.6, 1],
  [26.95, 8.65, 263.7, 0, -0.5, 1],
  [27.75, 8.65, 263.7, 0, -0.5, 1],
  [28.2, 9.2, 264.35, 0, -0.75, 1],
  [28.7, 9.2, 264.35, 0, -0.75, 1],
  [28.95, 9.4, 264.6, 0, -0.75, 1],
  [30.3, 9.3, 264.5, 0, -0.75, 1],
  [31, 9.3, 264.5, 0, 0.1, 1],
  [32.3, 9.3, 266, 0, 0.2, 0],
]);
/** A little jump, from one second to the other */
const hop = (t: number, from: number, to: number) => (t > from && t < to ? Math.sin(((t - from) / (to - from)) * Math.PI) : 0);
export function feetAt(t: number) {
  const [x, y, z, turn, weight] = FEET.map((curve) => curve(t));
  return { x, y, z, turn, weight, beak: t > 20, hop: hop(t, 26.45, 27) * 0.8 + hop(t, 27.7, 28.25) * 0.8 + hop(t, 30.35, 30.85) * 0.5 };
}
/** He has it in his beak; then he lets it go, and the water takes it */
export const TAKEN = 29.3;
export const DROPPED = 35.9;
export const WATER = { x: 29.4, y: 320 };
/** How much of his shadow has stayed with her: that is when she sees herself in him */
export const stays = (t: number) => (t < 42 ? ramp(34.3, 35.3, t) : 0);

/** The whole flight, in seconds of the song */
export const FROM = 0;
export const LAST = 257;

/** The pulse of the record, in beats per second: 85 in a minute, as measured for lib/guitar-sound.ts */
export const PULSE = 85 / 60;
/**
 * How many times the wings have beaten by then. They go at the pace of her guitar, and a little faster or slower
 * so that at the beginning of each line that she sings they are always going down.
 */
const STEP = 0.05;
const BEATS = [0];
{
  const marks = LYRIC_TIMINGS["black-crow"].map(([start]) => Math.round(start / STEP));
  const rate = (i: number) => CROW[4]((i + 0.5) * STEP) * STEP;
  let from = 0;
  for (const to of [...marks, 5300]) {
    let sum = 0;
    for (let i = from; i < to; i++) sum += rate(i);
    // A quarter of a turn is the wings at the top
    const goal = Math.max(1, Math.round(BEATS[from] + sum - 0.25) + 0.25 - BEATS[from]);
    const fit = sum > 1.5 ? goal / sum : 1;
    for (let i = from; i < to; i++) BEATS.push(BEATS[i] + rate(i) * fit);
    from = to;
  }
}

export interface View {
  x: number; y: number; tall: number; steep: number;
  /** Which way it is going, in radians: 0 is straight ahead, and more is to the right */
  heading: number;
  crow: Flyer;
}
export interface Flyer {
  across: number; up: number; size: number; fold: number; beat: number; depth: number; nose: number; high: number;
  /** How fast he goes to one side: he leans, turns and steers with his tail for it */
  side: number;
}

/** Nobody flies along a line: the air moves him a little, always in another way */
const air = (t: number) => [0.075 * Math.sin(t * 0.93) + 0.05 * Math.sin(t * 1.71 + 2) + 0.022 * Math.sin(t * 3.1 + 1), 0.05 * Math.sin(t * 0.77 + 1) + 0.035 * Math.sin(t * 1.47 + 4) + 0.014 * Math.sin(t * 2.7)];
/**
 * The crow at that second. `idle` is the time that he has been flying without the song going on:
 * the place doesn’t change, and he keeps himself in the air.
 */
export function flyerAt(t: number, idle = 0, calm = false): Flyer {
  const at = Math.min(BEATS.length - 2, Math.max(0, t / STEP));
  const i = Math.floor(at);
  const [across, up, size, fold, , depth, nose, high] = CROW.map((curve) => curve(t));
  // Far away, or with his wings shut, the air doesn’t move him
  const loose = ramp(1.1, 0.5, fold) * ramp(0.02, 0.3, size) * (calm ? 0.7 : 1);
  const beat = between(BEATS[i], BEATS[i + 1], at - i) + idle * PULSE;
  const moved = (d: number) => CROW[0](t + d) + air(t + d + idle)[0] * loose;
  const [dx, dy] = air(t + idle);
  // Each stroke lifts him
  const lifted = -Math.sin(beat * Math.PI * 2 + 0.6) * depth * 0.03 * Math.max(0, 1 - fold) * ramp(0.02, 0.3, size);
  return {
    across: across + dx * loose, up: up + dy * loose + lifted, size, fold, beat, depth, high, nose: ((nose + Math.cos(beat * Math.PI * 2) * depth * 3 * loose) * Math.PI) / 180,
    side: Math.max(-1.4, Math.min(1.4, (moved(0.16) - moved(-0.16)) / 0.32)) * ramp(1.2, 0.7, fold) * (calm ? 0.6 : 1),
  };
}

/** `calm` is for who has asked for less movement: in the second half, the falls are not so deep */
export function viewAt(t: number, calm = false, idle = 0): View {
  const [x, y, , steep] = CAMERA.map((curve) => curve(t));
  const soft = calm ? 0.6 * ramp(97, 99, t) * ramp(114, 112, t) : 0;
  const tall = soft ? between(TALL(t), [-1.2, -0.6, 0, 0.6, 1.2].reduce((sum, d) => sum + TALL(t + d) / 5, 0), soft) : TALL(t);
  const [dx, dy] = [CAMERA[0](t + 0.4) - CAMERA[0](t - 0.4), CAMERA[1](t + 0.4) - CAMERA[1](t - 0.4)];
  return {
    x, y, tall: Math.exp(tall), steep: (steep * Math.PI) / 180,
    heading: Math.atan2(dx, Math.max(6, Math.abs(dy))),
    crow: flyerAt(t, idle, calm),
  };
}

/* ───────── What she has to take, one after another: each one leaves when the one before has arrived ───────── */

/** second, x, y, how high */
const FERRY = curves([[36, 0, 470], [44, 0, 548], [49, 0, 596], [51.4, 0, 618.5], [53, 0, 629.4], [54.4, 0, 630], [80, 0, 630]]);
const CAR = curves([[53.05, 0, 651], [53.5, 1, 664], [54.1, 5, 686], [54.7, 2, 706], [55.3, -4, 726], [55.9, -3.4, 738], [80, -3.4, 738]]);
const PLANE = curves([[55.6, 7, 752, 0], [56.1, 7, 756, 0], [56.8, 5, 776, 5], [57.5, 2, 800, 11], [58.2, -6, 822, 3], [58.7, -11, 832, 0], [80, -11, 832.5, 0]]);
const TAXI = curves([[58.5, -1.6, 848], [59, -1.4, 855], [59.8, 1, 876], [60.7, 2, 896], [61.3, 3.4, 903], [80, 3.4, 903]]);
/** The front of the engine */
const TRAIN = curves([[60.4, 15, 938], [61.2, 15, 942], [62.6, 15, 965], [64.5, 15, 1010], [68, 15, 1120], [72, 15, 1290], [82, 15, 1700]]);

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

/* ───────── The night ───────── */

/** Four things that shine, each in a yard of its own, and where to look at them */
export const YARDS = { song: [-12, 1189.7], man: [-40, 1214.3], prize: [-12, 1238.9], drug: [-40, 1263.5] } as const;
/** A house where somebody is still up */
export const HOME = { x: -20, y: 1336 };

const [BLUE, DARK, LIT, WARM] = curves([
  // second, how blue, how dark, how many lamps, and how much they shine
  [72, 0, 0, 0, 1],
  [79, 0.5, 0.06, 0, 1],
  [85, 1, 0.3, 0.16, 1],
  [92, 1, 1, 0.3, 1],
  [96.3, 1, 1, 0.42, 1],
  // Illumination
  [97, 1, 1, 1.1, 1.7],
  // Corruption
  [97.9, 1, 1, 1.1, 0.35],
  [98.4, 1, 1, 1.1, 0.8],
  [98.8, 1, 1, 1.1, 0.5],
  [99.6, 1, 1, 1.1, 1],
  [121, 1, 1, 1.1, 1],
  [131, 1, 0.72, 1.1, 0.8],
]);
export const hourAt = (t: number) => ({ blue: BLUE(t), dark: DARK(t), lit: LIT(t), warm: WARM(t) });

/* ───────── The bathroom: x to the right, z up, and how much of the wall fits in the height of the picture ───────── */

const ROOM = curves([
  [129, -3.2, 0.8, 14.6], [132.7, -3.8, 1.2, 13.4], [136.3, -4.6, 1.9, 10.8], [141.2, -4.4, 2.2, 9.6], [143.8, 0.6, 2.4, 14], [146.4, 5.4, 2.8, 12], [148.4, 7.4, 3.6, 7.6], [150.2, 7.7, 4.4, 4], [152, 7.7, 4.6, 2.4],
]);
export const roomAt = (t: number) => { const [x, z, tall] = ROOM.map((curve) => curve(t)); return { x, z, tall }; };
/** The crow that comes out of the mirror: where it is, how big, how folded, and which way it goes */
const SOUL = curves([
  [143.9, -4.3, 5, -1.6, 4.2, 1.1, 0, -0.1, 1],
  [144.9, -3.9, 1.5, 0.6, 5.4, 0.5, 0.2, -0.3, 1],
  [145.7, -1.2, -3.4, 2.6, 6.2, 0, 0.75, -0.2, 0.7],
  [146.8, 4.2, -3, 3.8, 6, 0, 0.85, 0.3, 0.45],
  [147.8, 7.8, -0.2, 4.2, 5, 0.4, 0.35, 0.85, 0.42],
  [149, 8.5, 7, 4.5, 4.9, 0, 0.1, 0.9, 0.6],
  [150, 8.2, 14.5, 3.7, 4.9, 0, 0, 0.9, 0.6],
  [151, 7.9, 22, 2.9, 7, 0, 0, 0.9, 0.6],
]);
export const soulAt = (t: number) => { const [x, y, z, size, fold, right, ahead, up] = SOUL.map((curve) => curve(t)); return { at: [x, y, z], size, fold, way: [right, ahead, up], beat: (t - 144) * 2.6, seen: ramp(143.9, 144.7, t) }; };
/** How much of her is left in the mirror, and how far she has moved to one side */
export const herAt = (t: number) => ({ left: 1 - 0.75 * ramp(144, 145.2, t), aside: -3 * ramp(131, 141, t) - 6 * ramp(141.5, 145, t) });

/* ───────── The open sky ───────── */

const SPEED = 36;
/** Each time that she sings “in a blue sky” there is one, at another hour. The last one is his, and is the longest. */
const SKIES = [
  // second, which way, how far down it looks, and how high
  { from: 36, hours: [0.25, 0, 0], way: [[37, 0, -4, 70], [39, 0.08, -5, 78], [41.5, 0.55, -3, 86], [43.6, -0.1, 2, 88], [45.4, 0, 12, 78], [47, 0, 20, 64]] },
  { from: 77, hours: [0, 1, 0], way: [[77, -0.25, -4, 80], [80, -0.15, -7, 88], [83, 0.5, -5, 94], [86, -0.1, 3, 92], [89, -0.1, 15, 78]] },
  { from: 118, hours: [0, 0, 1], way: [[118, 0.15, 2, 90], [121, 0.1, -9, 96], [123.4, -0.5, -9, 100], [125.4, 0, 6, 88], [128, 0.1, 18, 70]] },
  { from: 147, hours: [1, 0, 0], way: [
    [148, 0, -7, 64], [151, 0, -5, 72], [155, 0.35, 7, 84], [159, -0.2, 11, 88], [163.5, 0.6, 2, 92], [167, 0.34, 19, 54], [170, 0.1, -7, 84], [174, -0.7, 6, 98], [178, -0.2, 20, 46], [181, 0.4, -5, 74], [184.5, 0.3, -9, 88], [190, 0.2, -27, 104], [202, 0.2, -32, 130], [206, 0.2, -32, 132],
  ] },
].map(({ from, hours, way }, n) => {
  const lines = curves(way);
  // Each one begins in another place, and so the clouds aren’t the same
  const gone = [[n * 317, n * 173]];
  for (let i = 0; i < 1200; i++) { const h = lines[0](from + (i + 0.5) * STEP); gone.push([gone[i][0] + Math.sin(h) * SPEED * STEP, gone[i][1] + Math.cos(h) * SPEED * STEP]); }
  return { from, hours, lines, gone };
});
export function skyAt(t: number) {
  const { from, hours, lines, gone } = SKIES.findLast((sky) => t >= sky.from) ?? SKIES[0];
  const at = Math.min(gone.length - 2, Math.max(0, (t - from) / STEP));
  const i = Math.floor(at);
  const [heading, down, high] = lines.map((curve) => curve(t));
  return {
    x: between(gone[i][0], gone[i + 1][0], at - i), y: between(gone[i][1], gone[i + 1][1], at - i), high, heading, down: (down * Math.PI) / 180,
    /** It leans when it turns */
    bank: (lines[0](t + 0.5) - lines[0](t - 0.5)) * 2.2,
    dawn: from > 140 ? 1 - ramp(150, 161, t) : hours[0], dusk: hours[1], night: hours[2],
  };
}

/* ───────── The lake ───────── */

const SKATER = curves([[195, 0, -14], [203, 0, 0], [210, 5, 14], [218, -4, 31], [226, 3, 50], [234, -1, 68], [242, 3, 86], [250, -2, 105], [260, 2, 130]]);
export const skaterAt = placeOf(SKATER, 0);
/** How far her cape is open */
export const capeAt = (t: number) => ramp(222, 231, t);
const LAKE = curves([
  // second, where she is in the picture (across and up, from its middle), its height, degrees
  [200, 0, 0, 176, 84], [205, 0, 0, 165, 82], [213, 0.06, -0.02, 62, 74], [221, 0.2, 0, 27, 68], [228, 0.46, 0.02, 17.5, 65], [245, 0.46, 0.04, 17, 65], [251, 0.2, 0, 30, 63], [260, 0, 0, 66, 60],
]);
export const lakeAt = (t: number) => { const [across, up, tall, steep] = LAKE.map((curve) => curve(t)); return { across, up, tall, steep: (steep * Math.PI) / 180 }; };

/* ───────── One scene after another ───────── */

export type Scene = "coast" | "room" | "sky" | "lake";
/** When one scene gives way to the next */
const PASS: [number, number, Scene][] = [
  [37.3, 38.5, "sky"], [45, 46.4, "coast"], [78.2, 79.6, "sky"], [86.8, 88.4, "coast"], [119.4, 120.8, "sky"], [125.2, 126.6, "coast"],
  [130.1, 131.3, "room"], [149.3, 150.7, "sky"], [202.6, 204.8, "lake"],
];
/** The scene of that second and, while they change, the next one and how far it has come */
export function sceneAt(t: number): { now: Scene; next?: Scene; gone: number } {
  let now: Scene = "coast";
  for (const [from, to, next] of PASS) {
    if (t <= from) break;
    if (t < to) return { now, next, gone: (t - from) / (to - from) };
    now = next;
  }
  return { now, gone: 0 };
}
