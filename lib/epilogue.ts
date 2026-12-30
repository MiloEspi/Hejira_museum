/**
 * The epilogue, /refuge-of-the-roads: what happened after the last song.
 * Story texts use the marks of components/shared/Prose.tsx. Checked in December 2026.
 */

import { PHOTOS, type Photo } from "./photos";

const COMMONS = "https://commons.wikimedia.org/wiki/File:";
const LIBRARY = "https://jonimitchell.com/library/view.cfm?id=";

export const EPILOGUE_PHOTOS = {
  truck: {
    src: "/photos/epilogue/truck.webp",
    width: 1280,
    height: 917,
    alt: "Two trucks, small, on an empty desert highway under an enormous dark sky",
    caption: "Interstate 40 in Arizona, in 2007.",
    credit: "Nicholas A. Tonelli. CC BY 2.0",
    creditUrl: `${COMMONS}Flickr_-_Nicholas_T_-_Big-Rigged.jpg`,
  },
  gate: {
    src: "/photos/epilogue/gate.webp",
    width: 1280,
    height: 831,
    alt: "The brick gatehouse of A&M Studios, with yellow cars going past",
    caption: "The gate of A&M Studios, in 1988. She drove in here with the songs.",
    credit: "JacoTen. CC BY-SA 4.0",
    creditUrl: `${COMMONS}@_A%26M_Studios_Main_Gate,_11_Feb_1988.jpg`,
  },
  waltz: {
    src: "/photos/epilogue/waltz.webp",
    width: 600,
    height: 406,
    alt: "A crowded stage in black and white: singers around the microphones, Bob Dylan in a white hat, and drummers behind them",
    caption: "The last song of The Last Waltz, November 25, 1976. Dylan has the white hat, and Ringo Starr is at the back. Joni is up there too, hidden behind the others.",
    credit: "David Gans. CC BY-SA 2.0",
    creditUrl: `${COMMONS}The_Last_Waltz.jpg`,
  },
  shepard: {
    ...PHOTOS.shepard,
    caption: "Sam Shepard in 2004, thirteen years before the end.",
  },
  beacon: {
    src: "/photos/epilogue/beacon.webp",
    width: 1000,
    height: 750,
    alt: "A stone plaque that says Earhart Light 1937, with red paint peeling off around it",
    caption: "The Earhart Light on Howland Island, in 2018. The red paint is coming off.",
    credit: "Dana Schot, U.S. Fish and Wildlife Service. Public domain",
    creditUrl: `${COMMONS}Earhart_Day_Beacon_at_Howland_Island_NWR_(48614315636).jpg`,
  },
  marker: {
    src: "/photos/epilogue/marker.webp",
    width: 1280,
    height: 720,
    alt: "A blue metal sign with the title Furry Lewis, beside a path in a small town",
    caption: "Greenwood, Mississippi, the town where he was born.",
    credit: "Chillin662. CC BY-SA 4.0",
    creditUrl: `${COMMONS}FurryLewisBluesTrailMarker.jpg`,
  },
  jaco: {
    src: "/photos/epilogue/jaco86.webp",
    width: 603,
    height: 576,
    alt: "Jaco Pastorius in a round cap, playing bass at a microphone, with a trumpet beside him",
    caption: "Jaco at the Lone Star, a club in New York, in 1986.",
    credit: "Stephen Fitzstephens. CC BY-SA 2.0",
    creditUrl: `${COMMONS}Jaco_Pastorius_1986.jpg`,
  },
  farm: {
    src: "/photos/epilogue/gouverneur.webp",
    width: 1280,
    height: 853,
    alt: "A dark farmhouse and round grain bins on flat land, under a blue evening sky",
    caption: "Not Sharon’s farm. This one is near Gouverneur, in the same province.",
    credit: "Andrew Filer. CC BY-SA 2.0",
    creditUrl: `${COMMONS}Gouverneur,_Saskatchewan.jpg`,
  },
  guerin: {
    ...PHOTOS.guerin,
    caption: "John Guerin in April 1976, a few months before the recording.",
  },
  stupa: {
    src: "/photos/epilogue/stupa.webp",
    width: 1100,
    height: 1031,
    alt: "A tall white tower with a gold top, in front of a dark forest, with flags on both sides",
    caption: "The tower where his ashes are, in the mountains of Colorado, in 2004.",
    credit: "Michael Zimmer. CC BY-SA 2.5",
    creditUrl: `${COMMONS}GreatStupa.jpg`,
  },
  joniPortrait: {
    src: "/photos/epilogue/joni-crop.webp",
    width: 900,
    height: 1112,
    alt: "Joni Mitchell, with long white-blonde hair, smiling at somebody beside the camera",
    caption: "Joni Mitchell in Washington, March 1, 2023. She was seventy-nine.",
    credit: "Elaina Finkelstein, Library of Congress. CC0",
    creditUrl: `${COMMONS}Joni_Mitchell_2023_(cropped).jpg`,
  },
  joniStage: {
    src: "/photos/epilogue/joni-b.webp",
    width: 1280,
    height: 854,
    alt: "Joni Mitchell standing beside a piano in a long blue dress, one arm out, while a guitarist smiles at her",
    caption: "The same night, on her feet.",
    credit: "Shawn Miller, Library of Congress. CC0",
    creditUrl: `${COMMONS}Joni_Mitchell,_Gershwin_Prize_Concert,_March_1,_2023_(52723978149).jpg`,
  },
  joniFriends: {
    src: "/photos/epilogue/joni-c.webp",
    width: 1280,
    height: 854,
    alt: "Joni Mitchell sitting and laughing, with four younger women around her",
    caption: "The night before, with Jess Wolfe, Holly Laessig, Brandi Carlile and Sara Bareilles.",
    credit: "Shawn Miller, Library of Congress. CC0",
    creditUrl: `${COMMONS}Joni_Mitchell_1143_05.jpg`,
  },
} satisfies Record<string, Photo>;

export interface EpilogueSection {
  date: string;
  title: string;
  paragraphs: string[];
  photo: Photo;
}

export const DRIVE_HOME: EpilogueSection = {
  date: "Summer 1976",
  title: "The drive home",
  paragraphs: [
    "She came home to Los Angeles in a white Mercedes, {without a driving licence|no-licence}, and with most of a record in her head. She had made the songs up in the car and in motel rooms. That’s why there are {no piano songs} on Hejira. You can’t put a piano in a Mercedes.",
    "The country was having a party that summer, because it was two hundred years old. In every town of the South there was some kind of festival. She drove through all that, on her own, writing about leaving.",
    "Then she went to work at A&M Studios in Hollywood, in the buildings where {Charlie Chaplin} had made his films. The songs were already recorded when {Jaco Pastorius|jaco} came in with his bass. He played on four of them, and it’s hard now to believe that they ever existed without him.",
  ],
  photo: EPILOGUE_PHOTOS.gate,
};

export const RECORD_THEN: EpilogueSection = {
  date: "November 1976",
  title: "The record comes out",
  paragraphs: [
    "Hejira was in the shops just before Thanksgiving. Even the date is not certain: some sources say {November 21}, and others say the 22nd. That Thursday she was in San Francisco, at The Last Waltz, the goodbye concert of The Band. She sang “Coyote.” She also sang about {Furry Lewis|furry}, with Neil Young on harmonica. Martin Scorsese was filming. He kept the coyote and left out Furry.",
    "In about three weeks it was a {gold record}, half a million copies. It got to number thirteen in the United States and eleven in Britain. That sounds good, but {Court and Spark|court-and-spark} had been a number two. “Coyote” came out as a single and never reached the top hundred.",
    "The critics heard different records. In the New York Times, John Rockwell said that {she had her gift back}, and that people would be discovering this one for years. In Los Angeles they said that she had missed. The Village Voice used 2,500 words to explain how she had failed. A newspaper in Minneapolis thought that it was powerful, and probably {too difficult for most people}.",
  ],
  photo: EPILOGUE_PHOTOS.waltz,
};

export const RECORD_NOW = {
  title: "And now",
  paragraphs: [
    "John Rockwell was right. There was no hit on it, so nobody ever got tired of it. In 2020 Rolling Stone put it at number 133 in its list of the five hundred greatest albums. In 2022 Pitchfork gave it {ten out of ten}, forty-six years late.",
    "In November 2026 it was fifty years old. Joni has never said that it’s her best. What she says is that other people could have written a lot of her songs, but {these could only have come from her}.",
  ],
};

export interface Ending {
  /** Slug of the song page */
  slug: string;
  song: string;
  name: string;
  years: string;
  title: string;
  paragraphs: string[];
  /** Without one, the page shows the empty skateboard */
  photo?: Photo;
}

/** In the order of the record. Only the ending: the story is on the song page. */
export const ENDINGS: Ending[] = [
  {
    slug: "coyote",
    song: "Coyote",
    name: "Sam Shepard",
    years: "1943 – 2017",
    title: "One more book",
    paragraphs: [
      "He had ALS, a disease that slowly takes the muscles away. In 2016 he started a new book, and his hands couldn’t manage {the typewriter} any more. So he wrote with a pen. When he couldn’t hold the pen, he talked to a tape recorder, and his sisters and his daughter typed what he said. When the machine was too much as well, he just talked.",
      "Patti Smith helped him to edit it. In 1971 he had run away from a play that they were in together. This time he stayed until the last page, and checked it {a few days before he died}. It’s called Spy of the First Person.",
    ],
    photo: EPILOGUE_PHOTOS.shepard,
  },
  {
    slug: "amelia",
    song: "Amelia",
    name: "Amelia Earhart",
    years: "1897 – declared dead 1939",
    title: "The light that works by day",
    paragraphs: [
      "They are still looking. In October 2026 an expedition went to an island called Nikumaroro, because something in a satellite picture looked like her plane. It was {probably some trees}. The team still believes that she landed there.",
      "On Howland Island, the dot in the Pacific that she was trying to find, there is a stone tower with her name: the Earhart Light. It’s a landmark for ships, painted so that they can see it in the sunshine. So it’s a light that {only works by day}. It was bombed in the war, and repaired. Nobody lives there now except the birds.",
    ],
    photo: EPILOGUE_PHOTOS.beacon,
  },
  {
    slug: "furry",
    song: "Furry Sings the Blues",
    name: "Furry Lewis",
    years: "About 1893 – 1981",
    title: "His name, twice",
    paragraphs: [
      "In August 1981 there was a fire in his apartment. He died a month later, in hospital, and his guitar was {in the pawnshop} again. About two hundred people came to say goodbye, and somebody played his records.",
      "He used to say that {the name Furry belonged to him}, and that Joni had used it without paying. Now it’s cut into a gravestone, paid for with money collected in the bars of Memphis. It’s also on a blue sign in the town where he was born. Anybody can read it, and it’s his.",
    ],
    photo: EPILOGUE_PHOTOS.marker,
  },
  {
    slug: "strange-boy",
    song: "A Strange Boy",
    name: "The strange boy",
    years: "Name unknown",
    title: "Nobody knows",
    paragraphs: [
      "He is the only man on this record who got away. Joni has {never said his name}, and nobody has published it. A magazine in Maine went to look for the story. It found an inn with a piano in the cellar, and an owner who knew about the dolls. It didn’t find him.",
      "He was in his thirties then, so he would be {in his eighties} now. We could guess who he is. We would rather not.",
    ],
  },
  {
    slug: "hejira",
    song: "Hejira",
    name: "Jaco Pastorius",
    years: "1951 – 1987",
    title: "The bass comes home",
    paragraphs: [
      "Somebody stole the bass, the one he took the frets out of with a knife. Some people say 1982. Others say 1986, {from a park bench} in New York. In 2006 it turned up in a music shop there, and the owner wouldn’t give it back.",
      "His family went to court. It ended when Robert Trujillo, who plays bass in Metallica, {paid for it himself} and left it with them. Jaco’s son Felix is a bass player too. For him it was like having somebody from the family back.",
    ],
    photo: EPILOGUE_PHOTOS.jaco,
  },
  {
    slug: "sharon",
    song: "Song for Sharon",
    name: "Sharon Bell",
    years: "Saskatchewan",
    title: "The answer",
    paragraphs: [
      "She has the farm. After the song came out she made {a record of her own}, in Saskatoon, for her family and friends. It was never for sale. You could call it an answer.",
      "That is all we know, and we stopped there. She is {a private person}. So there is no photograph of her here, only a farm at the end of the day.",
    ],
    photo: EPILOGUE_PHOTOS.farm,
  },
  {
    slug: "blue-motel",
    song: "Blue Motel Room",
    name: "John Guerin",
    years: "1939 – 2004",
    title: "In the first sentence",
    paragraphs: [
      "He died of heart failure on January 5, 2004, at sixty-four. He had played with Thelonious Monk, Ella Fitzgerald and Frank Sinatra. He left a wife, a son and two grandchildren. Another son had died the summer before.",
      "The notice that went to the newspapers had {Joni in the first sentence}. It named two of the records that they made together. It didn’t mention this one. He is on four of these nine songs, and one of them is a woman in a blue room, {asking him to wait for her}.",
    ],
    photo: EPILOGUE_PHOTOS.guerin,
  },
  {
    slug: "refuge",
    song: "Refuge of the Roads",
    name: "Chögyam Trungpa",
    years: "1939 – 1987",
    title: "What he left behind",
    paragraphs: [
      "He died in Halifax, Canada, in April 1987. He was forty-seven or forty-eight, and {it was the drink}: his liver had failed. The harm didn’t stop with him. The man he chose to follow him had HIV, knew it, and had sex with students without telling them. A student who had almost certainly caught it from him {died of AIDS}.",
      "Later his son led the community. In 2018 several women accused the son of sexual abuse, and he stepped aside. An investigator hired by the community itself found that he had {caused a lot of harm}. He apologised. The police in Colorado looked into it for more than a year, and nobody was charged.",
      "Trungpa’s ashes are in a white tower in the mountains. The concrete was made to last a thousand years. The people who were hurt {have not stopped talking}, and that ought to last as well.",
    ],
    photo: EPILOGUE_PHOTOS.stupa,
  },
];

export const JONI = {
  slug: "black-crow",
  song: "Black Crow",
  date: "Born November 7, 1943",
  title: "Joni",
  lead: "She got lost again, more than once, and found the way back every time.",
  before: [
    "In 1979 she made Mingus, a record full of jazz, and it was her first since the sixties that {didn’t sell half a million}. She went on in spite of that, for nearly thirty years. Her last album of new songs, Shine, came out in 2007.",
    "In March 2015 a blood vessel burst in her brain. It’s called {an aneurysm}, and it can kill you. She was seventy-one. It took away her speech and her walking. {The speech came back first}. She’d had to learn to walk again once before, at nine, after polio.",
  ],
  after: [
    "Friends began to come to her house to play. They called it {a Joni Jam}, and Brandi Carlile brought the musicians. On July 24, 2022, they did it on a stage in Newport, Rhode Island, and nobody had told the audience who was coming. It was {her first concert since the aneurysm}. The next summer she sang for 27,000 people beside a canyon in Washington State.",
    "In October 2024, at the Hollywood Bowl, she went back to this record. She sang “Hejira,” which she hadn’t done since 2000, and “Refuge of the Roads,” for the first time {since 1998}.",
    "In October 2026 she became an American citizen, so that she could vote. She is still a Canadian, and says that she’s a “Canerican.” Three weeks later, just before she turned {eighty-three}, she published a book of her paintings. On the back it says that she has retired from music, to go back to her first love. She means the paint.",
  ],
};

/** What the night picture shows: x and y are % of the picture, from the camera that drew it. */
export interface Light {
  slug: string;
  song: string;
  place: string;
  title: string;
  text: string;
  wide: [number, number];
  tall: [number, number];
}

/**
 * The two pictures are NASA’s night map wrapped on a globe and seen from over the Gulf of Mexico.
 * wide: from 20N 96W, 0.62 Earth radii up, towards 40N 96.5W, 56 degrees across.
 * tall: from 25N 96W, 0.72 radii up, towards 42N 96.5W, 45.5 degrees across.
 * The positions are the coordinates in lib/songs-data.ts through the same two cameras.
 */
export const LIGHTS: Light[] = [
  {
    slug: "coyote",
    song: "Coyote",
    place: "Baljennie, Saskatchewan",
    title: "Some people came back",
    text: "The railway line closed in 1977 and the last shop in 1991. Three years later the church burned down, and for a while there was almost nobody. Since 2007 a few families have moved in again.",
    wide: [38.7, 27.8],
    tall: [35.7, 33.5],
  },
  {
    slug: "amelia",
    song: "Amelia",
    place: "The desert, Arizona",
    title: "This one is a guess",
    text: "Joni never said exactly where she saw the six planes, so we put the light in the middle of the desert. On a clear day there are still white lines in the sky.",
    wide: [23.5, 64.8],
    tall: [18.5, 65.1],
  },
  {
    slug: "furry",
    song: "Furry Sings the Blues",
    place: "Beale Street, Memphis",
    title: "Built again, for visitors",
    text: "The city knocked down most of the old street, and then built it again with bars and neon signs. The statue of W. C. Handy is still there, holding his trumpet.",
    wide: [62.1, 64.2],
    tall: [64.3, 65.6],
  },
  {
    slug: "strange-boy",
    song: "A Strange Boy",
    place: "Damariscotta, Maine",
    title: "The dolls were real",
    text: "There is an old inn across the river, in Newcastle. In 2018 its owner said that yes, an owner before her had a very big collection of dolls. The rest of the story is still a secret.",
    wide: [84.8, 43.0],
    tall: [92.8, 45.7],
  },
  {
    slug: "hejira",
    song: "Hejira",
    place: "Lake Mendota, Wisconsin",
    title: "The ice comes later",
    text: "This is the frozen lake where she was photographed in a black cape. It used to freeze in December, most years. Now it often waits until January. Last winter it froze on New Year’s Day.",
    wide: [60.6, 42.8],
    tall: [62.9, 47.8],
  },
  {
    slug: "sharon",
    song: "Song for Sharon",
    place: "Staten Island, New York",
    title: "The shop is closed",
    text: "Mandolin Brothers shut its door in 2017, and the name was sold to a business on the internet. We couldn’t find out what is in the building now. The ferry still goes.",
    wide: [83.2, 49.7],
    tall: [90.4, 52.1],
  },
  {
    slug: "black-crow",
    song: "Black Crow",
    place: "Sunshine Coast, British Columbia",
    title: "She kept the house",
    text: "You still need a ferry to get there, or a small plane. Fifty years later she still has a house on this coast. We don’t know who looks after the crows.",
    wide: [21.4, 34.0],
    tall: [14.1, 37.5],
  },
  {
    slug: "blue-motel",
    song: "Blue Motel Room",
    place: "Tybee Island, Georgia",
    title: "You can book a room",
    text: "The DeSoto is still on the beach, and it’s the only hotel on the island that is. Somebody has painted it and put in new furniture. We can’t promise you a blue one.",
    wide: [80.9, 75.0],
    tall: [86.1, 72.9],
  },
  {
    slug: "refuge",
    song: "Refuge of the Roads",
    place: "Boulder, Colorado",
    title: "For sale",
    text: "Naropa, the school that Trungpa started, is still teaching. In 2024 it decided to sell its main campus, and it plans to leave after June 2027. Refuges move too.",
    wide: [35.8, 50.2],
    tall: [32.7, 54.0],
  },
];

export const SOURCES: { title: string; items: { name: string; url: string }[] }[] = [
  {
    title: "The record",
    items: [
      { name: "Wally Breese, biography of Joni, 1972–1980", url: `${LIBRARY}2035` },
      { name: "“Hejira,” NMC Amplify", url: `${LIBRARY}6044` },
      { name: "Wikipedia, “Hejira (album)”", url: "https://en.wikipedia.org/wiki/Hejira_(album)" },
      { name: "Wikipedia, “Chaplin Studios”", url: "https://en.wikipedia.org/wiki/Chaplin_Studios" },
      { name: "John Rockwell, New York Times, December 1976", url: `${LIBRARY}261` },
      { name: "Minneapolis Star, December 1976", url: `${LIBRARY}3553` },
      { name: "Beppe Colli on the reviews of 1976", url: `${LIBRARY}3228` },
      { name: "Rolling Stone, 500 Greatest Albums, 2020", url: "https://www.rollingstone.com/music/music-lists/best-albums-of-all-time-1062063/" },
      { name: "Pitchfork, 2022", url: "https://pitchfork.com/reviews/albums/joni-mitchell-hejira/" },
      { name: "Doug Fischer, Ottawa Citizen, 2006", url: `${LIBRARY}1459` },
    ],
  },
  {
    title: "The people",
    items: [
      { name: "Shepard: Playbill, 2017", url: "https://playbill.com/article/final-work-of-sam-shepard-will-be-released-in-december" },
      { name: "Shepard: Patti Smith, “My Buddy”", url: "https://pattismith.substack.com/p/my-buddy" },
      { name: "Earhart: WFYI, October 2026", url: "https://www.wfyi.org/statewide/2026-10-18/amelia-earhart-search-plane-nikumaroro-taraia-object" },
      { name: "Earhart: Atlas Obscura, “Earhart Light”", url: "https://www.atlasobscura.com/places/earhart-light-howland-island" },
      { name: "Earhart: Wikipedia, “Howland Island”", url: "https://en.wikipedia.org/wiki/Howland_Island" },
      { name: "Furry: Mt. Zion Memorial Fund, “Requiem for Furry”", url: "https://mtzionmemorialfund.blogspot.com/2018/03/requiem-for-furry.html" },
      { name: "Furry: the gravestone", url: "https://mtzionmemorialfund.com/project/walter-furry-lewis/" },
      { name: "The strange boy: Down East, 2018", url: `${LIBRARY}4186` },
      { name: "Jaco: Guitar World on the bass", url: "https://www.guitarworld.com/features/how-the-bass-of-doom-came-back-to-the-pastorius-family" },
      { name: "Guerin: Associated Press, 2004", url: `${LIBRARY}1128` },
      { name: "Trungpa: The Walrus", url: "https://thewalrus.ca/?p=133336" },
      { name: "Trungpa: CBC Radio, Tapestry", url: "https://www.cbc.ca/radiointeractives/tapestry/shambhala" },
      { name: "Trungpa: Wikipedia, “Ösel Tendzin”", url: "https://en.wikipedia.org/wiki/%C3%96sel_Tendzin" },
      { name: "Trungpa: Wikipedia, “Great Stupa of Dharmakaya”", url: "https://en.wikipedia.org/wiki/Great_Stupa_of_Dharmakaya" },
      { name: "Joni: Rolling Stone, October 2026", url: "https://www.rollingstone.com/music/music-news/joni-mitchell-news-paintings-book-us-citizenship-1235638719/" },
      { name: "Joni: Stereogum, on the Hollywood Bowl, 2024", url: "https://stereogum.com/2284641/joni-mitchell-sang-classics-she-hadnt-performed-in-decades-at-joni-jam-in-la/news" },
      { name: "Joni: Hello!, on the aneurysm", url: "https://www.hellomagazine.com/us/929096/joni-mitchell-incredible-special-public-appearance-10-years-after-aneurysm/" },
      { name: "Joni: Wikipedia, “Joni Mitchell”", url: "https://en.wikipedia.org/wiki/Joni_Mitchell" },
    ],
  },
  {
    title: "The nine places",
    items: [
      { name: "Wikipedia, “Baljennie”", url: "https://en.wikipedia.org/wiki/Baljennie" },
      { name: "University of Wisconsin, on the ice of Lake Mendota", url: "https://blog.limnology.wisc.edu/2026/01/06/where-does-lake-mendotas-2025-freeze-date-rank-in-the-170-year-record/" },
      { name: "DNAinfo, “Mandolin Brothers closes,” 2017", url: "https://www.dnainfo.com/new-york/20170221/west-brighton/mandolin-brothers-closes" },
      { name: "iHeartRadio, on Joni’s house in British Columbia", url: "https://www.iheartradio.ca/en/music-news/joni-mitchell-is-now-a-us-citizen-but-identifies-as-a-proud-canerican/" },
      { name: "Atlanta Journal-Constitution, on the DeSoto", url: "https://www.ajc.com/travel/georgia-getaways-welcome-to-desoto-tybee-islands-only-beachfront-hotel/PNOPR5E3M5HUDEYQOU2B6BDEXE/" },
      { name: "Naropa University, on the sale of the campus", url: "https://www.naropa.edu/about-naropa/campus-transition-announcement/" },
      { name: "NASA, “Earth at Night,” 2016", url: "https://visibleearth.nasa.gov/images/144898/earth-at-night-black-marble-2016-color-maps" },
    ],
  },
];
