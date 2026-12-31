const TRANSCRIPTION = "https://jonimitchell.com/music/transcription.cfm?id=";
const LIBRARY = "https://jonimitchell.com/library/view.cfm?id=";

interface Source { name: string; url: string }

export interface SongGuitar {
  /** From the thickest string to the thinnest, with the octave */
  tuning: [string, string, string, string, string, string];
  /** Joni's own way of writing it: the lowest note, then the fret where each string gives the next one */
  notation: string;
  /** What the tuning does to the song */
  adds: string;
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

const by = (who: string, id: number): Source => ({ name: `The tuning, worked out by ${who}`, url: `${TRANSCRIPTION}${id}` });

export const NORMAL_TUNING: SongGuitar["tuning"] = ["E2", "A2", "D3", "G3", "B3", "E4"];

/** True for the whole record, so it goes with every song */
export const WHICH_GUITAR = [
  "Nobody wrote down which guitar it was. We can say which ones it wasn’t. Not her beloved Martin from 1956: that one was stolen at an airport in Hawaii, before Court and Spark. And not the Ibanez guitars you see in films of her concerts: those came in 1979.",
  "Most of the guitars she plays on this record are electric. On most songs she played her part twice, loosely, so that the two never match exactly, and the sound went through an effect that makes it swirl. It’s like a guitar and its reflection in water.",
];

export const GUITAR_SOURCES: Source[] = [
  { name: "Her guitars: Jeffrey Pepper Rodgers, Acoustic Guitar, 1996", url: `${LIBRARY}626` },
  { name: "Playing the part twice: Joni to the same magazine", url: `${LIBRARY}38` },
  { name: "The effect: Dave Blackburn, tips for playing Joni", url: "https://jonimitchell.com/music/tipsforplaying.cfm" },
  { name: "Mostly electric: Laura Snapes, Uncut, 2017", url: `${LIBRARY}4408` },
];

export const GUITARS: Record<string, SongGuitar> = {
  coyote: {
    tuning: ["C2", "G2", "D3", "F3", "C4", "E4"],
    notation: "C 7 7 3 7 4",
    adds: "With nothing pressed, the strings already make a C chord, plus two notes that don’t quite belong to it: D and F. They keep the chord from settling down. He doesn’t settle down either.",
    near: "The four low strings are the same in {Hejira|hejira} and {Blue Motel Room|blue-motel}. Only the top two change.",
    guitar: "The credits only say “rhythm guitar.”",
    band: [
      { name: "Larry Carlton", text: "Lead guitar. He is famous for a Gibson ES-335 from 1969. The credits don’t say if this is it." },
      { name: "Jaco Pastorius", text: JACO },
      { name: "Bobbye Hall", text: "Percussion, played by hand. There is no drum kit." },
    ],
    sources: [by("Dave Blackburn", 500)],
  },
  amelia: {
    tuning: ["C2", "G2", "C3", "E3", "G3", "C4"],
    notation: "C 7 5 4 3 5",
    adds: "Every string goes down, and together they make one clean chord: C. Loose strings sound darker and deeper. There is no bass on this song, so the lowest notes you hear are hers.",
    near: "Raise three strings a little and you have {Refuge of the Roads|refuge}. The six jets further down this page are tuned like this too: you can play them.",
    guitar: "The credits only say “rhythm guitar.”",
    band: [
      { name: "Larry Carlton", text: "Lead guitar, far away and full of echo." },
      { name: "Victor Feldman", text: "Vibraphone: metal bars played with soft sticks. The notes stay in the air." },
    ],
    sources: [by("Dave Blackburn", 497), { name: "On this tuning: Acoustic Guitar, 2018", url: `${LIBRARY}4351` }],
  },
  furry: {
    tuning: ["D2", "A2", "E3", "G3", "C4", "E4"],
    notation: "D 7 7 3 5 4",
    adds: "The four thin strings make a C chord. The two thick ones, D and A, belong to a different chord. You hear both at once, like music from two rooms with the door open.",
    near: "Take everything one step lower and the four low strings are those of {Coyote|coyote}, {Hejira|hejira} and {Blue Motel Room|blue-motel}. In concert, that is how low she played it.",
    doubt: "There is another version around, on an almost normal guitar. Its author says it is a way to play the song. He doesn’t say it is hers.",
    guitar: "The credits only say “guitar.” Furry had his own, and he played it with a slide.",
    band: [
      { name: "Neil Young", text: "Harmonica." },
      { name: "Max Bennett", text: "Bass, with frets this time." },
      { name: "John Guerin", text: "Drums." },
    ],
    sources: [by("Howard Wright", 193), { name: "The other version, by Dave Blackburn", url: `${TRANSCRIPTION}503` }],
  },
  "strange-boy": {
    tuning: ["D2", "A2", "C3", "G3", "A3", "D4"],
    notation: "D 7 3 7 2 5",
    adds: "One note in a chord tells you if it is happy or sad. Here that note is missing, so the guitar won’t say. She can’t make up her mind about him either.",
    near: "Take everything one step lower and it is {Hejira|hejira}, except for one string.",
    doubt: "This is what Howard Wright and Marian Russell heard. Sue McNamara heard D A D F♯ A D, and that one does have the happy note. We don’t know who is right.",
    guitar: "The credits only say “rhythm guitar.”",
    band: [
      { name: "Larry Carlton", text: "Lead guitar, sliding in and out of hers." },
      { name: "Bobbye Hall", text: "Percussion, played by hand. No drum kit, and no bass." },
    ],
    sources: [by("Howard Wright and Marian Russell", 87), { name: "The other version, by Sue McNamara", url: `${TRANSCRIPTION}187` }],
  },
  hejira: {
    tuning: ["C2", "G2", "D3", "F3", "G3", "C4"],
    notation: "C 7 7 3 2 5",
    adds: "One note in a chord tells you if it is happy or sad, and here it is missing. And two strings, F and G, are so close that they rub against each other. Nothing sounds wrong, and nothing sounds finished. She picks the same rolling pattern over it, and the road goes on.",
    near: "The four low strings are the same in {Coyote|coyote} and {Blue Motel Room|blue-motel}. Only the top two change.",
    guitar: "The credits only say “guitar.” In fact there is more than one, and all of them are her.",
    band: [
      { name: "Jaco Pastorius", text: `${JACO} He heard her doubled guitars and did the same: first the low notes, then more basses that sing on top.` },
      { name: "Abe Most", text: "Clarinet, for a moment, when she sings about Benny Goodman." },
      { name: "Bobbye Hall", text: "Percussion, played by hand." },
    ],
    sources: [by("Howard Wright", 194), { name: "Jaco’s basses, by Dave Blackburn", url: `${TRANSCRIPTION}498` }],
  },
  sharon: {
    tuning: ["Eb2", "Bb2", "Db3", "F3", "Ab3", "Bb3"],
    notation: "E♭ 7 3 4 3 2",
    adds: "The thinnest string drops six frets, so there are no high, bright notes. The top three strings are huddled together in the middle. The guitar stays low and leaves all the room to somebody with a lot to say.",
    near: "{Black Crow|black-crow} is one string away: the thickest.",
    guitar: "That spring she had come home from Staten Island with a mandocello from 1915 and an old Martin guitar. It would be lovely if they were on this song. Nothing says that they are.",
    band: [
      { name: "Max Bennett", text: "Bass, with frets this time." },
      { name: "John Guerin", text: "Drums." },
    ],
    sources: [by("Dave Blackburn", 495)],
  },
  "black-crow": {
    tuning: ["Bb1", "Bb2", "Db3", "F3", "Ab3", "Bb3"],
    notation: "B♭ 12 3 4 3 2",
    adds: "The thickest string goes down six frets, to a note that a normal guitar doesn’t have. The next string plays the same note, an octave higher. Together they growl, and over them there is a dark, sad chord. She wrote only one song in this tuning.",
    near: "{Song for Sharon|sharon} is one string away: the thickest.",
    guitar: "The credits only say “rhythm guitar.” She hits it hard enough to be the drummer.",
    band: [
      { name: "Larry Carlton", text: "Lead guitar, the one that screams like a bird." },
      { name: "Jaco Pastorius", text: JACO },
    ],
    sources: [by("Mark Domyancich and Howard Wright", 12), { name: "One song in this tuning: Acoustic Guitar, 1996", url: `${LIBRARY}38` }],
  },
  "blue-motel": {
    tuning: ["C2", "G2", "D3", "F3", "A3", "D4"],
    notation: "C 7 7 3 4 5",
    adds: "The four thin strings make a sad chord, D minor. The two thick ones, C and G, come from another place. Together they give one of those thick, smoky chords that jazz musicians like, and she hasn’t pressed anything yet.",
    near: "The four low strings are the same in {Coyote|coyote} and {Hejira|hejira}. Only the top two change.",
    guitar: "The one song where the credits say “electric guitar” next to her name.",
    band: [
      { name: "Larry Carlton", text: "Acoustic guitar, tuned the normal way. Next to hers, you can compare." },
      { name: "Chuck Domanico", text: "Double bass, the big wooden one." },
      { name: "John Guerin", text: "Drums, very softly." },
    ],
    sources: [by("Mark Domyancich", 300)],
  },
  refuge: {
    tuning: ["C2", "A2", "C3", "F3", "A3", "C4"],
    notation: "C 9 3 5 4 3",
    adds: "It is an F chord with the F hidden in the middle and a C at the bottom. So it sounds warm and complete, but it leans forward, as if it had to leave. As far as we know she used it only here, and she plays the song with just four hand shapes.",
    near: "Lower three strings a little and you are back in {Amelia|amelia}.",
    guitar: "The credits only say “guitar.” Listen well: there are two, and one follows the other like a shadow.",
    band: [
      { name: "Jaco Pastorius", text: `${JACO} There are two of him here.` },
      { name: "John Guerin", text: "Drums." },
      { name: "Tom Scott", text: "Horns, at the end." },
      { name: "Chuck Findley", text: "Horns too." },
    ],
    sources: [by("Dave Blackburn", 496), { name: "On the hand shapes and the two guitars: an analysis in the library of jonimitchell.com", url: `${LIBRARY}5895` }, { name: "Jaco’s two basses, by Dave Blackburn", url: `${TRANSCRIPTION}502` }],
  },
};
