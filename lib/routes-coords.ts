import { geoAlbers } from "d3-geo";
import type { JourneySlug } from "./songs-data";

/** Size of the drawing in public/maps/journey-*.webp and journey-lines.svg. */
export const MAP_WIDTH = 1400;
export const MAP_HEIGHT = 900;

/** The projection must stay the same as in scripts/build-journey-map.mjs and scripts/ilustracion/mapa.py. */
const projection = geoAlbers()
  .rotate([96, 0])
  .center([0, 39.4])
  .parallels([29, 50])
  .scale(1430)
  .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2]);

/** Longitude and latitude to a point on the drawing. */
export function project(coords: [number, number]): [number, number] {
  const [x, y] = projection(coords) ?? [0, 0];
  // Rounded so that the server and the browser write the same numbers
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

export interface Waypoint {
  /** Joins the waypoint to its stop in map-stops.ts. Waypoints without a stop are only passed through. */
  id: string;
  /** The name on the map */
  city: string;
  coords: [number, number]; // [longitude, latitude]
}

/**
 * The two tours follow the chronology at jonimitchell.com, concert by concert.
 * The drive has no itinerary: these are the places that somebody wrote down, and
 * the ones with a question mark are only rough positions.
 */
export const ROUTES: Record<JourneySlug, Waypoint[]> = {
  thunder: [
    { id: "new-haven", city: "New Haven", coords: [-72.92, 41.3] },
    { id: "niagara", city: "Niagara Falls", coords: [-79.04, 43.09] },
    { id: "rochester", city: "Rochester", coords: [-77.61, 43.16] },
    { id: "worcester", city: "Worcester", coords: [-71.8, 42.26] },
    { id: "boston", city: "Boston", coords: [-71.06, 42.36] },
    { id: "hartford", city: "Hartford", coords: [-72.68, 41.76] },
    { id: "augusta", city: "Augusta", coords: [-69.78, 44.31] },
    { id: "bangor", city: "Bangor", coords: [-68.77, 44.8] },
    { id: "quebec", city: "Quebec City", coords: [-71.21, 46.81] },
    { id: "toronto", city: "Toronto", coords: [-79.38, 43.65] },
    { id: "montreal", city: "Montreal", coords: [-73.57, 45.5] },
    { id: "clinton", city: "Clinton", coords: [-74.91, 40.64] },
    { id: "new-york", city: "New York", coords: [-73.99, 40.75] },
  ],
  guerin: [
    { id: "minneapolis", city: "Minneapolis", coords: [-93.27, 44.98] },
    { id: "lafayette", city: "West Lafayette", coords: [-86.91, 40.43] },
    { id: "st-louis", city: "St. Louis", coords: [-90.2, 38.63] },
    { id: "houston", city: "Houston", coords: [-95.37, 29.76] },
    { id: "san-antonio", city: "San Antonio", coords: [-98.49, 29.42] },
    { id: "norman", city: "Norman", coords: [-97.44, 35.22] },
    { id: "dallas", city: "Dallas", coords: [-96.8, 32.78] },
    { id: "austin", city: "Austin", coords: [-97.74, 30.27] },
    { id: "baton-rouge", city: "Baton Rouge", coords: [-91.15, 30.45] },
    { id: "charlotte", city: "Charlotte", coords: [-80.84, 35.23] },
    { id: "tuscaloosa", city: "Tuscaloosa", coords: [-87.57, 33.21] },
    { id: "athens", city: "Athens", coords: [-83.38, 33.96] },
    { id: "memphis", city: "Memphis", coords: [-90.05, 35.14] },
    { id: "williamsburg", city: "Williamsburg", coords: [-76.71, 37.27] },
    { id: "durham", city: "Durham", coords: [-78.9, 35.99] },
    { id: "lexington", city: "Lexington", coords: [-84.5, 38.04] },
    { id: "cincinnati", city: "Cincinnati", coords: [-84.51, 39.1] },
    { id: "oxford", city: "Oxford", coords: [-84.74, 39.51] },
    { id: "cleveland", city: "Cleveland", coords: [-81.69, 41.5] },
    { id: "pittsburgh", city: "Pittsburgh", coords: [-80, 40.44] },
    { id: "philadelphia", city: "Philadelphia", coords: [-75.16, 39.95] },
    { id: "providence", city: "Providence", coords: [-71.41, 41.82] },
    { id: "boston", city: "Boston", coords: [-71.06, 42.36] },
    { id: "uniondale", city: "Uniondale", coords: [-73.59, 40.7] },
    { id: "college-park", city: "College Park", coords: [-76.94, 38.99] },
    { id: "new-haven", city: "New Haven", coords: [-72.92, 41.3] },
    { id: "syracuse", city: "Syracuse", coords: [-76.15, 43.05] },
    { id: "ann-arbor", city: "Ann Arbor", coords: [-83.74, 42.28] },
    { id: "normal", city: "Normal", coords: [-88.99, 40.51] },
    { id: "madison", city: "Madison", coords: [-89.4, 43.07] },
  ],
  solo: [
    { id: "los-angeles", city: "Los Angeles", coords: [-118.24, 34.05] },
    { id: "ontario", city: "Ontario?", coords: [-81.6, 46.6] },
    { id: "damariscotta", city: "Damariscotta", coords: [-69.52, 44.03] },
    { id: "new-york", city: "New York", coords: [-74.12, 40.63] },
    { id: "savannah", city: "Savannah", coords: [-80.85, 32.0] },
    { id: "florida", city: "Florida?", coords: [-81.3, 28.6] },
    { id: "gulf", city: "The Gulf?", coords: [-85.2, 29.75] },
    { id: "point-clear", city: "Point Clear", coords: [-87.92, 30.48] },
    { id: "new-orleans", city: "New Orleans", coords: [-90.07, 29.95] },
    { id: "fort-worth", city: "Fort Worth", coords: [-97.33, 32.75] },
    { id: "boulder", city: "Boulder", coords: [-105.27, 40.02] },
    { id: "arizona", city: "Arizona", coords: [-111.0, 35.0] },
    { id: "home", city: "Los Angeles", coords: [-118.24, 34.05] },
  ],
};

export interface Segment {
  /** SVG path from one waypoint to the next */
  d: string;
  /** Point at t, from 0 to 1 */
  at: (t: number) => [number, number];
}

/** Soft curves through every waypoint, one per leg (Catmull-Rom as cubic Béziers). */
export function segmentsOf(points: [number, number][]): Segment[] {
  const bend = 7;
  return points.slice(1).map((to, i) => {
    const from = points[i];
    const before = points[i - 1] ?? from;
    const after = points[i + 2] ?? to;
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    // A short leg after a long one would loop: keep the handles shorter than the leg
    const handle = (dx: number, dy: number): [number, number] => {
      const size = Math.hypot(dx, dy) / bend;
      const k = size > length * 0.35 ? (length * 0.35) / size : 1;
      return [(dx / bend) * k, (dy / bend) * k];
    };
    const [ax, ay] = handle(to[0] - before[0], to[1] - before[1]);
    const [bx, by] = handle(after[0] - from[0], after[1] - from[1]);
    const c1 = [from[0] + ax, from[1] + ay];
    const c2 = [to[0] - bx, to[1] - by];
    const f = (n: number) => n.toFixed(1);
    return {
      d: `M${f(from[0])},${f(from[1])}C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(to[0])},${f(to[1])}`,
      at: (t) => {
        const u = 1 - t;
        const mix = (k: 0 | 1) =>
          u ** 3 * from[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t ** 3 * to[k];
        return [mix(0), mix(1)];
      },
    };
  });
}
