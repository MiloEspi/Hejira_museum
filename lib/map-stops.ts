import { PHOTOS, type Photo } from "./photos";
import type { JourneySlug } from "./songs-data";
import { VENUES, VENUE_PHOTOS } from "./map-venues";

const COMMONS = "https://commons.wikimedia.org/wiki/File:";
const LIBRARY = "https://jonimitchell.com/library/view.cfm?id=";

/** A drawing in the house style (scripts/ilustracion). The caption says what it has to do with the song. */
export interface Drawing {
  src: string;
  alt: string;
  caption: string;
}

/** The three journeys in one picture, for the way into the map: a crowd, two people, one */
export const THREE_JOURNEYS: Drawing = {
  src: "/illustrations/three-journeys.webp",
  alt: "Three drawings side by side. Joni arrives at night with a suitcase and a guitar, and people wave to her from a tour bus. She sings on a stage that has turned to cracked ice, with a drummer behind her. A white car drives alone through the desert",
  caption: "A circus, a winter, and the long way home.",
};

/** The hall where she played */
export interface Venue {
  name: string;
  /** Where its story comes from */
  source: string;
  note: string;
  photo?: Photo;
}

export interface MapStop {
  /** The waypoint in routes-coords.ts */
  id: string;
  title: string;
  /** Only as exact as the source */
  date: string;
  text: string[];
  photo?: Photo | Drawing;
  venue?: Venue;
  /** Slugs of the songs that belong here */
  songs?: string[];
  /** Where its name goes on the map, so that names don't touch */
  side: "n" | "e" | "s" | "w";
}

export const MAP_PHOTOS = {
  damariscotta: {
    src: "/photos/map/damariscotta-1878.webp",
    width: 1104,
    height: 586,
    alt: "An old engraving of two small towns on both sides of a river with sailing boats, seen from the air",
    caption: "Newcastle and Damariscotta in 1878. The inn is on the Newcastle side of the river.",
    credit: "Ruger and Stoner, Library of Congress. Public domain",
    creditUrl: `${COMMONS}Birds_eye_view_of_the_villages_of_New_Castle_%26_Damariscotta,_Lincoln_Co.,_Maine,_1878_LOC_81693311.jpg`,
  },
  newOrleans: {
    src: "/photos/map/camellia-grill-1976.webp",
    width: 1280,
    height: 1129,
    alt: "A restaurant with four white columns called the Camellia Grill, with a pale Mercedes parked in front",
    caption: "The Camellia Grill, New Orleans, around the beginning of 1976. The pale Mercedes isn’t hers, as far as we know.",
    credit: "From the Jambalaya yearbook, 1976. Public domain",
    creditUrl: `${COMMONS}Jambalaya_1976_Camellia_Grill_Exterior.jpg`,
    position: "center 78%",
  },
  pointClear: {
    src: "/photos/map/point-clear-oak.webp",
    width: 1280,
    height: 960,
    alt: "An enormous old oak on a lawn, with a pale bay behind it",
    caption: "An oak at Point Clear, in 2004. The water behind it is Mobile Bay.",
    credit: "Shawn Lea. CC BY 2.0",
    creditUrl: `${COMMONS}Oak_tree-SL.jpg`,
    position: "center 70%",
  },
  florida: {
    src: "/photos/map/castaways-1976.webp",
    width: 1188,
    height: 726,
    alt: "A colour postcard of a motel with red roofs beside a canal, with the sea and a long pier behind",
    caption: "A motel postcard from Miami Beach, 1976. Nobody knows which ones she slept in.",
    credit: "Curt Teich & Co. Public domain",
    creditUrl: `${COMMONS}Miami_Beach_-_Castaways_Motel_01.jpg`,
  },
  quebec: {
    src: "/photos/map/quebec-winter.webp",
    width: 1280,
    height: 854,
    alt: "A castle-like hotel on a snowy hill above a river full of broken ice",
    caption: "Quebec City and its river in winter.",
    credit: "MikeDicaire. CC BY-SA 4.0",
    creditUrl: `${COMMONS}Ch%C3%A2teau_Frontenac_et_le_fleuve_en_hiver.jpg`,
  },
  montreal: {
    src: "/photos/map/montreal-forum-1976.webp",
    width: 1280,
    height: 862,
    alt: "A big modern building with flags on a corner, and brown American cars driving past",
    caption: "The Montreal Forum in 1976, a few months after she sang there.",
    credit: "Fortepan / Romák Éva. CC BY-SA 3.0",
    creditUrl: `${COMMONS}Rue_Sainte-Cathrine_East_az_Atwood_Avenue_fel%C5%91l_n%C3%A9zve._Fortepan_73756.jpg`,
  },
  niagara: {
    src: "/photos/map/niagara-1979.webp",
    width: 1280,
    height: 860,
    alt: "A wide river between green banks, with a white waterfall on the far side and a bridge",
    caption: "The American side of Niagara Falls in June 1979.",
    credit: "Barry Lewis. CC BY 2.0",
    creditUrl: `${COMMONS}Gazing_On_America.jpg`,
    position: "center 60%",
  },
} satisfies Record<string, Photo>;

const DRAWINGS = {
  coyote: {
    src: "/illustrations/coyote.webp",
    alt: "A coyote looks straight at you from a field of wheat. Behind him are a red grain elevator, a hawk, and a white car coming down an empty road.",
    caption: "He looks at you, and you are in his field. The red tower is a grain elevator. They stand all over Saskatchewan, to store the wheat.",
  },
  furry: {
    src: "/illustrations/furry-room.webp",
    alt: "An old man with glasses and a grey moustache sits up in bed with a guitar and points at a woman in a beret. She holds up a bottle of whiskey. Through the window there is a Beale Street sign, boarded-up buildings, a pawn shop and a statue with a trumpet.",
    caption: "She brought the whiskey. He pointed at her and said that he didn’t like her. Behind them is Beale Street, closed and falling down. In real life it wasn’t outside his window.",
  },
  hejira: {
    src: "/illustrations/hejira.webp",
    alt: "A woman in a beret skates across a frozen lake with her black cape open like wings. Her skates have left a long curved line from a town with a white dome.",
    caption: "She is skating away from the last town of the tour. The white dome is in Madison: it’s the capitol of Wisconsin.",
  },
  sharon: {
    src: "/illustrations/sharon.webp",
    alt: "Seen from behind, a woman in a beret holds an instrument case and looks at a wedding dress in a lit shop window. A ferry and the Statue of Liberty are reflected in the glass.",
    caption: "In the window, a life like Sharon’s. In her hand, the one she chose. The ferry that brought her is reflected in the glass.",
  },
  blackCrow: {
    src: "/illustrations/black-crow.webp",
    alt: "A big black crow dives towards something golden on a stony beach. Behind it are a ferry, a seaplane, mountains, and a small house among pine trees.",
    caption: "A crow dives for something shiny. Joni thought that she was doing the same. Behind it are her house, and two of the ways out: the ferry and the seaplane.",
  },
  blueMotel: {
    src: "/illustrations/blue-motel.webp",
    alt: "A two-floor motel by the sea at night, all in blue. In the only lit room a woman with long blond hair is writing. A lighthouse shines behind the palm trees.",
    caption: "One room is awake, and she is writing to him. The lighthouse is the one on Tybee Island. The real motel was called the DeSoto Beach.",
  },
  refuge: {
    src: "/illustrations/refuge.webp",
    alt: "A woman with long blond hair, seen from behind, looks at a calendar for June with a photo of the whole Earth. Through the window are a petrol pump, a white car full of luggage and the sea.",
    caption: "In the washroom of a petrol station, over the month of June, there was a photo of the whole Earth. She looked for herself in it, and she was too small to be there.",
  },
  amelia: {
    src: "/illustrations/amelia.webp",
    alt: "A white car on a straight desert road under six jets with six white trails. Beside the road, on the sand, is the shadow of an old plane.",
    caption: "Six jets, six white lines, like the strings of a guitar. The shadow on the sand is Amelia’s plane. There is nothing above it.",
  },
  strangeBoy: {
    src: "/illustrations/strange-boy.webp",
    alt: "A man in a waistcoat and a flying red tie rides a yellow skateboard towards a river, past a white inn with four dolls in the cellar window",
    caption: "A flight attendant over thirty, on a yellow skateboard. The dolls in the cellar window are in the song too.",
  },
} satisfies Record<string, Drawing>;

export const STOPS: Record<JourneySlug, MapStop[]> = {
  thunder: [
    {
      id: "new-haven",
      title: "New Haven, Connecticut",
      date: "November 13, 1975",
      text: [
        "She comes to sing at one show. Dylan’s tour is two weeks old, and it looks like more fun than her own life.",
        "She said later that it was like running away from home to join the circus.",
      ],
      photo: PHOTOS.dylan,
      venue: VENUES["thunder/new-haven"],
      side: "e",
    },
    {
      id: "niagara",
      title: "Niagara Falls, New York",
      date: "November 15, 1975",
      text: [
        "Two shows in one day, in the town with the waterfall. She came for one. She has now played three.",
        "A reporter was there for both. In the afternoon, he wrote, the musicians had just got out of bed, and they said good morning. By the evening all the men were wearing eye make-up, and Dylan had white triangles on his cheeks. Joni was the surprise guest, in a work shirt and a beret. The place went wild, and she sang them two new songs.",
      ],
      photo: MAP_PHOTOS.niagara,
      venue: VENUES["thunder/niagara"],
      side: "w",
    },
    {
      id: "boston",
      title: "Boston, and around it",
      date: "November 20–22, 1975",
      text: [
        "Three towns in three days: a theatre in Cambridge, two shows at the Music Hall in Boston, and a university gym in Waltham.",
        "When she came back to Boston in February, she told the audience that a new song had just been coming to her as she passed through. It was about a coyote.",
      ],
      venue: VENUES["thunder/boston"],
      side: "e",
    },
    {
      id: "augusta",
      title: "Augusta, Maine",
      date: "November 26, 1975",
      text: [
        "“Coyote” is sung in public for the first time. It has two verses, and she tells the crowd that it was written yesterday.",
        "It’s about Sam Shepard, who is on this tour to write a film, and who has a wife in California.",
      ],
      photo: { ...PHOTOS.shepard, position: "right 8%" },
      venue: VENUES["thunder/augusta"],
      songs: ["coyote"],
      side: "w",
    },
    {
      id: "bangor",
      title: "Bangor, Maine",
      date: "November 27, 1975",
      text: ["Today is Thanksgiving, when Americans go home to their families and eat too much. The tour plays a concert in Bangor."],
      venue: VENUES["thunder/bangor"],
      side: "e",
    },
    {
      id: "quebec",
      title: "Quebec City",
      date: "November 29, 1975",
      text: ["They cross into Canada. It’s Joni’s country, but not her part of it. She comes from the flat middle, more than two thousand kilometres to the west."],
      photo: MAP_PHOTOS.quebec,
      venue: VENUES["thunder/quebec"],
      side: "e",
    },
    {
      id: "toronto",
      title: "Toronto, Ontario",
      date: "December 1–2, 1975",
      text: [
        "The coyote gets a third verse on the first night, and some corrections on the second. She tells the audience that there’s one more verse to come.",
        "There is a film of her singing it on this tour at Gordon Lightfoot’s house, with Dylan next to her on guitar, in a fur hat.",
      ],
      photo: PHOTOS.coyote,
      venue: VENUES["thunder/toronto"],
      songs: ["coyote"],
      side: "n",
    },
    {
      id: "montreal",
      title: "Montreal, Quebec",
      date: "December 4, 1975",
      text: [
        "The fourth verse was written last night. She sings all of it, and something else has changed. In the second verse, “you” has turned into “he.”",
        "She isn’t talking to him any more. She’s talking to us.",
      ],
      photo: MAP_PHOTOS.montreal,
      venue: VENUES["thunder/montreal"],
      songs: ["coyote"],
      side: "n",
    },
    {
      id: "clinton",
      title: "Clinton, New Jersey",
      date: "December 7, 1975",
      text: [
        "The day before the big finish, the tour plays inside a prison. Rubin “Hurricane” Carter is locked up here. He’s a boxer, and Dylan has written a song to tell the world that he didn’t kill anybody.",
        "Joni sings one song, “Coyote.” In it she calls herself a prisoner, of the white lines on the road. Tonight she sings it to people who can’t go home afterwards.",
      ],
      photo: VENUE_PHOTOS.rubinCarter,
      venue: VENUES["thunder/clinton"],
      songs: ["coyote"],
      side: "w",
    },
    {
      id: "new-york",
      title: "New York City",
      date: "December 8, 1975",
      text: [
        "Madison Square Garden, and fourteen thousand people. The concert is for Rubin Carter, who is still in his cell in New Jersey. It’s called the Night of the Hurricane.",
        "Joni introduces “Coyote” as a new song that just kept growing along the bus routes of the tour. Then the circus is over, and everybody goes home.",
      ],
      venue: VENUES["thunder/new-york"],
      side: "e",
    },
  ],

  guerin: [
    {
      id: "minneapolis",
      title: "Minneapolis, Minnesota",
      date: "January 16, 1976",
      text: [
        "The first night, at the university. The band is the L.A. Express, five jazz musicians who also open the concert by themselves. The one at the drums is John Guerin.",
        "“Coyote” is in the show on this tour. She tells people that it came to her on the last one.",
      ],
      photo: PHOTOS.guerin,
      venue: VENUES["guerin/minneapolis"],
      side: "w",
    },
    {
      id: "lafayette",
      title: "West Lafayette, Indiana",
      date: "January 18, 1976",
      text: ["Neil Young turns up as a surprise. By the end of the year he’ll be on her record too, playing the harmonica on “Furry Sings the Blues.”"],
      venue: VENUES["guerin/lafayette"],
      side: "e",
    },
    {
      id: "austin",
      title: "Austin, Texas",
      date: "January 28, 1976",
      text: [
        "Now it’s Bob Dylan who turns up. She sings “Both Sides Now” by herself while he plays guitar and taps his foot.",
        "In the next song, “Girl from the North Country,” he waits until halfway before he opens his mouth. The crowd would have cheered for a cough.",
      ],
      venue: VENUES["guerin/austin"],
      side: "w",
    },
    {
      id: "memphis",
      title: "Memphis, Tennessee",
      date: "February 4–5, 1976",
      text: [
        "The day after the concert she goes to see Furry Lewis, an old bluesman who lives near Beale Street. She brings a bottle of whiskey and a carton of cigarettes.",
        "He plays for her, in bed. He also tells her that he doesn’t like her. She puts it in the song.",
      ],
      photo: { ...PHOTOS.furry, position: "center 15%" },
      venue: VENUES["guerin/memphis"],
      songs: ["furry"],
      side: "w",
    },
    {
      id: "durham",
      title: "Durham, North Carolina",
      date: "February 7, 1976",
      text: ["At Duke University she plays a new song called “Traveling.” It’s about leaving a man, and the man is in the band. In a few months it will have another name: “Hejira.”"],
      venue: VENUES["guerin/durham"],
      songs: ["hejira"],
      side: "e",
    },
    {
      id: "cincinnati",
      title: "Cincinnati, Ohio",
      date: "February 10, 1976",
      text: [
        "John Guerin explains to the local newspaper how he and Joni can work together. They never compete, he says. “Otherwise no two people could stand each other.”",
        "The article comes out on February 19. The tour has ten days left.",
      ],
      venue: VENUES["guerin/cincinnati"],
      side: "w",
    },
    {
      id: "boston",
      title: "Boston, Massachusetts",
      date: "February 19, 1976",
      text: ["The Music Hall again. In November she was here with Dylan, and “Coyote” was only an idea. Now it’s finished, and she sings it together with another new song, “Don Juan’s Reckless Daughter.” That one, she says, is the sequel."],
      venue: VENUES["guerin/boston"],
      side: "e",
    },
    {
      id: "college-park",
      title: "College Park, Maryland",
      date: "February 22, 1976",
      text: ["She’s ill. She leaves the stage before the end of the first song, and the concert is cancelled."],
      venue: VENUES["guerin/college-park"],
      side: "s",
    },
    {
      id: "new-haven",
      title: "New Haven, Connecticut",
      date: "February 23, 1976",
      text: ["The next day she’s singing again, in the same hall where she joined Dylan’s tour for one night. That was a little more than three months ago."],
      venue: VENUES["guerin/new-haven"],
      side: "e",
    },
    {
      id: "madison",
      title: "Madison, Wisconsin",
      date: "February 29, 1976",
      text: [
        "The last concert. She and Guerin have had a fight too big to travel with, and everything after this is called off. Outside there’s an ice storm.",
        "She buys a pair of men’s black skates and goes out on Lake Mendota in a fur cape. The wind gets into it and pushes her along like a sail. Joel Bernstein takes the pictures, and they end up in the record.",
      ],
      photo: PHOTOS.mendotaIce,
      venue: VENUES["guerin/madison"],
      songs: ["hejira"],
      side: "w",
    },
  ],

  solo: [
    {
      id: "los-angeles",
      title: "Los Angeles, California",
      date: "Spring 1976",
      text: [
        "The idea came up on the beach, at Neil Young’s house. One friend, an Australian, wanted to fetch his little girl from her grandmother in Maine. The other was a flight attendant, along for the ride.",
        "Maine is about five thousand kilometres away. Joni has a white Mercedes and no driving licence. She says yes.",
      ],
      photo: PHOTOS.gasStation,
      side: "s",
    },
    {
      id: "ontario",
      title: "Somewhere in Ontario",
      date: "Spring 1976",
      text: ["The car breaks down, more than once. They make a detour through Canada. That’s all that anybody has told us: not why, or through which towns. This dot is a guess."],
      side: "n",
    },
    {
      id: "damariscotta",
      title: "Damariscotta, Maine",
      date: "Just after Easter 1976",
      text: [
        "Easter was on April 18 that year. They stay at an inn with strict rules and a lot of old dolls, and for a short time Joni and the flight attendant are in love.",
        "What happened about the little girl has never been told. Joni leaves both men here and turns south, alone.",
      ],
      photo: MAP_PHOTOS.damariscotta,
      songs: ["strange-boy"],
      side: "n",
    },
    {
      id: "new-york",
      title: "New York City",
      date: "Spring 1976",
      text: [
        "She takes the ferry to a shop on Staten Island, and comes back with a mandocello and an old guitar. On the way she sees a wedding dress in a window. She sees a fortune teller, too.",
        "It becomes a long letter to Sharon Bell, a friend from when they were little girls.",
      ],
      photo: PHOTOS.statenFerry,
      songs: ["sharon"],
      side: "e",
    },
    {
      id: "savannah",
      title: "Tybee Island, near Savannah",
      date: "Spring 1976",
      text: ["The DeSoto Beach Motel is an old place by the sea where you can cook in your room. She fills it with vitamins and runs on the beach in the mornings. It takes her a couple of nights to write John Guerin a slow, funny, hopeful song."],
      photo: PHOTOS.tybee,
      songs: ["blue-motel"],
      side: "e",
    },
    {
      id: "florida",
      title: "Somewhere in Florida",
      date: "Spring 1976",
      text: [
        "She puts on a red wig and dark glasses, and tells people that her name is Charlene Latimer.",
        "The radio down here plays country music and hard rock, and most people wouldn’t know her anyway. She called it a relief.",
      ],
      photo: MAP_PHOTOS.florida,
      side: "e",
    },
    {
      id: "gulf",
      title: "Somewhere on the Gulf of Mexico",
      date: "Spring or summer 1976",
      text: [
        "A beach town. She never says which one. She meets some people with no plans and not much food, and ends up cooking for all of them. You can hear about it in “Refuge of the Roads.”",
        "Along this coast, she slept in lighthouses.",
      ],
      photo: PHOTOS.shrimpBoat,
      songs: ["refuge"],
      side: "s",
    },
    {
      id: "point-clear",
      title: "Point Clear, Alabama",
      date: "Spring or summer 1976",
      text: ["She walks into the Grand Hotel in the red wig and asks for a room. The barman wants a name. “Joan Black,” she says. He isn’t convinced. He has seen that mouth before."],
      photo: MAP_PHOTOS.pointClear,
      side: "n",
    },
    {
      id: "new-orleans",
      title: "New Orleans, Louisiana",
      date: "Spring or summer 1976",
      text: ["She wears her wigs here too. It’s one of the few cities in the country where that wouldn’t make anybody turn round."],
      photo: MAP_PHOTOS.newOrleans,
      side: "w",
    },
    {
      id: "fort-worth",
      title: "Fort Worth, Texas",
      date: "May 15–16, 1976",
      text: [
        "The only exact dates of the whole spring. Dylan’s tour is on the road again. On May 15 Joni sings with them at a state school for boys in Gatesville, and on May 16 at a concert here.",
        "We don’t know if she came in the Mercedes. But Texas is on the way home.",
      ],
      venue: VENUES["solo/fort-worth"],
      side: "w",
    },
    {
      id: "boulder",
      title: "Boulder, Colorado",
      date: "Spring 1976",
      text: [
        "She’s taken to see Chögyam Trungpa, a Buddhist teacher, and she has decided not to like him. They argue. She walks out, and for three days the voice in her head that says “I” is gone.",
        "She has told this in two ways. In one, it happens on the way home. In the other it’s just before Easter, when she was still driving east.",
      ],
      photo: PHOTOS.trungpa,
      songs: ["refuge"],
      side: "n",
    },
    {
      id: "arizona",
      title: "The desert, Arizona",
      date: "Spring or summer 1976",
      text: ["She looks up from the road. Six jets are leaving six white lines across the sky, like the strings of her guitar. They make her think of Amelia Earhart, who also travelled a long way by herself."],
      photo: DRAWINGS.amelia,
      songs: ["amelia"],
      side: "n",
    },
    {
      id: "home",
      title: "Los Angeles, again",
      date: "Summer 1976",
      text: [
        "She goes straight into the studio, and calls John Guerin to play the drums.",
        "One of the nine songs isn’t on any of these roads. “Black Crow” is about leaving her other house, on the coast of British Columbia: a ferry, a car, a seaplane, a taxi, a train.",
      ],
      photo: PHOTOS.horseshoeBay,
      songs: ["black-crow"],
      side: "s",
    },
  ],
};

const CHRONOLOGY = "https://www.jonimitchell.com/chronology/byyear.cfm?year=";
const OTTAWA = { name: "Doug Fischer, Ottawa Citizen, 2006", url: `${LIBRARY}1459` };

export const SOURCES: Record<JourneySlug, { name: string; url: string }[]> = {
  thunder: [
    { name: "Chronology of appearances, 1975", url: `${CHRONOLOGY}1975` },
    { name: "Les Irvin, “The evolution of Coyote”", url: `${LIBRARY}4594` },
    { name: "Wally Breese, biography, 1976–1977", url: `${LIBRARY}2035` },
    { name: "Review of the two shows in Niagara Falls, November 17, 1975", url: "https://dalearchives.blogspot.com/2022/02/nov-17-1975-review-rolling-thunder-revue.html" },
    { name: "Report from the prison and the last concert, December 1975", url: "https://jonimitchell.com/library/view.cfm?id=4939" },
    { name: "Rolling Stone, on Joni at Gordon Lightfoot’s house", url: "https://www.rollingstone.com/music/music-features/joni-mitchell-coyote-bob-dylan-flashback-1165045/" },
    { name: "Wikipedia, “Rolling Thunder Revue”", url: "https://en.wikipedia.org/wiki/Rolling_Thunder_Revue" },
  ],
  guerin: [
    { name: "Chronology of appearances, 1976", url: `${CHRONOLOGY}1976` },
    { name: "Cincinnati Post, interview with Guerin, February 1976", url: `${LIBRARY}5251` },
    { name: "John Guerin Discography, on Joni and John", url: `${LIBRARY}3000` },
    { name: "Wally Breese, biography, 1976–1977", url: `${LIBRARY}2035` },
    { name: "Rock Photo, “The making of the Hejira cover”", url: `${LIBRARY}565` },
  ],
  solo: [
    OTTAWA,
    { name: "Down East, on Joni in Damariscotta, 2018", url: `${LIBRARY}4186` },
    { name: "PopMatters, 2021", url: `${LIBRARY}5071` },
    { name: "Uncut, 2017", url: `${LIBRARY}4408` },
    { name: "New York Observer, on Mandolin Brothers", url: `${LIBRARY}1893` },
    { name: "Joni on Trungpa, several interviews", url: `${LIBRARY}2658` },
    { name: "Chronology of appearances, 1976", url: `${CHRONOLOGY}1976` },
  ],
};

/** What each journey left behind: where every song began, and why the list isn't a straight line */
export const JOURNEY_SONGS: Record<JourneySlug, { note: string; songs: { slug: string; stop: string; how: string }[] }> = {
  thunder: {
    note: "Twenty-five days and only one song, but it kept growing from town to town.",
    songs: [
      { slug: "coyote", stop: "augusta", how: "Two verses in Maine, a third in Toronto, the last one in Montreal." },
    ],
  },
  guerin: {
    note: "It isn’t a straight line. “Blue Motel Room” is about the drummer on this tour, but she wrote it months later, by herself, in Georgia.",
    songs: [
      { slug: "furry", stop: "memphis", how: "It began with a visit to an old man in his bedroom." },
      { slug: "hejira", stop: "durham", how: "She was already singing it here, under another name." },
    ],
  },
  solo: {
    note: "Most of the record comes from this drive, but not in the order of the record. “Black Crow” isn’t on the road at all: it’s about leaving her house in British Columbia.",
    songs: [
      { slug: "strange-boy", stop: "damariscotta", how: "The flight attendant with the skateboard." },
      { slug: "sharon", stop: "new-york", how: "A ferry, a mandolin and a wedding dress." },
      { slug: "blue-motel", stop: "savannah", how: "A letter to the drummer from a motel by the sea." },
      { slug: "refuge", stop: "gulf", how: "It starts with the teacher, and ends at a gas station." },
      { slug: "amelia", stop: "arizona", how: "Six white lines in the sky." },
      { slug: "black-crow", stop: "home", how: "The one from somewhere else." },
    ],
  },
};

/** The concerts without a stop of their own: the small dots */
export const PASSES: Record<string, { date: string; venue: string }> = {
  "thunder/rochester": { date: "November 17", venue: "War Memorial Coliseum, two shows" },
  "thunder/worcester": { date: "November 19", venue: "Memorial Auditorium" },
  "thunder/hartford": { date: "November 24", venue: "Civic Center Arena" },
  "guerin/st-louis": { date: "January 20", venue: "Kiel Auditorium" },
  "guerin/houston": { date: "January 22", venue: "Sam Houston Coliseum" },
  "guerin/san-antonio": { date: "January 23", venue: "Municipal Auditorium" },
  "guerin/norman": { date: "January 25", venue: "Lloyd Noble Center" },
  "guerin/dallas": { date: "January 26", venue: "Dallas Convention Center" },
  "guerin/baton-rouge": { date: "January 29", venue: "L.S.U. Assembly Center" },
  "guerin/charlotte": { date: "January 31", venue: "Charlotte Coliseum" },
  "guerin/tuscaloosa": { date: "February 1", venue: "Memorial Coliseum" },
  "guerin/athens": { date: "February 3", venue: "University of Georgia Coliseum" },
  "guerin/williamsburg": { date: "February 6", venue: "William & Mary Hall" },
  "guerin/lexington": { date: "February 9", venue: "Memorial Coliseum" },
  "guerin/oxford": { date: "February 12", venue: "Millett Assembly Hall" },
  "guerin/cleveland": { date: "February 13", venue: "Music Hall" },
  "guerin/pittsburgh": { date: "February 14", venue: "Civic Arena" },
  "guerin/philadelphia": { date: "February 16", venue: "The Spectrum" },
  "guerin/providence": { date: "February 18", venue: "Civic Center" },
  "guerin/uniondale": { date: "February 20", venue: "Nassau Coliseum" },
  "guerin/syracuse": { date: "February 24", venue: "War Memorial Coliseum" },
  "guerin/ann-arbor": { date: "February 26", venue: "Hill Auditorium" },
  "guerin/normal": { date: "February 27", venue: "Horton Field House" },
};

/** What each marker opens on the map of the nine songs */
export const SONG_PLACES: Record<string, {
  where: string;
  text: string;
  /** It tells the song, with something in it from the place. Photos of the places are for the journeys. */
  drawing: Drawing;
  /** Where the title goes, if not under the marker */
  side?: "n" | "e" | "w";
}> = {
  coyote: {
    where: "The road to Baljennie, Saskatchewan",
    text: "She wrote it on a bus in New England, about a man on the same tour. But the only place it names is this one, near the town where she grew up, where she once looked a real coyote in the face.",
    drawing: DRAWINGS.coyote,
  },
  amelia: {
    where: "Somewhere in the desert, Arizona",
    text: "Driving home alone, she looked up and saw six jets leaving six white lines in the sky. She started talking to Amelia Earhart, a pilot who had been missing for thirty-nine years.",
    drawing: DRAWINGS.amelia,
  },
  furry: {
    where: "Beale Street, Memphis, Tennessee",
    text: "The day after a concert she went to visit an old bluesman, with whiskey and cigarettes. The street where he used to play was boarded up. He told her that he didn’t like her.",
    drawing: DRAWINGS.furry,
    side: "w",
  },
  "strange-boy": {
    where: "Damariscotta, Maine",
    text: "She drove here from California with two friends, and fell in love with one of them for a short time. He was over thirty, and he had a yellow skateboard.",
    drawing: DRAWINGS.strangeBoy,
    side: "n",
  },
  hejira: {
    where: "Lake Mendota, Madison, Wisconsin",
    text: "Her tour ended here in an ice storm, and so did her engagement. She put on black skates and went out on the lake. She had already written the song about leaving.",
    drawing: DRAWINGS.hejira,
  },
  sharon: {
    where: "Staten Island, New York",
    text: "She took the ferry to buy an old instrument, and saw a wedding dress in a shop window. That night she wrote to a friend from childhood, for more than eight minutes.",
    drawing: DRAWINGS.sharon,
    side: "e",
  },
  "black-crow": {
    where: "The Sunshine Coast, British Columbia",
    text: "Joni had a stone house here, a good place to hide. To leave it she needed a ferry, a car, a seaplane, a taxi and a train. One day she watched a crow dive for something shiny.",
    drawing: DRAWINGS.blackCrow,
  },
  "blue-motel": {
    where: "Tybee Island, near Savannah, Georgia",
    text: "She stopped at an old motel by the sea to get healthy. In the evenings she wrote a slow song to the drummer she had left, to ask if he still loved her.",
    drawing: DRAWINGS.blueMotel,
  },
  refuge: {
    where: "A gas station, Gulf of Mexico",
    text: "The song starts in Colorado with a Buddhist teacher and ends at a gas station, in front of a photo of the Earth. She never says where it was. We put it on the Gulf, where she had been cooking for some strangers.",
    drawing: DRAWINGS.refuge,
  },
};
