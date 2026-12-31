/**
 * Earhart's 1937 flight, leg by leg, projected to SVG at build time.
 * Import only from server components: it pulls in d3-geo, which the browser doesn't need.
 * The coastlines are drawn by scripts/build-flight-land.mjs with the same projection.
 *
 * Dates and distances: https://en.wikipedia.org/wiki/Amelia_Earhart (Second attempt)
 *
 * What happened at each stop is told in our own words. Where it comes from:
 * - LF: Earhart’s own pages (“Last Flight”, 1937), as quoted day by day in https://www.thisdayinaviation.com/tag/amelia-earhart/
 * - Briand: Paul L. Briand Jr., “Daughter of the Sky” (1960), part 4, https://gutenberg.org/ebooks/70263
 * - Rich: Doris L. Rich, “Amelia Earhart: A Biography” (1989), chapters 20 and 21
 */
import { geoGraticule, geoMercator, geoPath } from "d3-geo";
import type { EncounterPhoto } from "./encounters";

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 390;

interface Stop {
  city: string;
  place: string;
  /** Date she left for this stop. The last one was never reached. */
  date: string;
  /** Nautical miles flown to get here */
  nm: number;
  coords: [number, number];
  note?: string;
  photo?: EncounterPhoto;
  /** A drawing of what the note tells, in public/illustrations/amelia. Where there is a photo, the photo stays. */
  art?: { src: string; alt: string };
}

export interface FlightStep extends Omit<Stop, "coords" | "nm"> {
  /** Statute miles flown so far */
  miles: number;
  x: number;
  y: number;
  /** SVG path of the leg that ends here */
  path: string | null;
  /** Heading of the plane on screen, in degrees */
  angle: number;
  label?: "above" | "below" | "left";
}

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

const STOPS: Stop[] = [
  { city: "Oakland", place: "California", date: "May 20", nm: 0, coords: [-122.2, 37.7], note: "The second attempt begins without an announcement." },
  {
    city: "Burbank", place: "California", date: "May 20", nm: 283, coords: [-118.36, 34.2],
    // LF (May 20); Rich, ch. 20: the crash of March 20 at Honolulu, and the plane ready on May 19
    note: "The plane was built here. It was rebuilt here too, after it crashed in Hawaii in March. It left the workshop only yesterday.",
  },
  {
    city: "Tucson", place: "Arizona", date: "May 21", nm: 393, coords: [-110.9, 32.1],
    // LF (May 21); Arizona Daily Star, May 22, 1937, p. 1
    note: "On the ground, the left engine catches fire. It’s soon out: a false alarm. This is Arizona, where Joni will look up thirty-nine years later.",
    art: { src: "/illustrations/amelia/tucson.webp", alt: "Smoke and a small flame come out of the left engine of a silver plane, on an airfield in the desert" },
  },
  {
    city: "New Orleans", place: "Louisiana", date: "May 22", nm: 1070, coords: [-90.03, 30.04],
    // LF (May 22): the storm, El Paso, 8,000 feet, the yellow sea; Rich, ch. 20: almost six o’clock, and dinner
    note: "A sandstorm hides the desert. She climbs to 8,000 feet, and the sand below her looks like a yellow sea. She lands in time for dinner.",
  },
  {
    city: "Miami", place: "Florida", date: "May 23", nm: 586, coords: [-80.28, 25.9],
    // Rich, ch. 20: the landing, and the news given to the papers
    note: "She lands so hard that the whole airfield hears it. Here she says it out loud: around the world, heading east. They leave on June 1.",
  },
  {
    city: "San Juan", place: "Puerto Rico", date: "June 1", nm: 908, coords: [-66.1, 18.46],
    // Briand, part 4, 3: the sandwiches, Clara Livingston’s plantation, eight o’clock, the surf
    note: "She had sandwiches on the plane and forgot to eat them. A friend gives her a bed near the sea. At eight she is asleep.",
  },
  {
    city: "Caripito", place: "Venezuela", date: "June 2", nm: 492, coords: [-63.1, 10.1],
    // LF (June 2): the first jungle; Briand, part 4, 3: the night at the house of the manager of Standard Oil
    note: "The first jungle of her life. She looks at it as a pilot: there is nowhere to land. She sleeps at the house of an oil company’s manager.",
  },
  {
    city: "Paramaribo", place: "Surinam", date: "June 3", nm: 610, coords: [-55.2, 5.8],
    // Briand, part 4, 3: the bonfire, the strips of cloth, and what Noonan told her at the Palace Hotel
    note: "They light a bonfire, so that its smoke shows her the wind. Noonan, once a sailor, tells her of a voyage of 152 days.",
    art: { src: "/illustrations/amelia/paramaribo.webp", alt: "Seen from the air: a field cut out of the jungle, white strips of cloth on the grass, and a bonfire with its smoke leaning in the wind" },
  },
  {
    city: "Fortaleza", place: "Brazil", date: "June 4", nm: 1142, coords: [-38.5, -3.8],
    // Briand, part 4, 3: her letter about the hotel, the rain on the roofs, and the field in the morning
    note: "The hotel gives her and Noonan one room. They ask for two. At night it pours, and she’s afraid that the runway will be mud. By morning the water is gone.",
    art: { src: "/illustrations/amelia/fortaleza.webp", alt: "Night rain over tiled roofs, seen from a hotel window. On the table, two room keys and a map" },
  },
  {
    city: "Natal", place: "Brazil", date: "June 5", nm: 235, coords: [-35.25, -5.9],
    note: "The last land on this side of the Atlantic.",
    photo: {
      src: "/photos/amelia/natal.webp", width: 1200, height: 739,
      alt: "Amelia Earhart in overalls beside the Electra while Fred Noonan climbs in through the door behind her",
      caption: "Natal, June 1937. The man climbing in is Fred Noonan.",
      credit: "Spaarnestad Photo. Public domain",
      creditUrl: `${COMMONS}Amerikaanse_pilote,_vliegenier_Amelia_Earhart_(1897-1937)_in_vliegoverall_bij_een_vliegtuig,_SFA005001551.jpg`,
    },
  },
  { city: "Saint-Louis", place: "French West Africa, now Senegal", date: "June 7", nm: 1727, coords: [-16.5, 16.05], note: "Her third Atlantic crossing. The first time, she was baggage." },
  { city: "Dakar", place: "French West Africa, now Senegal", date: "June 8", nm: 100, coords: [-17.45, 14.7] },
  { city: "Gao", place: "French Sudan, now Mali", date: "June 10", nm: 1016, coords: [-0.05, 16.27] },
  { city: "Fort-Lamy", place: "now N’Djamena, Chad", date: "June 11", nm: 910, coords: [15.04, 12.13] },
  { city: "El Fasher", place: "Sudan", date: "June 12", nm: 610, coords: [25.35, 13.63] },
  { city: "Khartoum", place: "Sudan", date: "June 13", nm: 437, coords: [32.55, 15.6] },
  { city: "Massawa", place: "now Eritrea", date: "June 13", nm: 400, coords: [39.45, 15.6] },
  { city: "Assab", place: "now Eritrea", date: "June 14", nm: 241, coords: [42.74, 13.0] },
  { city: "Karachi", place: "British India, now Pakistan", date: "June 15", nm: 1627, coords: [67.0, 24.9], note: "Nobody had ever flown nonstop from the Red Sea to India." },
  { city: "Calcutta", place: "India", date: "June 17", nm: 1178, coords: [88.4, 22.6] },
  { city: "Akyab", place: "Burma", date: "June 18", nm: 291, coords: [92.9, 20.1] },
  { city: "Rangoon", place: "Burma", date: "June 19", nm: 268, coords: [96.15, 16.85] },
  { city: "Bangkok", place: "Siam", date: "June 20", nm: 315, coords: [100.5, 13.75] },
  { city: "Singapore", place: "Straits Settlements", date: "June 20", nm: 780, coords: [103.85, 1.3] },
  { city: "Bandoeng", place: "Dutch East Indies, now Indonesia", date: "June 21", nm: 541, coords: [107.6, -6.9], note: "The monsoon holds them on the ground for days." },
  { city: "Soerabaia", place: "Dutch East Indies, now Indonesia", date: "June 25", nm: 310, coords: [112.75, -7.25] },
  { city: "Bandoeng", place: "Dutch East Indies, now Indonesia", date: "June 25", nm: 310, coords: [107.6, -6.9], note: "Back again. The plane needs repairs, and Earhart has dysentery." },
  { city: "Soerabaia", place: "Dutch East Indies, now Indonesia", date: "June 26", nm: 310, coords: [112.75, -7.25] },
  { city: "Koepang", place: "Dutch East Indies, now Indonesia", date: "June 27", nm: 668, coords: [123.6, -10.17] },
  {
    city: "Darwin", place: "Australia", date: "June 28", nm: 445, coords: [130.85, -12.45],
    note: "The radio direction finder has failed; a blown fuse is replaced. The parachutes are sent home.",
    photo: {
      src: "/photos/amelia/darwin.webp", width: 466, height: 600,
      alt: "Amelia Earhart, Fred Noonan and a man in a white suit unloading bags from the Electra",
      caption: "Darwin, June 28, 1937. Four days left.",
      credit: "Public domain",
      creditUrl: `${COMMONS}Amelia_Earhart_in_Darwin_on_28_June_1937.jpg`,
    },
  },
  { city: "Lae", place: "New Guinea", date: "June 29", nm: 1012, coords: [147.0, -6.73], note: "Some 22,000 miles are behind them. The 7,000 that remain are nearly all water." },
  { city: "Howland Island", place: "Pacific Ocean", date: "July 2", nm: 2223, coords: [-176.62, 0.81], note: "A strip of land a mile and a quarter long and ten feet high. The Coast Guard cutter Itasca is waiting beside it, making smoke." },
];

/** What the Itasca heard on the morning of July 2, ship's time. Paraphrased from its log. */
export const RADIO_LOG: { time: string; text: string }[] = [
  { time: "2:45 am", text: "Her voice, through static. Cloudy, overcast." },
  { time: "6:14 am", text: "She thinks she is within 200 miles. She asks the ship to take a bearing on her, and whistles into the microphone so they have something to follow. Their equipment can’t tune to her frequency." },
  { time: "7:40 am", text: "She must be close and can’t see them. She is flying at 1,000 feet. Fuel is running out." },
  { time: "7:58 am", text: "Her signal is as loud as a signal can get. She can’t hear their voices. They send Morse; she hears that, but can’t tell where it comes from." },
  { time: "The last one", text: "They are flying a line, north and south, looking for the island." },
];

const NM_TO_MILES = 1.15078;

export interface LastFlightData {
  steps: FlightStep[];
  /** Meridians and parallels, every 15 degrees */
  grid: string;
  equatorY: number;
  dateLine: string;
  dateLineX: number;
}

/** Cities named on the map from the start, and which side their name goes */
const LABELS: Record<string, FlightStep["label"]> = {
  Oakland: "above", Miami: "above", Natal: "below", Dakar: "left", Khartoum: "above",
  Karachi: "left", Calcutta: "above", Singapore: "left", Darwin: "below", Lae: "left",
  "Howland Island": "below",
};

export function buildLastFlight(): LastFlightData {
  // Centred on Africa so the route never crosses the edge of the map
  const projection = geoMercator()
    .rotate([-32.5, 0])
    .center([0, 13])
    .scale(171)
    .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2])
    .clipExtent([[-40, -40], [MAP_WIDTH + 40, MAP_HEIGHT + 40]]);
  const toPath = geoPath(projection).digits(1);

  let nmSoFar = 0;
  const steps = STOPS.map(({ coords, nm, ...stop }, i): FlightStep => {
    nmSoFar += nm;
    const [x, y] = projection(coords)!;
    const from = i > 0 ? STOPS[i - 1].coords : null;
    const [px, py] = projection(from ?? coords)!;
    return {
      ...stop,
      label: LABELS[stop.city],
      miles: Math.round(nmSoFar * NM_TO_MILES),
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      path: from && toPath({ type: "LineString", coordinates: [from, coords] }),
      angle: from ? Math.round((Math.atan2(y - py, x - px) * 180) / Math.PI) : 0,
    };
  });

  const line = (from: [number, number], to: [number, number]) =>
    toPath({ type: "LineString", coordinates: [from, to] }) ?? "";

  return {
    steps,
    grid: toPath(geoGraticule().step([15, 15])()) ?? "",
    equatorY: Math.round(projection([0, 0])![1]),
    dateLine: line([180, -45], [180, 60]),
    dateLineX: Math.round(projection([180, 0])![0]),
  };
}
