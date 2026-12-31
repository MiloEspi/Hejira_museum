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
/** The same for the night of Fort Worth */
export const WHOLE_LIVE = 539;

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
  /** Drawn by scripts/ilustracion/sharon.py and sharon_b, _c and _d. Those in "ref" were already on the page */
  moments: Moment[];
  facts: Fact[];
  /** The first lines, apart from the rest: a drawing that doesn't move and can't be tapped */
  still?: Moment;
  /** The first lines, apart from the rest: the skaters that are counted */
  rink?: Moment;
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
    lines: [8, 12],
    moments: [
      { art: "sharon/bridge-kids", lines: 2, alt: "Three children seen from behind on the great steel arch of a bridge: one climbs, one walks on the top with open arms, one sits and looks at the river" },
      { art: "sharon/girders", lines: 2, alt: "Two men in helmets walk along a steel beam. Far below them, between the towers, the taxis of Manhattan look like crumbs" },
    ],
    facts: [
      { name: "The bridge|fact", line: 8, text: "She doesn’t say which one. In Kahnawake, a Mohawk town across the river from Montreal, there were big steel bridges close to home. We haven’t found anybody who tells of children climbing them: the drawing is imagined." },
      { name: "The way home", line: 10, text: "Many of the fathers worked in New York all week, and drove home to Kahnawake at the weekend. Before the highway of the sixties, it took them twelve hours." },
      { name: "The fear", line: 11, text: "People used to say that these men weren’t afraid of heights. They say something else: they’re as afraid as anybody, and they learn to work with it." },
    ],
    box: [800, 104, 290, 150], number: [772, 122], sewn: [961, 208],
  },
  {
    title: "The harbour", gist: "The Statue, a game of bingo, and a face that can’t keep a secret.",
    lines: [12, 21],
    moments: [
      { art: "sharon/liberty-deck", lines: 2, alt: "The empty bench of the ferry, with a beret and an instrument case on it. Through the window, the Statue of Liberty with her torch lit" },
      { art: "sharon/bingo", lines: 3, alt: "Bingo night in a church: rows of people with their heads down, a board full of numbers, and a hand that holds a red bean over a card" },
      { art: "sharon/poker", lines: 4, alt: "A poker table seen from her chair. The others have no face. In her own cards, the Queen of Hearts is crying" },
    ],
    facts: [
      { name: "The Statue", line: 12, text: "The ferry goes past the Statue, and Joni talks to her as people talk to a saint. A moment later she’s in a real church, and all she wants there is to play." },
      { name: "The bingo", line: 15, text: "In New York State, churches have been allowed to hold bingo since 1957, as long as the money goes to a good cause. A church was a normal place to try your luck." },
      { name: "The sheep", line: 16, text: "A “flock” is a group of sheep, and also the people of a church. To “fleece” is to cut off the wool, and also to take somebody’s money. She goes in to be sheared with all the others." },
      { name: "The queen", line: 20, text: "Look at her cards. She can hide them from the table. What she can’t hide is what the Queen of Hearts is doing." },
    ],
    box: [446, 680, 110, 186], number: [412, 790], sewn: [500, 838],
  },
  {
    title: "Bleecker Street", gist: "A fortune teller, a candle and eighteen dollars.",
    lines: [21, 25],
    moments: [
      { art: "ref/fortune-teller", lines: 2, alt: "A fortune teller’s window at night, with a pink neon hand, a candle, two cards and a crystal ball" },
      { art: "sharon/candle", lines: 2, alt: "Two hands around a lit candle. In the smoke, some dollar bills go up, already burning" },
    ],
    facts: [
      { name: "The woman", line: 21, text: "We don’t know who she was. “Gypsy” is an old word for the Roma people, and many of them don’t like it. That’s why you only see her hands." },
      { name: "The joke", line: 22, text: "Joni says that she went in as a kind of joke. But she stayed for the candle, and she remembered the price." },
      { name: "The bills", line: 24, text: "Eighteen dollars of 1976 are about a hundred today. You can count them while they burn: a ten, a five and three ones." },
    ],
    box: [716, 654, 90, 110], number: [880, 720], sewn: [754, 766],
  },
  {
    title: "The junction", gist: "The place where she left him, and the city she came to.",
    lines: [25, 33],
    moments: [
      { art: "sharon/junction", lines: 2, alt: "One railway track becomes two. A man walks away along one of them, and Joni, with a suitcase, along the other" },
      { art: "sharon/big-apple", lines: 2, alt: "From the back seat of a taxi: a bridge, the lit towers of Manhattan, and a hand with a bitten red apple. In the mirror you can still see the prairie" },
      { art: "sharon/moth", lines: 4, alt: "At night, a moth with wings of lace goes round a lamp that has already burned it once" },
    ],
    facts: [
      { name: "The two tracks", line: 26, text: "We don’t know which junction it was. Nobody has said that she came by train, either. But there’s no better word for the place where two people go different ways." },
      { name: "The apple|city", line: 27, text: "“The Big Apple” was an old name for New York that had just come back. The city’s tourist office had taken it up in 1971, to bring visitors. Keep the apple in mind: there’s another one at the end." },
      { name: "The mirror", line: 28, text: "Look in the mirror of the taxi. She has arrived, and the tracks are still behind her." },
      { name: "The moth", line: 29, text: "There’s no moth in the song. We drew it because it does what she says: it knows the lamp, and it goes back. It’s dressed in lace, too." },
    ],
    box: [446, 164, 84, 100], number: [566, 226], sewn: [470, 258],
  },
  {
    title: "The telephone", gist: "Bad news, and friends who call to help.",
    lines: [33, 48],
    still: { art: "sharon/telephone", lines: 4, alt: "A telephone on a table, by a window, when it begins to get light" },
    moments: [
      { art: "sharon/calls", lines: 4, alt: "The front of a house in the evening. In each of six windows somebody is on the telephone, and one red wire goes through all of them. In the last one, alone, is Joni" },
      { art: "sharon/advice", lines: 3, alt: "On a kitchen table, some baby shoes, a collecting box and a little tree in a pot. The telephone is off the hook, and it’s still talking" },
      { art: "sharon/her-answer", lines: 4, alt: "From a dark corridor, with the telephone off the hook, you see Joni out in the street. She’s walking towards the lights of a bar" },
    ],
    facts: [
      { name: "The wire", line: 37, text: "Everybody is calling everybody. The red wire goes from window to window, and the last one is hers." },
      { name: "The names", line: 41, text: "Dora, Mama and Betsy. We don’t know who Dora and Betsy were. “Mama” comes back at the ice rink: the stockings are hers." },
      { name: "The little tree", line: 43, text: "She had already done something about ecology. In 1970 she sang in Vancouver without being paid, in the concert that raised the money for the first Greenpeace voyage." },
      { name: "Her answer", line: 46, text: "She isn’t laughing at the good causes. She says that they’re noble, and that there are lovely landscapes to see. And then she tells the truth." },
    ],
    box: [680, 474, 100, 142], number: [634, 540], sewn: [724, 620],
  },
  {
    title: "Maidstone", gist: "Two little girls, and all the weddings in town.",
    lines: [48, 56],
    moments: [
      { art: "sharon/wedding", lines: 4, alt: "A bride and groom come out of a small wooden church. In front, seen from behind among the coats of the grown-ups, a little girl with a white bow doesn’t miss a thing" },
      { art: "ref/prairie-tracks", lines: 2, alt: "A girl on a swing by the railway, with three grain elevators behind her" },
      { art: "sharon/swing", lines: 2, alt: "What she sees from the top of the swing: her red shoes, the town far below, and a cloud shaped like a wedding dress" },
    ],
    facts: [
      { name: "The town", line: 49, text: "Two blocks, one church and one hotel: that’s how somebody described the Maidstone of those years. A wedding was something to see." },
      { name: "The groom", line: 51, text: "At home she played weddings with another girl. Joni has said that she always had to be the groom." },
      { name: "The train", line: 52, text: "The railway went past her house. Every day there was a train, and she used to wave at it from her window." },
      { name: "The cloud", line: 54, text: "An illusion is something beautiful that isn’t really there. From the swing, that cloud has a veil." },
    ],
    box: [44, 94, 238, 150], number: [120, 300], sewn: [250, 234],
  },
  {
    title: "The town rink", gist: "First the kisses, and then the tears.",
    lines: [56, 64],
    moments: [
      { art: "sharon/town-rink", lines: 3, alt: "A small town’s ice rink at night, under strings of lights. A blond boy skates ahead, a girl goes after him, and the line between the two of them on the ice is made of lace" },
      { art: "sharon/nylons", lines: 1, alt: "Two hands tie a white skate. Under the rolled hem of the jeans, some nylon stockings show" },
      { art: "sharon/veil", lines: 4, alt: "What you see from inside a bride’s veil: two bells, a lit church and a couple kissing, and two tears caught in the lace" },
    ],
    facts: [
      { name: "Reggie", line: 56, text: "We don’t know his surname, or whether he knows that he’s in a song. “Golden” is how she saw him." },
      { name: "The stockings", line: 59, text: "Nylon stockings were for grown women, and jeans were for playing. She wore both at the same time, and only one of them showed." },
      { name: "The order", line: 60, text: "At the weddings she saw the tears first, and then the kisses. With Reggie she learned that outside the church it goes the other way round." },
      { name: "The veil", line: 63, text: "It’s thin, and it’s in front of everything. Look on the right: her hand is there. She could lift it." },
    ],
    box: [282, 112, 140, 100], number: [472, 108], sewn: [350, 200],
  },
  {
    title: "Wollman Rink", gist: "Twenty-nine skaters, seen from a window.",
    lines: [64, 72],
    rink: { art: "sharon/wollman", lines: 2, alt: "From a high window, a lit ice rink in Central Park, with twenty-nine people skating on their own and in pairs" },
    moments: [
      { art: "sharon/blank-face", lines: 2, alt: "A window seen from outside, with books and flowers on the sill. Behind the glass there’s a woman with a beret and no face, and the skaters go round in the reflection" },
      { art: "sharon/tray", lines: 4, alt: "A waiter’s hand holds a silver tray with an open book and some flowers. On the wall, their shadow is a snake" },
    ],
    facts: [
      { name: "The window", line: 64, text: "That night she had a room at the Plaza, a hotel beside Central Park. From up there you can see the rink." },
      { name: "The face", line: 67, text: "The blank face is her own, as somebody on the ice would see it. She sings “stares” five times, and nothing else happens in that window." },
      { name: "The shadow", line: 71, text: "Reason and feeling arrive on a tray, like two good servants. Look at the shadow that they make. You’ll see that animal again in a moment." },
    ],
    box: [768, 440, 116, 68], number: [950, 508], sewn: [826, 492],
  },
  {
    title: "Two lives|place", gist: "What each of them has, and what each of them kept.",
    lines: [72, 80],
    moments: [
      { art: "ref/sharon-bell", lines: 2, alt: "Sharon Bell from behind on her farm at sunset, with the letter in her hand" },
      { art: "ref/snake-bracelet", lines: 2, alt: "A woman’s arm, with a diamond snake wound around it, reaches for a red apple" },
      { art: "sharon/two-lands", lines: 4, alt: "Under the same evening sky, Sharon sings on the porch of her farm for her people, and Joni, with her instrument, looks at the green fields. A thread of lace joins the two of them" },
    ],
    facts: [
      { name: "The snake", line: 75, text: "It’s a bracelet made of diamonds. The snake and the apple come from the same old story, the one about the woman who wanted to know." },
      { name: "Sharon’s voice", line: 76, text: "She used it. After this song came out, she went to a studio in Saskatoon and made a record, only for her family and friends." },
      { name: "The green pastures", line: 79, text: "They come from a psalm of the Bible, where a tired person is allowed to lie down. “By and by” means one day, without hurry." },
    ],
    box: [634, 204, 114, 84], number: [806, 270], sewn: [690, 278],
  },
];

/** Where the skates of each of the twenty-nine are in wollman.svg, in hundredths of its width and its height: sharon_d.py --places */
export const SKATERS: [x: number, y: number][] = [[39.5, 35.1], [58.3, 34.8], [61.6, 35.3], [79.3, 43.3], [83.5, 54.0], [86.7, 54.5], [77.2, 67.1], [80.4, 67.6], [62.5, 74.7], [39.1, 75.1], [42.3, 75.6], [19.7, 66.4], [23.0, 66.9], [15.9, 56.6], [20.4, 43.1], [23.6, 43.6], [44.8, 42.0], [48.0, 42.5], [67.5, 46.7], [67.7, 61.7], [71.0, 62.2], [54.0, 68.1], [31.0, 62.7], [34.3, 63.2], [30.2, 50.0], [56.7, 53.4], [60.0, 53.9], [50.0, 60.0], [43.1, 52.8]];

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
