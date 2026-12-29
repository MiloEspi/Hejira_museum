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
    storyTitles: [
      "Un enredo en el camino",
      "El chico que no crece",
      "El amor, la droga más fuerte",
    ],
    storyParagraphs: [
      "\"A Strange Boy\" relata un enredo romántico pasajero y psicológicamente complejo con un auxiliar de vuelo masculino. Este episodio se desarrolló en la primavera de 1976, en el viaje en auto de Los Ángeles a Nueva Inglaterra que Joni hizo con dos amigos, antes de seguir sola. El entorno es un estricto Bed & Breakfast en Maine.",
      "El 'chico extraño' es examinado con una mezcla de afecto maternal y escrutinio clínico. Es descrito como un hombre en sus treintas que aún vive con sus padres, poseedor de una 'sabiduría loca' pero obstaculizado por una negativa adolescente a madurar.",
      "La estructura lírica expone un giro dialéctico brillante: primero se drogan con viajes, luego con alcohol, para concluir que el amor es el veneno y la medicina más fuerte de todos. Esta narrativa cristaliza la tensión de desafiar las reglas rígidas de una posada puritana mientras se entrega a una pasión condenada."
    ],
    lyrics: buildLyrics("a-strange-boy", {
      "0-0": { text: "La musa de la canción, inspirada en un auxiliar de vuelo que viajó con Joni.", span: 2 },
      "1-1": { text: "La inmadurez del chico es un tema central; vive con sus padres y se aferra a la infancia.", span: 3 },
      "3-3": { text: "Intoxicación Dialéctica: la euforia cambia de fuente (viajes → alcohol → amor) en tres líneas consecutivas.", span: 3 },
      "5-10": "El choque entre las 'rígidas reglas de la casa de las mujeres de cabello azul' puritana y la moral libre nómada."
    }),
    references: [
      {
        id: "flight-attendant",
        term: "El Auxiliar de Vuelo",
        category: "person",
        summary: "La inspiración directa detrás de la letra.",
        details: "Un compañero de viaje real de unos treinta años que funcionó como el catalizador de la canción, exhibiendo una madurez atrofiada.",
      },
      {
        id: "maine-bb",
        term: "Bed & Breakfast de Nueva Inglaterra",
        category: "place",
        summary: "Hospedaje de moral estricta en Maine.",
        details: "El escenario de confinamiento moral, ubicado en la región de Damariscotta. Su barrera puritana choca de frente con los impulsos hedonistas.",
      },
      {
        id: "dialectical",
        term: "Intoxicación Dialéctica",
        category: "concept",
        summary: "Viaje, alcohol y amor entrelazados.",
        details: "La progresión lírica donde la fuente de intoxicación evoluciona de la geografía a las sustancias, y finalmente a la emoción humana, mostrando volatilidad.",
      }
    ],
  },

  hejira: {
    slug: "hejira",
    heroGradient: ["#6B8FA3", "#A0B8C8", "#F5F0E8"],
    storyTitles: [
      "Un viaje llamado Hejira",
      "Escapar con honor",
      "Sobre el lago helado",
    ],
    storyParagraphs: [
      "La extensa pista que da título al álbum sirve como la tesis filosófica de todo el proyecto: una meditación inquebrantable, lúgubre y profunda sobre el movimiento geográfico, la melancolía y la compulsión humana por huir. El título es una transliteración inusual de la palabra árabe Hijra.",
      "Para Mitchell, el término representaba un concepto profundamente específico: 'escapar con honor', una noción que resonó en ella mientras navegaba por las secuelas de una vida doméstica y relacional fracturada con el baterista John Guerin.",
      "La génesis física de la canción y del álbum visual está íntimamente ligada a un período desolador en Madison, Wisconsin. Tras una severa tormenta de hielo, la artista se aventuró sobre el congelado Lago Mendota, permitiendo que los vientos cortantes la impulsaran sobre el vacío blanco 'con la actitud de un cuervo'."
    ],
    joniQuote: {
      text: "The idea of departure with honour captured the feeling I was after very well.",
      source: { name: "Ottawa Citizen, 2006", url: "https://jonimitchell.com/library/view.cfm?id=1459" },
    },
    lyrics: buildLyrics("hejira", {
      "0-2": "La deserción de las 'pequeñas guerras' domésticas. Elige la carretera como territorio de escape con honor.",
      "3-7": "Entre los fórceps del parto y la lápida de piedra — la inmensidad y superficialidad del arco de la vida humana resumida en una línea.",
      "4-0": { text: "Los marcadores de granito: una meditación sobre la finalidad, la muerte y la permanencia frente a lo efímero de la gira.", span: 2 },
      "4-3": "La admisión franca del propósito último del artista: documentar el sufrimiento para lograr la 'inmortalidad' a través de las obras.",
      "6-2": { text: "Aceptar la necesidad de huir 'hasta que el amor vuelva a succionarme hacia ese camino'.", span: 2 }
    }),
    references: [
      {
        id: "hijrah",
        term: "Hijra / Etimología",
        category: "concept",
        summary: "Origen lingüístico árabe: escape con honor.",
        details: "Designa históricamente el éxodo del profeta Mahoma. Para Mitchell, significaba dejar una situación insostenible sin culpa, 'escapar con honor'.",
      },
      {
        id: "lake-mendota",
        term: "Lago Mendota",
        category: "event",
        summary: "Sesión fotográfica icónica sobre hielo en Wisconsin.",
        details: "En febrero de 1976, Joel Bernstein capturó a Joni patinando en el lago helado. Estas imágenes se fusionaron con retratos de Norman Seeff en el montaje final de la tapa.",
        location: "Madison, Wisconsin",
      },
      {
        id: "abe-most",
        term: "Abe Most (clarinete)",
        category: "person",
        summary: "Sus interjecciones espectrales acompañan el bajo.",
        details: "Aporta interjecciones espectrales y nostálgicas que dialogan con el bajo sin trastes inquieto de Jaco Pastorius, encapsulando el aislamiento gélido.",
      },
      {
        id: "granite-markers",
        term: "Marcadores de Granito",
        category: "concept",
        summary: "Reflexiones líricas sobre lápidas y finalidad.",
        details: "Contrastan la inmovilidad de las lápidas de piedra con el intento humano y artístico de buscar la inmortalidad raspando la superficie de la vida.",
      }
    ],
    photoshootNote: "Joel Bernstein fotografió a Joni patinando en el Lago Mendota, Wisconsin, en 1976. La imagen de portada es un complejo fotomontaje dirigido por Glen Christensen, mezclando retratos de estudio de Norman Seeff con el ambiente helado de Bernstein.",
  },

  sharon: {
    slug: "song-for-sharon",
    heroGradient: ["#8B7355", "#9A7A50", "#F5F0E8"],
    storyTitles: [
      "Una carta a Sharon",
      "Un vestido de novia",
      "Destinos cruzados",
    ],
    storyParagraphs: [
      "Alcanzando más de ocho minutos de duración sin un estribillo tradicional, \"Song for Sharon\" es una epopeya epistolar; una carta extensa de flujo de conciencia dirigida a Sharon Bell, su íntima amiga de la infancia en la agraria Saskatchewan.",
      "El detonante narrativo que enciende esta reflexión es una excursión a Staten Island para comprar una mandolina en la legendaria tienda Mandolin Brothers. A bordo del ferry de regreso, la espuma blanca de la estela del barco le evoca instantáneamente el encaje de un vestido de novia.",
      "Esta asociación visual dispara una meditación sobre los destinos invertidos de ambas mujeres. De niñas, Sharon soñaba con el estrellato vocal y Joni con la estabilidad doméstica; ahora, sus roles están cruzados. La canción sopesa la ilusión del romance contra la dura realidad de la fama, ensombrecida por el suicidio de una conocida."
    ],
    joniQuote: { text: "I went to Staten Island to buy myself a mandolin. And I saw the long white dress of love on a storefront mannequin. And I thought of Sharon." },
    lyrics: buildLyrics("song-for-sharon", {
      "0-0": "El viaje a Mandolin Brothers (629 Forest Ave) en Staten Island para comprar una mandolina.",
      "0-2": "El vestido de novia en el escaparate que desencadena todo el flujo de conciencia sobre el matrimonio vs. el arte.",
      "1-0": "El Ferry de Staten Island, cuya estela espumosa es comparada metafóricamente con un largo vestido de encaje nupcial.",
      "2-3": "Los Trabajadores Mohawk: indígenas canadienses famosos por construir rascacielos sin vértigo, un símbolo de equilibrio frente a la caída.",
      "13-0": "Wollman Rink en Central Park: la cifra de 29 patinadores como prueba del estado de hiperconciencia neurótica en medio del anonimato."
    }),
    references: [
      {
        id: "sharon-bell",
        term: "Sharon Bell",
        category: "person",
        summary: "Amiga de la infancia de Maidstone, Saskatchewan.",
        details: "Destinataria de la carta musical. Representa la bifurcación del destino femenino: eligió la granja y la familia, mientras Joni eligió la carretera y el estrellato.",
      },
      {
        id: "mandolin-brothers",
        term: "Mandolin Brothers",
        category: "place",
        summary: "Tienda de instrumentos legendaria.",
        details: "Ubicada en Staten Island, el destino literal del viaje que funcionó como punto de partida físico del flujo de conciencia.",
        location: "Staten Island, NY",
      },
      {
        id: "staten-ferry",
        term: "Ferry de Staten Island",
        category: "place",
        summary: "El 'gran barco' cruzando la bahía de NY.",
        details: "Su estela en el agua inspira la metáfora visual del vestido nupcial de encaje.",
      },
      {
        id: "mohawk-workers",
        term: "Trabajadores Mohawk",
        category: "concept",
        summary: "Constructores de acero indígenas.",
        details: "Referenciados por su aparente inmunidad al vértigo trabajando en la altura del 'Manhattan skyline'.",
      }
    ],
  },

  "black-crow": {
    slug: "black-crow",
    heroGradient: ["#2C2416", "#4A3520", "#F5F0E8"],
    storyTitles: [
      "El regreso a las giras",
      "Un cuervo tras lo que brilla",
      "El precio y el sonido",
    ],
    storyParagraphs: [
      "\"Black Crow\" es una exploración profundamente ansiosa y cinética de la pesadilla logística que implica salir de un refugio remoto en la Sunshine Coast para volver a la maquinaria corporativa de las giras.",
      "En lugar de pintar su residencia costera como un santuario idílico, la canción enumera implacablemente el caos desorientador de los transbordos múltiples. El 'cuervo negro' funciona como una alegoría dura de la propia narradora: una criatura impulsada por el hambre, obligada a lanzarse en picada tras cualquier 'objeto brillante'.",
      "Esta imagen reconoce una sed inagotable de validación artística y fama, asumiendo que la búsqueda de la iluminación está indisolublemente unida a la corrupción del ego. Sonoramente es la pista más agresiva del disco, carente de batería, impulsada ferozmente por la guitarra rítmica de Joni y el bajo implacable de Jaco Pastorius."
    ],
    joniQuote: { text: "I was driving back to L.A., and I saw a black crow flying. And I thought: that's me. That's exactly me. Looking for something shiny on the ground, picking it up, flying off again." },
    lyrics: buildLyrics("black-crow", {
      "0-4": { text: "El cuervo que se lanza en picada tras objetos brillantes, metáfora cruda de la búsqueda del artista por aplausos y recompensas efímeras.", span: 2 },
      "1-0": { text: "La enumeración implacable y logística del caos y el agotamiento crónico de una vida en movimiento perpetuo lejos de la Sunshine Coast: transbordador a la autopista, avión a taxi y taxi a tren.", span: 4 },
      "2-0": { text: "El núcleo temático del disco: la dualidad entre el deseo de iluminación puramente espiritual y la corrupción egocéntrica que conlleva el negocio musical.", span: 4 }
    }),
    references: [
      {
        id: "sunshine-coast",
        term: "Sunshine Coast, BC",
        category: "place",
        summary: "El refugio remoto en Canadá.",
        details: "Una región boscosa y dependiente de transbordadores que fracasa en proporcionar paz mental sostenida.",
        location: "Columbia Británica, Canadá",
      },
      {
        id: "transport-chain",
        term: "Secuencia de Transportes",
        category: "concept",
        summary: "Ferry → Autopista → Hidroavión → Avión → Taxi → Tren.",
        details: "Una enumeración ansiosa que subraya el caos logístico y la neurosis de salir del 'refugio' para volver a la civilización.",
      },
      {
        id: "crow-metaphor",
        term: "La Metáfora del Cuervo",
        category: "concept",
        summary: "El artista como ave carroñera tras objetos brillantes.",
        details: "Aceptación de que el alma está obligada a lanzarse tras ilusiones corporativas (corrupción) en su búsqueda de arte (iluminación).",
      }
    ],
  },

  "blue-motel": {
    slug: "blue-motel-room",
    heroGradient: ["#6B8FA3", "#7A9A8A", "#F5F0E8"],
    storyTitles: [
      "Una habitación en Savannah",
      "La Guerra Fría en pareja",
      "El contrabajo de la tregua",
    ],
    storyParagraphs: [
      "Operando deliberadamente como la gran anomalía estilística del álbum, \"Blue Motel Room\" introduce una estética de jazz-blues polvorienta a un disco lúgubre. Joni la escribió en un par de noches en un viejo motel costero de Savannah, Georgia, mientras bajaba sola por la costa.",
      "El omnipresente azul de la habitación se convierte en una metáfora tangible de la melancolía de la narradora. Sin embargo, respira con un tono pragmático y sarcástico. Dirigiéndose a una pareja intermitente en Los Ángeles (presumiblemente John Guerin), compara sus luchas de poder de pareja con el choque geopolítico de la Guerra Fría.",
      "Musicalmente se destaca por el contrabajo acústico de Chuck Domanico, que reemplaza al fretless de Pastorius, brindando una textura tradicional de club de posguerra que ancla las armonías irónicas de la oferta de tregua."
    ],
    lyrics: buildLyrics("blue-motel-room", {
      "0-0": { text: "El DeSoto Beach Motel en Savannah, Georgia. El color físico de la decoración refuerza la depresión emocional.", span: 2 },
      "1-0": "Savannah, una pausa en el viaje que hacía sola por la costa.",
      "6-0": { text: "Metáfora de la Guerra Fría: comparando el puntaje y los egos de la pareja con la tensión nuclear entre EE.UU. y la URSS.", span: 2 },
      "7-0": { text: "La Oferta de Tregua: un pacto condicionado de dejar el 'refugio de las carreteras' si él abandona las trampas en la ciudad.", span: 4 }
    }),
    references: [
      {
        id: "desoto-motel",
        term: "DeSoto Beach Motel",
        category: "place",
        summary: "Alojamiento costero modesto en Georgia.",
        details: "El lugar de la cuarentena emocional y descanso, cuya estética azul barata mimetiza la fatiga de la viajera.",
        location: "Savannah, Georgia",
      },
      {
        id: "cold-war",
        term: "Metáfora de la Guerra Fría",
        category: "concept",
        summary: "Dinámica relacional equiparada a tensión geopolítica.",
        details: "Ingenioso dispositivo lírico que equipara la política internacional de disuasión con el mantenimiento de puntajes dentro de la relación con John Guerin.",
      },
      {
        id: "chuck-domanico",
        term: "Chuck Domanico",
        category: "person",
        summary: "Contrabajista acústico en la grabación.",
        details: "Proporciona una calidez de madera que contrasta profundamente con la urgencia eléctrica y los bajos sin trastes presentes en el resto de Hejira.",
      }
    ],
  },

  refuge: {
    slug: "refuge-of-the-roads",
    heroGradient: ["#8B7355", "#96785A", "#F5F0E8"],
    storyTitles: [
      "El maestro de Boulder",
      "De vuelta a la carretera",
      "La Tierra desde la Luna",
    ],
    storyParagraphs: [
      "Sirviendo como el cierre magistral y filosófico del álbum, \"Refuge of the Roads\" sintetiza los temas de escape, neurosis y vastedad continental. La narrativa está firmemente anclada en un encuentro de tres días con Chögyam Trungpa, un influyente y controversial maestro budista en Boulder, Colorado.",
      "Mitchell lo buscó para curar una adicción a la cocaína de la época del Rolling Thunder Revue. Las letras relatan el choque ideológico: mientras él abogaba por la disolución del ego, Mitchell reconocía que su arte dependía enteramente de diseccionar sus neurosis. Decidió volver a las carreteras.",
      "La canción concluye expandiéndose a una escala cósmica al observar, en los fríos baños de una estación de servicio, la famosa fotografía de la 'Tierra Elevándose'. Esta revelación final empequeñece la angustia personal contra el vacío del universo, ofreciendo la única paz verdadera."
    ],
    joniQuote: { text: "In a highway service station, I saw a photograph of the earth taken coming back from the moon. And I thought: if we could see ourselves from that distance, all our petty wars would end." },
    lyrics: buildLyrics("refuge-of-the-roads", {
      "0-0": { text: "Chögyam Trungpa, maestro budista que bebía, era mujeriego pero poseía una brillante 'cordura' clarificadora.", span: 3 },
      "2-4": { text: "El conflicto Iluminación vs. Neurosis Artística: la artista debe sobreanalizar todo, espantando a los que le rodean.", span: 4 },
      "5-0": "La estación de servicio donde se encuentra el clímax visual de todo el peregrinaje.",
      "5-2": { text: "La fotografía Earthrise del Apolo 8, que aporta la perspectiva cósmica final. La Tierra vista como una bola de boliche jaspeada, reduciendo la importancia de las fronteras y el dolor humano.", span: 4 }
    }),
    references: [
      {
        id: "trungpa",
        term: "Chögyam Trungpa",
        category: "person",
        summary: "Maestro del budismo tibetano en Colorado.",
        details: "Reflejó la complejidad y la neurosis de Mitchell. Lo visitó en un intento por rehabilitarse temporalmente del agotamiento de la gira.",
        location: "Boulder, Colorado",
      },
      {
        id: "earthrise",
        term: "Fotografía 'Earthrise' / Apolo 8",
        category: "object",
        summary: "La Tierra elevándose sobre la Luna (1968).",
        details: "Vista en una estación de servicio, enfatiza la insignificancia de las preocupaciones humanas frente a la escala cósmica y sirve como conclusión espiritual al disco.",
      },
      {
        id: "boulder",
        term: "Boulder, Colorado",
        category: "place",
        summary: "Sede del encuentro budista.",
        details: "Donde la viajera detuvo temporalmente su 'Hejira' para evaluar las raíces de su inquietud y la naturaleza de su inspiración artística.",
      }
    ],
  }
};

export function getSongContent(slug: string): SongContent | undefined {
  return ALL_SONG_CONTENT[slug];
}
