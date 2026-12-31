import type { UIText } from "@/lib/i18n";
import { startsOf } from "../song/clock";

/** Left, top, width and height, in percent of the room */
export type Box = [number, number, number, number];

/** Something to press in the text of a moment, and what it says then */
export interface Choice {
  id: "his" | "hers";
  label: UIText;
  text: UIText;
}

/** One thing she names, and the light that shows it */
export interface Moment {
  id: string;
  /** Its picture in public/illustrations/blue-motel, when it isn’t called like the moment */
  picture?: string;
  /** Its button */
  name: UIText;
  title: UIText;
  text: UIText;
  /** The second of the song when it lights up. It stays lit until the next moment. */
  from: number;
  /** The first line of lib/lyrics.ts that names it. While the guitar is lit, she sings without words. */
  line?: number;
  /** Where that picture goes. scripts/ilustracion/blue-motel.py says it at the end. */
  light: Box;
  /** What can be tapped */
  spots: Box[];
  /** Where to look, in percent of the room, and how close */
  look: [number, number, number];
  choices?: [Choice, Choice];
  /** What it says when both have been pressed. Without it, there is only one at a time. */
  both?: UIText;
}

export const STARTS = startsOf("blue-motel");

/** Just before the end of the record, or the player would go on to another song */
export const END = 303;

/** What each of them lays down on the table, and the line that says so. The pictures go over the lit table. */
export const LAID: { id: Choice["id"]; line: number; box: Box }[] = [
  { id: "his", line: 35, box: [3.375, 83.75, 17.125, 16.25] },
  { id: "hers", line: 36, box: [18.667, 73.333, 53.708, 18.194] },
];

/** The window without its bars and its curtains, where the rain falls */
export const PANES: Box[] = [[27.3, 13.5, 8.3, 15.7], [36.3, 13.5, 8.3, 15.7], [26.8, 30.5, 8.8, 15.7], [36.3, 30.5, 9, 15.7]];

export const MOMENTS: Moment[] = [
  {
    id: "blue", name: "The blue", title: "Everything is blue", line: 0, from: STARTS[0],
    text: "She says it three times in three lines. First, blue is a colour: the room, and the cover on the bed. Then it’s “the blues,” which means being sad, and is also a kind of slow, sad music. Here it’s all of them at once.",
    light: [0, 0, 100, 100], spots: [[56, 4.5, 8, 20], [27, 82.5, 61, 9]], look: [50, 50, 1],
  },
  {
    id: "phone", name: "The phone", title: "The question", line: 3, from: STARTS[3],
    text: "This is the question of the whole song, and she’ll ask it five times. She doesn’t ask if he loves her. She asks if he’ll still love her when she calls him and she’s down, which means sad. That’s a harder one.",
    light: [34.875, 4.931, 56.125, 89.167], spots: [[72, 44, 11.5, 12]], look: [72, 47, 1.45],
  },
  {
    id: "window", name: "The window", title: "Rain in Georgia", line: 5, from: STARTS[5],
    text: "She was at the DeSoto Beach Motel, by the sea on Tybee Island, half an hour from Savannah. Cellophane is the thin, shiny plastic around a box of chocolates. The palm leaves are black and wet, and the light of the porch makes them shine like that.",
    light: [19.667, 6.736, 41.542, 76.389], spots: [[26, 12, 20, 39]], look: [38, 34, 1.45],
  },
  {
    id: "photo", name: "His picture", title: "The boom-boom pachyderm", line: 9, from: STARTS[9],
    text: "The song is for John Guerin, a jazz drummer, and there are always girls around him. “Boom-boom” is what a drum says. A pachyderm is an animal with very thick skin, like an elephant. So it’s his drums, or it’s him. She lets you choose.",
    light: [0, 7.431, 24.167, 67.778], spots: [[3.4, 34.5, 10, 20]], look: [8, 45, 1.55],
  },
  {
    id: "pills", name: "The bottle", title: "A very silly plan", line: 11, from: STARTS[11],
    text: "German measles is an illness with red spots, and you catch it by being near somebody who has it. Germs are the tiny things that make us ill. So if he tells the girls that he’s got it, none of them will want to sit on his knee.",
    light: [0, 7.431, 25.667, 67.361], spots: [[14.8, 41, 7.4, 14]], look: [17, 47, 1.55],
  },
  {
    id: "keys", name: "The keys", title: "She says her name", line: 13, from: STARTS[13],
    text: "First what he had was germs. Now what he’s got is Joni, like one more illness. It’s the only time on the whole record that she says her own name. She’s on her way home, alone, and he’s been warned.",
    light: [56.583, 70.972, 20, 13.611], spots: [[61, 74.5, 11.5, 7.5]], look: [66, 74, 1.55],
  },
  {
    id: "sign", name: "Her guitar", title: "The man on the drums", from: 130.47,
    text: "She has run out of words, and she goes on singing: doo doo, ooh. Behind her are Chuck Domanico on the double bass, Larry Carlton on the acoustic guitar, Joni herself on the electric one, and very soft drums. The drums are John Guerin’s. She’s singing to him, and he keeps the time.",
    light: [19.708, 6.667, 49.083, 74.583], spots: [[58.8, 25, 8.8, 43.5]], look: [46, 36, 1.4],
  },
  {
    id: "maps", name: "The maps", title: "Two dozen states", line: 18, from: STARTS[18],
    text: "Two dozen is twenty-four. These are the big paper maps that nobody can fold up again. “Coast to coast” is from one ocean to the other: she had gone from Los Angeles to Maine, and then down to Georgia. It’s what she has on the bed instead of him.",
    light: [30.25, 34.097, 31.792, 55.278], spots: [[36, 72, 23, 10]], look: [47, 72, 1.55],
  },
  {
    id: "river", name: "The rug", title: "Underground", line: 23, from: STARTS[23],
    text: "You decide that a love is over, and then it isn’t. It has only gone underground, like a river that goes on running where nobody can see it. “To hang around” is to stay in a place for no good reason. That’s what her feelings do.",
    light: [7.917, 70.069, 83.5, 29.931], spots: [[27, 92, 45, 8]], look: [48, 88, 1.25],
  },
  {
    id: "tv", name: "The television", title: "Like America and Russia", line: 29, from: STARTS[29],
    text: "For thirty years they had been enemies. Both had nuclear bombs, so neither of them dared to begin. That was the Cold War: each side always counting what the other one had. She’s talking about two people who love each other.",
    light: [0, 0, 100, 100], spots: [[89.8, 39, 10.2, 38]], look: [50, 50, 1],
    choices: [
      { id: "his", label: "Against him", text: "“All those pretty girls coming on.” That’s what she has written down on his side: the other women, and his “sneaking round the town.” To sneak is to go somewhere without telling." },
      { id: "hers", label: "Against her", text: "In the song he never gets to speak. But she knows what’s written on her side: “the highway.” When things go wrong, she’s the one who gets into the car. She’s two dozen states away." },
    ],
  },
  {
    id: "table", name: "The table", title: "A peace talk", line: 33, from: STARTS[33],
    text: "A neutral country is on nobody’s side, so two enemies can meet there. In 1975 they had met in Helsinki, in Finland, and it was on every television. She only needs a café. Each of them has to lay something down on the table.",
    light: [0, 61.875, 28.583, 38.125], spots: [[0, 76, 27.5, 24]], look: [12, 86, 1.65],
    choices: [
      { id: "his", label: "He lays down", text: "The other women. Somebody’s scarf, and a telephone number that he won’t need any more." },
      { id: "hers", label: "She lays down", text: "The road. A map, folded for once, and the keys of the car. She doesn’t offer that in any other song." },
    ],
    both: "Now there’s a deal. As far as anybody knows, neither of them signed it. She went back to Los Angeles, and she called him. She asked him to play the drums.",
  },
  {
    id: "quiet", picture: "blue", name: "The silence", title: "Nobody has answered", line: 37, from: STARTS[37],
    text: "It’s the same room, with the same blue bedspread, and she asks him for the fifth time. The phone is right there. The song ends, and it hasn’t rung. She never tells us what he said.",
    light: [0, 0, 100, 100], spots: [], look: [70, 46, 1.25],
  },
];
