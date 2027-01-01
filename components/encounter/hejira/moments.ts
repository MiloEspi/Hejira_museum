import type { UIText } from "@/lib/i18n";
import { LYRIC_TIMINGS } from "@/lib/lyric-timings";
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
/** The song ends here: two seconds more, and the player would go on with another one */
export const END = 400;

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
    id: "cafe", name: "The café", title: "Some café", line: 1, from: CHANGE.cafe, rest: 35.5,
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
    id: "lace", name: "The lace", title: "Bolts of lace", line: 14, from: STARTS[14] - 0.25, rest: 108.6,
    text: "“Bolts” are the big rolls of cloth in a shop. Lace is the thin white cloth, full of little holes, that wedding dresses are made of. The snow comes down like that, and then somebody is wearing it.",
    alt: "Evening in the same street, with lights in some windows. In the middle of the road a girl made of snow is waltzing alone, in a wide dress of lace.",
    things: [
      { name: "The dancer", boxes: [[33, 24, 34, 49]], title: "A waltz for one", lines: [14, 15], text: "A waltz is danced by two people, and her arms are ready for the other one. There’s nobody there. This white lace comes back in “Song for Sharon”, the next song on the record, as a wedding dress in a shop window." },
    ],
  },
  {
    id: "roads", name: "Two roads", title: "Neither is easy", line: 16, from: CHANGE.roads, rest: 127,
    text: "Two cars leave from the same place. One takes the straight road, and the other goes from side to side across the valley. She sings about both ways to live, and she says that neither of them is easy.",
    alt: "A wide snowy valley, seen from the side window of the car. A straight road and a winding one cross it, with a small white car on each, and both go to the same mountains. On the empty seat there is a guitar case.",
    things: [
      { name: "The winding road", boxes: [[38,24,26,50]], title: "The breadth of extremities", lines: [18, 18], text: "“Breadth” is how wide something is. This is for somebody who wants to see all of it, from one extreme to the other: very happy, very sad, very far from home." },
      { name: "The straight road", boxes: [[64,24,14,50]], title: "Some straighter line", lines: [19, 19], text: "The other way is to choose one thing and stay on it: a house, a person, a job. It takes you to the same mountains. Nobody can tell you which road is better, and she doesn’t try." },
      { name: "The empty seat", boxes: [[70,60,28,39]], title: "To resign", lines: [17, 17], text: "“Resign” means to stop fighting and accept what there is. You can give up, or you can refuse to, and it’s hard both ways. Where somebody else could sit, there’s a guitar." },
    ],
  },
  {
    id: "rock", name: "The rock", title: "Thaw or freeze", line: 20, from: CHANGE.rock, rest: 150.5,
    text: "Two people sit on a rock in the cold, and something has to happen. “Thaw” is what ice does when it turns into water again. They’ll get warm together, or they’ll freeze. She doesn’t say which.",
    alt: "A couple sit on a big rock in the snow, with their backs to us. On one side the snow is melting and the first flowers have come up. On the other, ice hangs from the stone.",
    things: [
      { name: "The warm side", boxes: [[35,18,18.5,53]], title: "They thaw", lines: [20, 21], text: "On this side the snow is going. Water falls from the stone, and the first flowers are out. All it takes is that one of them says something." },
      { name: "The cold side", boxes: [[53.5,18,31,53]], title: "They freeze", lines: [20, 21], text: "On this side there’s ice on the same stone. A minute ago the song was about her. Now she’s looking at two strangers, and perhaps it’s about her again." },
    ],
  },
  {
    id: "pines", name: "The pines", title: "One word", line: 22, from: STARTS[22] - 0.25, rest: 165.5,
    text: "She stops the story and says one word: “Listen.” There’s music somewhere behind the trees. Other people are dancing in there, where it’s warm, and she hears it from out in the snow.",
    alt: "A dark wood of pine trees in the snow. Far away, between the trunks, a dance hall has its windows lit, and music comes out of it as five lines of snow with notes on them.",
    things: [
      { name: "The dance hall", boxes: [[46,38,24,22]], title: "Benny Goodman", lines: [22, 24], text: "He played the clarinet, and in the late thirties a whole country danced to his band. “Strains” are pieces of music that reach you from far away, a little now and a little later." },
      { name: "The music", boxes: [[28,8,18,42]], title: "A real clarinet", lines: [23, 24], text: "There’s a clarinet on the record too. It isn’t Goodman’s: Abe Most plays it, and he was known for playing that music. It sounds far away, like this, and you can look for it again at the end of the song." },
    ],
  },
  {
    id: "hand", name: "The hand", title: "The slightest touch", line: 25, from: CHANGE.hand, rest: 183,
    text: "She says that she’s glad to be on her own, and it’s true. Then a stranger’s hand touches hers for a second, and her whole body answers. “Slightest” means the smallest there can be.",
    alt: "The counter of a café, from above. The hand of a stranger has just touched hers, beside a cup of coffee, and there are rings on the coffee.",
    things: [
      { name: "The two hands", boxes: [[10,45,44,50]], title: "Trembling in my bones", lines: [27, 28], text: "To tremble is to shake a little, without wanting to. Nobody has done anything to her. It’s only that she hadn’t been touched for a long time, and she finds out now." },
      { name: "The coffee", boxes: [[54,33,28,33]], title: "Porous", lines: [25, 26], text: "A porous thing is full of tiny holes, like a lump of sugar, and everything gets in. “Travel fever” is wanting to leave so much that it feels like an illness. On the road, she has nothing to protect her." },
    ],
  },
  {
    id: "steps", name: "The steps", title: "A whole life", line: 29, from: CHANGE.steps, rest: 211,
    text: "These steps begin at the door of a hospital and cross the whole window. For a while, somebody walks beside them. Nobody who finds them now could say whose they were.",
    alt: "A snowy field from the window of a room. Footprints leave the door of a small hospital and go across the field. Other footprints come near them.",
    things: [
      { name: "The hospital", boxes: [[26,26,13,23]], title: "The forceps", lines: [32, 32], text: "Forceps are the metal tool that a doctor sometimes uses to help a baby out. It’s a cold word for the first minute of a life. The stone, at the other end, is the one on a grave." },
      { name: "The footprints", boxes: [[33,48,58,22]], title: "Come and go unknown", lines: [29, 31], text: "“Superficial” is what stays on the surface. She says that each of us is that, and deep as well, both at once. And from outside, all that people see is where we walked." },
    ],
  },
  {
    id: "stones", name: "The stones", title: "Stone and paper", line: 33, from: STARTS[33] - 0.25, rest: 241,
    text: "The steps end at some stones with names on them. Here inside, by the window, there’s a notebook. Both of them are for the same thing: so that somebody remembers you.",
    alt: "The same window in the evening. The footprints end in a small graveyard with a black bird on the fence. On the sill there is an open notebook, and its handwriting turns into the marks of a bird.",
    things: [
      { name: "The gravestones", boxes: [[30,50,34,26], [65,50,27,11]], title: "Granite markers", lines: [33, 34], text: "Granite is one of the hardest stones there are. A name that is cut in it can be read for hundreds of years. “Finality” is the end of everything, and “eternity” is what has no end. She puts them together." },
      { name: "The notebook", boxes: [[64,62,23,22]], title: "Chicken scratching", lines: [35, 36], text: "That’s what you call very bad handwriting, because hens leave marks like that on the ground. She means her own songs. Beside the granite they look like a joke. And here you are, reading one." },
    ],
  },
  {
    id: "church", name: "The candles", title: "Thirty years", line: 37, from: CHANGE.church, rest: 261.4,
    text: "In a church, people light a candle when they want to ask for something. Some of these are burning, and some have gone out. She was thirty-two, and she had already seen both many times.",
    alt: "The inside of a dark church. A round window of coloured glass has a sun in the middle, with two tall windows on each side. Below there are three rows of candles, and most of them are lit.",
    things: [
      { name: "The wax", boxes: [[14,71,72,28]], title: "Like tears", lines: [37, 38], text: "Wax is what candles are made of. The fire melts it, and it runs down the side and goes hard again, like a tear that stays there." },
      { name: "The coloured glass", boxes: [[34,5,32,52]], title: "The hope and the hopelessness", lines: [39, 40], text: "“To witness” is to see something with your own eyes and be able to tell it. She doesn’t say which of the two she feels. She says that she has been there, watching, for thirty years." },
    ],
  },
  {
    id: "planets", name: "The planets", title: "Only particles", line: 41, from: STARTS[41] - 0.25, rest: 283.5,
    text: "There was dust in the light of the church. Look at it for long enough, and each speck is a world that goes around the sun. From out there, a fight between two people is nothing at all.",
    alt: "Space, with the sun and some planets on their orbits. A red thread ties the Earth to another small world beside it.",
    things: [
      { name: "The sun", boxes: [[32,19,16,27]], title: "I know, I know", lines: [41, 42], text: "She says it twice, as you do when somebody tells you a thing that you’ve heard too often. She knows how small we are. It doesn’t help." },
      { name: "The red thread", boxes: [[51,27,16,22]], title: "Tied to someone", lines: [43, 44], text: "“Bound” is another word for tied. To see things from that far away, you would have to be alone up there. And there’s always somebody at the other end." },
    ],
  },
  {
    id: "hotel", name: "The hotel", title: "White flags", line: 45, from: CHANGE.hotel, rest: 306,
    text: "A winter night, high up in a hotel. Smoke comes out of the chimneys, and from here it looks like white flags. In a war, that’s how you say: stop, I don’t want to fight any more.",
    alt: "A city at night from the window of a hotel, with snow on the roofs and a big moon. The smoke of the chimneys waves like white flags, and a tall building of mirrors reflects it all. On the sill there is a black telephone.",
    things: [
      { name: "The smoke", boxes: [[30,38,28,22]], title: "A truce", lines: [45, 46], text: "A truce is when both sides stop fighting for a while. It isn’t peace. It’s still the petty war from the beginning of the song, and now somebody is asking for a rest." },
      { name: "The bank", boxes: [[58,9,21,65]], title: "In the mirrors", lines: [47, 48], text: "The new bank is covered in glass, and the old chimneys are in it again, the other way round. So she sees the truce twice, and both times from far away: through a window, and in a mirror." },
    ],
  },
  {
    id: "again", name: "Once more", title: "Where it began", line: 49, from: CHANGE.again, rest: 346.8,
    text: "The same road, the same car, the same café. She sings the same three lines again. Then comes the fourth, and there’s a second line of footprints in the snow. This one goes back.",
    alt: "The café and the street of the beginning, with the white car outside. Now there are two lines of footprints: a blue one that comes from the fort, and a red one that goes back to it.",
    things: [
      { name: "The red footprints", boxes: [[43,56,18,27]], title: "Until love sucks me back", lines: [52, 52], text: "It’s how the sea takes the sand from under your feet when a wave goes out. She doesn’t say that she’ll decide to go back. She says that it will happen to her." },
    ],
  },
  {
    id: "circle", name: "The circle", title: "The first verse and the last", line: 52, from: 348, rest: 365,
    text: "On the left, the beginning of the song, and on the right, the end. Between them there are five minutes, and only one line has changed. She has left, and she knows that she may go back. So the song could begin again.",
    alt: "The window in two halves, with the same café in both. On the left there is one line of footprints, and on the right there are two: the second one goes back to the fort.",
    things: [],
  },
];

/** Where that line ends when it is heard on its own: a little after its last word, before the next line, and before the window changes */
export const untilOf = (line: number) => {
  const next = Math.min((STARTS[line + 1] ?? END) - 0.15, LYRIC_TIMINGS.hejira[line][1] + 1.5);
  const change = MOMENTS.find(({ from }) => from > STARTS[line])?.from ?? END;
  return Math.min(next, change - 0.15, END);
};
