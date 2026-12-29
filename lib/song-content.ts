import type { DrawingName } from "@/components/song/ReferenceDrawings";
import { lyrics } from "./lyrics";
import { PHOTOS, type Photo } from "./photos";

export interface LyricMark {
  start: number;
  end: number;
  /** Index of the colour it shares with its pair */
  color: number;
}

export interface Note {
  text: string;
  marks: LyricMark[];
  photo?: Photo;
  drawing?: DrawingName;
}

export interface LyricLine {
  text: string;
  marks: LyricMark[];
  note?: Note;
  noteSpan?: number;
}

export interface LyricSection {
  id: string;
  label: string;
  lines: LyricLine[];
}

export interface Reference {
  id: string;
  term: string;
  category: "person" | "place" | "object" | "event" | "concept";
  summary: string;
  details: string;
  date?: string;
  location?: string;
  /** A picture of the thing itself, or a drawing when there is none */
  photo?: Photo;
  drawing?: DrawingName;
}

export interface Quote {
  text: string;
  /** Where it was published. Without one, the page labels the quote as unconfirmed. */
  source?: { name: string; url: string };
}

export interface SongContent {
  slug: string;
  heroGradient: [string, string, string];
  storyParagraphs: string[];
  /** A heading for each story paragraph, in the same order */
  storyTitles?: string[];
  joniQuote?: Quote;
  /** Track on the 1976 album */
  spotifyId?: string;
  lyrics: LyricSection[];
  references: Reference[];
  photoshootNote?: string;
}

interface NoteSource {
  /**
   * {braces} tie words of the note to words of the lyric, and underline both in one colour.
   * {trumpet} finds the same word in the lyric; {his horn|trumpet} ties it to a different one.
   */
  text: string;
  /** How many lines of the lyric it explains */
  span?: number;
  photo?: Photo;
  drawing?: DrawingName;
}

type AnnotationMap = Record<string, string | NoteSource>; // "stanza-line" -> note

/** Splits a note into plain text and marks, and finds the matching words in its lines. */
function parseNote(where: string, source: NoteSource, lines: string[]) {
  const lineMarks: LyricMark[][] = lines.map(() => []);
  const marks: LyricMark[] = [];
  let text = "";
  let rest = 0;

  for (const match of source.text.matchAll(/\{([^|}]+)(?:\|([^}]+))?\}/g)) {
    const [whole, shown, inLyric = shown] = match;
    const color = marks.length;
    text += source.text.slice(rest, match.index);
    rest = match.index + whole.length;
    marks.push({ start: text.length, end: text.length + shown.length, color });
    text += shown;

    const line = lines.findIndex((l) => l.toLowerCase().includes(inLyric.toLowerCase()));
    // A typo here would leave a colour pointing at nothing, so the build stops
    if (line < 0) throw new Error(`Note ${where}: "${inLyric}" is not in its lines`);
    const start = lines[line].toLowerCase().indexOf(inLyric.toLowerCase());
    lineMarks[line].push({ start, end: start + inLyric.length, color });
  }
  text += source.text.slice(rest);

  return { note: { text, marks, photo: source.photo, drawing: source.drawing }, lineMarks };
}

function buildLyrics(slug: string, annotations: AnnotationMap = {}): LyricSection[] {
  const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI"];
  return (lyrics[slug] ?? []).map((stanza, si) => {
    const lines: LyricLine[] = stanza.map((text) => ({ text, marks: [] }));
    stanza.forEach((_, li) => {
      const value = annotations[`${si}-${li}`];
      if (!value) return;
      const source = typeof value === "string" ? { text: value } : value;
      const span = source.span ?? 1;
      const { note, lineMarks } = parseNote(`${slug} ${si}-${li}`, source, stanza.slice(li, li + span));
      lines[li].note = note;
      lines[li].noteSpan = span;
      lineMarks.forEach((marks, i) => { lines[li + i].marks = marks; });
    });
    return { id: `v${si + 1}`, label: ROMAN[si] ?? `${si + 1}`, lines };
  });
}

export const ALL_SONG_CONTENT: Record<string, SongContent> = {
  coyote: {
    slug: "coyote",
    heroGradient: ["#8B7355", "#C4A265", "#F5F0E8"],
    spotifyId: "5fdjxHzBILxMXRrbbOVupJ",
    storyTitles: [
      "One night that became a tour",
      "Written as it happened",
      "A man at full speed",
      "Enter Jaco",
    ],
    storyParagraphs: [
      "In November 1975 Joni Mitchell went to New Haven to play one night of Bob Dylan’s {Rolling Thunder Revue|rolling-thunder}. She stayed until it was over. Somewhere among the buses and the hotels there was {Sam Shepard|shepard}, a playwright with a ranch in California, a wife, and the kind of eyes that take notes.",
      "She wrote the song while it was happening. The first time she sang it, in Augusta, Maine, it had two verses and she told the crowd it had been {written the day before}. Then came a third, and a fourth. People who saw more than one show heard the affair move forward.",
      "It opens Hejira, and it starts at a run. The words come faster than you can take them in, which is how he must have seemed: a ranch at sunrise, {a burning farmhouse|farmhouse}, a dance floor, a pair of dark glasses. In the middle, for one verse, she is back on a road near home, looking at {a real coyote|real-coyote} in a field of wheat. After that {she can’t tell the animal from the man}.",
      "This is the song where {Jaco Pastorius|jaco} comes in. He was twenty-four, he had taken {the frets|fretless} off his bass, and she had been looking for him without knowing his name. Other players had put a floor under her. He jumps around beside her, like the hawk in the third verse, and never once gets in the way.",
    ],
    joniQuote: { text: "He's a coyote. He picks up the scent of something and he follows it. That's what attracted me — that animal quality. But you can't domesticate a coyote." },
    lyrics: buildLyrics("coyote", {
      "0-0": {
        text: "Coyote is her name for a man, the writer Sam Shepard. {No regrets} means: I’m not sorry that it happened. She is already saying goodbye, and she isn’t angry. They were together for a short time, and their lives are {too different|different sets of circumstance}.",
        span: 2,
        photo: PHOTOS.shepard,
      },
      "0-2": {
        text: "Here is the difference. She works {all night} in a recording studio. He gets up early on {his ranch|your ranch}, and brushes the tail of {a mother horse|brood mare's tail}. When his day starts, she is going to bed with {her tapes|reel to reel}. A reel-to-reel is a machine that records on tape.",
        span: 5,
        photo: PHOTOS.tapeMachine,
      },
      "1-0": {
        text: "She doesn’t understand it. Two bodies can be {very close|close to the bone}, and you still feel {alone|feel so alone}. {A relay|relay} is a chain of radio stations: each one takes the signal and sends it to the next. They are in contact, and each one stands alone on its own hill.",
        span: 6,
        drawing: "relay-towers",
      },
      "2-0": {
        text: "{A hit and run driver|hit and run driver} hurts somebody with his car and escapes. She says: you’re not that, you did nothing terrible. {A hitcher|hitcher} asks strangers for a ride. That is Joni. She can leave his car, but she can’t leave the road. {The white lines|white lines} painted on it are her prison.",
        span: 4,
        drawing: "white-lines",
      },
      "3-0": {
        text: "They are travelling at night and they see {a house on fire|farmhouse burning down}. Somebody is losing everything. The bus {doesn’t stop|rolled right past}. Soon they are in {a roadhouse|road house lights}, a bar beside the highway, and there is music. That is life on tour: you see everything through a window.",
        span: 5,
        drawing: "farmhouse",
      },
      "4-0": {
        text: "He pushes her {into a corner|in a corner} and makes her {dance}. Joni sings it with a smile, but the words are not gentle. When the song was new she sang “you.” Later she changed it to {he|He pins}. Now she is telling us about him, from a little further away.",
        span: 3,
      },
      "4-3": {
        text: "He has {a wife|woman at home}, and {another lover|another woman} in the same hotel. He wants Joni {anyway}: in spite of all that. She is partly laughing and partly hurt. So she blames {the alcohol|get so drunk}.",
        span: 5,
      },
      "5-0": {
        text: "Now she remembers a real coyote, the wild animal, like a thin dog or a small wolf. She met it near {Baljennie}, a tiny place in Saskatchewan, in the part of Canada where she grew up. {Whisker wheat|whisker wheat} is wheat with long hairs, like the whiskers of a cat.",
        span: 4,
        photo: PHOTOS.saskatchewan,
      },
      "5-4": {
        text: "{A hawk|hawk} is a hunting bird. It flies low over the coyote, and the coyote {jumps up|jumping straight up} to catch it. It looks like a game. Then she thinks of the man, because he has {the same eyes|same eyes}. He hides them behind {dark glasses}.",
        span: 4,
        photo: PHOTOS.coyoteJump,
      },
      "5-8": {
        text: "This is the hotel of the tour at night. He looks into other people’s rooms {through the keyholes|peeking thru keyholes}. {The players|players} are the musicians. They are sad and tired, so they use {lovers|temporary lovers} and {drugs|pills and powders}. A passion play is a theatre piece about the suffering of Christ. She means that everyone here is acting, and suffering.",
        span: 5,
      },
      "6-1": "{Get off up aways|get off up aways} means: I will leave your car a little further on. She decides when the ride ends.",
      "7-0": {
        text: "The next morning, at breakfast. He {stares at his eggs|staring a hole}, thinking. He can still smell {her perfume|my scent} on his hand, and at the same time he looks at {the waitresses|waitresses' legs}. For him this isn’t a problem. She sees it all and writes it down.",
        span: 4,
        drawing: "breakfast",
      },
      "7-4": {
        text: "He is unhappy because he is far from home. {The Bay of Fundy|Bay of Fundy} is in eastern Canada. The sea there rises and falls more than anywhere else in the world, and Shepard spent two summers beside it. {Appaloosas|appaloosas} are horses with spots, and he had one.",
        span: 2,
        photo: PHOTOS.appaloosa,
      },
      "7-9": {
        text: "He must choose: {stay and face it|stand and fight}, or {escape|take off out of here}. We think she is judging him. Then she says {she did the same|run away myself}. Her {ego} is her pride, her need to be important. That is what she is really fighting with.",
        span: 4,
      },
      "7-13": {
        text: "He lit {a fire|flame} in her, and she is surprised, because she thinks of herself as a cold person from the north. {“Eskimo”|Eskimo} was a common word in 1976. Many Inuit people find it offensive today.",
        span: 2,
      },
      "7-17": {
        text: "She adds one word: {fine}. {White lines|white lines} are the lines on the road. “Fine white lines” are also lines of cocaine, a drug that was everywhere on that tour. So she is a prisoner of two things. And still, her last word for the road is {free|free free way}.",
        span: 2,
        drawing: "white-lines",
      },
    }),
    references: [
      {
        id: "the-animal",
        term: "The coyote",
        category: "concept",
        summary: "The one who gets away with it.",
        details: "In the stories of many Native peoples of the West, Coyote is a trickster: clever, hungry, vain, forever in trouble and never quite caught. On the prairie he is also just an animal that lives very close to people and belongs to none of them. The song needs both.",
        photo: PHOTOS.coyote,
      },
      {
        id: "baljennie",
        term: "Baljennie",
        category: "place",
        summary: "A dot on the prairie, near where she grew up.",
        details: "Joni was a child in Maidstone and North Battleford, and a teenager in Saskatoon: three towns in the same wide piece of Saskatchewan. Baljennie was a hamlet out there among the fields. In that country you can see a coyote coming, and a grain elevator, for a very long time.",
        location: "Saskatchewan, Canada",
        photo: PHOTOS.saskatchewan,
      },
      {
        id: "white-lines",
        term: "The white lines",
        category: "concept",
        summary: "What the hitchhiker is a prisoner of.",
        details: "Look at them long enough at night and they stop being paint. They come up out of the dark, one at a time, at the speed you are going, and they don’t let you look away. She ends every verse on them. On the last she calls them fine, and lets you think of the other kind.",
        drawing: "white-lines",
      },
      {
        id: "fretless",
        term: "The bass without frets",
        category: "object",
        summary: "The other voice in the song.",
        details: "Frets are the metal bars that tell a finger where each note is. Jaco Pastorius played without them, so his notes can slide, lean and sing like a voice. Joni called him the bass player of her dreams. This was the first record they made together. Pluck a string: these four are tuned like his.",
        date: "1976",
        drawing: "fretless",
      },
    ],
  },

  amelia: {
    slug: "amelia",
    heroGradient: ["#C4A265", "#D4915A", "#F5F0E8"],
    spotifyId: "0sWXc2HP7INhTEkuUbxJGk",
    storyTitles: [
      "Six white lines",
      "Why she tells Amelia",
      "The false alarm",
      "No bass, no drums",
      "Two solo pilots",
    ],
    storyParagraphs: [
      "In the spring of 1976, driving home to California by herself, Joni Mitchell looked up from the road and saw {six jets|six-jets} crossing the desert sky. Six white lines, side by side, like the strings of her guitar. She has said the song is almost an exact account of that day, and that it was the trails that got her thinking about {Amelia Earhart|earhart}.",
      "She was driving away from {John Guerin|guerin}, the drummer she had loved and toured with that winter. The song never names him. He is only the man who has asked her, sadly, to stay away. So she tells Amelia instead: another woman who kept leaving, {missing for thirty-nine years}, who can be trusted not to answer.",
      "Every verse takes off somewhere new and comes down in the same place. It was just a {false alarm|false-alarm}. What the alarm was keeps changing: the planes, the postcards, somebody else's paradise, him. By the sixth verse it is no longer about one man. She wonders {whether she has ever really loved anyone}, and for once she doesn't argue.",
      "There is {no bass on the recording}, and there are no drums. There is Joni's guitar, Larry Carlton's answering it from a long way off, and Victor Feldman's {vibraphone|vibraphone} hanging in the air above them both. The song keeps moving between two keys without settling in either one, so each verse seems to lift again just as it is about to touch down.",
      "She has described it as {one solo pilot talking to another}, about what it costs a woman to have something she must do. The other pilot is further down this page.",
    ],
    joniQuote: { text: "I was driving through the desert and I saw six jet planes leaving six long white vapor trails across the sky. And I thought of the six strings of my guitar. And I thought of Amelia Earhart." },
    lyrics: buildLyrics("amelia", {
      "0-0": {
        text: "Joni is alone, driving through {the desert|burning desert} of Arizona. She looks up and sees {six planes|six jet planes} flying side by side. A jet leaves a line of white cloud behind it: that is {a vapor trail|vapor trails}. She says this really happened.",
        span: 3,
        drawing: "trails",
      },
      "0-3": {
        text: "The six white lines remind her of two things. One is {a hexagram|hexagram}: a drawing of six lines from the I Ching, an old Chinese book that people ask for advice. The other is {her guitar|strings of my guitar}, which has six strings.",
        span: 2,
        drawing: "hexagram",
      },
      "0-5": "A {false alarm} is when a warning goes off and there is no danger. She will say it at the end of almost every verse. It is how she calms herself down: I was afraid, or I was hopeful, and it was nothing.",
      "1-0": {
        text: "{A drone|drone} is a long, low sound that doesn’t change, like an engine far away. For her it is music, and it calls her to travel. But there is a price. {A travelogue|travelogue} is a report of a trip. If you never stop, your whole life becomes a pile of {postcards|picture post card}: pretty, and a little empty.",
        span: 5,
        photo: PHOTOS.motelPostcard,
      },
      "3-0": {
        text: "“He” is John Guerin, the drummer she loved. Their relationship has just ended. He has asked her to {stay away}, and she is doing what he asked, but {it hurts|hard to obey}. She wishes he was with her in this room.",
        span: 3,
        photo: PHOTOS.guerin,
      },
      "4-0": {
        text: "The {ghost} is Amelia Earhart, a famous pilot. {Aviation|aviation} means flying. In 1937 she disappeared over the Pacific and nobody found her. Did she fall into {the sea|by the sea}, or get lost in {the sky|by the sky}? We don’t know. Then Joni says “like me”: she had the same dream.",
        span: 3,
        photo: PHOTOS.electra,
      },
      "4-3": {
        text: "{Icarus} is a boy in a Greek story. His father made him wings of feathers and wax. He flew too close to the sun, the wax melted, and he fell. Joni gives him {arms|foolish arms} in place of wings, because arms are also what we use to hold somebody.",
        span: 2,
        photo: PHOTOS.icarus,
      },
      "5-0": {
        text: "The hardest words of the song, and they are about herself. She has always lived {high up|clouds at icy altitudes}, like a pilot: far from people, looking {down on them|looking down on everything}, and cold. When she did come close to a man, it wasn’t a soft landing. She {crashed}.",
        span: 5,
        photo: PHOTOS.clouds,
      },
      "6-0": {
        text: "She stops for the night. {“Cactus Tree”|Cactus Tree Motel} is also the name of one of her first songs, from 1968. It is about a woman who can’t stay with any man, because she needs to be free. {Wanderlust|wanderlust} is a strong wish to travel. Eight years later, she is still that woman.",
        span: 3,
        drawing: "motel",
      },
      "6-3": {
        text: "{A 747|747s} is a very big passenger plane, new in 1970. Amelia risked her life to cross an ocean. Now hundreds of people do it half asleep. From up there {the farms|geometric farms} look like squares and circles, drawn with a ruler.",
        span: 2,
        photo: PHOTOS.jumbo,
      },
      "6-5": "Until now she always said it was only a false alarm. Here, at the very end, she adds {dreams|dreams and false alarms}. Maybe some of it was real. She doesn’t tell us which part.",
    }),
    references: [
      {
        id: "vapor-trails",
        term: "Six vapor trails",
        category: "concept",
        summary: "White lines that turned into strings.",
        details: "Water in the exhaust of a jet freezes in the cold air and leaves a line behind the plane. Six jets in formation leave six. Joni has said she really did look up and see them, and really did think of her guitar. The six here are tuned the way hers is for this song, to an open chord of C. Click one, or strum them all.",
        date: "Spring 1976",
        drawing: "trails",
      },
      {
        id: "hexagram",
        term: "The I Ching",
        category: "object",
        summary: "An old Chinese book that answers questions with six lines.",
        details: "You ask, you toss coins or count yarrow stalks, and you build a figure of six lines, broken or whole. There are sixty-four. The song doesn't say which one she saw, but six unbroken lines is the first, and it stands for heaven.",
        drawing: "hexagram",
      },
      {
        id: "icarus",
        term: "Icarus",
        category: "person",
        summary: "The boy who flew too high.",
        details: "In the Greek myth, Daedalus builds wings of feathers and wax so that he and his son can escape from Crete. He tells the boy to keep to the middle, neither too low nor too high. Icarus climbs, the wax melts, and he falls into the sea.",
        photo: PHOTOS.icarus,
      },
      {
        id: "cactus-tree",
        term: "Cactus Tree Motel",
        category: "place",
        summary: "A motel with the name of one of her songs.",
        details: "“Cactus Tree” closes Song to a Seagull, her first album. Its heroine keeps leaving men who love her because she is busy with her freedom. Whether or not there was ever a neon sign with that name on it, Joni knew exactly where she was sleeping. This one is only a drawing.",
        date: "1968",
        drawing: "motel",
      },
    ],
  },

  furry: {
    slug: "furry-sings-the-blues",
    heroGradient: ["#6B8FA3", "#8B7355", "#F5F0E8"],
    spotifyId: "2fCvO4vU4LLEzHLsKKrVr7",
    storyTitles: [
      "A visit to Furry",
      "What was left of Beale Street",
      "People come to look",
      "Room in the sound",
    ],
    storyParagraphs: [
      "On February 5, 1976, the day after a concert in Memphis, Joni Mitchell went to see an old man in his bedroom. {Walter “Furry” Lewis|furry} had made his first records almost fifty years earlier. He had also {swept the city’s streets} for some forty years. He was in bed, with the guitar and the bourbon, and that was where he received people.",
      "On the way there was {Beale Street|beale}, or what remained of it. The street where the blues had found its audience was boarded up, and the blocks around it had been flattened. {W. C. Handy|handy-statue} stood in his little park, in bronze, with nobody to play to.",
      "The song puts the two of them side by side, the street and the man, and says the same thing about both: {people come to look}. She doesn’t pretend she was any different. She arrived in {a limousine|limousine}, she brought what you were supposed to bring, and he told her to her face that he didn’t like her.",
      "It is slow, and the band leaves a lot of air in it. Neil Young’s {harmonica|harmonica} comes and goes at the edges like somebody on the other side of a wall. Joni sings the verses about the street in her own voice. When Furry speaks, {she does his voice as well}.",
    ],
    joniQuote: { text: "I went to see old Furry in his room. He was propped up in his bed, his teeth and his leg removed. And he played and he sang, and it was authentic — but it was also heartbreaking to see what had become of the source." },
    lyrics: buildLyrics("furry-sings-the-blues", {
      "0-0": {
        text: "{Beale Street|Old Beale Street} is in Memphis. For many years it was the main street of Black music in the city. In 1976 the buildings are {coming down}. The shops are closed, with wood over the windows: that is {boarded up}. She names small businesses, because they are the first to go.",
        span: 3,
        photo: PHOTOS.fourthStreet,
      },
      "0-3": {
        text: "{Handy|Handy's cast in bronze} is W. C. Handy, who wrote “Beale Street Blues.” “Cast in bronze” means he is a metal statue. He stands in {a little park|little park} on Beale Street, holding {his trumpet|trumpet}. The street around him is dead. To Joni he seems to be listening for {the bands of his time|good old bands}.",
        span: 6,
        photo: PHOTOS.handyStatue,
      },
      "1-0": {
        text: "{Furry|Old Furry} is Furry Lewis, a blues singer in his eighties. He receives his visitors {in bed|in his bed}. {Dentures|dentures} are false teeth. {His leg|his leg removed} is false too: he lost the real one in a train accident in 1916. She has seen him without them, and she tells everybody.",
        span: 3,
        photo: PHOTOS.furry,
      },
      "2-0": {
        text: "{A pawnshop|Pawn shops} lends you money and keeps something of yours, a ring or a watch, until you pay it back. If you can’t pay, it sells it. Joni sees them as animals with {gold teeth|gold tooth caps}, eating what is left of {a dead body|carcass}: the street. {Carrion|Carrion} is the meat of dead animals.",
        span: 5,
        photo: PHOTOS.pawnShop,
      },
      "2-5": {
        text: "Now she looks in the shop window. {The drums|sparkling drums} and {the guitars|Cheap guitars} were left there by musicians who needed money. Next to them are {the guns|guns}. Who buys a gun here? Somebody poor and angry, who is tired of {being nobody|being no one}.",
        span: 4,
        drawing: "pawn-window",
      },
      "3-1": {
        text: "If you want Furry to play, you bring him {cigarettes and whiskey|smoke and drink}. Joni did. Mostly he talks. A {spiel|sideshow spiel} is the fast talk of a man selling something at a fair, and Furry had worked in shows like that. But {one song} was different. In that one she felt something true.",
        span: 4,
      },
      "4-0": {
        text: "{The New Daisy|New Daisy} is a cinema on Beale Street. A “double bill” is two films for one ticket, and tonight both are about {murder}. {“The old girl”|old girl's} is the first Daisy, the older cinema on the other side of the street. She is closed, and waiting for {the wrecker|wrecker's beat}, the man who knocks buildings down.",
        span: 3,
        photo: PHOTOS.newDaisy,
      },
      "4-3": {
        text: "The new cinema took {her name|stolen name}, Daisy. Then Joni remembers the people who came here to have fun: men with {diamonds|Diamond boys}, women in {satin}, laughing and drinking. All that history ends as {a place to park cars|parking lots}.",
        span: 5,
        photo: PHOTOS.rubble,
      },
      "5-1": {
        text: "This really happened. Furry {pointed at her|points a bony finger} and said it. {Everybody laughs|Everybody laughs}, because they think it is part of his show. Joni doesn’t laugh. She thinks {it is true|it's true}.",
        span: 4,
      },
      "5-5": "The most important word here is {we|We're}. She isn’t only watching the other visitors. She is one of them. He lets them in because of {what they bring|drink and smoke}, and not because he likes them.",
      "6-0": {
        text: "She talks to the statue of {Handy|W. C. Handy}, and she is honest. {Fey} means strange, dreamy, not quite in this world. She is {rich}, she is odd, and she {doesn’t know his music|not familiar}. All she has is a strong feeling about how this place was.",
        span: 3,
        photo: PHOTOS.handy,
      },
      "6-3": {
        text: "She looks at the empty street and imagines it full. The {ghosts} are the people who came here on {Saturday night|Saturday night}. Their {finery} is their best clothes. {“Darktown”|darktown} is an old word for the Black part of a town. It was common in songs around 1910, and it isn’t a respectful one.",
        span: 6,
        photo: PHOTOS.halloweenBall,
      },
      "7-1": {
        text: "{Give it to me true|give it to me true} means: tell me the truth, play me the real thing. Why would he? He doesn’t know her, and life has already robbed him. {Time|time and other} took his youth. She doesn’t say who {the other thieves|thieves} are.",
        span: 3,
      },
      "7-4": {
        text: "{A limo|limo} is a long, expensive car with a driver. Hers is waiting outside, clean and shining, in a street of {poor little houses|shanty street}. She didn’t need to tell us. She does, so that we see her too.",
        span: 1,
        drawing: "limousine",
      },
    }),
    references: [
      {
        id: "handy",
        term: "Handy in bronze",
        category: "person",
        summary: "The Father of the Blues, on a pedestal.",
        details: "W. C. Handy didn’t invent the blues. He was a trained bandleader who heard it, wrote it down, and published it: “Memphis Blues,” “Beale Street Blues.” He made the street famous by name. Asked about the statue, Furry pointed out that they only make one of you when you’re dead.",
        location: "Handy Park, Beale Street",
        photo: PHOTOS.handyStatue,
      },
      {
        id: "daisy",
        term: "The old girl",
        category: "place",
        summary: "The Daisy, across the street from the New Daisy.",
        details: "This is who is waiting for the wrecker in the fifth verse. The Daisy was a picture house at 329 Beale, with an arched front like half a sunflower. A newer house opened at 330 and took the name along. The wrecker never did come for her. Both buildings are still there.",
        location: "329 Beale Street, Memphis",
        photo: PHOTOS.daisy,
      },
      {
        id: "saturday-night",
        term: "Saturday night",
        category: "event",
        summary: "What the ghosts are dressed for.",
        details: "In October 1939 the photographer Marion Post Wolcott walked down Beale and found a wall of posters: a Halloween ball, a big jitterbug contest. Joni looks at bricks and sees people in their best clothes, dancing and making deals. She wasn’t imagining very much. There had been a contest for it.",
        date: "October 1939",
        photo: PHOTOS.halloweenBall,
      },
      {
        id: "harmonica",
        term: "Neil Young’s harmonica",
        category: "object",
        summary: "The guest who doesn’t say a word.",
        details: "The two of them had known each other since the folk clubs of Canada, before either had made a record. Here he doesn’t sing. He just blows in and out of the song, thin and a bit rough, and does what no description of the street could do: he makes it sound empty.",
        date: "1976",
        drawing: "harmonica",
      },
    ],
  },

  "strange-boy": {
    slug: "a-strange-boy",
    heroGradient: ["#6B8FA3", "#8B9A7A", "#F5F0E8"],
    spotifyId: "496yE7Yi0gUAt7rkGVN4op",
    storyTitles: [
      "Two friends with a plan",
      "The passenger",
      "Upstairs and downstairs",
      "Nothing to hold it down",
      "What she drove away from",
    ],
    storyParagraphs: [
      "In the spring of 1976 two friends came to Joni Mitchell with a plan. One was {an old boyfriend from Australia}, with a visa that was running out and a little girl in Maine he wanted to take back from her grandmother. He needed to cross the whole country. Joni had a car, {no driving licence|no-licence}, and a broken engagement to get away from. She said yes.",
      "The other man was {a flight attendant|steward} in his thirties who lived with his parents. She has said he understood people very well and was a complete teenager, both at once, and that this was the charm of him. She never thought it would last. He was {just a big kid}, in the end.",
      "They reached the coast of Maine {just after Easter} and stayed at an inn with rules. Forty years later a magazine went looking for it, and a reader wrote in. In the seventies she had played {a piano in the cellar|cellar-piano} of the Newcastle Inn, and the owner told her that Joni Mitchell had just been there doing the same. Today’s owner confirms the other detail. There used to be {a great many dolls|dolls}.",
      "There is no bass on this track and {no drum kit}. Joni’s guitar rocks from side to side, Larry Carlton’s electric guitar slides in and out of it, and {Bobbye Hall|bobbye} taps along with her hands. With nothing heavy at the bottom the song never quite stands still. It weaves, like him.",
      "What happened about the little girl has never been told. Joni left both men in Maine, turned the car south and {drove on alone|alone}. Most of the rest of this record is what she saw through the windscreen.",
    ],
    lyrics: buildLyrics("a-strange-boy", {
      "0-0": {
        text: "He rides {a yellow skateboard|yellow skateboard} between people who are only trying to walk down the {sidewalk}. To {weave|weaving} is to go from side to side between things. {Grace|grace} is moving beautifully. {Havoc|havoc} is damage and confusion. He makes both at the same time.",
        span: 4,
        drawing: "skateboard",
      },
      "0-4": {
        text: "She is about to judge him: he is {silly|foolish}, he is {a child|childish}, he should be {a grown man|manly}. Then she {catches|catch} herself. She has a fool and a child inside her too, and they {want the same thing|love and understanding} as his.",
        span: 4,
      },
      "1-1": {
        text: "He is over thirty and {lives with his parents|still lives with his family}. He has even been in {the navy}, in the years of {the war}, which was probably Vietnam. That is supposed to turn boys into men. It didn’t work.",
        span: 2,
      },
      "1-3": {
        text: "He talks and talks about {when he was at school|school days}. To {fidget|Fidgeting} is to keep moving your hands and feet, like a child who can’t sit still. {Crazy wisdom|crazy wisdom} is a Buddhist idea: a teacher who behaves like a madman to wake you up. The man who made that phrase famous is in the last song on this record.",
        span: 4,
      },
      "2-0": {
        text: "This is a fight. She tries to be {patient}, she {can’t|failed}, she shouts. {The smoke|smoke} is what hangs in the air after the guns stop. In the silence he asks for {one good reason} to grow up, and she can’t think of one.",
        span: 5,
      },
      "3-0": {
        text: "He looks at traffic the way a surfer looks at the sea. The cars are {waves}, with big ones, small ones and {empty places|space} between them. He looks at her in the same way, and sees {the damage}: what life has done to her. She never told him.",
        span: 3,
      },
      "3-3": {
        text: "{High|high} can mean very happy, or drugged. {Drunk|drunk} is from alcohol. They had both, and then something stronger. Love is {a poison|poison}, which makes you ill, and {a medicine|medicine}, which makes you well. It comes in one bottle.",
        span: 3,
      },
      "4-0": {
        text: "{The moon|moon} pulls the sea up the beach and lets it go again: those are {the tides|tides}. What she feels for him does the same. One minute she is {a wave|surf rising}. The next she is dry sand, {parched}, showing {the lines|ribs} the water left behind.",
        span: 4,
        drawing: "tide",
      },
      "5-0": {
        text: "She makes a list of what she gave him. First {presents|clothes and jewelry}. Then {her body|my warm body}. Then {the power to hurt her|power over me}. Each thing on the list is harder to ask back.",
        span: 3,
      },
      "5-3": {
        text: "The best old dolls had {eyes made of glass|glass eyes}, so that they look alive. {Antique|antique} means old and valuable. The inn kept its dolls in {the cellar|cellar}, the room under the house, and two people went down there at night to be alone. They had an audience.",
        span: 2,
        photo: PHOTOS.doll,
      },
      "5-5": {
        text: "She plays {the old piano|old piano}, and the music goes up through the house above. {Waxed|waxed} means that somebody has polished the floors until they shine. {New England|New England} is the old northeast corner of the United States, and it has a name for being proper.",
        span: 2,
        drawing: "cellar-piano",
      },
      "5-7": {
        text: "{The boarders|boarders} are the other guests, asleep upstairs. A {curfew} is the hour when everybody has to be indoors and quiet. {Blue-haired|blue-haired} means old ladies: the rinse they used on white hair sometimes came out blue. In that house, two people newly in love are {a fire|fire}.",
        span: 4,
        drawing: "house-rules",
      },
    }),
    references: [
      {
        id: "skateboard",
        term: "A yellow skateboard",
        category: "object",
        summary: "Surfing, for people without a sea.",
        details: "Californian surfers invented it for the days when the sea was flat, with roller-skate wheels nailed to a plank. It nearly died out. Then, in the early seventies, somebody tried wheels made of soft plastic, and they held the road. In 1976 a man on one of these was the latest thing. He was also a man in his thirties on a toy.",
        date: "Early 1970s",
        drawing: "skateboard",
      },
      {
        id: "inn-piano",
        term: "The piano downstairs",
        category: "place",
        summary: "Try it. The dolls won’t tell anybody.",
        details: "Press the keys. Joni has said very little about the inn, so what we know comes from a reader of Down East magazine who played the same piano. It is an odd picture to keep from a love affair: one lamp, a row of glass eyes, and chords going up through the floor to people who are trying to sleep.",
        location: "Newcastle Inn, Maine",
        drawing: "cellar-piano",
      },
      {
        id: "dolls",
        term: "The glass eyes",
        category: "object",
        summary: "The only witnesses.",
        details: "German factories made dolls like this one by the thousand around 1900: a porcelain head, real or false hair, and eyes of blown glass. They were built to look back at the child who held them. Put a few dozen in a dark cellar and they look back at anybody.",
        photo: PHOTOS.doll,
      },
      {
        id: "tide",
        term: "The pull of the moon",
        category: "concept",
        summary: "She has drawn herself as a beach.",
        details: "She had spent years living near the sea in California, and she had just crossed a continent to another one. So when she needs a picture for wanting somebody and then not wanting him, she takes the tide. It comes from very far away, it is nobody’s decision, and it is back in about twelve hours.",
        drawing: "tide",
      },
    ],
  },
  hejira: {
    slug: "hejira",
    heroGradient: ["#6B8FA3", "#A0B8C8", "#F5F0E8"],
    spotifyId: "5YoBEhJWkFwT0zsWD2rUst",
    storyTitles: [
      "Before it had a name",
      "Skating",
      "A word from the dictionary",
      "White smoke",
      "Four basses",
    ],
    storyParagraphs: [
      "On February 7, 1976, at Duke University in North Carolina, Joni Mitchell played a new song called {“Traveling.”} It was about leaving a man, and being glad and sorry about it. The man was {John Guerin|guerin}, and he was {the drummer on that tour}. People hear Hejira as the diary of a woman who left and then wrote it down. This one was written first. She left afterwards.",
      "Before the month was over the tour had fallen apart, in Madison, Wisconsin, in the middle of {an ice storm|ice-storm}. Joni bought a pair of {men’s black skates}, put on a long skirt and a fur cape, and went out on {Lake Mendota|mendota}. The ice was already soft, and the wind was strong enough to push her along. Her friend Joel Bernstein took pictures. That lake is part of the cover of this record.",
      "The song still had the wrong name, and so did the album. Then, looking through a dictionary, she found {hejira|hijra}: an English spelling of the Arabic word for the journey Muhammad made in the year 622, when it wasn’t safe for him to stay in Mecca. She liked how it looked, with that j hanging down. She liked what it said to her, which was {to run away with honour}. The record company wanted something easier. She didn’t change it.",
      "The white smoke near the end is real. She was at a window high up in {the Plaza Hotel|plaza} in New York, in winter, watching the chimneys and their reflection in the building across the way. They reminded her of {white flags|white-flag}. She has said that this was probably the hardest song on the record to write, and you can hear it. Whenever she decides something, the next line is less sure.",
      "The guitars were already recorded when {Jaco Pastorius|jaco} walked in. He had never heard her music. He noticed that she liked to play {one guitar on top of another}, so he did the same: there are four basses here, all of them his, and now and then they sing together. Then, from far away, {a clarinet|clarinet}. That is Abe Most, who was known for playing the music of Benny Goodman.",
    ],
    joniQuote: {
      text: "The idea of departure with honour captured the feeling I was after very well.",
      source: { name: "Ottawa Citizen, 2006", url: "https://jonimitchell.com/library/view.cfm?id=1459" },
    },
    lyrics: buildLyrics("hejira", {
      "0-0": {
        text: "Any car will do, and any café. She doesn’t even look which. A {defector} is somebody who leaves their own side in a war and crosses over. {The war|petty wars} here is the small daily fighting of a couple. {Shell shock|shell shock} is what soldiers got from too many bombs. Love has it too, she says.",
        span: 4,
      },
      "0-4": {
        text: "{Melancholy|melancholy} is a quiet sadness, almost a pleasant one. When you are sad with somebody, they ask you why. Alone in a café there is {nobody to answer|no need to explain}. Her sadness is like {the weather|weather}. It is there today, and it isn’t anybody’s fault.",
        span: 4,
      },
      "1-0": {
        text: "{A possessive couple|possessive coupling} is two people who each want to own the other. In a life like that, a lot goes unsaid. To {suppress|suppressed} something is to push it down inside. Leaving him isn’t only a loss. It is a way of {coming back to herself|returning to myself}.",
        span: 4,
      },
      "1-4": {
        text: "{Lace|lace} is thin white cloth full of holes, the cloth of wedding dresses. A {bolt|bolts} is a big roll of it, as you see in a shop. The snow piles up like that, and then it is on the dress of a girl who dances {a waltz|Waltzing}. In “Song for Sharon” the white lace comes back.",
        span: 4,
        photo: PHOTOS.lace,
      },
      "2-0": {
        text: "To {resign|resign} here means to accept things and stop fighting. You can live going from one {extreme|extremities} to the other, as she does, or you can choose {a straight line|straighter line}. Neither is easy. She isn’t telling anybody that her way is better.",
        span: 4,
      },
      "2-4": {
        text: "{Two people on a rock|sitting on a rock} in the cold, not talking. To {thaw|thaw out} is what ice does when it gets warm. To {freeze|freeze} is the opposite. Either these two get warm again or it is finished. She doesn’t tell us who they are.",
        span: 2,
        drawing: "snow-rock",
      },
      "2-6": {
        text: "{Strains|Strains} are bits of music that reach you from far away. {Benny Goodman|Benny Goodman} played the clarinet and led one of the great dance bands of the 1930s. It is the music her parents’ generation fell in love to. She says {listen|Listen}, so do: there is a clarinet on this record.",
        span: 3,
        photo: PHOTOS.goodman,
      },
      "3-0": {
        text: "Something {porous|porous} is full of tiny holes, so everything gets in. {Travel fever|travel fever} is the excitement of being on the road. She is happy to be alone, and she means it. And then {a stranger|a stranger} touches her for one second, and she is {shaking|trembling}.",
        span: 4,
      },
      "3-4": {
        text: "Nobody will ever know all of us. We arrive without a name and we leave the same way. {Forceps|forceps} are the metal tool a doctor uses to help a baby out. {The stone|the stone} is the one on a grave. She has put a whole life {between|Between} those two things.",
        span: 4,
      },
      "4-0": {
        text: "{Granite markers|granite markers} are gravestones. They are made of hard stone so that a name will last. {Chicken scratching|Chicken scratching} is terrible handwriting, like the marks hens leave in the dirt. She means her songs. They are for the same thing, {not to be forgotten|immortality}, and they look silly next to granite.",
        span: 4,
        photo: PHOTOS.gravestone,
      },
      "4-4": {
        text: "{Wax|wax} is the soft part of a candle, and it runs down {like tears}. People light a candle in a church because they want something very badly, or because they have lost it. That is why {hope|the hope} and {hopelessness|hopelessness} share a line. She is thirty-two, and she has seen both.",
        span: 4,
        photo: PHOTOS.candles,
      },
      "5-0": {
        text: "From far enough away we are {dust|particles} going around {the sun}. She knows that. She says so {twice|I know I know}. But it’s a hard thing to remember when you are {tied to somebody|bound and tied}, and tied is how she always ends up.",
        span: 4,
      },
      "5-4": {
        text: "In a war, {a white flag|White flags} means: stop, we don’t want to fight any more. A {truce|truce} is that agreement. The flags are the white smoke of {chimneys|chimneys}, and she sees them in the mirror walls of {a bank|modern bank}, from a hotel. The war of the first verse has stopped for the night.",
        span: 4,
        drawing: "bank-mirror",
      },
      "6-0": {
        text: "The first verse again: the same car, the same café, the same {defector}. Only the last line is new. She has run away {until|Until} love {pulls her back in|sucks me back}. She isn’t asking whether it will. She is only waiting for when.",
        span: 4,
      },
    }),
    references: [
      {
        id: "the-hijra",
        term: "The first hejira",
        category: "event",
        summary: "A man leaves his city at night, with one friend.",
        details: "As the story is told, people in Mecca had decided to kill Muhammad. In 622 he left in secret with his friend Abu Bakr, and for three nights they hid in a cave on this mountain while riders searched for them. Then they went north to Medina, where he was welcome. Muslims count their years from that journey. It isn’t remembered as a defeat.",
        date: "622",
        location: "Jabal Thawr, near Mecca",
        photo: PHOTOS.jabalThawr,
      },
      {
        id: "lake-mendota",
        term: "The lake on the cover",
        category: "place",
        summary: "Soft ice, a strong wind, and no tour to go back to.",
        details: "The first idea was a pretty one, a girl skating in an old Dutch picture. What came out was Joni all in black with her arms open, and the wind in her cape. She preferred that. The lake is almost forty square kilometres, and in most winters you can walk across it.",
        date: "Winter 1976",
        location: "Madison, Wisconsin",
        photo: PHOTOS.mendotaIce,
      },
      {
        id: "benny-goodman",
        term: "Benny Goodman through the trees",
        category: "person",
        summary: "The happiest music she could think of, a long way off.",
        details: "A poor tailor’s son from Chicago who became the King of Swing. In the late thirties the young danced to him in the aisles of theatres. By 1976 that was the music of people her parents’ age. She puts it behind the snow and the trees, where a couple on a rock can just about hear it.",
        date: "1909 – 1986",
        photo: PHOTOS.goodman,
      },
      {
        id: "plaza-window",
        term: "The hotel window",
        category: "place",
        summary: "Where the smoke turned into flags.",
        details: "The Plaza has stood on the corner of Central Park since 1907. It was a strange place to be a defector: a famous, expensive hotel, with a famous guest who wanted to be nobody. She also worked on “Song for Sharon” at a window here. Two of the longest songs on the record share the same view.",
        location: "Fifth Avenue, New York",
        photo: PHOTOS.plaza,
      },
    ],
    photoshootNote: "The cover looks like one photograph and is really about fourteen. There is a studio portrait by Norman Seeff, the frozen lake by Joel Bernstein, and the figure skater Toller Cranston, from another session, at an ice rink. Joni enlarged and reduced the pictures until they fitted together, had them photographed as one, and then somebody with an airbrush hid the joins.",
  },
  sharon: {
    slug: "song-for-sharon",
    heroGradient: ["#8B7355", "#9A7A50", "#F5F0E8"],
    spotifyId: "2DslWBUkrGFHWAQe0GpxkB",
    storyTitles: [
      "A letter",
      "To buy a mandolin",
      "White lace",
      "No chorus",
    ],
    storyParagraphs: [
      "It starts like a letter you might write from a hotel. I went to Staten Island, Sharon. The Sharon is real. Her name was {Sharon Bell}, and she and Joni were little girls together in {Maidstone, Saskatchewan|maidstone}. They hadn’t spoken since they were teenagers. Perhaps that’s why Joni could tell her everything.",
      "In the spring of 1976 Joni was in New York by herself, and somebody had stolen one of her guitars. She took {the ferry|staten-ferry} across the harbour to {Mandolin Brothers|mandolin-brothers}, a shop that people like her crossed oceans for. In a window on the way she saw a wedding dress. She went {to a fortune teller|fortune} on Bleecker Street, as a joke. That night, from her room at {the Plaza|plaza}, she could see the skaters in Central Park. Nearly everything in the song happened, and most of it in one day.",
      "She was thirty-two. She had left her man, a few months after being engaged to him, and she’d been sure that it was the right thing to do. Then a dress in a shop window {knocked her sideways}. The song wants to know why. She goes back to look: to the weddings she went to as a child, to the boy she chased round the ice, to {her mother’s nylons|nylons} under her jeans. Somebody taught her this. She’d like to find out who.",
      "At more than eight and a half minutes it’s the longest song on the record, and {it has no chorus}. Max Bennett’s bass and {John Guerin’s|guerin} drums walk along at the same speed from beginning to end, like somebody crossing a city. Behind her there are voices with no words, all of them hers. She has said that she wrote most of it on cocaine. It’s the clearest thing on the album.",
    ],
    joniQuote: { text: "I went to Staten Island to buy myself a mandolin. And I saw the long white dress of love on a storefront mannequin. And I thought of Sharon." },
    lyrics: buildLyrics("song-for-sharon", {
      "0-0": {
        text: "{Staten Island|Staten Island} is the part of New York you reach by boat. She went to buy {an old instrument|mandolin}. What she saw was {a wedding dress|long white dress of love}, on a {mannequin|mannequin}, which is one of those plastic people in shop windows.",
        span: 4,
        drawing: "dress-window",
      },
      "1-0": {
        text: "The ferry carries cars inside it, so it has {a full stomach|belly full of cars}. To {chug|chuggin' back} is to move slowly with a noisy engine. She imagines {the next girl|Some girl} who will walk past that window. It’s going to happen to her too.",
        span: 4,
        photo: PHOTOS.statenFerry,
      },
      "2-0": {
        text: "The children are Mohawk, from {Kahnawake|Canada}, near Montreal. (“Indian” was the usual word in 1976.) {Girders|girders} are the steel beams inside a skyscraper. Mohawk men have built New York’s for a hundred years, walking on them high above the street. The children are {practising|balance}.",
        span: 4,
        photo: PHOTOS.ironworkers,
      },
      "3-0": {
        text: "{Miss Liberty|Miss Liberty} is the Statue of Liberty, which you pass on the ferry. She asks her for light, like a saint. But what she’s going to do in {church|the church} is play {Bingo|Bingo}, a game of numbers and luck. To {fleece|Fleece} somebody is to take all their money, as you take the wool from a sheep.",
        span: 5,
        photo: PHOTOS.liberty,
      },
      "4-0": {
        text: "In {poker|poker} the trick is to show nothing: good cards or bad cards, the same face. She can do that for money. {For love|love's at stake} she can’t. “At stake” means it’s what you could lose. {Everybody can read it|written on my face}.",
        span: 4,
      },
      "5-0": {
        text: "{Bleecker Street|Bleecker Street} is in Greenwich Village. She means a fortune teller. (“{Gypsy|gypsy}” is an old word for the Roma people, and many of them don’t like it.) A {buck|bucks} is a dollar. “{Up in smoke|went up in smoke}” means lost for nothing, and here it’s also a candle.",
        span: 4,
        drawing: "fortune-teller",
      },
      "6-0": {
        text: "{The Big Apple|\"Big Apple\"} is New York. A {junction|junction} is where two railway lines meet and part. A {malfunction|malfunction} is what a machine has when it stops working. The machine is {the dream|dream's}: you meet him, you marry him, and that’s the end of the story.",
        span: 4,
      },
      "7-0": {
        text: "Love is {a danger that keeps coming back|repetitious danger}. You would think that a person gets {used to it|accustomed to}. She doesn’t. She’s only a little better than before at {watching it change|accept the changes}.",
        span: 4,
      },
      "8-0": {
        text: "This is the hardest verse. A woman she knew has taken her own life. She doesn’t tell us who, and we don’t need to know. {Futility|futility} is the feeling that nothing you do makes any difference. She looks for a reason, finds two, and {isn’t sure|Or} of either.",
        span: 4,
      },
      "9-0": {
        text: "After the news, {the phone keeps ringing|calling up all day}. Her friends talk about feelings and big ideas, because it’s easier than talking about her. {That line|that line} is the one the woman crossed. They have all noticed {how near it is|so close}.",
        span: 4,
      },
      "10-0": {
        text: "Everybody has a cure for sadness. {A baby|Have children}. {Good works|charity}. {The planet|Ecology}. {Noble|noble} means good and generous, and she agrees that they’re all noble. Then she says what she really wants, and it’s {none of them|find another lover}. It’s one of the funniest lines on the record, and the most honest.",
        span: 7,
      },
      "11-0": {
        text: "{Maidstone|Maidstone} is the small farm town where they were children. A wedding was free theatre: {people crying|tears}, people kissing, and {a costume|white lace wedding gown}. An {illusion|illusions} is something beautiful that isn’t really there. Hers started here, on the way home.",
        span: 8,
        drawing: "prairie-tracks",
      },
      "12-0": {
        text: "Reggie was a boy at the rink, {golden|Golden Reggie} because she liked him so much. She wore {her mother’s stockings|Mama's nylons} under {a cowgirl’s jeans|cowgirl jeans}: half a woman, half a child. He taught her the order of things. {First the kisses|first you get the kisses}, {then the tears|then you get the tears}.",
        span: 6,
      },
      "12-6": {
        text: "A bride wears a {veil|veils}, thin cloth over her face. It’s pretty, and it’s harder to see through. She knows better by now. {The bells and the lace|bells and lace} still get in front of her eyes.",
        span: 2,
        photo: PHOTOS.lace,
      },
      "13-0": {
        text: "{Wollman Rink|Wollman Rink} is the ice rink in Central Park. From above she can count them. {Anonymity|anonymity} is when nobody knows your name. Down there they have it, and they’re moving. She’s {the face at the window|blank face at the window}, and she isn’t.",
        span: 4,
        photo: PHOTOS.wollmanRink,
      },
      "14-0": {
        text: "She has two ways of deciding things: {thinking|reason} and {feeling|deep feeling}. They look like good servants. To {deceive|deceive} is to make somebody believe what isn’t true. Both of them have lied to her.",
        span: 4,
      },
      "15-0": {
        text: "She puts the two lives side by side. Sharon has {a husband|husband}, a family and {a farm|farm}. Joni has {the apple|apple of temptation}, the one Eve took, and also the Big Apple. The {snake|diamond snake} from the same story is now an expensive bracelet. Knowledge, trouble, and jewellery.",
        span: 4,
        drawing: "snake-bracelet",
      },
      "15-4": {
        text: "And then she stops comparing. Each of them has kept a piece of the other one’s life. Sharon {still sings|still have your music}. Joni still looks at {the land|the land and the sky}. The {green pastures|green pastures} are fields for animals, and they’re also in Psalm 23, where a tired person is allowed to lie down.",
        span: 4,
      },
    }),
    references: [
      {
        id: "mandolin",
        term: "The mandolin",
        category: "object",
        summary: "It was bigger than that, and there were two of them.",
        details: "Stan Jay and Hap Kuffner opened their shop in 1971, when nobody wanted old mandolins, and sold them to everybody who later did. What Joni carried back was a Gibson mandocello from 1915, a mandolin’s deep-voiced big brother, and a Martin guitar. The shop closed in 2017. For forty years people went in and told them about this song.",
        location: "Forest Avenue, Staten Island",
        photo: PHOTOS.mandolin,
      },
      {
        id: "ironworkers",
        term: "The bridge in Canada",
        category: "event",
        summary: "The children on it already know how this can end.",
        details: "In 1886 a company building a bridge beside Kahnawake hired some Mohawk men, and found that they could walk along the steel as if it were a path. It became a trade that went from father to son. In 1907 a bridge near Quebec fell while they were building it. Seventy-five men died, and about thirty-three of them came from that one town. The families stayed in the trade, but not all on the same bridge again.",
        date: "From 1886",
        location: "Kahnawake, Quebec",
        photo: PHOTOS.ironworkers,
      },
      {
        id: "bleecker-street",
        term: "Eighteen bucks",
        category: "person",
        summary: "She went in as a kind of joke. People do.",
        details: "Eighteen dollars in 1976 is about a hundred today. That’s expensive for a joke. She wanted to know if there was any hope for her love life. The woman lit a candle for it. We never hear what she said, only the price.",
        location: "Greenwich Village, New York",
        drawing: "fortune-teller",
      },
      {
        id: "wollman-rink",
        term: "Twenty-nine skaters",
        category: "place",
        summary: "The same ice, seen from upstairs.",
        details: "Skating goes all through this record. There’s the boy at the rink in this song, the girl dancing in the snow in “Hejira,” and Joni herself with her arms out on the cover. Here she only watches. She counts them, one by one, and gets to twenty-nine. That’s how long she’s been at the window.",
        date: "Open since 1950",
        location: "Central Park, New York",
        photo: PHOTOS.wollmanRink,
      },
    ],
  },
  "black-crow": {
    slug: "black-crow",
    heroGradient: ["#2C2416", "#4A3520", "#F5F0E8"],
    spotifyId: "0YSRkJfGZkRQuafIKRfrl5",
    storyTitles: [
      "A bird she recognised",
      "How to get out of paradise",
      "One of the Crows",
      "Nowhere to land",
    ],
    storyParagraphs: [
      "On the coast of {British Columbia|sunshine-coast}, in western Canada, Joni Mitchell had a small stone house where nobody could find her. One day she was watching a crow. It flew from tree to tree, and then {it dropped like a stone|crow-dive}, because something was shining on the ground. She had been awake all night. She thought: well, there I am.",
      "It’s the only song on the record that comes from that house, and it’s mostly about leaving it. There was a ferry and then a road, or {a small plane that lands on water|pontoon}, and then a taxi, and then a train. She has said that all this is {quite literal}. She had found the perfect place to be quiet in, and she was always on her way to the airport.",
      "She had history with the bird. At school the teacher sat the children in rows by their marks, and each row had a name. The best ones were the Bluebirds. Then came the Robins and the Wrens. The ones at the bottom were {the Crows}. Joni was put with the Wrens, and she looked across at the Crows, and {liked them better}.",
      "The music doesn’t rest either. {There are no drums}. Joni’s guitar does the hammering, {Jaco Pastorius|jaco} runs up and down underneath it, and Larry Carlton’s guitar {screams like a gull|gull}. In the last verse she’s in front of {a bathroom mirror|bathroom-mirror} at dawn, not liking what she sees. Then she looks out of the window, and there’s the crow again, already in the air.",
    ],
    joniQuote: { text: "I was driving back to L.A., and I saw a black crow flying. And I thought: that's me. That's exactly me. Looking for something shiny on the ground, picking it up, flying off again." },
    lyrics: buildLyrics("black-crow", {
      "0-0": {
        text: "{Ragged|ragged} means old and torn, like clothes that somebody has worn for too long. Seen from below, a crow’s wings look like that, with gaps between the feathers. It’s {the colour of the road|black as the highway}. That’s the first hint that this isn’t only about a bird.",
        span: 4,
        photo: PHOTOS.crow,
      },
      "0-4": {
        text: "To {dive|diving down} is to go down head first, very fast. The crow has seen {something bright|something shiny}. It might be a coin and it might be a bit of foil. From up there it can’t tell, and it goes anyway.",
        span: 2,
        drawing: "crow-dive",
      },
      "0-6": {
        text: "Now she says it: {that’s me|I feel like}. Look at the colours. The sky is {blue|blue sky}, it’s a lovely day, and she’s the one black thing in it.",
        span: 2,
      },
      "1-0": {
        text: "This is how you get from her house to the rest of the world. A {ferry|ferry} is a boat that carries cars. {A pontoon plane|pontoon plane} has two long floats where the wheels should be, and it lands on water. That makes {four changes|a taxi to a train}, and she hasn’t arrived yet.",
        span: 4,
        drawing: "commute",
      },
      "1-4": {
        text: "People who travel a lot make jokes like this one, and it isn’t a joke. She has been moving for {so long|so long} that she’s afraid of getting home and {not recognising it|know my home}.",
        span: 3,
      },
      "1-7": {
        text: "Listen to her voice here. The word {flying|flying} doesn’t stay on one note. It goes up, turns round, and comes down somewhere else, as the bird would.",
        span: 2,
      },
      "2-0": {
        text: "She sums up her whole life in {two words|love and music}. {Illumination|Illumination} is light: the moment when you understand something. {Corruption|Corruption} is when a good thing goes bad, like fruit or a politician. She got both while she was looking for the same thing.",
        span: 4,
      },
      "2-4": {
        text: "She says {diving|diving diving diving diving} over and over, so that we fall with her. The {shiny things|every shiny thing} are the ones that make you stop: a man, a song, a drug, a prize. The word that hurts is “every.”",
        span: 2,
      },
      "3-0": {
        text: "It’s morning, and she hasn’t slept. {Haggard|haggard} is how a face looks when it’s tired and worried. And no light is less kind than {the one in the bathroom|bathroom light}.",
        span: 3,
        drawing: "bathroom-mirror",
      },
      "3-3": {
        text: "She turns from the mirror to the window. {That ragged soul|ragged soul} could be the crow, and it could be hers, going out without her. To {take flight|take flight} is to start flying. It’s also what we say when somebody runs away.",
        span: 4,
      },
    }),
    references: [
      {
        id: "stone-house",
        term: "The stone house",
        category: "place",
        summary: "As plain as a monastery, and just as far from a taxi.",
        details: "She bought the land in 1971, when she had had enough of being looked at. It was fishing country then, on a piece of coast that you can only reach by boat or by plane, although it’s joined to the rest of Canada. The mountains are in the way. She has kept it ever since.",
        date: "Since 1971",
        location: "Sunshine Coast, British Columbia",
        photo: PHOTOS.sunshineCoast,
      },
      {
        id: "ferry-highway",
        term: "Boat, car, plane, taxi, train",
        category: "object",
        summary: "The whole first half of a journey, in four lines.",
        details: "The ferry crosses a deep fjord and lands at Horseshoe Bay, and the highway to Vancouver starts there. In a hurry you could take a small plane from the water instead. Every one of these is fun once. The singer Diana Krall, who lives on the other side of the same strait, recorded the song in 2004 and said that she understood it completely.",
        location: "Horseshoe Bay, British Columbia",
        photo: PHOTOS.horseshoeBay,
      },
      {
        id: "shiny-thing",
        term: "Every shiny thing",
        category: "concept",
        summary: "A weakness that she said she could understand.",
        details: "People have told this story about crows and magpies for centuries. It probably isn’t true (the crow has a page of its own below, and it would like a word). But a story like that lasts because everybody knows somebody who does it.",
        drawing: "crow-dive",
      },
      {
        id: "bathroom-light",
        term: "The bathroom light",
        category: "object",
        summary: "The other mirror on this record.",
        details: "In “Hejira” she looks at the smoke of New York in the glass wall of a bank and sees white flags. Here the mirror is small, and there’s only one thing in it. She was thirty-two. Everybody has met this face, usually at about six in the morning.",
        drawing: "bathroom-mirror",
      },
    ],
  },
  "blue-motel": {
    slug: "blue-motel-room",
    heroGradient: ["#6B8FA3", "#7A9A8A", "#F5F0E8"],
    spotifyId: "0wGyenCHkW7eFO2ZpokF6C",
    storyTitles: [
      "Two nights at the DeSoto",
      "The joke that isn’t one",
      "America and Russia",
      "The man on the drums",
    ],
    storyParagraphs: [
      "By the time she reached Georgia she’d been driving alone for weeks, with a wig and {a false name}. Just outside Savannah she took a room at the {DeSoto Beach Motel|desoto}, an old place by the sea where you could cook for yourself. She bought vitamins and healthy food. In the mornings she ran on the beach. In the evenings, over a couple of nights, she wrote this.",
      "It’s the only {torch song|torch-song} on the album: slow, late, a little drunk, the sort of thing that belongs in a bar when the chairs are already up on the tables. She sings it to {John Guerin|guerin}, the man she’s left, and she’s teasing him. Tell the girls you’re ill. Tell them you’ve got {germs|germs}. But she asks him {the same question again and again}, whether he’ll still love her when she gets back, and nobody asks a joke that many times.",
      "Then she finds the picture that everybody remembers. The two of them are {America and Russia}: always counting, always armed, and never quite at war. In 1976 you didn’t have to explain that to anybody. There had been thirty years of {cold war|cold-war}, and the news was full of conferences where serious men in hotels promised to have fewer bombs. She offers him one of those. He puts down the other women. She puts down {the highway}.",
      "Chuck Domanico plays {the double bass|double-bass}, Larry Carlton the guitar, and Joni sings all the other voices herself, close together, like a girl group in the next room. And if you listen for who’s playing those very soft drums, it’s him. She went home, called John Guerin, and {asked him to play on it}. As an answer it’s hard to read.",
    ],
    lyrics: buildLyrics("blue-motel-room", {
      "0-0": {
        text: "{Blue|blue motel room} is the colour of the walls and of {the bedspread|bedspread}, the cover on top of the bed. {The blues|the blues} is a kind of music, and it’s also just being sad. So it’s blue all over, {inside her head and out|inside and outside}.",
        span: 3,
        drawing: "blue-room",
      },
      "0-3": {
        text: "This is the question of the song. “{I’m down|when I'm down}” means I’m sad. She isn’t asking whether he loves her. It’s whether he’ll {still|still} love her when she’s no fun.",
        span: 2,
      },
      "1-0": {
        text: "{Savannah|Savannah} is an old city in Georgia, in the hot, wet South. {Cellophane|cellophane} is the thin shiny plastic around a box of chocolates. She never says that the leaves are beautiful. She says they look wrapped in it, {smooth and black|slick black}, and you can see them, and hear the rain.",
        span: 2,
        drawing: "palm-rain",
      },
      "2-0": {
        text: "He’s a drummer, and there are always {girls|pretty girls} around the band. A {pachyderm|pachyderm} is an animal with very thick skin, like an elephant. {Boom-boom|boom-boom} is what a drum says. So it’s his drums, or it’s him. She doesn’t mind which one you choose.",
        span: 2,
      },
      "2-2": {
        text: "{German measles|German Measles} is a children’s illness with red spots, and you catch it by being near somebody. {Germs|germs} are the tiny things that make us ill. If he tells the girls that he has it, nobody will want to sit on his knee. It’s a very silly plan.",
        span: 2,
      },
      "3-0": {
        text: "He should say that what he’s got is {Joni|got Joni}, as if she were one more illness. It’s the only time on the whole record that she uses her own name. She’s on {her way home|traveling home alone}, and he’s been warned.",
        span: 5,
      },
      "4-0": {
        text: "A {road map|road maps} is the big paper kind that you can never fold up again. {Two dozen|two dozen} is twenty-four. She had crossed the country {from one ocean to the other|coast to coast}, and she’s spread it all out on the bed. It’s what she has instead of him.",
        span: 3,
      },
      "5-0": {
        text: "You decide that a love is over, and then it isn’t. It has only {gone underground|go underground}, like a river, or a spy. {To hang around|hang around} is to stay in a place for no good reason.",
        span: 4,
      },
      "6-0": {
        text: "From 1945 the {United States|America} and {the Soviet Union|Russia} were enemies who never fought each other directly, because both of them had nuclear bombs. That’s {the Cold War|cold war}. Neither side could let the other get ahead. She’s describing a kitchen in Los Angeles.",
        span: 4,
        photo: PHOTOS.checkpointCharlie,
      },
      "7-0": {
        text: "{A neutral|neutral} country is on nobody’s side, so enemies can meet there. In a {peace talk|peace talk} each one lays down his weapons. His are {the other women|sneaking round the town}. Hers is {the road|the highway}. She’s never offered to give that up in any other song.",
        span: 4,
        drawing: "peace-talk",
      },
      "8-0": {
        text: "Nobody has answered. It’s the same room and {the same blue cover|blue bedspread}, and she asks him {once more|Will you still love me}.",
        span: 5,
      },
    }),
    references: [
      {
        id: "desoto-motel",
        term: "The DeSoto Beach Motel",
        category: "place",
        summary: "She remembered it as old and funky, and right on the beach.",
        details: "It wasn’t really in Savannah. It was half an hour away on Tybee Island, a town of wooden houses that called itself Savannah Beach in those days. She went there to get the winter out of her body: the tour, the drugs, and the fight. You can still walk on that beach in the morning. The rest is up to you.",
        date: "Spring 1976",
        location: "Tybee Island, Georgia",
        drawing: "blue-room",
      },
      {
        id: "tybee-bomb",
        term: "The bomb in the water",
        category: "event",
        summary: "The real Cold War was just down the beach.",
        details: "On February 5, 1958, two American planes crashed into each other in the dark near here. One of them was carrying a hydrogen bomb. The pilot let it fall into the sea, so that he could land. They looked for it for two months. It has never been found, and it’s still in the mud somewhere off this island. The Air Force says it can’t go off.",
        date: "February 5, 1958",
        location: "Off Tybee Island",
        photo: PHOTOS.tybee,
      },
      {
        id: "cold-war",
        term: "A cold, cold war",
        category: "event",
        summary: "How to be enemies for years without a single battle.",
        details: "At Checkpoint Charlie, a hut in the middle of a street, the American half of Berlin met the Soviet half. In October 1961 their tanks stood here, nose to nose, for sixteen hours. Nobody fired, and then one of them moved back a few metres, and then the other. Most couples have had that evening.",
        date: "1945 – 1991",
        location: "Berlin",
        photo: PHOTOS.checkpointCharlie,
      },
      {
        id: "neutral-cafe",
        term: "Some neutral café",
        category: "concept",
        summary: "The terms of the agreement.",
        details: "The year before, thirty-five countries had gone to Helsinki and signed a long promise to behave. It was the biggest meeting of its kind since the war, and it was on every television. Joni’s version has two people, one table, and two things to put down on it. She makes it sound easier than Helsinki. It wasn’t.",
        drawing: "peace-talk",
      },
    ],
  },
  refuge: {
    slug: "refuge-of-the-roads",
    heroGradient: ["#8B7355", "#96785A", "#F5F0E8"],
    spotifyId: "5UAjuRGeoSy88qlLVTmn7G",
    storyTitles: [
      "A friend of spirit",
      "Dinner for strangers",
      "The cloud",
      "A picture on a calendar",
    ],
    storyParagraphs: [
      "The last song goes back over the whole trip. It starts in Colorado, with {a Buddhist teacher|trungpa} who drank too much and slept with his students. Joni was taken to see him against her will. She argued with him, she walked out, and for the next {three days} she had no opinion about herself. It was the best thing that had happened to her all year. He told her to stop taking herself apart. Then she left, because {taking herself apart was her job}.",
      "Then there’s the Gulf of Mexico, where nobody knew who she was. She met some people in a beach town, people with no plans, who were living on {cold cuts|cold-cuts} from the supermarket. She ended up {cooking for them all}. That’s what happens. The nets of {the fishing boats|shrimp-boat} were full. You can feel how much she liked being the person who makes dinner.",
      "And it doesn’t last. Somewhere on the road she {starts to think again}, and it comes back like {a storm cloud|thunderhead}: she looks at people and sees too much, and they notice, and move away. So she stops the car by a forest and runs down {a road of white sand|sand-road}, for no reason, as fast as she can, {like a deer|deer}.",
      "The record ends in {a gas station|gas-station}. There’s a calendar on the wall, and the picture for June is {the whole Earth|blue-marble}, seen from space. She looks for a city on it, and then for a road. She can’t find herself. Then she notices where she is: a cold bathroom, with {too much luggage}. And she gets back in the car. The song doesn’t stop so much as drive away.",
    ],
    joniQuote: { text: "In a highway service station, I saw a photograph of the earth taken coming back from the moon. And I thought: if we could see ourselves from that distance, all our petty wars would end." },
    lyrics: buildLyrics("refuge-of-the-roads", {
      "0-0": {
        text: "The {friend|friend of spirit} is Chögyam Trungpa, a Tibetan teacher in Colorado. A man who {drinks|drank} and {womanizes|womanized} (who goes from one woman to the next) isn’t most people’s idea of a holy man. She puts it in the second line, so that nobody can say we weren’t told.",
        span: 2,
        photo: PHOTOS.trungpa,
      },
      "0-2": {
        text: "{Sanity|sanity} is a healthy mind. He looks at her {complications|complications} and shows her the same person, only {simpler|simplified}, like a mirror that leaves things out. She’s {close to tears|crying}, and a moment later they’re both {laughing|laughed}. Nobody is ever going to be perfect.",
        span: 6,
      },
      "0-8": {
        text: "This is his advice, and it’s three words long. {Humility|humility} is not thinking that you’re so important. A {load|heavy load} is what you carry. It’s good advice, and she knows it. She {leaves him|I left him} anyway. {Refuge|refuge} is a safe place, and Buddhists “take refuge” in their teacher. She takes hers in {the roads|the roads}.",
        span: 3,
      },
      "1-0": {
        text: "{Drifters|drifters} are people who go from place to place with no plan. {Cast upon|Cast upon} a beach is what we say of things from a shipwreck. {Winn-Dixie|Winn Dixie} is a chain of supermarkets in the South, and {cold cuts|cold cuts} are slices of cold meat. {Hand-me-downs|hand me downs} are clothes that belonged to somebody else first.",
        span: 3,
      },
      "1-3": {
        text: "To {wind up|wound up} doing something is to do it in the end, without having planned it. A few hours ago she’d never met these people. {Boston Jim|Boston Jim} gets his name in a song forever, for having been hungry.",
        span: 2,
      },
      "1-5": {
        text: "When you {well up|well up}, your eyes fill with water. {The nets|nets} are full of fish and shrimp. {Overflowing|overflowing} is when there’s so much of something that it runs over the edge, and by the second time she isn’t talking about fish.",
        span: 5,
        photo: PHOTOS.shrimpBoat,
      },
      "2-0": {
        text: "A {ditch|ditches} is the long hole beside a road where the rain goes. In spring it’s full of wild flowers. For a few weeks, she’s {simply happy|radiant happiness}, and {it isn’t any work|light and easy}. Enjoy it. The next word is “till.”",
        span: 4,
      },
      "2-4": {
        text: "To {analyze|analyzing} is to take something apart to see how it works. A {thunderhead|thunderhead} is the giant cloud that comes before a storm. This one is made of {judgment|judgment}, and it’s in {her eyes|gaze}. People see it coming and {go indoors|nervous}.",
        span: 7,
        photo: PHOTOS.thunderhead,
      },
      "3-0": {
        text: "{Crickets|Crickets} are the insects that sing at night. Their clicking reminds her of {a wheel of fortune|wheel of fortune}, the big wheel at a fair that goes tick, tick, tick, and slows down, and stops at your number. The wheel is an old idea. It lifts people up, and then {it turns|turn turn turn}.",
        span: 4,
        photo: PHOTOS.wheelOfFortune,
      },
      "3-4": {
        text: "This deer has a tail that’s {white|white-assed} underneath, and it lifts it when it runs from danger. So you see it best when it’s leaving. She’s running {from the blues|lose the blues}. {Innocence|innocence} is how you are before anybody hurts you. It’s still in there, she says, if she’s fast enough.",
        span: 4,
        drawing: "sand-road",
      },
      "4-0": {
        text: "{Michelangelo|Michelangelo} painted the ceiling of the Sistine Chapel in Rome, where everybody is made of {muscle|Muscular}, even God. She sees those bodies in the evening clouds. A {witness|witness} is somebody who was there and can tell others. That’s the job she’s giving herself.",
        span: 3,
        photo: PHOTOS.sistine,
      },
      "5-0": {
        text: "A {service station|service station} is where you stop for petrol and a bathroom. On the wall there’s a calendar, and above {the month of June|month of June} is {the Earth|photograph of the earth}. Ten years earlier nobody had ever seen such a thing. By now it’s next to the oil and the chewing gum.",
        span: 4,
        drawing: "station-calendar",
      },
      "5-4": {
        text: "{Marbled|marbled} means with white lines running through it, like the stone. She looks at the planet and sees {a bowling ball|bowling ball}. Then she looks for people on it. {No city|couldn't see a city}, no road. And no Joni, {least of all|least of all}. For somebody who has been studying herself for nine songs, that’s a relief.",
        span: 4,
        photo: PHOTOS.blueMarble,
      },
      "5-8": {
        text: "Now we come back down very fast. {Cold water restrooms|cold water restrooms}: there isn’t any hot. {Baggage|baggage overload} is your suitcases, and it’s also all the old trouble that you carry around with you. She has both. She’s driving {west|Westbound}, towards home, and the last word is {roads|roads}.",
        span: 3,
        photo: PHOTOS.gasStation,
      },
    }),
    references: [
      {
        id: "shrimp-boats",
        term: "The full nets",
        category: "place",
        summary: "A few good days on the Gulf of Mexico.",
        details: "The shrimp boats go out at night with their long arms folded up, and open them over the water like a bird. Joni never said which town it was. She was travelling under another name, and in the South, where the radio played other things, nobody looked at her twice. She has called it a relief.",
        date: "Spring 1976",
        location: "The Gulf of Mexico",
        photo: PHOTOS.shrimpBoat,
      },
      {
        id: "michelangelo",
        term: "The clouds of Michelangelo",
        category: "person",
        summary: "It was painted standing up, with his head thrown back, for four years.",
        details: "He wasn’t even a painter, he told the Pope. He was a sculptor. So he painted a ceiling full of statues. Joni was a painter before she was a singer, and she’s always said that she’s a painter first. When the sky gets like this, that’s who she thinks of.",
        date: "1508 – 1512",
        location: "The Sistine Chapel, Rome",
        photo: PHOTOS.sistine,
      },
      {
        id: "blue-marble",
        term: "The photograph for June",
        category: "object",
        summary: "Nobody knows which picture it was. It’s probably this one.",
        details: "The most famous photograph of the whole Earth was taken by the crew of Apollo 17, on December 7, 1972. She sings that it was taken coming back from the Moon. If it was this one, they were on their way there. The other candidate is Earthrise, from 1968, but in that one the Earth is half in the dark and you can see the Moon in front of it. It doesn’t look much like a bowling ball.",
        date: "December 7, 1972",
        location: "About 29,000 km from here",
        photo: PHOTOS.blueMarble,
      },
      {
        id: "restroom",
        term: "The service station",
        category: "place",
        summary: "The smallest room on the record, and the biggest picture.",
        details: "John Margolies spent decades driving around America to photograph places like this, because he could see that they were going. This one was in California, a year after the song. It could be anywhere, and that’s the point of a service station. Nobody has ever been sad to leave one.",
        date: "1977",
        location: "Culver City, California",
        photo: PHOTOS.gasStation,
      },
    ],
  },
};

export function getSongContent(slug: string): SongContent | undefined {
  return ALL_SONG_CONTENT[slug];
}
