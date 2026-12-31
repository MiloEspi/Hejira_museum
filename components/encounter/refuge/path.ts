/**
 * One take, from the calendar on the wall to the Moon.
 * `away` goes from 0 to 1. Every step multiplies the distance by the same number,
 * and that is why the camera seems to go always at the same speed.
 */

/** Metres from the calendar, and from the station when the Moon comes in */
export const NEAREST = 0.75;
export const FARTHEST = 3.78e8;
const EARTH = 6371008;
const REACH = Math.log(FARTHEST / NEAREST);

export const distanceOf = (away: number) => NEAREST * Math.exp(REACH * away);
export const awayOf = (metres: number) => Math.log(metres / NEAREST) / REACH;

/** The seconds of the last verse in which the camera goes up. It starts and it stops softly. */
export const LEAVES = 286;
export const ARRIVES = 331;
const START = 1.5;
const STOP = 5;
const LONG = ARRIVES - LEAVES;
const STEADY = LONG - (START + STOP) / 2;

/** How far away it is at that second of the song */
export function awayAt(seconds: number) {
  const t = Math.min(LONG, Math.max(0, seconds - LEAVES));
  const left = LONG - t;
  const gone = t < START ? (t * t) / (2 * START) : left < STOP ? STEADY - (left * left) / (2 * STOP) : t - START / 2;
  return gone / STEADY;
}
/** The other way round: at what second the song is there */
export function secondOf(away: number) {
  const gone = Math.min(1, Math.max(0, away)) * STEADY;
  if (gone < START / 2) return LEAVES + Math.sqrt(2 * START * gone);
  if (gone > STEADY - STOP / 2) return ARRIVES - Math.sqrt(2 * STOP * (STEADY - gone));
  return LEAVES + gone + START / 2;
}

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

/* All of them go by the logarithm of the distance: 2 is a hundred metres, 6 is a thousand kilometres */
/** From straight ahead to straight down, in degrees */
const steep = through([[-0.2, 0], [0.62, 0.6], [1, 7], [1.5, 19], [2, 29], [3, 34], [4.2, 36], [5, 40], [6, 53], [6.8, 76], [7.35, 90]]);
/** How much higher than the station it looks, so that there is some horizon */
const raised = through([[0.7, 0], [1.6, 5], [2.4, 9], [4.8, 9], [6, 5], [7, 0]]);
/** What it looks at: from the calendar on the wall to the ground in front of the door */
const height = through([[-0.1, 1.71], [0.35, 1.58], [0.9, 1.5], [1.9, 0]]);
const inside = through([[0.3, 5.66], [0.9, 5.4], [2, 0]]);

export interface View {
  /** In metres */
  distance: number;
  /** From the station, in metres: north and up. It never leaves its line, so there is no east. */
  north: number;
  up: number;
  /** How far down it looks, in radians */
  down: number;
  /** Height of the picture, in radians */
  field: number;
  /** Half the height of the Moon that can be seen, from 0 to 1 */
  moon: number;
}

export function viewFrom(away: number): View {
  const distance = distanceOf(away);
  const u = Math.log10(distance);
  const angle = (steep(u) * Math.PI) / 180;
  // From far away it is seen with a long lens, as the astronauts carried: with the bare eye, from the Moon, the Earth is very small
  const seen = Math.asin(EARTH / (EARTH + distance));
  const natural = seen / (Math.PI / 8);
  const size = (natural ** 5 + 0.47 ** 5) ** 0.2;
  return {
    distance,
    north: inside(u) - distance * Math.cos(angle),
    up: height(u) + distance * Math.sin(angle),
    down: angle - (raised(u) * Math.PI) / 180,
    field: (2 * seen) / size,
    moon: ramp(7.7, Math.log10(FARTHEST) + 0.05, u),
  };
}
