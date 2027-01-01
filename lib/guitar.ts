const TRANSCRIPTION = "https://jonimitchell.com/music/transcription.cfm?id=";
const LIBRARY = "https://jonimitchell.com/library/view.cfm?id=";

interface Source { name: string; url: string }

/** A stretch of a YouTube video, in seconds */
export interface Clip {
  video: string;
  from: number;
  until: number;
  who: string;
  what: string;
  /** Where each chord of the move sounds, in the order of its shapes. null: it isn’t in the video without a voice. */
  chords?: ([from: number, until: number] | null)[];
}

export interface Move {
  title: string;
  text: string;
  /** The fret of each string, from the thickest: "557755". With spaces when a fret has two digits. x is a string she doesn't play. */
  shapes: { frets: string; says: string; /** How long it lasts, in sixteenths: 16 when it isn’t said */ steps?: number }[];
  /** Someone playing it, to hear it on a real guitar */
  clip?: Clip;
}

export interface SongGuitar {
  /** From the thickest string to the thinnest, with the octave */
  tuning: [string, string, string, string, string, string];
  /** Joni's own way of writing it: the lowest note, then the fret where each string gives the next one */
  notation: string;
  /** The name guitar players give it, when it has one */
  called?: string;
  /** Something to know about the name */
  alias?: string;
  /** The chord of the six open strings, in musicians' words */
  chord: string;
  /** What that chord does to the ear */
  says: "It asks" | "It answers" | "It’s sad";
  /** What the tuning does in this song: in one sentence, and then why */
  does: string;
  why: string;
  /** Two things her hand does in this song, to hear and see */
  moves: [Move, Move];
  /** About the open strings of this song, after the explanation of the chords that ask */
  asks: string;
  /** Songs with almost the same tuning. {Title|slug} is a link. */
  near: string;
  /** When the people who worked it out by ear don't agree */
  doubt?: string;
  /** About her guitar on this song only */
  guitar: string;
  band: { name: string; text: string }[];
  sources: Source[];
}

const JACO = "Fretless bass. His main one in those years was a second-hand Fender from 1962 with the frets taken out.";

const chords = (who: string, id: number): Source => ({ name: `Her chords in this song, worked out by ${who}`, url: `${TRANSCRIPTION}${id}` });
const both = (who: string, id: number): Source => ({ name: `The tuning and her chords, worked out by ${who}`, url: `${TRANSCRIPTION}${id}` });
const by = (who: string, id: number): Source => ({ name: `The tuning, worked out by ${who}`, url: `${TRANSCRIPTION}${id}` });

export const NORMAL_TUNING: SongGuitar["tuning"] = ["E2", "A2", "D3", "G3", "B3", "E4"];

/** Joni sorts her tunings by the first two numbers: how far the second string is from the thickest, and the third from the second */
export const FAMILIES: Record<string, string> = {
  "7-7": "She started from two families, and this is one of them. On this record it’s the one she uses most: {Coyote|coyote}, {Furry Sings the Blues|furry}, {Hejira|hejira} and {Blue Motel Room|blue-motel} all belong to it.",
  "7-5": "She started from two families, and this is the other one. The third string repeats the note of the thickest, an octave up. On this record, only {Amelia|amelia} uses it.",
  "7-3": "The third string is very close to the second, so the bottom of the chord is dark. {A Strange Boy|strange-boy} and {Song for Sharon|sharon} belong to it.",
  "12-3": "It has no family. The two thickest strings are the same note, an octave apart. A magazine called it a renegade, because she wrote only one song in it: this one.",
  "9-3": "It’s alone on this record. Between the two thickest strings there are nine frets, more than in the two families she started from.",
};

/** True for the whole record, so it goes with every song */
export const WHICH_GUITAR = [
  "Nobody wrote down which guitar it was. We can say which ones it wasn’t. Not her beloved Martin from 1956: that one was stolen at an airport in Hawaii, before Court and Spark. And not the Ibanez guitars you see in films of her concerts: those came in 1979.",
  "Most of the guitars she plays on this record are electric. On most songs she played her part twice, loosely, so that the two never match exactly, and the sound went through an effect that makes it swirl. It’s like a guitar and its reflection in water.",
];

/** Where she talks about it, in her own voice */
export const CHORDS_VIDEO = "https://www.youtube.com/watch?v=pzcLIz_aIPE";

/** The idea behind all nine songs */
export const CHORDS_THAT_ASK = [
  "Most songs lean away from home and then come back, so that your ear can rest. A chord that leans is called “suspended.” Students learn not to stay on one for long, and never to go from one to the next.",
  "Joni did both, all the time. She didn’t know the name, so she called them “chords of inquiry”: they have a question in them, and so did her life. She suspected that the rule was made by men, who like things settled.",
];

export const GUITAR_SOURCES: Source[] = [
  { name: "The chords that ask: Joni to the Globe and Mail, 2007", url: `${LIBRARY}1575` },
  { name: "Her guitars: Jeffrey Pepper Rodgers, Acoustic Guitar, 1996", url: `${LIBRARY}626` },
  { name: "Playing the part twice: Joni to the same magazine", url: `${LIBRARY}38` },
  { name: "The effect: Dave Blackburn, tips for playing Joni", url: "https://jonimitchell.com/music/tipsforplaying.cfm" },
  { name: "Mostly electric: Laura Snapes, Uncut, 2017", url: `${LIBRARY}4408` },
];

export const GUITARS: Record<string, SongGuitar> = {
  coyote: {
    tuning: ["C2", "G2", "D3", "F3", "C4", "E4"],
    notation: "C 7 7 3 7 4",
    chord: "C, with D and F added",
    says: "It asks",
    does: "It lets her go from an answer to a question just by lifting her fingers.",
    why: "Fingers down on three strings: a clear, happy C. Fingers up: the open strings, and nothing is settled. Yes, maybe, yes, maybe. It moves like a car, and it makes up its mind like a coyote.",
    moves: [
      {
        title: "Yes, maybe, yes, maybe",
        clip: { video: "QJN5yw-e1Ao", from: 0.7, until: 13.6, who: "JustinGuitar", what: "These chords", chords: [[0.7, 2.3], [2.3, 6.9], [6.9, 8.6], [8.6, 13.6]] },
        text: "The song starts like this, and keeps coming back to it.",
        shapes: [{ frets: "002220", says: "answers", steps: 10 }, { frets: "000000", says: "asks", steps: 6 }, { frets: "002220", says: "answers", steps: 10 }, { frets: "000000", says: "asks", steps: 6 }],
      },
      {
        title: "One finger asks, two more answer",
        clip: { video: "VoMa_HZOiGE", from: 45, until: 53.5, who: "Am Ramone", what: "These chords", chords: [[45, 46.3], [46.3, 47.7], [47.7, 48.6], [48.6, 53.5]] },
        text: "One finger flat across the six strings, and then two fingertips. She does it here, moves down two frets, and does it again. You can find this little gesture in six of the nine songs.",
        shapes: [{ frets: "777777", says: "asks" }, { frets: "779977", says: "answers" }, { frets: "555555", says: "asks" }, { frets: "557755", says: "answers" }],
      },
    ],
    asks: "In these open strings there is an E, the note that makes a C chord happy. Right next to it there is an F, which spoils it.",
    near: "The four low strings are the same in {Blue Motel Room|blue-motel}. In {Hejira|hejira} they are too, only a little lower.",
    guitar: "The credits only say “rhythm guitar.”",
    band: [
      { name: "Larry Carlton", text: "Lead guitar. He is famous for a Gibson ES-335 from 1969. The credits don’t say if this is it." },
      { name: "Jaco Pastorius", text: JACO },
      { name: "Bobbye Hall", text: "Percussion, played by hand. There is no drum kit." },
    ],
    sources: [chords("Howard Wright", 192), by("Dave Blackburn", 500)],
  },
  amelia: {
    tuning: ["C2", "G2", "C3", "E3", "G3", "C4"],
    notation: "C 7 5 4 3 5",
    called: "Open C",
    chord: "C major",
    says: "It answers",
    does: "It lets her take her hand away, right after the words “false alarm.”",
    why: "All the strings are loose, and together they make one calm chord. So every verse can end with nothing pressed at all. Loose strings also sound darker and deeper. There is no bass on this song: the lowest notes you hear are hers.",
    moves: [
      {
        title: "Taking off",
        clip: { video: "03IfnAry5hE", from: 45.1, until: 56.5, who: "Shutup & Play", what: "These chords", chords: [[45.1, 47.5], [47.5, 49.6], [49.6, 56.5]] },
        text: "The start of the song. Her hand climbs the neck while the two thin strings stay open, until the last chord. The ground gets further away.",
        shapes: [{ frets: "222100", says: "on the ground" }, { frets: "444300", says: "higher" }, { frets: "555555", says: "in the air" }],
      },
      {
        title: "False alarm",
        clip: { video: "03IfnAry5hE", from: 50.5, until: 59.6, who: "Shutup & Play", what: "These chords", chords: [[50.5, 57.4], [57.4, 59.6]] },
        text: "One finger flat, and then nothing. The hand comes off, and the guitar goes on by itself.",
        shapes: [{ frets: "555555", says: "holds" }, { frets: "000000", says: "lets go" }],
      },
    ],
    asks: "This is one of the two tunings on the record that answer. In “Amelia” the doubt is somewhere else: the song goes back and forth between two keys, and can’t decide where to land.",
    near: "Raise three strings a little and you have {Refuge of the Roads|refuge}. The six jets further down this page are tuned like this: you can play them.",
    guitar: "The credits only say “rhythm guitar.”",
    band: [
      { name: "Larry Carlton", text: "Lead guitar, far away and full of echo." },
      { name: "Victor Feldman", text: "Vibraphone: metal bars played with soft sticks. The notes stay in the air." },
    ],
    sources: [chords("Marian Russell", 321), by("Dave Blackburn", 497), { name: "On this tuning: Acoustic Guitar, 2018", url: `${LIBRARY}4351` }],
  },
  furry: {
    tuning: ["D2", "A2", "E3", "G3", "C4", "E4"],
    notation: "D 7 7 3 5 4",
    chord: "D9sus4",
    says: "It asks",
    does: "It gives her two guitars in one: a heavy one below, and a bright one on top.",
    why: "The two thick strings, D and A, are for walking, like in an old blues. The four thin ones make a C chord, which belongs somewhere else. With everything open you hear both at once, like music from two rooms with the door open.",
    moves: [
      {
        title: "Walking in",
        clip: { video: "9ENStxQiF5s", from: 29.9, until: 41.3, who: "Jerry’s Guitar Bar", what: "These chords", chords: [[29.9, 32.2], [32.2, 34.4], [34.4, 41.3]] },
        text: "The start of the song. Two thick strings alone, one step, another step, and then the bright ones join in.",
        shapes: [{ frets: "33xxxx", says: "a step", steps: 8 }, { frets: "55xxxx", says: "a step", steps: 8 }, { frets: "777000", says: "everything" }],
      },
      {
        title: "The finger that won’t stay",
        clip: { video: "9ENStxQiF5s", from: 13.7, until: 29.5, who: "Jerry’s Guitar Bar", what: "These chords", chords: [[13.7, 18.9], [18.9, 24.9], [24.9, 29.5]] },
        text: "She lets one string go, and two notes rub against each other. She presses it again, and they stop. She does this under the verses.",
        shapes: [{ frets: "002220", says: "sweet" }, { frets: "002020", says: "sour" }, { frets: "002220", says: "sweet" }],
      },
    ],
    asks: "The open strings say D at the bottom and C on top. You can’t tell which of the two is home.",
    near: "Take everything two frets lower and the four low strings are those of {Coyote|coyote} and {Blue Motel Room|blue-motel}. In concert, that is how low she played it.",
    doubt: "There is another version around, on an almost normal guitar. Its author says it is a way to play the song. He doesn’t say it is hers.",
    guitar: "The credits only say “guitar.” Furry had his own, and he played it with a slide.",
    band: [
      { name: "Neil Young", text: "Harmonica." },
      { name: "Max Bennett", text: "Bass, with frets this time." },
      { name: "John Guerin", text: "Drums." },
    ],
    sources: [both("Howard Wright", 193), { name: "The other version, by Dave Blackburn", url: `${TRANSCRIPTION}503` }],
  },
  "strange-boy": {
    tuning: ["D2", "A2", "C3", "G3", "A3", "D4"],
    notation: "D 7 3 7 2 5",
    chord: "D7sus4",
    says: "It asks",
    does: "It lets her change his mood four times while the ground stays the same.",
    why: "The lowest string and the highest one are both D. They keep ringing while her fingers climb in the middle, and the same D sounds empty, then sad, then like a question, then happy. She can’t make up her mind about him either.",
    moves: [
      {
        title: "Four moods",
        clip: { video: "IheCd8POSS8", from: 10, until: 19, who: "JK Jones", what: "These chords", chords: [[10, 12], [12, 13.6], [13.6, 16.5], [16.5, 19]] },
        text: "Two fingers walk up the neck, and then the whole hand. The two strings on the outside never change.",
        shapes: [{ frets: "002200", says: "empty" }, { frets: "005500", says: "sad" }, { frets: "007700", says: "asks" }, { frets: "099990", says: "happy" }],
      },
      {
        title: "One finger asks, and nobody answers",
        clip: { video: "IheCd8POSS8", from: 2.5, until: 10, who: "JK Jones", what: "These chords", chords: [[2.5, 5.3], [5.3, 10]] },
        text: "In {Hejira|hejira} the same two fingertips bring an answer. Here they bring an empty chord, not happy and not sad. It’s under the line about what a strange boy he is.",
        shapes: [{ frets: "555555", says: "asks" }, { frets: "557755", says: "won’t say" }],
      },
    ],
    asks: "One note in a chord tells you if it is happy or sad. In these open strings that note is missing.",
    near: "Take everything three frets lower and it is {Hejira|hejira}, except for one string.",
    doubt: "This is what Howard Wright and Marian Russell heard. Sue McNamara heard D A D F# A D, and that one does have the happy note. We don’t know who is right.",
    guitar: "The credits only say “rhythm guitar.”",
    band: [
      { name: "Larry Carlton", text: "Lead guitar, sliding in and out of hers." },
      { name: "Bobbye Hall", text: "Percussion, played by hand. No drum kit, and no bass." },
    ],
    sources: [both("Howard Wright and Marian Russell", 87), { name: "The other version, by Sue McNamara", url: `${TRANSCRIPTION}187` }],
  },
  hejira: {
    tuning: ["B1", "F#2", "C#3", "E3", "F#3", "B3"],
    notation: "B 7 7 3 2 5",
    alias: "You will often find it written half a step higher, as C G D F G C, because it’s easier to tune.",
    chord: "B, with C# and E in place of D#",
    says: "It asks",
    does: "It keeps the thin strings ringing while everything under them moves.",
    why: "That’s why it feels like a road. The low notes travel and the high ones stay, like hills so far away that they don’t seem to move. And two of the strings, E and F sharp, are so close that they rub against each other all the time.",
    moves: [
      {
        title: "The road",
        clip: { video: "2bem4OBjrDs", from: 6.3, until: 30.1, who: "Jerry’s Guitar Bar", what: "These chords", chords: [[6.3, 13.2], [13.2, 18.9], [18.9, 24.4], [24.4, 30.1]] },
        text: "The start of the song. Three strings go one fret up and one fret back. The other three never stop.",
        shapes: [{ frets: "222000", says: "back" }, { frets: "333000", says: "up" }, { frets: "222000", says: "back" }, { frets: "333000", says: "up" }],
      },
      {
        title: "One finger asks, two more answer",
        clip: { video: "2bem4OBjrDs", from: 35.8, until: 46.8, who: "Jerry’s Guitar Bar", what: "These chords", chords: [[35.8, 38.6], [38.6, 41.2], [41.2, 44.1], [44.1, 46.8]] },
        text: "One finger flat across the six strings, and then two fingertips. The answer lasts a moment, and she asks again. You can find this little gesture in six of the nine songs.",
        shapes: [{ frets: "555555", says: "asks" }, { frets: "557755", says: "answers" }, { frets: "555555", says: "asks" }, { frets: "557755", says: "answers" }],
      },
    ],
    asks: "The open strings have no D sharp, which would make a happy B chord, and no D, which would make a sad one. She left the question in the wood.",
    near: "The four low strings are those of {Coyote|coyote} and {Blue Motel Room|blue-motel}, a little lower. Only the top two really change.",
    doubt: "Most people write this tuning C G D F G C, because it’s easier to tune. On the record everything sounds half a step lower. We measured it, and Jaco’s part is written there too. We don’t know if she tuned lower or if they slowed the tape.",
    guitar: "The credits only say “guitar.” In fact there is more than one, and all of them are her.",
    band: [
      { name: "Jaco Pastorius", text: `${JACO} He heard her doubled guitars and did the same: first the low notes, then more basses that sing on top.` },
      { name: "Abe Most", text: "Clarinet, for a moment, when she sings about Benny Goodman." },
      { name: "Bobbye Hall", text: "Percussion, played by hand." },
    ],
    sources: [both("Howard Wright", 194), { name: "Jaco’s basses, by Dave Blackburn", url: `${TRANSCRIPTION}498` }],
  },
  sharon: {
    tuning: ["Eb2", "Bb2", "Db3", "F3", "Ab3", "Bb3"],
    notation: "E♭ 7 3 4 3 2",
    chord: "E♭9sus4",
    says: "It asks",
    does: "It turns home into a question every time she lifts her hand.",
    why: "Three strings pressed, and you are home: a plain E flat. She lifts them, and it opens again. She does it after almost every line, for almost nine minutes, with no chorus to rest on. The thinnest string also drops six frets, so nothing is high or bright. The guitar stays low and leaves the room to her.",
    moves: [
      {
        title: "Home, and not home",
        clip: { video: "Tx9omIXBPt8", from: 22.2, until: 33.8, who: "Jerry’s Guitar Bar", what: "These chords", chords: [[22.2, 24], [24, 29.7], [29.7, 31], [31, 33.8]] },
        text: "This is what you hear between one line and the next.",
        shapes: [{ frets: "002220", says: "home", steps: 10 }, { frets: "000000", says: "asks", steps: 6 }, { frets: "002220", says: "home", steps: 10 }, { frets: "000000", says: "asks", steps: 6 }],
      },
      {
        title: "One finger asks, two more almost answer",
        clip: { video: "Tx9omIXBPt8", from: 33.4, until: 47.9, who: "Jerry’s Guitar Bar", what: "These chords", chords: [[33.4, 36.5], [36.5, 39], [42.9, 45.6], [45.6, 47.9]] },
        text: "The same gesture as in {Hejira|hejira}. But here one string still rubs against the answer. Then she says it again, lower.",
        shapes: [{ frets: "777777", says: "asks" }, { frets: "779977", says: "almost" }, { frets: "555555", says: "asks" }, { frets: "557755", says: "almost" }],
      },
    ],
    asks: "The song asks if she should marry or keep moving, and it doesn’t close that one either.",
    near: "{Black Crow|black-crow} is one string away: the thickest.",
    guitar: "That spring she had come home from Staten Island with a mandocello from 1915 and an old Martin guitar. It would be lovely if they were on this song. Nothing says that they are.",
    band: [
      { name: "Max Bennett", text: "Bass, with frets this time." },
      { name: "John Guerin", text: "Drums." },
    ],
    sources: [chords("Sue McNamara and Howard Wright", 199), by("Dave Blackburn", 495)],
  },
  "black-crow": {
    tuning: ["Bb1", "Bb2", "Db3", "F3", "Ab3", "Bb3"],
    notation: "B♭ 12 3 4 3 2",
    chord: "B♭ minor 7",
    says: "It’s sad",
    does: "It gives her a note that a normal guitar doesn’t have, and a long way to fall.",
    why: "The thickest string goes down six frets, and the next one plays the same note, an octave higher. She presses nothing, and it growls. One flat finger does almost everything else, so her hand can jump up and down the neck as fast as the bird.",
    moves: [
      {
        title: "The dive",
        clip: { video: "-D_gAJaTe8o", from: 20.3, until: 31.6, who: "Ezra Barnett Gildesgame", what: "These chords", chords: [[20.3, 22.5], [22.5, 25.4], [25.4, 31.6]] },
        text: "When the crow dives, her hand does too: fret eight, fret one, and then nothing at all.",
        shapes: [{ frets: "888888", says: "high", steps: 8 }, { frets: "111111", says: "low", steps: 8 }, { frets: "000000", says: "the ground" }],
      },
      {
        title: "The growl",
        clip: { video: "-D_gAJaTe8o", from: 37.3, until: 59.8, who: "Ezra Barnett Gildesgame", what: "These chords", chords: [[37.3, 41.6], [41.6, 48.6], [48.6, 55.4], [55.4, 59.8]] },
        text: "One finger flat, and she lets go. The song starts from this drop, and lives on it.",
        shapes: [{ frets: "555555", says: "holds", steps: 8 }, { frets: "000000", says: "growls", steps: 8 }, { frets: "555555", says: "holds", steps: 8 }, { frets: "000000", says: "growls", steps: 8 }],
      },
    ],
    asks: "There is no question here. It is dark from the first second. She wrote only one song in this tuning.",
    near: "{Song for Sharon|sharon} is one string away: the thickest.",
    guitar: "The credits only say “rhythm guitar.” She hits it hard enough to be the drummer.",
    band: [
      { name: "Larry Carlton", text: "Lead guitar, the one that screams like a bird." },
      { name: "Jaco Pastorius", text: JACO },
    ],
    sources: [both("Mark Domyancich and Howard Wright", 12), { name: "One song in this tuning: Acoustic Guitar, 1996", url: `${LIBRARY}38` }],
  },
  "blue-motel": {
    tuning: ["C2", "G2", "D3", "F3", "A3", "D4"],
    notation: "C 7 7 3 4 5",
    chord: "D minor, over C and G",
    says: "It asks",
    does: "It makes jazz chords easy: most of them are one flat finger.",
    why: "On a normal guitar, those thick, smoky chords need four fingers in four awkward places. Here the smoke is already in the strings. Her hand can be lazy, and so can the song.",
    moves: [
      {
        title: "When she asks if he will still love her",
        clip: { video: "WaPg2cNVZrw", from: 37.7, until: 51.3, who: "Antelodic", what: "These chords", chords: [[37.7, 41], [41, 44.6], [44.6, 48], [48, 51.3]] },
        text: "The guitar asks with her, and ends up on the open strings. Then two fingertips, and it lands.",
        shapes: [{ frets: "333333", says: "asks", steps: 8 }, { frets: "335533", says: "almost", steps: 8 }, { frets: "000000", says: "asks", steps: 8 }, { frets: "002200", says: "answers", steps: 8 }],
      },
      {
        title: "One finger asks, two more answer",
        clip: { video: "WaPg2cNVZrw", from: 13.5, until: 21.7, who: "Antelodic", what: "These chords", chords: [[13.5, 16.5], [16.5, 21.7]] },
        text: "One finger flat across the six strings, and then two fingertips. You can find this little gesture in six of the nine songs.",
        shapes: [{ frets: "555555", says: "asks", steps: 8 }, { frets: "557755", says: "answers", steps: 8 }],
      },
    ],
    asks: "But this is her version of an old jazz song, and old jazz songs like to come home. So this one does.",
    near: "The four low strings are the same in {Coyote|coyote}. In {Hejira|hejira} they are too, only a little lower.",
    guitar: "The one song where the credits say “electric guitar” next to her name.",
    band: [
      { name: "Larry Carlton", text: "Acoustic guitar, tuned the normal way. Next to hers, you can compare." },
      { name: "Chuck Domanico", text: "Double bass, the big wooden one." },
      { name: "John Guerin", text: "Drums, very softly." },
    ],
    sources: [chords("Mark Domyancich and Howard Wright", 13), by("Mark Domyancich", 300)],
  },
  refuge: {
    tuning: ["C2", "A2", "C3", "F3", "A3", "C4"],
    notation: "C 9 3 5 4 3",
    called: "Open F",
    alias: "With a C at the bottom, where other guitar players put an F.",
    chord: "F major, over C",
    says: "It answers",
    does: "It sounds complete, but it leans forward.",
    why: "The strings make an F chord, warm and whole. But the lowest note isn’t F, it’s C, so it always has one foot out of the door. And she likes to leave the two thin strings open while her hand travels, so something is always ringing behind her.",
    moves: [
      {
        title: "Up the neck and back",
        clip: { video: "iZrh5TG9eoM", from: 22.1, until: 32.2, who: "Sue Tierney", what: "These chords", chords: [[22.1, 25.9], [25.9, 29.8], [29.8, 32.2]] },
        text: "This is most of the verse. Her hand goes up with the two thin strings ringing, and comes down to one flat finger: a simple, clear chord.",
        shapes: [{ frets: "777600", says: "hazy" }, { frets: "10 10 10 9 0 0", says: "higher" }, { frets: "777777", says: "clear" }],
      },
      {
        title: "The same trick, turned around",
        clip: { video: "iZrh5TG9eoM", from: 11.7, until: 21.2, who: "Sue Tierney", what: "These chords", chords: [[11.7, 14.3], [14.3, 21.2]] },
        text: "In {Hejira|hejira} two fingertips bring the answer. Here they are on thinner strings, and they take it away.",
        shapes: [{ frets: "555555", says: "clear" }, { frets: "555775", says: "hazy" }],
      },
    ],
    asks: "This is one of the two tunings on the record that answer. It’s the last song. She is still on the road, but she isn’t lost.",
    near: "Lower three strings a little and you are back in {Amelia|amelia}.",
    guitar: "The credits only say “guitar.” Listen well: there are two, and one follows the other like a shadow.",
    band: [
      { name: "Jaco Pastorius", text: `${JACO} There are two of him here.` },
      { name: "John Guerin", text: "Drums." },
      { name: "Tom Scott", text: "Horns, at the end." },
      { name: "Chuck Findley", text: "Horns too." },
    ],
    sources: [chords("Marian Russell", 97), by("Dave Blackburn", 496), { name: "On the hand shapes and the two guitars: an analysis in the library of jonimitchell.com", url: `${LIBRARY}5895` }, { name: "Jaco’s two basses, by Dave Blackburn", url: `${TRANSCRIPTION}502` }],
  },
};
