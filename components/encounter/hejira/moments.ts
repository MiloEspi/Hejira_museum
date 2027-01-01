import type { UIText } from "@/lib/i18n";
import { startsOf } from "../song/clock";
import { CHANGE } from "./play";

/** Left, top, width and height, in percent of the window */
type Box = [number, number, number, number];

/** Something in the window that can be touched. It tells its own thing, and offers its lines. */
export interface Thing {
  name: UIText;
  boxes: Box[];
  title: UIText;
  text: UIText;
  /** The lines of lib/lyrics.ts that speak of it, from the first to the last */
  lines: [number, number];
}

/** What there is in the window while she sings some lines */
export interface Moment {
  /** Its picture in public/illustrations/hejira/still-….webp */
  id: string;
  name: UIText;
  title: UIText;
  text: UIText;
  /** For whoever can’t see it */
  alt: UIText;
  /** The first line of lib/lyrics.ts, and the second when the window changes */
  line: number;
  from: number;
  /** The second that is shown when the song isn’t playing */
  rest: number;
  things: Thing[];
}

export const STARTS = startsOf("hejira");
/** This is as far as the window is painted */
export const END = 113.8;

export const MOMENTS: Moment[] = [
  {
    id: "car", name: "The car", title: "Some vehicle", line: 0, from: 0, rest: 16,
    text: "She says “some vehicle”, as if she hadn’t looked. It could be any car, on any road. What matters is that it’s taking her away.",
    alt: "A white, empty road through the windscreen of an old Mercedes, with the star at the end of its white bonnet. Two hands in black gloves hold the thin wheel, and the wipers push the snow away.",
    things: [
      { name: "The star", boxes: [[44, 52, 12, 15]], title: "Bluebird", lines: [0, 0], text: "This is her own car, a white Mercedes 280SE that she called Bluebird. She bought it in 1969, with the first money from her songs. In the spring of 1976 it took her across the country, and she drove home alone. She had no driving licence, so she stayed behind the trucks." },
      { name: "The mirror", boxes: [[41, 10, 18, 9.5]], title: "What she leaves behind", lines: [0, 0], text: "“Hejira” is an English way to write the Arabic word for a journey: the one Muhammad made in the year 622, when it was dangerous to stay in Mecca. She found it in a dictionary. What she liked was the idea of leaving with honour." },
      { name: "The road map", boxes: [[61, 71.5, 21, 9.5]], title: "Before the journey", lines: [0, 0], text: "She sang this song on February 7, 1976, at Duke University in North Carolina. It was called “Traveling” then. The long drive across the country came later. She wrote about leaving first, and then she left." },
    ],
  },
  {
    id: "cafe", name: "The café", title: "Some café", line: 1, from: CHANGE, rest: 35.5,
    text: "Now the car is out there, and she’s behind another window. In the empty lot, some children have had a war with snow. Everybody has gone home, and one line of footprints comes to this door.",
    alt: "The same car, white and long, parked in the snow outside a café. Across the street stand two forts made of snow, with a flag each, and footprints lead from one of them to the café. On the table are a cup of coffee, a black beret and gloves.",
    things: [
      { name: "The two forts", boxes: [[42, 41, 27, 16]], title: "The petty wars", lines: [2, 2], text: "“Petty” means small, about things that don’t matter. The petty wars are the little fights that two people have every day when they live together. Here they are two forts of snow, and a flag for each." },
      { name: "The footprints", boxes: [[46, 58, 14, 17.5]], title: "The defector", lines: [2, 2], text: "A defector is somebody who leaves their own side in a war and goes over to the other one. These steps come out of one fort, and they don’t go to the other fort. They come in here, to have a coffee." },
      { name: "The car", boxes: [[60.5, 57.5, 32, 15.5]], title: "Shell shock", lines: [3, 3], text: "Shells are the big bombs that a cannon fires. “Shell shock” was what they called it, in the First World War, when soldiers were still shaking long after the bombs had stopped. She says that love can do that too." },
    ],
  },
  {
    id: "sky", name: "The sky", title: "Nobody’s fault", line: 4, from: STARTS[4] - 0.25, rest: 62.5,
    text: "Melancholy is a quiet sadness, and there’s some comfort in it. When you’re alone, nobody asks you what’s wrong. It comes in like the grey clouds over the roofs, and it isn’t anybody’s fault.",
    alt: "The same café and the same street. Dark clouds have come in over the roofs, and the light has turned grey.",
    things: [
      { name: "The clouds", boxes: [[28, 7, 42, 21]], title: "A moody sky", lines: [6, 7], text: "“Moody” is a word for people: somebody who is happy now and sad in an hour, and you never know why. She says it of the sky. So the weather is like her, and she is like the weather." },
      { name: "The coffee", boxes: [[57.5, 83, 17, 15]], title: "No need to explain", lines: [4, 5], text: "A table for one. If somebody were sitting there, they would ask her what’s the matter, and she would have to find an answer. The cup doesn’t ask." },
    ],
  },
  {
    id: "two", name: "Two in the glass", title: "What wasn’t said", line: 8, from: STARTS[8] - 0.25, rest: 73,
    text: "It’s darker outside, so the glass begins to work like a mirror. There are two people in it, side by side, and they look in different ways. One of them is not really here.",
    alt: "Two reflections in the window of the café. A woman with long fair hair looks down, with her chin on her hand. Beside her a man looks the other way.",
    things: [
      { name: "Him", boxes: [[57, 21, 25, 53]], title: "A possessive coupling", lines: [8, 9], text: "A couple where each one wants to own the other. In a life like that, many things are never said. The song was about John Guerin, the drummer of her band. She doesn’t say his name." },
      { name: "Her", boxes: [[29, 25, 25, 49]], title: "Returning to myself", lines: [10, 11], text: "“Suppressed” means pushed down inside, so that nobody can see it. When he goes from the glass, she doesn’t look for him. What comes back is what she was before." },
    ],
  },
  {
    id: "everyone", name: "The people", title: "Something of myself", line: 12, from: STARTS[12] - 0.25, rest: 93.6,
    text: "A window shows your reflection only where it’s dark behind it. So when somebody in a dark coat goes by, there she is, on them. Then they’re gone, and it’s the turn of the next one.",
    alt: "People in dark coats go by, close to the window of the café. The reflection of the woman can be seen on their coats.",
    things: [
      { name: "The people", boxes: [[28, 14, 62, 61]], title: "In everyone", lines: [12, 13], text: "A minute ago she wanted to be by herself. Now that she is, she sees something of herself in every stranger. The song does this again and again: she says one thing, and then the opposite is true as well." },
    ],
  },
  {
    id: "lace", name: "The lace", title: "Bolts of lace", line: 14, from: STARTS[14] - 0.25, rest: 110.6,
    text: "“Bolts” are the big rolls of cloth in a shop. Lace is the thin white cloth, full of little holes, that wedding dresses are made of. The snow comes down like that, and then somebody is wearing it.",
    alt: "Evening in the same street, with lights in some windows. In the middle of the road a girl made of snow is waltzing alone, in a wide dress of lace.",
    things: [
      { name: "The dancer", boxes: [[33, 24, 34, 49]], title: "A waltz for one", lines: [14, 15], text: "A waltz is danced by two people, and her arms are ready for the other one. There’s nobody there. This white lace comes back in “Song for Sharon”, the next song on the record, as a wedding dress in a shop window." },
    ],
  },
];

/** Where that line ends when it is heard on its own: before the next one, and before the window changes */
export const untilOf = (line: number) => {
  const next = STARTS[line + 1] - 0.15;
  const change = MOMENTS.find(({ from }) => from > STARTS[line])?.from ?? END;
  return Math.min(next, change - 0.15, END);
};
