import type { UIText } from "@/lib/i18n";
import { startsOf } from "../song/clock";

/** Left, top, width and height, in percent of the room */
export type Box = [number, number, number, number];

/** One thing she names, and the light that shows it */
export interface Moment {
  /** Its picture in public/illustrations/blue-motel */
  id: string;
  /** Its button */
  name: UIText;
  title: UIText;
  text: UIText;
  /** The first line of lib/lyrics.ts that names it. It stays lit until the next moment. */
  line: number;
  /** Where that picture goes. scripts/ilustracion/blue-motel.py says it at the end. */
  light: Box;
  /** What can be tapped */
  spots: Box[];
  /** Where to look, in percent of the room, and how close */
  look: [number, number, number];
}

export const STARTS = startsOf("blue-motel");

/** What is drawn so far ends here: the first line that has no light yet */
export const LAST_LINE = 13;
export const END = STARTS[LAST_LINE];

/** The window without its bars and its curtains, where the rain falls */
export const PANES: Box[] = [[27.3, 13.5, 8.3, 15.7], [36.3, 13.5, 8.3, 15.7], [26.8, 30.5, 8.8, 15.7], [36.3, 30.5, 9, 15.7]];

export const MOMENTS: Moment[] = [
  {
    id: "blue", name: "The blue", title: "Everything is blue", line: 0,
    text: "She says it three times in three lines. First, blue is a colour: the room, and the cover on the bed. Then it’s “the blues,” which means being sad, and is also a kind of slow, sad music. Here it’s all of them at once.",
    light: [0, 0, 100, 100], spots: [[56, 4.5, 8, 20], [27, 82.5, 58, 11]], look: [50, 50, 1],
  },
  {
    id: "phone", name: "The phone", title: "The question", line: 3,
    text: "This is the question of the whole song, and she’ll ask it five times. She doesn’t ask if he loves her. She asks if he’ll still love her when she calls him and she’s down, which means sad. That’s a harder one.",
    light: [34.875, 4.931, 56.125, 89.167], spots: [[72, 44, 11.5, 12]], look: [72, 47, 1.45],
  },
  {
    id: "window", name: "The window", title: "Rain in Georgia", line: 5,
    text: "She was at the DeSoto Beach Motel, by the sea on Tybee Island, half an hour from Savannah. Cellophane is the thin, shiny plastic around a box of chocolates. The palm leaves are black and wet, and the light of the porch makes them shine like that.",
    light: [19.667, 6.736, 41.542, 76.389], spots: [[26, 12, 20, 39]], look: [38, 34, 1.45],
  },
  {
    id: "photo", name: "His picture", title: "The boom-boom pachyderm", line: 9,
    text: "The song is for John Guerin, a jazz drummer, and there are always girls around him. “Boom-boom” is what a drum says. A pachyderm is an animal with very thick skin, like an elephant. So it’s his drums, or it’s him. She lets you choose.",
    light: [0, 7.431, 24.167, 67.778], spots: [[3.4, 34.5, 10, 20]], look: [8, 45, 1.55],
  },
  {
    id: "pills", name: "The bottle", title: "A very silly plan", line: 11,
    text: "German measles is an illness with red spots, and you catch it by being near somebody who has it. Germs are the tiny things that make us ill. So if he tells the girls that he’s got it, none of them will want to sit on his knee.",
    light: [0, 7.431, 25.667, 67.361], spots: [[14.8, 41, 7.4, 14]], look: [17, 47, 1.55],
  },
];
