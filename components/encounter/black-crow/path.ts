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
  [72, 0, 1080, 116, 60],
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
  [78, 0.05, -0.36, 0.58, 0, 1, 0.4, 2],
  [86, -0.05, -0.38, 0.56, 0.05, 0.6, 0.2, 0],
  [95, 0, -0.38, 0.54, 0, 1, 0.4, 0],
  [98.7, 0, -0.32, 0.54, 0, 2.4, 0.9, 10],
  [99.5, 0, -0.16, 0.48, 0.9, 0.2, 0.02, -34],
  [100.1, 0.03, -0.2, 0.5, 0.5, 2, 0.3, -8],
  [100.6, 0, -0.12, 0.45, 1, 0.2, 0.02, -36],
  [101.6, -0.05, -0.16, 0.42, 1, 0.2, 0.02, -36],
  [102.4, -0.72, -0.5, 0.46, 0.08, 3.6, 0.6, 26],
  [103.3, -0.72, -0.5, 0.46, 0, 3.2, 0.8, 16],
  [104.4, -0.1, -0.24, 0.46, 0.5, 0.8, 0.2, -18],
  [105.4, 0.8, -0.5, 0.46, 0.08, 3.6, 0.6, 26],
  [106.2, 0.8, -0.5, 0.46, 0, 3.2, 0.8, 16],
  [107.2, 0.1, -0.24, 0.46, 0.5, 0.8, 0.2, -18],
  [108.1, -0.8, -0.44, 0.46, 0.08, 3.6, 0.6, 26],
  [108.9, -0.8, -0.44, 0.46, 0, 3.2, 0.8, 16],
  [109.9, -0.1, -0.24, 0.46, 0.5, 0.8, 0.2, -18],
  [110.8, 0.84, -0.56, 0.44, 0.08, 3.6, 0.6, 26],
  [111.9, 0.84, -0.56, 0.44, 0, 3.2, 0.9, 16],
  [113.6, 0.2, -0.34, 0.52, 0, 3.2, 1, 20],
  [118, 0, -0.36, 0.58, 0, 1.1, 0.45, 4],
  [124, 0.04, -0.34, 0.54, 0.05, 0.6, 0.2, -2],
  [127.6, 0.24, -0.3, 0.42, 0.2, 3, 0.6, 16],
  // He shuts his wings, on the roof with the light
  [129.2, 0.54, -0.44, 0.3, 1.45, 0.6, 0.02, 0],
  [131.6, 1.5, -1.3, 0.5, 1.5, 0.1, 0.02, 0],
  [150, 0.1, -0.1, 0.34, 0, 2.2, 0.8, 10],
  [154, 0, -0.26, 0.5, 0, 1.2, 0.5, 4],
  // The guitar and the bass, alone: he can go wherever he wants
  [158, 0.1, -0.22, 0.52, 0.04, 0.7, 0.2, 0],
  [162, -0.16, -0.2, 0.5, 0, 2.4, 0.9, 12],
  [165.5, 0.12, -0.1, 0.44, 0.85, 0.3, 0.04, -28],
  [168, 0.2, -0.24, 0.52, 0, 3, 1, 22],
  [172, -0.24, -0.16, 0.5, 0, 1, 0.4, 2],
  [176, 0, -0.08, 0.42, 0.9, 0.2, 0.03, -30],
  [179, 0.2, -0.26, 0.54, 0, 3.2, 1, 24],
  [184, 0, -0.24, 0.5, 0, 1.2, 0.5, 6],
  [190, 0.1, -0.06, 0.2, 0, 1.4, 0.6, 6],
  [196, 0.04, 0.02, 0.06, 0, 1.4, 0.6, 4],
  [202, 0, 0, 0.022, 0, 1, 0.4, 0],
  [204.6, 0, 0, 0.018, 0, 1, 0.4, 0],
  // Over the ice he comes from behind, and goes beside her
  [221, -0.7, -1.9, 0.5, 0, 1.4, 0.6, 4],
  [228, -0.5, -0.5, 0.48, 0, 1.6, 0.6, 2],
  [233, -0.46, -0.12, 0.46, 0, 0.5, 0.16, 0],
  [245, -0.46, -0.02, 0.46, 0, 0.5, 0.16, 0],
  [250, -0.4, 0.6, 0.46, 0, 2, 0.8, 4],
  [255, -0.1, 1.9, 0.44, 0, 2.4, 0.9, 6],
  [260, 0, 2.2, 0.44, 0, 1, 0.5, 0],
]);

/** The whole flight, in seconds of the song */
export const FROM = 0;
export const LAST = 257;

/** How many times the wings have beaten by then, so that they keep the time of the song too */
const STEP = 0.05;
const BEATS = [0];
for (let i = 0; i < 5300; i++) BEATS.push(BEATS[i] + CROW[4]((i + 0.5) * STEP) * STEP);

export interface View {
  x: number; y: number; tall: number; steep: number;
  /** Which way it is going, in radians: 0 is straight ahead, and more is to the right */
  heading: number;
  crow: { across: number; up: number; size: number; fold: number; beat: number; depth: number; nose: number };
}

/** `calm` is for who has asked for less movement: in the second half, the falls are not so deep */
export function viewAt(t: number, calm = false): View {
  const [x, y, , steep] = CAMERA.map((curve) => curve(t));
  const soft = calm ? 0.6 * ramp(97, 99, t) * ramp(114, 112, t) : 0;
  const tall = soft ? between(TALL(t), [-1.2, -0.6, 0, 0.6, 1.2].reduce((sum, d) => sum + TALL(t + d) / 5, 0), soft) : TALL(t);
  const [dx, dy] = [CAMERA[0](t + 0.4) - CAMERA[0](t - 0.4), CAMERA[1](t + 0.4) - CAMERA[1](t - 0.4)];
  const at = Math.min(BEATS.length - 2, Math.max(0, t / STEP));
  const i = Math.floor(at);
  const [across, up, size, fold, , depth, nose] = CROW.map((curve) => curve(t));
  return {
    x, y, tall: Math.exp(tall), steep: (steep * Math.PI) / 180,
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

const SKY = curves([
  // second, which way, how far down it looks, and how high
  [148, 0, -7, 64], [151, 0, -5, 72], [155, 0.28, 7, 84], [160, -0.1, 11, 88], [164, 0.5, 2, 92], [167, 0.34, 19, 54], [170, 0.1, -7, 84], [174, -0.6, 6, 98], [178, -0.2, 20, 46], [181, 0.35, -5, 74], [184.5, 0.3, -9, 88], [190, 0.2, -27, 104], [202, 0.2, -32, 130], [206, 0.2, -32, 132],
]);
const SPEED = 36;
const TRAVEL = [[0, 0]];
for (let i = 0; i < 1200; i++) { const h = SKY[0](147 + (i + 0.5) * STEP); TRAVEL.push([TRAVEL[i][0] + Math.sin(h) * SPEED * STEP, TRAVEL[i][1] + Math.cos(h) * SPEED * STEP]); }
export function skyAt(t: number) {
  const at = Math.min(TRAVEL.length - 2, Math.max(0, (t - 147) / STEP));
  const i = Math.floor(at);
  const [heading, down, high] = SKY.map((curve) => curve(t));
  return {
    x: between(TRAVEL[i][0], TRAVEL[i + 1][0], at - i), y: between(TRAVEL[i][1], TRAVEL[i + 1][1], at - i), high, heading, down: (down * Math.PI) / 180,
    /** It leans when it turns */
    bank: (SKY[0](t + 0.5) - SKY[0](t - 0.5)) * 2.2, dawn: 1 - ramp(150, 161, t),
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
const PASS: [number, number, Scene][] = [[130.1, 131.3, "room"], [149.3, 150.7, "sky"], [202.6, 204.8, "lake"]];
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
