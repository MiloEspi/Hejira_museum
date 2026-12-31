import type { FlightStep } from "@/lib/last-flight";
import { startsOf } from "../song/clock";

export const SONG = "amelia";
export const STARTS = startsOf(SONG);
/** The end of the last line */
export const WHOLE = 319.6;
/** For now the song flies as far as Fortaleza, the second “false alarm” */
export const SAMPLE = 8;

/** The seven lines that end in “false alarm”, and the stop where the plane is when she begins each one. The last one is the island. */
const ALARMS = [5, 11, 17, 23, 29, 35, 41];
const LANDINGS = [2, 8, 14, 20, 26, 30, 31];
/** Where the plane lands with that line, or undefined if it isn’t a “false alarm” */
export const landingOf = (line: number): number | undefined => LANDINGS[ALARMS.indexOf(line)];

/** The longest that a flight between two stops lasts, in seconds, and how much of the time of a stop it can take */
const AIR = 3.2;
const SHARE = 0.4;
/** Every stop gets some time, and then as much more as its words and its picture need */
const weight = ({ note, art, photo }: FlightStep) => 12 + (note?.split(" ").length ?? 0) + (art || photo ? 8 : 0);

export interface Schedule {
  /** The second of the song when the plane touches down at each stop, and when it leaves for the next one */
  arrivals: number[];
  departures: number[];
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

/** Where the plane is at that second: the last stop it touched, and how far it is on the way to the next one, from 0 to 1 */
export function whereAt({ arrivals, departures }: Schedule, seconds: number) {
  const stop = Math.max(0, arrivals.findLastIndex((at) => seconds >= at));
  if (stop === arrivals.length - 1 || seconds <= departures[stop]) return { stop, way: 0 };
  const t = Math.min(1, (seconds - departures[stop]) / (arrivals[stop + 1] - departures[stop]));
  return { stop, way: t * t * (3 - 2 * t) };
}

export const lineAt = (seconds: number) => STARTS.findLastIndex((start) => seconds + 0.3 >= start);
