/**
 * What she sees, second by second of the song: down Beale Street, into the room of Furry Lewis, and back to the street.
 * `s` is how far down the street, in metres from the corner of Fourth. `x` is across it: the middle is 0 and the houses begin at 8, on both sides.
 */

export const LEAVES = 17;
export const ARRIVES = 116.5;
/** She is in his room between these seconds */
export const ENTERS = 54.14;
export const COMES_OUT = 78.6;
/** The first line about the pawnshops */
export const PAWNSHOPS = 81.56;

export const ramp = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** A smooth curve through some points, that never goes past them */
function through(points: [number, number][]) {
  const slope = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangent = points.map((_, i) => {
    const [a, b] = [slope[i - 1], slope[i]];
    return a === undefined || b === undefined || a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (x: number) => {
    const last = points.length - 1;
    if (x <= points[0][0]) return points[0][1];
    if (x >= points[last][0]) return points[last][1];
    const i = points.findIndex(([to]) => to >= x) - 1;
    const h = points[i + 1][0] - points[i][0];
    const t = (x - points[i][0]) / h;
    return (1 + 2 * t) * (1 - t) ** 2 * points[i][1] + t * (1 - t) ** 2 * h * tangent[i]
      + t * t * (3 - 2 * t) * points[i + 1][1] - t * t * (1 - t) * h * tangent[i + 1];
  };
}

/** Second of the song · where she is: x, s, height of the eyes · what she looks at: x, height, s · how much fits, in degrees */
const STEPS: [number, [number, number, number], [number, number, number], number][] = [
  // Old Beale Street is coming down
  [17, [1, -4, 1.65], [0, 2.9, 40], 50],
  [21, [0.6, -1.4, 1.65], [0, 2.9, 36], 50],
  // Sweeties' Snack Bar
  [23.9, [-0.6, 0.4, 1.65], [8, 2.9, 10], 47],
  [25.3, [-0.4, 1.1, 1.65], [8, 2.9, 10.4], 46],
  // Egles the Tailor, and the Shine Boy
  [28.3, [0.8, 2.6, 1.65], [-8, 2.3, 8], 45],
  [30.4, [1, 5.4, 1.65], [-8, 1.7, 14], 45],
  // What isn't there any more
  [33.4, [0.6, 10.8, 1.65], [-12.6, 3.7, 30], 49],
  [35.2, [0.8, 14.2, 1.65], [-10.6, 3.7, 30], 49],
  // Handy, in his little park
  [38.6, [2.6, 20.4, 1.65], [14.5, 3.2, 34], 45],
  [42.7, [5.2, 27, 1.65], [14.5, 3.2, 34.6], 42],
  [46.6, [6.4, 31, 1.65], [13.8, 3.3, 38.6], 47],
  [49.4, [6, 35.4, 1.65], [12.2, 3.6, 44], 47],
  // The heels, on the cement in front of the door
  [51.9, [5.2, 40.6, 1.65], [6.3, 0.3, 45.4], 45],
  [53.7, [4.6, 44.6, 1.65], [8, 1.5, 49], 46],
  // In
  [55.3, [5.4, 48.2, 1.6], [9.2, 1.35, 49], 48],
  [57.2, [8.25, 49, 1.5], [11.1, 1.12, 48.85], 50],
  // His dentures and his leg
  [59.4, [9.35, 48.3, 1.12], [10.22, 0.6, 47.86], 38],
  [60.5, [9.4, 48.25, 1.1], [10.22, 0.6, 47.86], 38],
  [62.3, [9.7, 47.9, 1.15], [11.9, 0.55, 46.5], 38],
  // Ginny
  [64.6, [8.75, 49, 1.42], [10.7, 0.98, 50.7], 47],
  [67.8, [8.6, 48.95, 1.45], [10.9, 1.1, 50.6], 47],
  [70.4, [8.4, 48.7, 1.45], [12, 1.4, 50.3], 48],
  // The two of them, and out backwards
  [73.6, [8.15, 49, 1.5], [11.1, 1.15, 49], 53],
  [76.6, [7.3, 49, 1.55], [11.1, 1.2, 49], 50],
  [79.2, [4.2, 49.2, 1.62], [8.2, 1.8, 50.6], 48],
  // The pawnshops
  [82, [1.4, 50.2, 1.65], [0, 2.6, 66], 51],
  [85.7, [0.2, 51.4, 1.65], [-8, 4.9, 59], 48],
  [88.6, [-1.4, 53, 1.65], [-8, 1.95, 56.4], 44],
  [90.4, [-1.2, 54, 1.65], [-8, 2.1, 57.4], 45],
  [94, [0, 57, 1.65], [0.4, 3.2, 80], 51],
  [98, [1.6, 60, 1.65], [6, 2.6, 72], 49],
  [101.4, [3, 61.6, 1.65], [8, 1.8, 63.9], 42],
  [105.6, [3, 61, 1.65], [8, 1.75, 61.3], 42],
  [109.4, [2.8, 60.4, 1.65], [8, 1.85, 59.6], 43],
  // On, towards the two cinemas
  [113.6, [1, 61.6, 1.65], [1.4, 3.4, 82], 51],
  [116.5, [0.4, 63.4, 1.65], [0.6, 3.4, 84], 51],
];

const track = (of: (step: (typeof STEPS)[number]) => number) => through(STEPS.map((step) => [step[0], of(step)]));
const across = track(([, at]) => at[0]);
const along = track(([, at]) => at[1]);
const eyes = track(([, at]) => at[2]);
const turned = track(([, at, look]) => Math.atan2(look[0] - at[0], look[2] - at[1]));
const raised = track(([, at, look]) => Math.atan2(look[1] - at[2], Math.hypot(look[0] - at[0], look[2] - at[1])));
const field = track((step) => step[3]);

export interface View {
  /** In metres: across the street, down the street, and the height of the eyes */
  x: number;
  s: number;
  y: number;
  /** Where she looks, in radians: 0 is down the street, and to the right is more */
  turn: number;
  up: number;
  /** Height of the picture, in degrees */
  field: number;
  /** How open his door is, from 0 to 1 */
  door: number;
}

export const viewAt = (second: number): View => ({
  x: across(second),
  s: along(second),
  y: eyes(second),
  turn: turned(second),
  up: raised(second),
  field: field(second),
  door: ramp(52.8, 55.2, second) * (1 - ramp(76.8, 79.4, second)),
});

/** For those who have asked for less movement: she goes through the same places, but her head turns more slowly */
export function calmViewAt(second: number): View {
  const around = [-1.2, -0.6, 0, 0.6, 1.2].map((late) => viewAt(second + late));
  const mean = (of: (view: View) => number) => around.reduce((sum, view) => sum + of(view), 0) / around.length;
  return { ...viewAt(second), turn: mean((view) => view.turn), up: mean((view) => view.up), field: mean((view) => view.field) };
}
