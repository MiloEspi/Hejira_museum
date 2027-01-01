import { BEGINS, ENDS, LETTER_THREAD, MAP, PLACES, WHOLE } from "./places";

/** What the window on the map shows, in units of the picture: its centre, and what has to fit in it */
export type View = [x: number, y: number, width: number, height: number];
/** Where the lace begins and ends, along the thread */
export type Sewn = [from: number, to: number];
export interface Pose { view: View; sewn: Sewn }

export const ALL_OF_IT: View = [MAP.width / 2, MAP.height / 2, MAP.width, MAP.height];

/** However small the drawing of a place is, something is seen around it */
const AROUND = 470;

const around = (left: number, top: number, right: number, bottom: number, more: number): View =>
  [(left + right) / 2, (top + bottom) / 2, Math.max(AROUND, right - left + more), Math.max(AROUND, bottom - top + more)];

const CORNERS = PLACES.map(({ box: [left, top, width, height], number: [x, y] }) =>
  [Math.min(left, x - 24), Math.min(top, y - 24), Math.max(left + width, x + 24), Math.max(top + height, y + 24)] as const);

/** Each place from close by */
export const CLOSE = CORNERS.map(([left, top, right, bottom]) => around(left, top, right, bottom, 90));

/** Two places at once, with the thread that joins them if one comes after the other */
export function both(a: number, b: number): View {
  const seen = [CORNERS[a], CORNERS[b]].flatMap(([left, top, right, bottom]) => [[left, top], [right, bottom]]);
  if (Math.abs(a - b) === 1) {
    const [from, to] = [LETTER_THREAD.lengthTo(a), LETTER_THREAD.lengthTo(b)];
    for (let i = 1; i < 12; i++) {
      const { x, y } = LETTER_THREAD.pointAt(from + ((to - from) * i) / 12);
      seen.push([x, y]);
    }
  }
  const [xs, ys] = [seen.map(([x]) => x), seen.map(([, y]) => y)];
  return around(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 70);
}

const mix = (a: number, b: number, part: number) => a + (b - a) * part;
const smooth = (value: number) => { const t = Math.min(1, Math.max(0, value)); return t * t * (3 - 2 * t); };
export const between = (a: View, b: View, part: number): View =>
  [mix(a[0], b[0], part), mix(a[1], b[1], part), a[2] * (b[2] / a[2]) ** part, a[3] * (b[3] / a[3]) ** part];

/** From one place to another, `part` of the way: it steps back until both are seen, the thread is sewn, and it comes closer again */
export function onTheWay(from: Pose, middle: View, to: Pose, part: number): Pose {
  const thread = smooth((part - 0.2) / 0.55);
  return {
    view: part < 0.5 ? between(from.view, middle, smooth(part / 0.35)) : between(middle, to.view, smooth((part - 0.68) / 0.32)),
    sewn: [mix(from.sewn[0], to.sewn[0], thread), mix(from.sewn[1], to.sewn[1], thread)],
  };
}

/** A part of what separates one pose from another */
export const nearer = (from: Pose, to: Pose, part: number): Pose => ({
  view: between(from.view, to.view, part),
  sewn: [mix(from.sewn[0], to.sewn[0], part), mix(from.sewn[1], to.sewn[1], part)],
});

/** The trip needs this long to be understood, in seconds. When she is silent for longer, it takes its time. */
const SHORTEST = 3.6;
const LONGEST = 6;

/** When the map leaves a place for the next one: it arrives as she begins to sing there */
export function leaveAt(place: number) {
  const next = BEGINS[place + 1];
  if (next === undefined) return WHOLE;
  const silence = next - ENDS[PLACES[place].lines[1] - 1];
  return next - Math.min(LONGEST, Math.max(SHORTEST, silence));
}

/** In a long part the camera steps back every so often, to show where the place is, and comes closer again. In seconds.
 * More than half of the time it is away: the story is in how the places are joined. */
const EVERY = 20;
const FIRST = 8;
const PULL = 3;
const AWAY = 12;

/** How much of the whole map is in the picture, from 0, close, to 1: `since` the part began, and `left` before the map leaves it */
function away(place: number, since: number, left: number) {
  // The song begins with all of the map, and the camera comes down to the shop
  const opening = place === 0 ? 1 - smooth((since - 3) / (PULL + 1)) : 0;
  const first = place === 0 ? 12 : FIRST;
  if (since < first) return opening;
  const into = (since - first) % EVERY;
  // Not if the map has to leave before it has come back
  if (left + into < AWAY + 1) return 0;
  return smooth(into / PULL) * smooth((AWAY - into) / PULL);
}

/** What the camera sees at that second while the song is in a place. It is never quite still. */
export function shot(place: number, seconds: number): View {
  const began = place === 0 ? 0 : BEGINS[place];
  const since = Math.max(0, seconds - began);
  const [x, y, width, height] = CLOSE[place];
  const nearest = 1 - 0.14 * (1 - Math.cos((since * Math.PI * 2) / 13));
  const close: View = [x + 34 * Math.sin((since * Math.PI * 2) / 17), y + 26 * Math.sin((since * Math.PI * 2) / 11), width * nearest, height * nearest];
  return between(close, ALL_OF_IT, away(place, since, leaveAt(place) - seconds));
}

/** Where the song is on the map: 2 in the third place, 2.5 halfway to the fourth. It arrives as she begins to sing there. */
export function placeAt(seconds: number) {
  const place = Math.max(0, BEGINS.findLastIndex((start) => seconds >= start));
  const next = BEGINS[place + 1];
  if (next === undefined) return place;
  return place + Math.max(0, 1 - (next - seconds) / (next - leaveAt(place)));
}
