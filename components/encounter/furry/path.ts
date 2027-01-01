/**
 * What she sees, second by second of the song: down Beale Street, into the room of Furry Lewis, and back to the street.
 * `s` is how far down the street, in metres from the corner of Fourth. `x` is across it: the middle is 0 and the houses begin at 8, on both sides.
 */

export const LEAVES = 17;
export const ARRIVES = 303;
/** From here on, the last scene is seen from his bed */
export const HIS_SIDE = 285.5;
/** The first line about the pawnshops */
export const PAWNSHOPS = 81.56;
/**
 * The four times that she sings his name: where the door is, in metres down the street, and the seconds when she is inside.
 * It is always the same door, in another wall: the song goes back to him, and so the street brings him again.
 */
export const DOORS = [
  { s: 49, in: 54.14, out: 78.6 },
  { s: 71, in: 116.57, out: 144.2 },
  { s: 102, in: 183.1, out: 206 },
  { s: 142, in: 269.6, out: 999 },
];
/** When the people come out of the bricks, and when they have gone */
export const NIGHT = { falls: 226, full: 236.4, ends: 245.6, gone: 250.5 };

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
  [111.4, [2.9, 62, 1.65], [8, 1.8, 63.4], 44],
  // The door again, a little further on
  [114, [3.2, 65, 1.65], [7.4, 1.9, 71.4], 48],
  [116, [5.5, 69.4, 1.62], [9.2, 1.35, 71], 47],
  [118.2, [8.25, 71, 1.5], [11.1, 1.12, 70.85], 49],
  // Smoke and drink, on his quilt
  [121, [9.1, 71.3, 1.34], [10.95, 0.88, 71], 44],
  [125.8, [9.3, 71.2, 1.3], [10.95, 0.9, 70.9], 43],
  // The muttering, and the one song: nearer and nearer to his hands
  [128.4, [9, 71.1, 1.4], [11.1, 1.1, 70.7], 43],
  [131.5, [9.3, 70.9, 1.34], [11.1, 1.12, 70.46], 38],
  [137, [9.7, 70.7, 1.28], [11.1, 1.12, 70.42], 33],
  [140, [9.1, 70.9, 1.4], [11.1, 1.12, 70.6], 42],
  [143, [7.3, 71, 1.55], [11.1, 1.2, 71], 50],
  [145.4, [4.3, 71.4, 1.62], [8.2, 1.8, 72.8], 49],
  // The New Daisy, with its lights on, and the old one in front of it
  [148.9, [-0.6, 75.4, 1.65], [8, 3.6, 81.6], 49],
  [151, [-1.6, 78.4, 1.65], [8, 3.7, 82], 49],
  [155, [1.8, 80, 1.65], [-8, 4, 82.2], 51],
  // The wrecker behind her roof, and then her name
  [158.8, [3.2, 82.4, 1.65], [-12, 7.4, 91.4], 54],
  [162.4, [2.2, 81.4, 1.65], [-8, 6, 82], 40],
  [165.4, [1.8, 81.6, 1.65], [-8, 5.8, 82], 36],
  // Diamond boys and satin dolls, for a moment
  [168.6, [1.6, 82, 1.65], [-6.4, 2.1, 84], 46],
  [173.4, [1.8, 84, 1.65], [-6.4, 2, 86], 46],
  // To parking lots and shopping malls
  [177, [1.8, 88.4, 1.65], [-12, 2.9, 96], 50],
  [179.4, [2, 92.6, 1.65], [-9, 2.9, 101], 50],
  // The third time
  [181.6, [3.6, 96.4, 1.65], [7.6, 1.8, 102.4], 48],
  [183.4, [5.8, 100.6, 1.6], [9.4, 1.35, 102], 47],
  [185.4, [8.25, 102, 1.5], [11.1, 1.12, 101.85], 49],
  [188, [9.1, 102.3, 1.36], [11.05, 1.12, 101.72], 42],
  [192.4, [9.25, 102.35, 1.34], [11.05, 1.12, 101.72], 40],
  // Everybody laughs
  [194.6, [8.8, 101.5, 1.45], [11.5, 1.2, 103.5], 43],
  [196.6, [8.8, 101.4, 1.45], [11.5, 1.2, 103.5], 42],
  // But it's true
  [198.6, [9, 102.1, 1.4], [11.05, 1.05, 101.9], 44],
  [201.4, [9.2, 102.4, 1.32], [10.95, 0.85, 102.2], 40],
  [204, [7.6, 102, 1.52], [11.1, 1.1, 102], 49],
  [207, [4, 102.6, 1.62], [7.4, 2, 105.4], 49],
  // W. C. Handy, this time on paper
  [211.4, [0.4, 107.6, 1.65], [-8, 2.1, 111.4], 46],
  [215, [-2.6, 110.4, 1.65], [-8, 1.9, 111.8], 41],
  [221.6, [-2.9, 111, 1.65], [-8, 1.9, 112], 41],
  // Up and down the street, and then they come
  [225.4, [-0.8, 112, 1.65], [0, 3.6, 140], 52],
  [230, [-0.2, 113.4, 1.65], [0, 3.4, 142], 53],
  [235, [-0.2, 115.8, 1.65], [0.4, 2.5, 140], 50],
  [238, [-0.5, 118.4, 1.65], [0.9, 1.95, 130], 46],
  [241.2, [-0.5, 120.6, 1.65], [1.2, 1.85, 133], 46],
  [244, [0.2, 124.6, 1.65], [-0.8, 1.8, 138], 47],
  [246.4, [1.4, 129.6, 1.65], [-0.6, 2, 141], 50],
  // The door, from the outside
  [250, [3.2, 136, 1.65], [8.6, 1.5, 142], 46],
  [252.4, [4.5, 142.4, 1.62], [11, 1.16, 141.4], 36],
  [255.2, [4.8, 142.8, 1.6], [11, 1.14, 141.35], 32],
  // The little houses, and what is shining in front of them
  [258.7, [4.2, 142.4, 1.65], [1, 2.3, 156], 48],
  [261.2, [3.3, 142, 1.6], [-4.4, 1.25, 145], 48],
  [263.4, [2.9, 142, 1.5], [-4.4, 1.1, 145], 46],
  [268.8, [4.5, 141.8, 1.6], [8.6, 1.4, 142.1], 46],
  // From her chair
  [272.2, [8.2, 142, 1.48], [11.1, 1.12, 141.9], 49],
  // The harmonica: nearer and nearer
  [276.4, [8.9, 142.15, 1.36], [11.1, 1.06, 141.7], 44],
  [283.4, [9.35, 141.9, 1.32], [11.1, 1.12, 141.5], 36],
  [303, [9.36, 141.9, 1.32], [11.1, 1.12, 141.5], 36],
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
  /** How open his door is, from 0 to 1, and which of the four it is */
  door: number;
  visit: number;
  /** How much of the Saturday night is there, from 0 to 1 */
  night: number;
  /** The two who are seen for a moment at the door of the old Daisy */
  glimpse: number;
  /** While he plays the song that she could feel, the rest of the room is darker */
  hush: number;
}

/** The door that is nearest in the song */
const visitAt = (second: number) => (second < 97 ? 0 : second < 163 ? 1 : second < 228 ? 2 : 3);
const doorAt = (second: number) => {
  const visit = visitAt(second);
  const { in: enters, out } = DOORS[visit];
  // The last time, it is open before she goes in
  return ramp(visit === 3 ? 249.4 : enters - 1.4, visit === 3 ? 252 : enters + 1, second) * (1 - ramp(out - 1.8, out + 0.8, second));
};

export const viewAt = (second: number): View => ({
  x: across(second),
  s: along(second),
  y: eyes(second),
  turn: turned(second),
  up: raised(second),
  field: field(second),
  door: doorAt(second),
  visit: visitAt(second),
  night: ramp(NIGHT.falls, NIGHT.full, second) * (1 - ramp(NIGHT.ends, NIGHT.gone, second)),
  glimpse: ramp(166, 169, second) * (1 - ramp(173, 176.6, second)),
  hush: ramp(130.4, 134, second) * (1 - ramp(138.6, 142.6, second)),
});

/** For those who have asked for less movement: she goes through the same places, but her head turns more slowly */
export function calmViewAt(second: number): View {
  const around = [-1.2, -0.6, 0, 0.6, 1.2].map((late) => viewAt(second + late));
  const mean = (of: (view: View) => number) => around.reduce((sum, view) => sum + of(view), 0) / around.length;
  return { ...viewAt(second), turn: mean((view) => view.turn), up: mean((view) => view.up), field: mean((view) => view.field) };
}
