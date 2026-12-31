import { PHOTOS, type Photo } from "./photos";
import { SONGS, type Song } from "./songs-data";

/** The people who play on Hejira. Who is on which song comes from `songs-data.ts`. */
export interface MusicianProfile {
  slug: string;
  /** Exactly as in the song's personnel */
  name: string;
  /** What they play on this album */
  plays: string;
  /** One line: who this is */
  intro: string;
  photo: Photo;
  /** Said when the picture is of the instrument, not the person */
  noPortrait?: boolean;
  facts: { label: string; value: string }[];
  bio: string[];
  /** What they do on each song, keyed by song slug */
  parts: Record<string, string>;
}

export const MUSICIANS: MusicianProfile[] = [
  {
    slug: "joni-mitchell",
    name: "Joni Mitchell",
    plays: "voice, rhythm guitar, electric guitar",
    intro: "She wrote all nine songs, sang them, and built them on her own guitar.",
    photo: PHOTOS.joni1974,
    facts: [
      { label: "Born", value: "November 7, 1943, Fort Macleod, Alberta, Canada" },
      { label: "Grew up in", value: "Saskatchewan" },
      { label: "Also", value: "A painter. She produced this album with the engineer Henry Lewy." },
    ],
    bio: [
      "She started singing in small clubs in Saskatoon and then in Toronto, and moved to the United States in 1965. Other singers made some of her songs famous before she did.",
      "By 1974 she was moving towards jazz, with the L.A. Express as her band. Hejira, two years later, came out of a winter on tour and a long drive home alone.",
      "She often tunes the guitar in her own ways, to open chords. That is a large part of why these songs don't sound like anybody else's.",
    ],
    parts: {
      coyote: "She sings and drives the song with a fast, steady strum.",
      amelia: "Voice and guitar, moving back and forth between two keys, like somebody who can't decide where to land.",
      furry: "Voice and guitar. She tells the visit as a witness, and doesn't leave herself out of the blame.",
      "strange-boy": "Voice and guitar at the centre of a very bare arrangement.",
      hejira: "Voice and guitar, in a long, slow roll that never quite stops.",
      sharon: "Voice and guitar for almost nine minutes, with no chorus to rest on.",
      "black-crow": "Her hard, fast strumming does the work of the missing drums.",
      "blue-motel": "The only song where the credits say she plays electric guitar. She sings it like a late-night jazz singer.",
      refuge: "Voice and guitar, closing the album and the journey.",
    },
  },
  {
    slug: "larry-carlton",
    name: "Larry Carlton",
    plays: "lead guitar, acoustic guitar",
    intro: "One of the most wanted studio guitarists of the 1970s.",
    photo: PHOTOS.carlton,
    facts: [
      { label: "Born", value: "March 2, 1948, Torrance, California" },
      { label: "Started", value: "Guitar lessons at the age of six" },
      { label: "Also played with", value: "Steely Dan, the Crusaders, Michael Jackson, Linda Ronstadt" },
    ],
    bio: [
      "He played surf guitar at high school, then discovered jazz on the radio. In the 1970s he played on hundreds of recording sessions, in pop, soul, country and jazz.",
      "His solo on Steely Dan's “Kid Charlemagne”, from the same year as Hejira, is one of the best known guitar solos of the decade.",
    ],
    parts: {
      coyote: "His lead guitar answers her from the side, in short phrases between the lines.",
      amelia: "Long, bending notes high above her rhythm guitar. With the vibraphone, he makes most of the sky in this song.",
      "strange-boy": "He adds colour around her guitar without ever taking the front.",
      "black-crow": "Electric guitar that swoops and cries over her strumming, like the bird in the song.",
      "blue-motel": "Here he puts the electric guitar down and plays acoustic, soft and jazzy.",
    },
  },
  {
    slug: "jaco-pastorius",
    name: "Jaco Pastorius",
    plays: "fretless bass",
    intro: "He changed what people thought an electric bass could do.",
    photo: PHOTOS.jaco,
    facts: [
      { label: "Born", value: "December 1, 1951, Norristown, Pennsylvania" },
      { label: "Died", value: "September 21, 1987, Florida" },
      { label: "Grew up in", value: "Near Fort Lauderdale, Florida" },
      { label: "Band", value: "Weather Report, 1976 to 1981" },
    ],
    bio: [
      "He played drums until he hurt his wrist at 13. Later he bought a double bass, which cracked in the Florida humidity, and traded it for a Fender electric bass. He took the frets out, so the notes could slide.",
      "1976 was his year: his first solo album, his first recordings with Weather Report, and these four songs with Joni. They went on working together until 1980.",
      "He struggled with mental illness and drugs, and died at 35 after being beaten outside a club.",
    ],
    parts: {
      coyote: "The bass slides and jumps, and plays little bright notes called harmonics. It is as quick as the coyote.",
      hejira: "The bass sings like a second voice. Listen to how it swells under her words.",
      "black-crow": "With no drums, his bass and her guitar are the engine of the song.",
      refuge: "He moves freely around her melody and leads the song towards the horns.",
    },
  },
  {
    slug: "john-guerin",
    name: "John Guerin",
    plays: "drums",
    intro: "Her drummer, and for a time her partner. The title song is about leaving him.",
    photo: PHOTOS.guerin,
    facts: [
      { label: "Born", value: "October 31, 1939, Hawaii" },
      { label: "Died", value: "January 5, 2004, California" },
      { label: "Grew up in", value: "San Diego" },
      { label: "Band", value: "The L.A. Express; before that, The Byrds" },
    ],
    bio: [
      "A jazz drummer who could play anything. He recorded with Frank Sinatra, Frank Zappa, The Beach Boys, Ella Fitzgerald and Thelonious Monk. His are the drums on the theme of the television series Hawaii Five-O.",
      "He toured with Joni in the L.A. Express, and they had a relationship in those years. He plays on this album, even on a record that is partly about running from him.",
    ],
    parts: {
      furry: "Slow, dry drums that keep the walking pace of an old blues.",
      sharon: "A steady pulse that carries the longest song on the album from one memory to the next.",
      "blue-motel": "Light, swinging drums, mostly played softly, as in a jazz club late at night.",
      refuge: "He keeps the road under the song while the bass and the horns wander.",
    },
  },
  {
    slug: "max-bennett",
    name: "Max Bennett",
    plays: "bass",
    intro: "A jazz bass player with a long life in the Los Angeles studios.",
    photo: PHOTOS.bennett,
    facts: [
      { label: "Born", value: "May 24, 1928, Des Moines, Iowa" },
      { label: "Died", value: "September 14, 2018" },
      { label: "Band", value: "The L.A. Express" },
    ],
    bio: [
      "His first professional job was in 1949. He served in the army during the Korean War, then played jazz in New York and Los Angeles, and made records under his own name in the 1950s.",
      "From the late 1950s he lived in Los Angeles, working in studios and backing singers. By Hejira he was in his late forties, and had played with Joni in the L.A. Express.",
    ],
    parts: {
      furry: "Plain, deep bass that stays on the ground, so the harmonica and the voice can float.",
      sharon: "Together with Guerin, he holds the song steady through all its turns.",
    },
  },
  {
    slug: "bobbye-hall",
    name: "Bobbye Hall",
    plays: "percussion",
    intro: "A percussionist from Detroit who played on Motown records as a teenager.",
    photo: PHOTOS.hall,
    facts: [
      { label: "Born", value: "Detroit, Michigan" },
      { label: "Moved", value: "To Los Angeles in 1970" },
      { label: "Also played with", value: "Marvin Gaye, Bill Withers, Carole King, Janis Joplin, Bob Dylan" },
    ],
    bio: [
      "She was playing in Detroit nightclubs while still in her teens, when a Motown arranger invited her to a recording session. She played, without her name on them, on many Motown records of the 1960s.",
      "In Los Angeles she was one of very few women working as a session musician. She changed the spelling of her name from Bobby to Bobbye on purpose, to show she was a woman.",
    ],
    parts: {
      coyote: "Hand percussion that pushes the song along without a drum kit.",
      "strange-boy": "Small, quiet touches. It is the only rhythm instrument besides the guitar.",
      hejira: "Soft, sparse percussion, far back, like steps in snow.",
    },
  },
  {
    slug: "victor-feldman",
    name: "Victor Feldman",
    plays: "vibraphone",
    intro: "An English child prodigy who became a jazz and studio musician in America.",
    photo: PHOTOS.feldman,
    facts: [
      { label: "Born", value: "April 7, 1934, Edgware, England" },
      { label: "Died", value: "May 12, 1987" },
      { label: "Also played", value: "Piano, drums and percussion" },
    ],
    bio: [
      "He was found to be a prodigy on the drums at seven, took up the piano at nine and the vibraphone at fourteen. At ten he played in a concert with Glenn Miller's air force band.",
      "In the middle of the 1950s he moved to the United States, where he played jazz and worked on many pop and rock records.",
    ],
    parts: {
      amelia: "The vibraphone rings and hangs in the air. There is no bass in this song, so his notes help to keep it floating.",
    },
  },
  {
    slug: "neil-young",
    name: "Neil Young",
    plays: "harmonica",
    intro: "A fellow Canadian, famous in his own right, visiting for one song.",
    photo: PHOTOS.young,
    facts: [
      { label: "Born", value: "November 12, 1945, Toronto, Canada" },
      { label: "Bands", value: "Buffalo Springfield; Crosby, Stills, Nash & Young; Crazy Horse" },
      { label: "Known for", value: "Harvest, After the Gold Rush, On the Beach" },
    ],
    bio: [
      "He began in Winnipeg and moved to Los Angeles in 1966. He and Joni knew each other from the Canadian folk clubs, long before either was famous. Her song “The Circle Game” was an answer to one of his.",
      "He sings and plays guitar, piano and harmonica. On this album he only plays the harmonica.",
    ],
    parts: {
      furry: "His harmonica wheezes and cries between the verses. It gives the song its dusty Memphis sound.",
    },
  },
  {
    slug: "abe-most",
    name: "Abe Most",
    plays: "clarinet",
    intro: "A clarinet player from the days of the big dance bands.",
    photo: PHOTOS.most,
    facts: [
      { label: "Born", value: "February 27, 1920" },
      { label: "Died", value: "October 10, 2002" },
      { label: "Also played with", value: "Les Brown, Tommy Dorsey, Henry Mancini" },
    ],
    bio: [
      "He joined Les Brown's big band in 1939, served three years in the army in the Second World War, and then played with Tommy Dorsey. He was known for playing the music of Benny Goodman and Artie Shaw.",
      "He was a studio musician for seventy years. When he played on Hejira he was 56, and from an older musical world than anybody else in the room.",
    ],
    parts: {
      hejira: "His clarinet comes in quietly, like somebody calling from far away, when the song speaks of the old music.",
    },
  },
  {
    slug: "chuck-domanico",
    name: "Chuck Domanico",
    plays: "double bass",
    intro: "A jazz bass player heard by millions who never knew his name.",
    photo: PHOTOS.doubleBass,
    noPortrait: true,
    facts: [
      { label: "Born", value: "January 20, 1944, Chicago" },
      { label: "Died", value: "October 17, 2002, Los Angeles" },
      { label: "Also heard on", value: "The television themes of M*A*S*H, Cheers and Frasier" },
    ],
    bio: [
      "He moved to Los Angeles in the middle of the 1960s and was for nearly forty years an important jazz player in Hollywood. He worked with Frank Sinatra, Carmen McRae, Chet Baker and Gerry Mulligan.",
      "His bass is on the soundtracks of more than two thousand films.",
    ],
    parts: {
      "blue-motel": "The big wooden bass walks slowly under her voice. It is a warmer, rounder sound than Jaco's electric bass.",
    },
  },
  {
    slug: "tom-scott",
    name: "Tom Scott",
    plays: "horns",
    intro: "A saxophonist and arranger, and the leader of the L.A. Express.",
    photo: PHOTOS.scott,
    facts: [
      { label: "Born", value: "May 19, 1948, Los Angeles" },
      { label: "Band", value: "The L.A. Express" },
      { label: "Also wrote", value: "The themes of Starsky and Hutch and The Streets of San Francisco" },
    ],
    bio: [
      "He led a band as a teenager and was soon working in the studios. His band the L.A. Express played with Joni on Court and Spark and on tour.",
      "In the same year as Hejira he played the saxophone theme in the film Taxi Driver.",
    ],
    parts: {
      refuge: "With Chuck Findley's brass, his horns arrive at the end and open the song up.",
    },
  },
  {
    slug: "chuck-findley",
    name: "Chuck Findley",
    plays: "horns",
    intro: "A trumpet player who, a colleague said, “can play anything”.",
    photo: PHOTOS.trumpet,
    noPortrait: true,
    facts: [
      { label: "Born", value: "December 13, 1947, Johnstown, Pennsylvania" },
      { label: "Plays", value: "Trumpet, flugelhorn, trombone" },
      { label: "Also played with", value: "Steely Dan, B. B. King, George Harrison, Tom Waits" },
    ],
    bio: [
      "He studied at the Cleveland Institute of Music, and began professionally with the Jimmy Dorsey band and then Buddy Rich's.",
      "He became one of the most used brass players in the studios, and later played in the band of The Tonight Show.",
    ],
    parts: {
      refuge: "With Tom Scott, he brings in the horns that close the album.",
    },
  },
];

export function getMusician(slug: string): MusicianProfile | undefined {
  return MUSICIANS.find((m) => m.slug === slug);
}

export function getMusicianByName(name: string): MusicianProfile | undefined {
  return MUSICIANS.find((m) => m.name === name);
}

/** The songs this person plays on, in album order */
export function songsOf(name: string): Song[] {
  return SONGS.filter((song) => song.personnel.some((m) => m.name === name));
}
