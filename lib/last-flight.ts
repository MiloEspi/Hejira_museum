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
 *   Checked against a second source wherever there was one; what stands on Briand alone says so.
 * - Rich: Doris L. Rich, “Amelia Earhart: A Biography” (1989), chapters 20 and 21
 */
import { geoGraticule, geoMercator, geoPath } from "d3-geo";
import type { EncounterPhoto } from "./encounters";
import { ROUTES } from "./routes-coords";

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 460;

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
  /** The hours of the day when she lands here and when she leaves, as near as the sources say. Without them, two in the afternoon and six in the morning. */
  lands?: number;
  leaves?: number;
  /** The weather on the way here, if it wasn’t clear. All of it is in the sources of the note. */
  sky?: "cloud" | "rain" | "sand";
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

const art = (name: string, alt: string) => ({ src: `/illustrations/amelia/${name}.webp`, alt });

const STOPS: Stop[] = [
  {
    city: "Oakland", place: "California", date: "May 20", nm: 0, coords: [-122.2, 37.7], leaves: 15,
    note: "The second attempt begins without an announcement.",
    photo: {
      src: "/photos/amelia/oakland.webp", width: 1200, height: 874,
      alt: "Amelia Earhart, in a leather jacket, under the round metal nose of the Electra",
      caption: "With the Electra, probably in March 1937, before the first attempt.",
      credit: "Underwood & Underwood. Public domain",
      creditUrl: `${COMMONS}Amelia_Earhart_standing_under_nose_of_her_Lockheed_Model_10-E_Electra.jpg`,
    },
  },
  {
    city: "Burbank", place: "California", date: "May 20", nm: 283, coords: [-118.36, 34.2], lands: 18, leaves: 12,
    // LF (May 20); Rich, ch. 20: the crash of March 20 at Honolulu, and the plane ready on May 19
    note: "The plane was built here. It was rebuilt here too, after it crashed in Hawaii in March. It left the workshop only yesterday.",
  },
  {
    city: "Tucson", place: "Arizona", date: "May 21", nm: 393, coords: [-110.9, 32.1], lands: 16, leaves: 8,
    // LF (May 21); Arizona Daily Star, May 22, 1937, p. 1
    note: "On the ground, the left engine catches fire. It’s soon out: a false alarm. This is Arizona, where Joni will look up thirty-nine years later.",
    art: art("tucson", "Smoke and a small flame come out of the left engine of a silver plane, on an airfield in the desert"),
  },
  {
    city: "New Orleans", place: "Louisiana", date: "May 22", nm: 1070, coords: [-90.03, 30.04], lands: 18, leaves: 9, sky: "sand",
    // LF (May 22): the storm, El Paso, 8,000 feet, the yellow sea; Rich, ch. 20: almost six o’clock, and dinner
    note: "A sandstorm hides the desert. She climbs to 8,000 feet, and the sand below her looks like a yellow sea. She lands in time for dinner.",
  },
  {
    city: "Miami", place: "Florida", date: "May 23", nm: 586, coords: [-80.28, 25.9],
    // Rich, ch. 20: the landing, and the news given to the papers
    note: "She lands so hard that the whole airfield hears it. Here she says it out loud: around the world, heading east. They leave on June 1.",
  },
  {
    city: "San Juan", place: "Puerto Rico", date: "June 1", nm: 908, coords: [-66.1, 18.46], leaves: 7, sky: "cloud",
    // LF (June 2): a quarter to four. Clara Livingston herself: “tired and went to bed shortly after dinner”, in her article in Wikipedia,
    // which takes the night at her house from Elgen and Marie Long, “Amelia Earhart” (1999), p. 134
    note: "A friend who is a pilot too, Clara Livingston, gives her a bed. They hardly get to talk: after dinner, she is asleep. At a quarter to four she is up again.",
  },
  {
    city: "Caripito", place: "Venezuela", date: "June 2", nm: 492, coords: [-63.1, 10.1], lands: 13, leaves: 8, sky: "cloud",
    // LF (June 2): the first jungle, the red roofs, the oil tanks, and the runway of Pan American and Standard Oil
    note: "The first jungle of her life. She looks at it as a pilot: there is nowhere to land. Then come red roofs, oil tanks, and a runway that an oil company helps to run.",
  },
  {
    city: "Paramaribo", place: "Surinam", date: "June 3", nm: 610, coords: [-55.2, 5.8], lands: 13, leaves: 6.5, sky: "rain",
    // The newspapers of Surinam, in delpher.nl: “Suriname”, June 4, 1937 (the airfield, the storm); “De West”, June 4 (the hunger, the interview).
    // The bonfire and the strips of cloth in the drawing: Briand, part 4, 3
    note: "After the storm, a clearing in the jungle: from the air, she says, the most beautiful airfield so far. She tells a reporter that she isn’t tired, she is starving, and answers him while she eats.",
    art: art("paramaribo", "Seen from the air: a field cut out of the jungle, white strips of cloth on the grass, and a bonfire with its smoke leaning in the wind"),
  },
  {
    city: "Fortaleza", place: "Brazil", date: "June 4", nm: 1142, coords: [-38.5, -3.8], lands: 17, leaves: 4.8,
    // Her letter about the hotel, quoted in Briand, part 4, 3; also there, the rain on the roofs, and the field in the morning
    note: "The hotel gives her and Noonan one room. They ask for two. At night it pours, and she’s afraid that the runway will be mud. By morning the water is gone.",
    art: art("fortaleza", "Night rain over tiled roofs, seen from a hotel window. On the table, two room keys and a map"),
  },
  {
    city: "Natal", place: "Brazil", date: "June 6", nm: 235, coords: [-35.25, -5.9], lands: 7, leaves: 3.25, sky: "rain",
    // LF (June 6 and 7): arrival at 6:44, the day after a rest at Fortaleza; the wind, the grass and the flashlights
    note: "Three in the morning, and the wind rules out the runway with lights. She and Noonan walk along the other one, all grass, with flashlights, to learn it by heart.",
    photo: {
      src: "/photos/amelia/natal.webp", width: 1200, height: 739,
      alt: "Amelia Earhart in overalls beside the Electra while Fred Noonan climbs in through the door behind her",
      caption: "Natal, June 1937. The man climbing in is Fred Noonan.",
      credit: "Spaarnestad Photo. Public domain",
      creditUrl: `${COMMONS}Amerikaanse_pilote,_vliegenier_Amelia_Earhart_(1897-1937)_in_vliegoverall_bij_een_vliegtuig,_SFA005001551.jpg`,
    },
  },
  {
    city: "Saint-Louis", place: "French West Africa, now Senegal", date: "June 7", nm: 1727, coords: [-16.5, 16.05], lands: 19, leaves: 9, sky: "rain",
    // Rich, ch. 21, and her own dispatch in the Evening Star (Washington), June 1937: Noonan’s note, and whose fault it was
    note: "Her third Atlantic crossing. The first time, she was baggage. Noonan’s note says to turn toward Dakar. She turns the other way, and writes later that the fault was hers.",
  },
  {
    city: "Dakar", place: "French West Africa, now Senegal", date: "June 8", nm: 100, coords: [-17.45, 14.7], lands: 10, leaves: 6,
    // LF (June 8)
    note: "The fuel meter is broken. A French mechanic repairs it with the help of a drawing that is all in English, which he can’t read.",
  },
  {
    city: "Gao", place: "French Sudan, now Mali", date: "June 10", nm: 1016, coords: [-0.05, 16.27], lands: 15, leaves: 5.5,
    // LF (June 11): “a marvelous breakfast”
    note: "A breakfast she will write about: before dawn, somebody makes them a mushroom omelet and hot French chocolate. Ahead there are a thousand miles of almost nothing.",
    art: art("gao", "Before dawn, a table set outdoors by the light of a lantern: an omelet, two cups of steaming chocolate, and behind them the plane and the river"),
  },
  {
    city: "Fort-Lamy", place: "now N’Djamena, Chad", date: "June 11", nm: 910, coords: [15.04, 12.13], lands: 14, leaves: 13.5,
    // Rich, ch. 21: the hot metal; LF (June 12): the leak in the landing gear, which took several hours
    note: "The metal of the plane is so hot that they wait for sunset to put the fuel in. In the morning, one leg of the landing gear has gone soft.",
  },
  {
    city: "El Fasher", place: "Sudan", date: "June 12", nm: 610, coords: [25.35, 13.63], lands: 17, leaves: 6,
    // Briand, part 4, 4; and a photo at Purdue, whose back says “Flit-gun wielders for fumigation”:
    // https://earchives.lib.purdue.edu/digital/collection/earhart/id/455
    note: "Men walk up to the plane with guns in their hands. They are spray guns, to kill the insects that may have come with it: a false alarm.",
    art: art("el-fasher", "Two men in white with spray guns walk towards the open door of the plane"),
  },
  {
    city: "Khartoum", place: "Sudan", date: "June 13", nm: 437, coords: [32.55, 15.6], lands: 9, leaves: 11,
    // Her dispatch, in https://storymaps.arcgis.com/stories/a9f1873074594550bb95ed59a52c8539
    note: "On her map, the desert she has just crossed is a blank space as big as an open hand. She stays two hours: fuel, good manners, and the landing fee.",
    art: art("khartoum", "An open hand on a map. Under it there is only paper: no town, no river, no road"),
  },
  {
    city: "Massawa", place: "now Eritrea", date: "June 13", nm: 400, coords: [39.45, 15.6], lands: 16, leaves: 7, sky: "cloud",
    // LF (June 13)
    note: "She has forgotten to eat again. Is she hungry? “As hollow as a bamboo horse,” she says. In the evening it’s still a hundred degrees.",
  },
  {
    city: "Assab", place: "now Eritrea", date: "June 14", nm: 241, coords: [42.74, 13.0], lands: 9, leaves: 4,
    // LF (June 14): a better take-off and more fuel; De Telegraaf (Amsterdam), June 14, 1937: perhaps straight on to Karachi
    note: "The papers say that she may go straight on to Karachi. She stops here: the runway is better, and there is more fuel. Tomorrow, thirteen hours in the air.",
  },
  {
    city: "Karachi", place: "British India, now Pakistan", date: "June 15", nm: 1627, coords: [67.0, 24.9], lands: 19, leaves: 7, sky: "cloud",
    // Rich, ch. 21: “probably”, in the words of the British air attaché; the call and the camel
    note: "Probably nobody had ever flown nonstop from the Red Sea to India. Her husband phones from New York. And she rides a camel.",
    art: art("karachi", "Amelia Earhart laughs on top of a camel that is getting up, in front of a very large hangar"),
  },
  {
    city: "Calcutta", place: "India", date: "June 17", nm: 1178, coords: [88.4, 22.6], lands: 16, leaves: 6, sky: "sand",
    // Her dispatch (see Khartoum): the eagles; LF (June 18): the wet ground and the trees
    note: "Over the plains, black eagles dive at the plane. At night it rains, and in the morning the mud won’t let go of the wheels: they clear the trees with nothing to spare.",
  },
  {
    city: "Akyab", place: "Burma", date: "June 18", nm: 291, coords: [92.9, 20.1], lands: 12, leaves: 7, sky: "rain",
    // LF (June 18)
    note: "The monsoon. The rain tears paint off the wings, and they turn back, almost touching the waves. “Two hours and six minutes of going nowhere,” says Noonan.",
    art: art("akyab", "The plane flies just above the waves under a wall of rain. Far away, two golden pagodas show where the land is"),
  },
  {
    city: "Rangoon", place: "Burma", date: "June 19", nm: 268, coords: [96.15, 16.85], lands: 11, leaves: 6.5, sky: "rain",
    // LF (June 19)
    note: "Two hours inside the clouds, seeing nothing. When they open, the first thing is the sun on a golden pagoda, long before the city.",
  },
  {
    city: "Bangkok", place: "Siam", date: "June 20", nm: 315, coords: [100.5, 13.75], lands: 9, leaves: 10.5, sky: "cloud",
    // Reuters, June 20, 1937, in De Limburger, June 21
    note: "Only a stop for fuel. Two passenger planes are going to Singapore as well, and she bets their pilots that she’ll be there first.",
  },
  {
    city: "Singapore", place: "Straits Settlements", date: "June 20", nm: 780, coords: [103.85, 1.3], lands: 17.4, leaves: 6,
    // LF (June 20); De Limburger and De Indische Courant, June 21, 1937
    note: "She wins by ten minutes, and laughs as she takes a picture of the other plane landing. The Dutch pilot says that there was no race.",
    art: art("singapore", "Amelia Earhart, with a camera, laughs as she photographs a passenger plane that is landing"),
  },
  {
    city: "Bandoeng", place: "Dutch East Indies, now Indonesia", date: "June 21", nm: 541, coords: [107.6, -6.9], lands: 11, leaves: 14,
    // Rich, ch. 21, and Noonan’s letters (tighar.org, Helen Day): the instruments, three days, the volcano
    note: "For three days they repair the instruments that she needs for the long flights. One afternoon she looks into the crater of a volcano.",
  },
  {
    city: "Soerabaia", place: "Dutch East Indies, now Indonesia", date: "June 24", nm: 310, coords: [112.75, -7.25], lands: 17, leaves: 7,
    // De Sumatra Post, June 25, 1937; Ric Gillespie, “Finding Amelia” (2006), p. 59: the call from Cheyenne
    note: "Her husband phones from Wyoming. There is a delay, she tells him, but tomorrow they go on to Australia. Tomorrow they go back.",
  },
  {
    city: "Bandoeng", place: "Dutch East Indies, now Indonesia", date: "June 25", nm: 310, coords: [107.6, -6.9], lands: 9, leaves: 15,
    // LF (June 25): one of the most difficult things; Rich, ch. 21: ill, without saying of what
    note: "The weather is good and the engines are perfect, but the instruments fail again. Turning back, she writes, is one of the hardest things she has done in aviation. And she is sick to her stomach.",
    art: art("bandoeng", "Inside a hangar at night, mechanics work on the plane by the light of a lamp. She sits on a box, with a hand on her stomach, and looks at the open door"),
  },
  {
    city: "Soerabaia", place: "Dutch East Indies, now Indonesia", date: "June 26", nm: 310, coords: [112.75, -7.25], lands: 17, leaves: 6.5,
    // Soerabaijasch Handelsblad and De Sumatra Post, June 28, 1937
    note: "The same airfield, two days later. This time every instrument works. On Sunday, at half past six in the morning, they are gone.",
  },
  {
    city: "Koepang", place: "Dutch East Indies, now Indonesia", date: "June 27", nm: 668, coords: [123.6, -10.17], lands: 12, leaves: 6.5,
    // LF (June 27)
    note: "A stone wall keeps the wild pigs off the runway. There is no hangar: they tie the plane to the ground and dress it for the night, while a whole village watches and laughs.",
    art: art("koepang", "The plane, tied to the ground, with covers over its engines and propellers. Wild pigs look over a stone wall"),
  },
  {
    city: "Darwin", place: "Australia", date: "June 28", nm: 445, coords: [130.85, -12.45], lands: 10, leaves: 6.5, sky: "cloud",
    // LF (June 28): the parachutes, and why
    note: "The radio direction finder has failed; a blown fuse is replaced. The parachutes are sent home: over the Pacific, she writes, they would be no help.",
    photo: {
      src: "/photos/amelia/darwin.webp", width: 466, height: 600,
      alt: "Amelia Earhart, Fred Noonan and a man in a white suit unloading bags from the Electra",
      caption: "Darwin, June 28, 1937. Four days left.",
      credit: "Public domain",
      creditUrl: `${COMMONS}Amelia_Earhart_in_Darwin_on_28_June_1937.jpg`,
    },
  },
  {
    city: "Lae", place: "New Guinea", date: "June 29", nm: 1012, coords: [147.0, -6.73], lands: 15, leaves: 10, sky: "cloud",
    // LF (June 30)
    note: "Some 22,000 miles are behind them. The 7,000 that remain are nearly all water. Somewhere beyond the horizon, she writes, lies California.",
    art: art("lae", "The plane, small, at the end of a grass runway that stops at the sea. Beyond it there is only the Pacific"),
  },
  {
    city: "Howland Island", place: "Pacific Ocean", date: "July 2", nm: 2223, coords: [-176.62, 0.81], lands: 8, sky: "cloud",
    note: "A strip of land a mile and a quarter long and ten feet high. The Coast Guard cutter Itasca is waiting beside it, making smoke.",
    art: art("howland", "From the deck of a ship, sailors look up at an empty sky. Behind them, a very flat island and a long trail of black smoke"),
  },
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
  /** The way of Joni’s drive of 1976, as an SVG path on this map */
  joniRoad: string;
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
    joniRoad: toPath({ type: "LineString", coordinates: ROUTES.solo.map(({ coords }) => coords) }) ?? "",
  };
}
