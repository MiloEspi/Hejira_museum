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

/**
 * Towns on the big roads between two waypoints, so that a line looks like a road and
 * not like a throw. Nobody kept the drivers' maps: these are the likely highways.
 */
const ROADS: Record<JourneySlug, Record<string, [number, number][]>> = {
  thunder: {
    "new-haven>niagara": [[-73.5, 41.4], [-74.69, 41.38], [-75.91, 42.1], [-77.05, 42.14], [-78.5, 42.75]],
    "rochester>worcester": [[-76.15, 43.02], [-75.23, 43.09], [-73.8, 42.63], [-72.59, 42.14]],
    "boston>hartford": [[-72.08, 42.12]],
    "hartford>augusta": [[-72.0, 42.2], [-71.3, 42.7], [-70.78, 43.07], [-70.3, 43.68]],
    "augusta>bangor": [[-69.62, 44.55]],
    "bangor>quebec": [[-69.3, 44.83], [-69.88, 45.06], [-70.25, 45.62], [-70.67, 46.12]],
    "quebec>toronto": [[-72.55, 46.33], [-73.8, 45.62], [-75.7, 45.38], [-76.9, 44.8], [-78.3, 44.32]],
    "toronto>montreal": [[-78.17, 43.97], [-76.5, 44.27], [-74.75, 45.05]],
    "montreal>clinton": [[-73.45, 44.7], [-73.72, 43.4], [-73.82, 42.65], [-74.02, 41.93], [-74.3, 41.15]],
  },
  guerin: {
    "minneapolis>lafayette": [[-91.5, 44.78], [-90.5, 43.98], [-89.3, 43.18], [-88.95, 42.25], [-87.75, 41.7]],
    "lafayette>st-louis": [[-87.75, 40.12], [-88.9, 39.95], [-89.65, 39.7]],
    "st-louis>houston": [[-90.4, 36.76], [-92.29, 34.72], [-94.05, 33.4], [-94.65, 31.6]],
    "houston>san-antonio": [[-96.54, 29.72]],
    "san-antonio>norman": [[-98.4, 30.75], [-98.3, 32.2], [-98.5, 33.88]],
    "norman>dallas": [[-97.14, 34.17], [-97.1, 33.2]],
    "dallas>austin": [[-97.15, 31.55]],
    "austin>baton-rouge": [[-96.87, 29.98], [-95.4, 29.95], [-94.1, 30.08], [-92.02, 30.24]],
    "baton-rouge>charlotte": [[-90.0, 30.42], [-88.1, 30.8], [-86.3, 32.35], [-84.45, 33.6], [-82.4, 34.8]],
    "charlotte>tuscaloosa": [[-82.55, 35.55], [-84.0, 35.12], [-85.31, 34.98], [-86.8, 33.55]],
    "tuscaloosa>athens": [[-85.8, 33.35], [-84.4, 33.72]],
    "athens>memphis": [[-85.16, 34.3], [-86.59, 34.68], [-88.52, 34.9]],
    "memphis>williamsburg": [[-88.8, 35.65], [-86.78, 36.14], [-83.95, 35.97], [-82.19, 36.6], [-79.94, 37.3], [-77.5, 37.52]],
    "williamsburg>durham": [[-77.45, 37.1], [-78.13, 36.7]],
    "durham>lexington": [[-79.79, 36.07], [-81.05, 36.93], [-81.6, 38.3], [-82.6, 38.35]],
    "oxford>cleveland": [[-84.19, 39.78], [-83.0, 39.98], [-82.4, 40.75]],
    "cleveland>pittsburgh": [[-80.7, 41.05]],
    "pittsburgh>philadelphia": [[-79.0, 40.02], [-77.8, 40.05], [-76.88, 40.2]],
    "philadelphia>providence": [[-74.7, 40.25], [-73.9, 40.88], [-72.95, 41.33], [-72.1, 41.37]],
    "boston>uniondale": [[-72.0, 42.14], [-72.68, 41.78], [-73.6, 41.3]],
    "uniondale>college-park": [[-74.15, 40.6], [-75.4, 39.8], [-76.5, 39.32]],
    "college-park>new-haven": [[-76.6, 39.42], [-75.5, 39.88], [-74.3, 40.65], [-73.7, 41.03]],
    "new-haven>syracuse": [[-72.68, 41.76], [-72.75, 42.3], [-73.85, 42.68], [-75.23, 43.09]],
    "syracuse>ann-arbor": [[-77.6, 43.02], [-78.8, 42.85], [-80.08, 42.08], [-81.75, 41.42], [-83.5, 41.62]],
    "ann-arbor>normal": [[-85.59, 42.27], [-86.95, 41.7], [-88.08, 41.48]],
    "normal>madison": [[-89.08, 41.5], [-89.08, 42.25]],
  },
  solo: {
    "los-angeles>ontario": [[-117.0, 34.92], [-115.14, 36.17], [-113.06, 37.7], [-109.5, 38.95], [-104.99, 39.72], [-100.8, 41.1], [-95.94, 41.26], [-90.6, 41.55], [-87.6, 41.65], [-85.6, 42.9], [-84.72, 45.8], [-83.9, 46.35]],
    "ontario>damariscotta": [[-79.46, 46.28], [-75.7, 45.4], [-73.5, 45.45], [-71.9, 45.35], [-70.6, 44.5]],
    "damariscotta>new-york": [[-70.27, 43.66], [-71.15, 42.45], [-71.41, 41.82], [-72.92, 41.32]],
    "new-york>savannah": [[-75.2, 39.9], [-77.0, 38.88], [-77.44, 37.54], [-78.88, 35.05], [-80.2, 33.4]],
    "savannah>florida": [[-81.62, 30.5], [-81.1, 29.35]],
    "florida>gulf": [[-82.14, 29.2], [-83.58, 30.05], [-84.4, 29.98]],
    "gulf>point-clear": [[-85.75, 30.18], [-87.22, 30.4]],
    "point-clear>new-orleans": [[-88.04, 30.66], [-89.0, 30.42]],
    "new-orleans>fort-worth": [[-91.15, 30.42], [-92.45, 31.3], [-93.75, 32.45], [-95.3, 32.45]],
    "fort-worth>boulder": [[-98.5, 33.88], [-101.83, 35.2], [-104.44, 36.9], [-104.65, 38.3], [-104.9, 39.5]],
    "boulder>arizona": [[-106.1, 39.55], [-106.93, 38.54], [-107.88, 37.28], [-109.0, 35.65]],
    "arizona>home": [[-111.65, 35.2], [-114.05, 35.19], [-115.5, 34.75], [-117.02, 34.88]],
  },
};

type Point = [number, number];

export interface Segment {
  /** SVG path from one waypoint to the next */
  d: string;
  /** In units of the drawing */
  length: number;
  /** Point after a part of the way, from 0 to 1. The same part always takes the same distance. */
  at: (t: number) => Point;
  /** The path as far as there */
  upTo: (t: number) => string;
}

/** The legs of a journey, one for each pair of waypoints */
export function legsOf(journey: JourneySlug): Segment[] {
  const route = ROUTES[journey];
  return route.slice(1).map((to, i) => {
    const via = ROADS[journey][`${route[i].id}>${to.id}`] ?? [];
    return legOf([route[i].coords, ...via, to.coords].map(project));
  });
}

type Piece = [Point, Point, Point, Point];
const STEPS = 12;

const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const far = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** The first part of a Bézier curve, up to u */
function split([a, b, c, d]: Piece, u: number): Piece {
  const ab = mix(a, b, u);
  const bc = mix(b, c, u);
  const abc = mix(ab, bc, u);
  return [a, ab, abc, mix(abc, mix(bc, mix(c, d, u), u), u)];
}

/** One leg: it bends at the towns on the way, and never swings past them */
function legOf(points: Point[]): Segment {
  // At each town the road points from the last one to the next one
  const aim = points.map((p, i): Point => {
    const a = points[i - 1] ?? p;
    const b = points[i + 1] ?? p;
    const size = far(a, b) || 1;
    return [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
  });
  const pieces = points.slice(1).map((to, i): Piece => {
    const from = points[i];
    const h = far(from, to) / 3;
    return [
      from,
      [from[0] + aim[i][0] * h, from[1] + aim[i][1] * h],
      [to[0] - aim[i + 1][0] * h, to[1] - aim[i + 1][1] * h],
      to,
    ];
  });

  // How far along the leg each step is
  const marks: { piece: number; u: number; length: number }[] = [{ piece: 0, u: 0, length: 0 }];
  pieces.forEach((piece, i) => {
    let last = piece[0];
    for (let step = 1; step <= STEPS; step++) {
      const point = split(piece, step / STEPS)[3];
      marks.push({ piece: i, u: step / STEPS, length: marks[marks.length - 1].length + far(last, point) });
      last = point;
    }
  });
  const length = marks[marks.length - 1].length;

  const find = (t: number) => {
    const goal = Math.min(Math.max(t, 0), 1) * length;
    const next = Math.max(1, marks.findIndex((m) => m.length >= goal));
    const b = marks[next];
    const before = marks[next - 1];
    const u = before.piece === b.piece ? before.u : 0;
    return { piece: b.piece, u: u + (b.u - u) * ((goal - before.length) / (b.length - before.length || 1)) };
  };

  const f = (p: Point) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const draw = (list: Piece[]) => `M${f(points[0])}` + list.map((p) => `C${f(p[1])} ${f(p[2])} ${f(p[3])}`).join("");

  return {
    d: draw(pieces),
    length,
    at: (t) => {
      const { piece, u } = find(t);
      return split(pieces[piece], u)[3];
    },
    upTo: (t) => {
      const { piece, u } = find(t);
      return draw([...pieces.slice(0, piece), split(pieces[piece], u)]);
    },
  };
}
