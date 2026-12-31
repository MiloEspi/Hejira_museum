import type { UIText } from "@/lib/i18n";
import { LYRIC_TIMINGS } from "@/lib/lyric-timings";
import type { Moment } from "../song/Strip";

export const SONG = "sharon";

const TIMES = LYRIC_TIMINGS["song-for-sharon"];
/** When she begins and ends each line, in seconds */
export const STARTS = TIMES.map(([start]) => start);
export const ENDS = TIMES.map(([, end]) => end);
/** A little before the video ends: after that the player would go on with another song */
export const WHOLE = 512;

/** Something in a drawing that has a story, and the line it belongs to */
export interface Fact {
  name: UIText;
  text: UIText;
  line: number;
}

export interface Place {
  title: UIText;
  gist: UIText;
  /** Which lines of lib/lyrics.ts: the first, and the one after the last */
  lines: [number, number];
  /** Drawn by scripts/ilustracion/sharon.py. None: still to be drawn */
  moments?: Moment[];
  facts?: Fact[];
  /** On the map, in units of the picture: what can be tapped, the number, and where the thread is sewn */
  box: [left: number, top: number, width: number, height: number];
  number: [number, number];
  sewn: [number, number];
}

/** The size of public/illustrations/sharon/letter-view.webp, painted by scripts/ilustracion/sharon_mapa.py */
export const MAP = { width: 1120, height: 1280 };

/** The eleven parts of the letter, in the order she sings them */
export const PLACES: Place[] = [
  {
    title: "Staten Island", gist: "She went to buy a mandolin, and she saw a wedding dress.",
    lines: [0, 4],
    moments: [
      { art: "sharon/letter-desk", lines: 1, alt: "A letter half written on a hotel desk at night, and a lit ice rink far below the window" },
      { art: "sharon/mandolin-shop", lines: 1, alt: "Joni from behind, in a shop full of old mandolins and guitars, holds a big one up to the window" },
      { art: "ref/dress-window", lines: 2, alt: "A long white wedding dress in a shop window, with Joni’s reflection in the glass" },
    ],
    facts: [
      { name: "The letter", line: 0, text: "The man who sold her the instruments always said that she began the song on the boat back. She remembers the hotel, late at night. This is the hotel." },
      { name: "The mandolin", line: 1, text: "It was bigger than a mandolin. She took home a mandocello from 1915, with a deep voice, and an old guitar. But “mandolin” sings better." },
      { name: "The dress", line: 2, text: "We don’t know which shop it was. We know what she did next: she thought of Sharon." },
    ],
    box: [155, 1024, 182, 180], number: [104, 1096], sewn: [246, 1214],
  },
  {
    title: "The ferry", gist: "She goes back on a boat full of cars, and the dress goes with her.",
    lines: [4, 8],
    moments: [
      { art: "sharon/ferry-belly", lines: 1, alt: "The orange ferry with its side cut open, full of cars, between the Statue of Liberty and Manhattan" },
      { art: "sharon/ferry-wake", lines: 1, alt: "Joni from behind, at the back of the ferry. The white water behind the boat is a strip of lace that comes from a lit window on the shore" },
      { art: "sharon/next-girl", lines: 2, alt: "In the evening, a girl in a red coat puts her hand on the shop window. In the glass, she is wearing the dress" },
    ],
    facts: [
      { name: "The cars", line: 4, text: "It’s true that the boat was full of cars. Each one could carry forty, and some three thousand people. Since 2001 it only takes people." },
      { name: "The ticket", line: 4, text: "Twenty-five cents, there and back. Until the summer before, it had cost five." },
      { name: "The white water", line: 5, text: "Here she names the lace for the first time. So much boat and so many cars, and what she carries home is a dress that she didn’t buy." },
      { name: "The next girl", line: 6, text: "Joni didn’t see her. She imagines her: somebody else will stop at that window, and want the same day." },
    ],
    box: [450, 914, 270, 110], number: [768, 1002], sewn: [582, 1032],
  },
  {
    title: "The bridge", gist: "Children who climb a bridge in Canada, and their fathers, who build New York.",
    lines: [8, 12], box: [800, 104, 290, 150], number: [772, 122], sewn: [961, 208],
  },
  {
    title: "The harbour", gist: "The Statue, a game of bingo, and a face that can’t keep a secret.",
    lines: [12, 21], box: [446, 680, 110, 186], number: [412, 790], sewn: [500, 838],
  },
  {
    title: "Bleecker Street", gist: "A fortune teller, a candle and eighteen dollars.",
    lines: [21, 25], box: [716, 654, 90, 110], number: [880, 720], sewn: [754, 766],
  },
  {
    title: "The junction", gist: "The place where she left him, and the city she came to.",
    lines: [25, 33], box: [446, 164, 84, 100], number: [566, 226], sewn: [470, 258],
  },
  {
    title: "The telephone", gist: "Bad news, and friends who call to help.",
    lines: [33, 48], box: [680, 474, 100, 142], number: [634, 540], sewn: [724, 620],
  },
  {
    title: "Maidstone", gist: "Two little girls, and all the weddings in town.",
    lines: [48, 56], box: [44, 94, 238, 150], number: [120, 300], sewn: [250, 234],
  },
  {
    title: "The town rink", gist: "First the kisses, and then the tears.",
    lines: [56, 64], box: [282, 112, 140, 100], number: [472, 108], sewn: [350, 200],
  },
  {
    title: "Wollman Rink", gist: "Twenty-nine skaters, seen from a window.",
    lines: [64, 72], box: [768, 440, 116, 68], number: [950, 508], sewn: [826, 492],
  },
  {
    title: "Two lives|place", gist: "What each of them has, and what each of them kept.",
    lines: [72, 80], box: [634, 204, 114, 84], number: [806, 270], sewn: [690, 278],
  },
];

/** When each part begins */
export const BEGINS = PLACES.map(({ lines: [first] }) => STARTS[first]);
/** Where each part stops when only that part was asked for: after its last line, and always before the next one */
export const STOPS = PLACES.map(({ lines: [, last] }) => Math.min(ENDS[last - 1] + 1.2, (STARTS[last] ?? WHOLE) - 0.6));

/** The dress, and the four times she names the lace. `place` counts from 0 */
export const LACE: { line: number; place: number; when: UIText; means: UIText }[] = [
  { line: 2, place: 0, when: "In the window", means: "She doesn’t say “lace” yet. There is only a dress, and it stops her." },
  { line: 5, place: 1, when: "On the ferry", means: "All that way for something thin and white. She is laughing at herself a little." },
  { line: 51, place: 7, when: "At a wedding, as a child", means: "The lace is a costume. A wedding is the best show in town, and she goes to all of them." },
  { line: 57, place: 8, when: "On the ice", means: "She thought that she was running after a boy. She was running after the wedding." },
  { line: 62, place: 8, when: "Now", means: "The lace is a veil. It’s pretty, and it’s still in front of her eyes." },
];

/* ───────── The thread ───────── */

type Point = [x: number, y: number];

/** Where the thread goes between one place and the next, so that it doesn't cover them */
const THROUGH: Point[][] = [
  [[440, 1120]],
  [[850, 900], [908, 640], [926, 420]],
  [[790, 310], [590, 500], [540, 680]],
  [[620, 810]],
  [[596, 640], [556, 430]],
  [[560, 420], [620, 600]],
  [[560, 650], [330, 520], [230, 350]],
  [[300, 252]],
  [[520, 330], [680, 420]],
  [[766, 372]],
];

/**
 * A thread through some places, as a smooth curve: its drawing, how far each place is from its beginning, and where any point of it is.
 * Worked out once, the same on the server and in the browser.
 */
function sew(places: Point[], through: Point[][]) {
  const all = places.flatMap((place, i) => [place, ...(through[i] ?? [])]);
  const stops = places.map((_, i) => through.slice(0, i).reduce((n, via) => n + via.length + 1, 0));
  const points: { x: number; y: number; at: number }[] = [];
  const at: number[] = [];
  const STEPS = 16;
  all.forEach((b, i) => {
    const [a, c, d] = [all[i - 1] ?? b, all[i + 1] ?? b, all[i + 2] ?? all[i + 1] ?? b];
    for (let step = 0; step < (i === all.length - 1 ? 1 : STEPS); step++) {
      const t = step / STEPS;
      const [x, y] = [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3));
      const last = points.at(-1);
      points.push({ x, y, at: last ? last.at + Math.hypot(x - last.x, y - last.y) : 0 });
      if (step === 0 && stops.includes(i)) at.push(points.at(-1)!.at);
    }
  });
  return {
    drawing: points.map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(""),
    /** How much thread there is up to a place. 2.5 is halfway between the third and the fourth. */
    lengthTo(place: number) {
      const from = Math.max(0, Math.min(places.length - 1, Math.floor(place)));
      const next = at[from + 1] ?? at[from];
      return at[from] + (next - at[from]) * (place - from);
    },
    /** The point of the map where that much thread ends */
    pointAt(length: number) {
      const found = points.findIndex((point) => point.at >= length);
      const i = found < 0 ? points.length - 1 : Math.max(1, found);
      const [a, b] = [points[i - 1], points[i]];
      const part = Math.min(1, Math.max(0, (length - a.at) / (b.at - a.at || 1)));
      return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part };
    },
  };
}

/** Through the eleven places */
export const LETTER_THREAD = sew(PLACES.map(({ sewn }) => sewn), THROUGH);

/** Only through the places where there is lace: the dress, the ferry, the weddings and the rink */
const LACY = [0, 1, 7, 8];
export const LACE_THREAD = sew(LACY.map((place) => PLACES[place].sewn), [THROUGH[0], [[430, 760], [330, 480], [240, 330]], THROUGH[7]]);
export const LACE_ENDS = LACY.length - 1;

/** Where the thread is at that second of the song: it waits in each place, and goes to the next one while she doesn't sing */
export function placeAt(seconds: number) {
  const place = Math.max(0, BEGINS.findLastIndex((start) => seconds >= start));
  const next = BEGINS[place + 1];
  if (next === undefined) return place;
  const leaves = Math.min(ENDS[PLACES[place].lines[1] - 1], next - 1.5);
  return place + Math.max(0, (seconds - leaves) / (next - leaves));
}
