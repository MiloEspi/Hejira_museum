import type { FlightStep } from "@/lib/last-flight";
import { startsOf } from "../song/clock";

export const SONG = "amelia";
export const STARTS = startsOf(SONG);
/** After the last line there are forty seconds of music, and the map stays as it was. An instant later the player would go on to another song. */
export const WHOLE = 359;

/** The seven lines that end in “false alarm”, and the stop where the plane is when she begins each one. The last one is the island. */
const ALARMS = [5, 11, 17, 23, 29, 35, 41];
const LANDINGS = [2, 8, 14, 20, 26, 30, 31];
/** Where the plane lands with that line, or undefined if it isn’t a “false alarm” */
export const landingOf = (line: number): number | undefined => LANDINGS[ALARMS.indexOf(line)];

/** The longest that a flight between two stops lasts, in seconds, and how much of the time of a stop it can take */
const AIR = 3.2;
const SHARE = 0.4;
/** How much of the last leg she flies. She never got to the end of it. */
export const LOST_AT = 0.86;
/** The seconds of the song when the Itasca hears each message of the log, on the last leg */
const HEARD = [282, 287.6, 296.2, 303.6, 309.2];

/** Every stop gets some time, and then as much more as its words and its picture need */
const weight = ({ note, art, photo }: FlightStep) => 12 + (note?.split(" ").length ?? 0) + (art || photo ? 8 : 0);

export interface Schedule {
  /** The second of the song when the plane touches down at each stop, and when it leaves for the next one */
  arrivals: number[];
  departures: number[];
}

/** A moment of the flight: the last stop it touched, how far it is on the way to the next one, and how much of its time on the ground has gone by, from 0 to 1 */
export interface Spot {
  stop: number;
  way: number;
  rest: number;
}

export function scheduleOf(steps: FlightStep[]): Schedule {
  const arrivals = [STARTS[0]];
  const departures: number[] = [];
  let from = 0;
  LANDINGS.forEach((landing, n) => {
    const begin = arrivals[from];
    const time = STARTS[ALARMS[n]] - begin;
    const leg = steps.slice(from, landing);
    const all = leg.reduce((sum, step) => sum + weight(step), 0);
    let used = 0;
    for (const step of leg) {
      const here = (time * weight(step)) / all;
      used += here;
      arrivals.push(begin + used);
      // Over the Pacific it’s in the air for almost all of the last verse
      departures.push(begin + used - (landing === steps.length - 1 ? here - 6 : Math.min(AIR, here * SHARE)));
    }
    from = landing;
  });
  return { arrivals, departures: [...departures, Infinity] };
}

const ease = (t: number) => t * t * (3 - 2 * t);
/** The last leg is long and even, and it ends before the island */
const wayAt = (t: number, lastLeg: boolean) => (lastLeg ? LOST_AT * Math.sin((t * Math.PI) / 2) ** 1.15 : ease(t));

/** Where the plane is at that second */
export function whereAt({ arrivals, departures }: Schedule, seconds: number): Spot {
  const stop = Math.max(0, arrivals.findLastIndex((at) => seconds >= at));
  const last = arrivals.length - 1;
  if (stop === last) return { stop, way: 0, rest: 0 };
  if (seconds <= departures[stop]) {
    return { stop, way: 0, rest: Math.max(0, (seconds - arrivals[stop]) / (departures[stop] - arrivals[stop])) };
  }
  const t = Math.min(1, (seconds - departures[stop]) / (arrivals[stop + 1] - departures[stop]));
  return { stop, way: wayAt(t, stop === last - 1), rest: 1 };
}

/** The other way round: the second when the plane is that far between two stops */
export function secondsAt({ arrivals, departures }: Schedule, { stop, way }: Pick<Spot, "stop" | "way">): number {
  if (way <= 0 || stop >= arrivals.length - 1) return arrivals[Math.min(stop, arrivals.length - 1)];
  const lastLeg = stop === arrivals.length - 2;
  let [low, high] = [0, 1];
  for (let i = 0; i < 20; i++) {
    const middle = (low + high) / 2;
    if (wayAt(middle, lastLeg) < way) low = middle;
    else high = middle;
  }
  return departures[stop] + low * (arrivals[stop + 1] - departures[stop]);
}

/** Which message of the radio log is the last that the ship has heard at that second, or -1 */
export const heardAt = ({ arrivals }: Schedule, seconds: number) =>
  seconds >= arrivals[arrivals.length - 1] ? -1 : HEARD.findLastIndex((at) => seconds >= at);

export const lineAt = (seconds: number) => STARTS.findLastIndex((start) => seconds + 0.3 >= start);
