import type { DrawingName } from "@/components/song/ReferenceDrawings";
import type { EncounterPhoto } from "./encounters";
import { lyrics } from "./lyrics";

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export interface LyricLine {
  text: string;
  annotation?: string;
  annotationSpan?: number;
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
  photo?: EncounterPhoto & { /** CSS object-position, for the 4:3 crop */ position?: string };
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
  joniQuote?: Quote;
  /** Track on the 1976 album */
  spotifyId?: string;
  lyrics: LyricSection[];
  references: Reference[];
  photoshootNote?: string;
}

type AnnotationMap = Record<string, string | { text: string, span: number }>; // "stanza-line" -> annotation

function buildLyrics(slug: string, annotations: AnnotationMap = {}): LyricSection[] {
  const stanzas = lyrics[slug];
  if (!stanzas) return [];
  const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI"];
  return stanzas.map((lines, si) => ({
    id: `v${si + 1}`,
    label: ROMAN[si] || `${si + 1}`,
    lines: lines.map((text, li) => {
      const key = `${si}-${li}`;
      const val = annotations[key];
      if (val) {
        return typeof val === "string" 
          ? { text, annotation: val } 
          : { text, annotation: val.text, annotationSpan: val.span };
      }
      return { text };
    }),
  }));
}

export const ALL_SONG_CONTENT: Record<string, SongContent> = {
  coyote: {
    slug: "coyote",
    heroGradient: ["#8B7355", "#C4A265", "#F5F0E8"],
    spotifyId: "5fdjxHzBILxMXRrbbOVupJ",
    storyParagraphs: [
      "In November 1975 Joni Mitchell went to New Haven to play one night of Bob Dylan’s Rolling Thunder Revue. She stayed until it was over. Somewhere among the buses and the hotels there was Sam Shepard, a playwright with a ranch in California, a wife, and the kind of eyes that take notes.",
      "She wrote the song while it was happening. The first time she sang it, in Augusta, Maine, it had two verses and she told the crowd it had been written the day before. Then came a third, and a fourth. People who saw more than one show heard the affair move forward.",
      "It opens Hejira, and it starts at a run. The words come faster than you can take them in, which is how he must have seemed: a ranch at sunrise, a burning farmhouse, a dance floor, a pair of dark glasses. In the middle, for one verse, she is back on a road near home, looking at a real coyote in a field of wheat. After that she can’t tell the animal from the man.",
      "This is the song where Jaco Pastorius comes in. He was twenty-four, he had taken the frets off his bass, and she had been looking for him without knowing his name. Other players had put a floor under her. He jumps around beside her, like the hawk in the third verse, and never once gets in the way.",
    ],
    joniQuote: { text: "He's a coyote. He picks up the scent of something and he follows it. That's what attracted me — that animal quality. But you can't domesticate a coyote." },
    lyrics: buildLyrics("coyote", {
      "0-0": { text: "The first words of the album are a goodbye, said without bitterness. She forgives him before we know what he has done, and forgives herself in the same breath.", span: 2 },
      "0-2": { text: "Two people who would only ever pass each other in a doorway. She gets in from the studio with her tapes at the hour he is out with the horses. This isn’t a figure of speech: Shepard really was living on a ranch.", span: 5 },
      "1-0": { text: "Bodies, and then the thing bodies don’t solve. You can get as close as skin and still be two radio stations, passing along the same signal from different hills.", span: 6 },
      "2-2": { text: "She is the hitchhiker. She got into his car, and she can get out of it. What she can’t get out of is the road: the white lines go by like the bars of a cell. She’ll come back to them at the end of every verse, and by the last one they will mean something else too.", span: 2 },
      "3-0": { text: "They see somebody’s life burning down and they don’t stop. In four lines it tells you what a tour is: you go past everything, and then there’s music. She wrote this verse after the one about the real coyote, and then slipped it in ahead of it.", span: 5 },
      "4-0": { text: "When she first sang this on the tour it was “you.” A few nights later she changed it to “he.” One small word, and she has stepped off the dance floor to watch.", span: 3 },
      "4-3": { text: "There was a wife in California and there was somebody else on the tour. She counts them, she counts herself, and then she blames the drink. It’s funny, and it isn’t.", span: 5 },
      "5-0": { text: "Baljennie is a real place in Saskatchewan, so small that it hardly counts as one any more. The song stops being about the tour here. She is back in the wheat she grew up around, and she has met this animal before.", span: 2 },
      "5-4": { text: "A hawk teasing a coyote, and the coyote leaping at it, for the fun of it as much as for the meal. Bass and guitar do the same thing underneath. Then she looks up, and he has the same eyes as the man in the dark glasses.", span: 4 },
      "5-8": { text: "Backstage, as seen by someone who was there. Everyone is hurt, everyone is borrowing someone, and there is a pill for whatever is left over. A passion play is a play about suffering that a whole village puts on together.", span: 5 },
      "7-0": { text: "The last verse she wrote. It is morning, and he is thinking about her and looking at the waitresses, and there is no contradiction in it for him. She sees that and isn’t even angry. She is taking notes.", span: 4 },
      "7-4": { text: "He used to spend his summers in a cottage on that bay, in Nova Scotia, and the appaloosa was his horse. She has worked out what is wrong with him: he is a long way from everything that lets him keep still.", span: 2 },
      "7-9": { text: "Fight or run. It sounds like a verdict on him, and it lasts exactly two lines, until she says that running is what she’s been trying too.", span: 4 },
      "7-13": { text: "“Eskimo” was an everyday word in 1976. Inuit have since asked people to drop it. She means herself, someone from the cold, surprised to find that anything could be lit there.", span: 2 },
      "7-17": { text: "One word is new: fine. Fine white lines aren’t only on the road. The tour ran on cocaine, and she has talked about how it coloured everything, him included. So the prison has two sets of bars. The last thing she calls the road, all the same, is free.", span: 2 },
    }),
    references: [
      {
        id: "the-animal",
        term: "The coyote",
        category: "concept",
        summary: "The one who gets away with it.",
        details: "In the stories of many Native peoples of the West, Coyote is a trickster: clever, hungry, vain, forever in trouble and never quite caught. On the prairie he is also just an animal that lives very close to people and belongs to none of them. The song needs both.",
        photo: {
          src: "/photos/references/coyote.webp",
          width: 1200,
          height: 863,
          alt: "A coyote standing among dry yellow brush, turning its head to look back",
          caption: "About to leave, or about to stay.",
          credit: "Renee Grayson. CC BY 2.0",
          creditUrl: `${COMMONS}Coyote_(52616271128).jpg`,
        },
      },
      {
        id: "baljennie",
        term: "Baljennie",
        category: "place",
        summary: "A dot on the prairie, near where she grew up.",
        details: "Joni was a child in Maidstone and North Battleford, and a teenager in Saskatoon: three towns in the same wide piece of Saskatchewan. Baljennie was a hamlet out there among the fields. In that country you can see a coyote coming, and a grain elevator, for a very long time.",
        location: "Saskatchewan, Canada",
        photo: {
          src: "/photos/references/saskatchewan.webp",
          width: 1200,
          height: 800,
          alt: "A lone wooden grain elevator on flat brown prairie under a pale, foggy sky",
          caption: "Not Baljennie, but the same province: an elevator in the ice fog.",
          credit: "Martin Cathrae. CC BY-SA 2.0",
          creditUrl: `${COMMONS}Another_Grain_Elevator_(5248050232).jpg`,
        },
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
    storyParagraphs: [
      "In the spring of 1976, driving home to California by herself, Joni Mitchell looked up from the road and saw six jets crossing the desert sky. Six white lines, side by side, like the strings of her guitar. She has said the song is almost an exact account of that day, and that it was the trails that got her thinking about Amelia Earhart.",
      "She was driving away from John Guerin, the drummer she had loved and toured with that winter. The song never names him. He is only the man who has asked her, sadly, to stay away. So she tells Amelia instead: another woman who kept leaving, missing for thirty-nine years, who can be trusted not to answer.",
      "Every verse takes off somewhere new and comes down in the same place. It was just a false alarm. What the alarm was keeps changing: the planes, the postcards, somebody else's paradise, him. By the sixth verse it is no longer about one man. She wonders whether she has ever really loved anyone, and for once she doesn't argue.",
      "There is no bass on the recording, and there are no drums. There is Joni's guitar, Larry Carlton's answering it from a long way off, and Victor Feldman's vibraphone hanging in the air above them both. The song keeps moving between two keys without settling in either one, so each verse seems to lift again just as it is about to touch down.",
      "She has described it as one solo pilot talking to another, about what it costs a woman to have something she must do. The other pilot is further down this page.",
    ],
    joniQuote: { text: "I was driving through the desert and I saw six jet planes leaving six long white vapor trails across the sky. And I thought of the six strings of my guitar. And I thought of Amelia Earhart." },
    lyrics: buildLyrics("amelia", {
      "0-0": { text: "The whole song is in these three lines: one woman on the ground, moving in a straight line, looking up at other people doing the same thing miles above her. She says it happened just like this.", span: 3 },
      "0-3": { text: "A hexagram is a figure from the I Ching, the Chinese book of divination: six lines, stacked, read as an answer. The first one in the book is six unbroken lines, and its name is Heaven. She sees a fortune and a guitar in the same patch of sky.", span: 2 },
      "1-0": { text: "A drone is an engine, and it is also a note held under a melody. The road and the song make the same sound here, and it is one that can swallow a life: you begin by travelling and end up as a set of postcards.", span: 2 },
      "3-1": { text: "The closest the song gets to telling us what happened. He asked her to stay away and she is doing it, across a whole continent. This is the man she'd rather tell Amelia about.", span: 2 },
      "4-0": { text: "Earhart disappeared on July 2, 1937, looking for an island in the Pacific. Nobody knows whether it was the sky or the sea, so Joni leaves both. Then, in the same breath, she puts herself in the plane.", span: 3 },
      "4-3": { text: "Icarus flew too near the sun on wings his father made of feathers and wax. In her version they aren't wings but arms: the thing you fly with is also the thing you hold people with.", span: 2 },
      "5-2": { text: "The harshest thing in the song, and she says it about herself. Height gave her the view, and the songs, and it kept her away from everyone in them. When she finally does come down, the word she picks is crash.", span: 3 },
      "6-0": "Nobody needs to find this motel on a map. “Cactus Tree” is the last song on her first album, from 1968, about a woman whom one man after another fails to hold on to. Eight years later she checks in for the night.",
      "6-3": { text: "Earhart's plane carried two people. The 747 had been flying passengers since 1970, and could carry hundreds. What had killed a pilot was now a way to get to a meeting, over fields ruled into squares.", span: 2 },
      "6-5": "The refrain breaks. For six verses it was “just a false alarm.” Now the dreams are there beside the alarms, and she doesn't say which was which.",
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
        photo: {
          src: "/photos/references/icarus.webp",
          width: 1000,
          height: 1081,
          alt: "Painting: Icarus falls head first, red cloth flying, while his winged father looks back at him",
          caption: "The Fall of Icarus, about 1636. Daedalus can only look.",
          credit: "Jacob Peter Gowy, after Rubens. Museo del Prado. Public domain",
          creditUrl: `${COMMONS}Gowy-icaro-prado.jpg`,
          position: "center 25%",
        },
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
    storyParagraphs: [
      "On February 5, 1976, the day after a concert in Memphis, Joni Mitchell went to see an old man in his bedroom. Walter “Furry” Lewis had made his first records almost fifty years earlier. He had also swept the city’s streets for some forty years. He was in bed, with the guitar and the bourbon, and that was where he received people.",
      "On the way there was Beale Street, or what remained of it. The street where the blues had found its audience was boarded up, and the blocks around it had been flattened. W. C. Handy stood in his little park, in bronze, with nobody to play to.",
      "The song puts the two of them side by side, the street and the man, and says the same thing about both: people come to look. She doesn’t pretend she was any different. She arrived in a limousine, she brought what you were supposed to bring, and he told her to her face that he didn’t like her.",
      "It is slow, and the band leaves a lot of air in it. Neil Young’s harmonica comes and goes at the edges like somebody on the other side of a wall. Joni sings the verses about the street in her own voice. When Furry speaks, she does his voice as well.",
    ],
    joniQuote: { text: "I went to see old Furry in his room. He was propped up in his bed, his teeth and his leg removed. And he played and he sang, and it was authentic — but it was also heartbreaking to see what had become of the source." },
    lyrics: buildLyrics("furry-sings-the-blues", {
      "0-0": { text: "She begins like a reporter, with the names of the shops. A snack bar, a tailor, a shoeshine boy: it is the small businesses that tell you a street is dying, long before the monuments do.", span: 3 },
      "0-4": { text: "W. C. Handy wrote “Beale Street Blues.” The street put up a statue of him and then lost nearly everything the statue was there to remember. He holds his horn as though he were waiting for someone to answer.", span: 5 },
      "1-0": { text: "Furry Lewis at home. He lost the leg to a freight train in 1916, and he takes off the wooden one to go to bed. It is a very private thing to see. It is also a very private thing to put in a song, and he would say so.", span: 3 },
      "2-0": { text: "When a street is poor enough, the pawnshops are the last to close. She gives them teeth, and then gives them a carcass to use them on. The gold in the window is somebody’s wedding ring.", span: 5 },
      "2-5": { text: "Look at what is in the window: drums, guitars, guns. The instruments were pawned by people like Furry. The guns are for sale to anybody who has had enough of being nobody.", span: 4 },
      "3-1": { text: "The price of admission. She brought whiskey and Pall Malls. Most of what she got was patter, the kind he had learned in travelling medicine shows, and then one song that went straight in. She doesn’t tell us which.", span: 4 },
      "4-0": { text: "Two picture houses faced each other across Beale. The old one was the Daisy. When another opened opposite, it called itself the New Daisy. So the old girl stands there, shut, looking at her own name in lights on someone else.", span: 4 },
      "4-5": { text: "The joke is that history doesn’t fall to an army, or a fire. It falls to somewhere to park.", span: 3 },
      "5-1": { text: "It happened, and her manager later confirmed it. The room laughs, because the room needs it to be an act. She is the only one who takes the old man at his word.", span: 4 },
      "5-5": "The line that turns the song round. Until here she has been describing people who feed on what is left of the street. Now she says “we.”",
      "6-0": { text: "A confession to a statue. She is rich, she is a little odd, and she doesn’t really know his music. All she has is a strong feeling. She knows how that sounds, and she says it anyway.", span: 3 },
      "6-4": { text: "“Darktown” was a word songs used in the 1910s for the Black part of town, and it wasn’t a kind one. She picks it up along with the ghosts, as if it came out of the wall with them. For a moment the ruined street is full, and it is Saturday night.", span: 5 },
      "7-1": { text: "She answers him. Why should he hand the real thing to a stranger? Everything else has been taken from him already, and time was only one of the thieves. She leaves the rest of the list open.", span: 3 },
      "7-4": "She could have left the car out, and nobody would have known. It’s the brightest thing in the street, and it is waiting for her.",
    }),
    references: [
      {
        id: "handy",
        term: "Handy in bronze",
        category: "person",
        summary: "The Father of the Blues, on a pedestal.",
        details: "W. C. Handy didn’t invent the blues. He was a trained bandleader who heard it, wrote it down, and published it: “Memphis Blues,” “Beale Street Blues.” He made the street famous by name. Asked about the statue, Furry pointed out that they only make one of you when you’re dead.",
        location: "Handy Park, Beale Street",
        photo: {
          src: "/photos/references/handy-statue.webp",
          width: 605,
          height: 1295,
          alt: "Bronze statue of W. C. Handy in a double-breasted suit, holding a trumpet across his chest, under trees",
          caption: "Still holding the trumpet, in 2011.",
          credit: "Bhrris. CC BY-SA 3.0",
          creditUrl: `${COMMONS}Bronze_statue_of_W.C._Handy_in_Handy_Park,_Memphis,_TN.jpg`,
          position: "center 4%",
        },
      },
      {
        id: "daisy",
        term: "The old girl",
        category: "place",
        summary: "The Daisy, across the street from the New Daisy.",
        details: "This is who is waiting for the wrecker in the fifth verse. The Daisy was a picture house at 329 Beale, with an arched front like half a sunflower. A newer house opened at 330 and took the name along. The wrecker never did come for her. Both buildings are still there.",
        location: "329 Beale Street, Memphis",
        photo: {
          src: "/photos/references/daisy.webp",
          width: 1153,
          height: 831,
          alt: "The Daisy theatre, closed, its tall arched entrance decorated with plaster rays, beside a boarded-up building",
          caption: "Closed, before the street was rebuilt.",
          credit: "Historic American Buildings Survey, Library of Congress. Public domain",
          creditUrl: `${COMMONS}DAISY_THEATER_-_Beale_Street_Historic_District,_Memphis,_Shelby_County,_TN_HABS_TENN,79-MEMPH,6-5.tif`,
        },
      },
      {
        id: "saturday-night",
        term: "Saturday night",
        category: "event",
        summary: "What the ghosts are dressed for.",
        details: "In October 1939 the photographer Marion Post Wolcott walked down Beale and found a wall of posters: a Halloween ball, a big jitterbug contest. Joni looks at bricks and sees people in their best clothes, dancing and making deals. She wasn’t imagining very much. There had been a contest for it.",
        date: "October 1939",
        photo: {
          src: "/photos/references/halloween-ball.webp",
          width: 1200,
          height: 802,
          alt: "Two men stand in a doorway on Beale Street beside large posters for a Halloween ball and a jitterbug contest",
          caption: "Beale Street, October 1939.",
          credit: "Marion Post Wolcott, Library of Congress. Public domain",
          creditUrl: `${COMMONS}Memphis,_Tennessee,_Beale_Street,_October_1939._(3110571760).jpg`,
        },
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
