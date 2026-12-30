import type { EncounterPhoto } from "./encounters";
import type { Photo } from "./photos";

const COMMONS = "https://commons.wikimedia.org/wiki/File:";
const LIBRARY = "https://jonimitchell.com/library/view.cfm?id=";

/** The free pictures live in public/photos/gallery, at 1200 px on the long side or less */
const print = (file: string, width: number, height: number, rest: Omit<Photo, "src" | "width" | "height">): Photo => ({
  src: `/photos/gallery/${file}.webp`, width, height, ...rest,
});

const joni = (file: string) => `/photos/${encodeURIComponent(file)}`;

/** The gallery at the end of each song. Look at a picture before you write its caption. */
export const GALLERIES: Record<string, Photo[]> = {
  coyote: [
    print("hitchhiker-tripper", 791, 1200, {
      alt: "A barefoot young man with long hair and patched jeans stands on dry ground, holding a black puppy under one arm",
      caption: "A hitchhiker and his dog, Tripper, on Route 66 in May 1972. At the end of every verse Joni calls herself the same thing: somebody at the side of the road who has asked for a ride.",
      credit: "Charles O’Rear, U.S. National Archives. Public domain",
      creditUrl: `${COMMONS}HITCHHIKER_WITH_HIS_DOG,_%22TRIPPER%22,_ON_U.S._66._U.S._66_CROSSES_THE_COLORADO_RIVER_AT_TOPOCK_-_NARA_-_549112.jpg`,
    }),
    print("augusta-civic-center", 1200, 800, {
      alt: "A plain brick building with a grey metal front and the words Augusta Civic Center",
      caption: "The Civic Center in Augusta, Maine. It isn’t much to look at. On November 26, 1975, it was the first place where anybody heard this song. It had two verses, and she had written it the day before.",
      credit: "John Brandt. CC BY 2.0",
      creditUrl: `${COMMONS}Augusta_Civic_Center_(2950187123).jpg`,
    }),
    print("northern-harrier", 1200, 1200, {
      alt: "A brown and white hawk seen from the side, with its striped wings open against a blue sky",
      caption: "The song only says “a hawk.” This one is a northern harrier. It hunts flying very low over the grass, and that is how a hawk and a coyote end up in the same verse.",
      credit: "Frank Schulenburg. CC BY-SA 4.0",
      creditUrl: `${COMMONS}Female_northern_harrier_in_flight_at_Llano_Seco-1311.jpg`,
    }),
  ],
  amelia: [
    print("contrail-searchlight", 796, 1200, {
      alt: "A single thin white line crosses a dark sky above a hill, with the last light of the sun behind it",
      caption: "One plane, one line, over the desert at Searchlight, Nevada, in May 1972. Joni saw six of them, side by side.",
      credit: "Charles O’Rear, U.S. National Archives. Public domain",
      creditUrl: `${COMMONS}CONTRAIL_AT_DUSK._SEARCHLIGHT,_NEVADA._(FROM_THE_DOCUMERICA-1_EXHIBITION._FOR_OTHER_IMAGES_IN_THIS_ASSIGNMENT,_SEE..._-_NARA_-_553067.jpg`,
    }),
    print("red-vega", 1200, 800, {
      alt: "A small bright red plane with one propeller, lit up in a dark museum hall",
      caption: "The real one. Amelia Earhart flew this Lockheed Vega across the Atlantic, alone, in May 1932. It lives in a museum in Washington now, and it is every bit as red as they say.",
      credit: "Eric Long, National Air and Space Museum. CC0",
      creditUrl: `${COMMONS}NASM-A19670093000-NASM2018-10361-000001.jpg`,
    }),
    print("victor-feldman", 613, 493, {
      alt: "Victor Feldman, in a dark cap and a white shirt, stands behind a row of tall drums on a stage",
      caption: "Victor Feldman in San Francisco, April 1976. The vibraphone on this song is his. That night he was in charge of the congas.",
      credit: "Antarctic96. CC BY-SA 3.0",
      creditUrl: `${COMMONS}Victor_Feldman_1976.jpg`,
    }),
  ],
  furry: [
    print("beale-street-2014", 1200, 800, {
      alt: "Beale Street at dusk, full of neon signs, with people walking down the middle of the road",
      caption: "Beale Street in June 2014, rebuilt and lit up. Joni saw it with wood over the windows. People still come to look, which is more or less what the song said.",
      credit: "Rick Dikeman. CC0",
      creditUrl: `${COMMONS}Looking_East_on_Beale_Street,_Memphis,_Tennessee,_June_2014.jpg`,
    }),
    print("neil-young-1976", 328, 494, {
      alt: "Neil Young in a denim shirt, singing into a microphone he holds with one hand",
      caption: "Neil Young in Austin, Texas, in November 1976. The harmonica on this song is his.",
      credit: "© 1976 Mark Estabrook. Free to use with his name",
      creditUrl: `${COMMONS}Neil_Young_in_Austin,_1976.jpg`,
    }),
    print("furry-lewis-marker", 1200, 675, {
      alt: "A blue metal sign headed Furry Lewis, beside a path and a small car park in a quiet town",
      caption: "Greenwood, Mississippi, where he was born. The blue sign has his name at the top and his life underneath. There is even a place to park.",
      credit: "Chillin662. CC BY-SA 4.0",
      creditUrl: `${COMMONS}FurryLewisBluesTrailMarker.jpg`,
    }),
  ],
  "strange-boy": [
    print("skatepark-carson", 1200, 942, {
      alt: "Boys in yellow helmets ride skateboards down smooth white concrete slopes",
      caption: "Carson, near Los Angeles, in March 1978. By then the town had built its skateboarders a park of their own. The boy in the song was a few years early, and a few years too old.",
      credit: "Tequask. CC BY-SA 4.0",
      creditUrl: `${COMMONS}Skateboarder_At_Carson,_California-4_1978.jpg`,
    }),
    print("newcastle-maine", 1200, 800, {
      alt: "A small town from the air: a red brick church with a white tower, white wooden houses and a great many trees",
      caption: "Newcastle, Maine, fifty years later. The inn with the rules, the dolls and the piano in the cellar was in this town.",
      credit: "Quintin Soloviev. CC BY 4.0",
      creditUrl: `${COMMONS}Newcastle,_Maine.jpg`,
    }),
    print("pemaquid-postcard", 1200, 757, {
      alt: "An old colour postcard of waves breaking on long brown rocks, with a white lighthouse on top",
      caption: "The end of the road, on an old postcard: the lighthouse at Pemaquid Point, on the same piece of coast. We don’t know if the three of them went to see it. It’s hard to imagine what else you would do there in April.",
      credit: "Tichnor Brothers, Boston Public Library. Public domain",
      creditUrl: `${COMMONS}Pemaquid_Light,_Pemaquid_Point,_Maine_(66110).jpg`,
    }),
    print("larry-carlton", 1200, 802, {
      alt: "Larry Carlton looks down at the acoustic guitar he is playing, in pink stage light",
      caption: "Larry Carlton, whose electric guitar slides in and out of this song. This is eleven years later, with an acoustic one.",
      credit: "Kenneth C. Zirkel. CC BY-SA 4.0",
      creditUrl: `${COMMONS}Larry_Carlton_in_1987_color.jpg`,
    }),
  ],
  hejira: [
    print("lake-mendota-sunset", 1200, 800, {
      alt: "A person stands alone at the end of a long wooden pier on a flat lake, under an orange sky",
      caption: "Lake Mendota with the ice gone, one September evening. In February 1976 you could have walked to where that person is standing. Joni skated.",
      credit: "MrCarbohydrate. CC BY-SA 4.0",
      creditUrl: `${COMMONS}Lake_Mendota_at_sunset.jpg`,
    }),
    print("toller-cranston", 754, 995, {
      alt: "Toller Cranston leans forward in a black jacket covered with shining stones, open at the chest",
      caption: "Toller Cranston in 1977, dressed for his own ice show on Broadway. He was a figure skater from Canada, and he is on the cover of this record too.",
      credit: "Unknown press photographer. Public domain",
      creditUrl: `${COMMONS}Toller_Cranston_1977.jpg`,
    }),
    print("cameron-indoor", 1200, 900, {
      alt: "An empty basketball hall with a yellow wooden floor and blue lines",
      caption: "The basketball hall at Duke University, empty, in 2006. This is where she sang the song on February 7, 1976, when it was still called “Traveling.” About nine thousand people were there, and a good many of them were shouting for the old ones.",
      credit: "Greenstrat. Public domain",
      creditUrl: `${COMMONS}Cameron_Indoor_Stadium_interior.jpg`,
    }),
  ],
  sharon: [
    print("ferry-couple", 1200, 806, {
      alt: "A couple with their backs to us lean on the rail of a ferry and look at the towers of Manhattan",
      caption: "Two people on the Staten Island Ferry, May 1973, with Manhattan getting smaller behind them. This is the trip Joni made, on her way to look at a mandolin.",
      credit: "Wil Blanche, U.S. National Archives. Public domain",
      creditUrl: `${COMMONS}On_the_Staten_Island_Ferry_(28807597614).jpg`,
    }),
    print("ferry-children", 1200, 795, {
      alt: "Six children in bright clothes and checked trousers play with their arms spread on the deck of a ferry",
      caption: "A school trip on the same ferry, in June 1973. There is probably a Joni in there, and a Sharon.",
      credit: "Arthur Tress, U.S. National Archives. Public domain",
      creditUrl: `${COMMONS}SCHOOL_EXCURSION_ON_THE_STATEN_ISLAND_FERRY,_CROSSING_UPPER_NEW_YORK_BAY_-_NARA_-_547830.jpg`,
    }),
    print("ferry-newspaper", 1200, 790, {
      alt: "Inside a ferry in low sunlight, a woman in a green coat sits on a wooden bench with a newspaper on her knees",
      caption: "Inside, where the people who live there sit. She has seen the Statue of Liberty before.",
      credit: "Wil Blanche, U.S. National Archives. Public domain",
      creditUrl: `${COMMONS}INTERLUDE_FOR_RELAXATION_ON_THE_STATEN_ISLAND_FERRY_-_NARA_-_549897.jpg`,
    }),
    print("gibson-mandolins", 1200, 900, {
      alt: "Nine old mandolins and guitars of different sizes, red and black, standing together in a museum case",
      caption: "Old Gibsons, from the small mandolins to the giant at the back. The round black one on the right is a mandocello from 1914. Joni’s was a year younger.",
      credit: "Larry Jacobsen. CC BY 2.0",
      creditUrl: `${COMMONS}Gibson_Mandolin_Family,_National_Music_Museum,_Vermillion,_South_Dakota.jpg`,
    }),
  ],
  "black-crow": [
    {
      src: joni("Joni black crow skiing no look.jpg"), width: 900, height: 629,
      alt: "Joni Mitchell skates across a frozen lake in a long black skirt, her black cape spread like wings",
      caption: "Joni on Lake Mendota, in Wisconsin, in the winter of 1976. The skates were a man’s, the cape was fur, and the wind did a lot of the work. You can see why the crow looked familiar.",
      credit: "Joel Bernstein. All rights reserved",
      creditUrl: `${LIBRARY}4372`,
    },
    print("seaplane-ganges", 1200, 668, {
      alt: "Three people unload a small white seaplane beside a wooden dock, in front of a dark forest",
      caption: "A plane with floats at Ganges, on one of the islands off British Columbia. On this coast it does the work of a bus.",
      credit: "D. Gordon E. Robertson. CC BY-SA 3.0",
      creditUrl: `${COMMONS}Seair_Seaplanes.jpg`,
    }),
    print("crow-sunrise", 1200, 675, {
      alt: "A black crow in a clear blue sky, its wings open and the light coming through the feathers of one of them",
      caption: "An American crow just after sunrise. Look at the end of the wing, where the feathers come apart. That is what she means by ragged.",
      credit: "Russ. CC BY 2.0",
      creditUrl: `${COMMONS}American_crow_in_flight_at_sunrise_(23537872215).jpg`,
    }),
  ],
  "blue-motel": [
    print("ford-brezhnev", 1200, 764, {
      alt: "Kissinger, Brezhnev, Ford and Gromyko, in dark suits, stand on the steps of a building",
      caption: "America and Russia, on July 30, 1975, in Helsinki: Henry Kissinger, Leonid Brezhnev, Gerald Ford and Andrei Gromyko. When she proposes peace talks to her drummer, this is the kind of picture she’s borrowing.",
      credit: "David Hume Kennerly, Gerald R. Ford Library. Public domain",
      creditUrl: `${COMMONS}Henry_Kissinger,_Leonid_Brezhnev,_President_Gerald_Ford,_and_Andrei_Gromyko.jpg`,
    }),
    print("tybee-1956", 604, 461, {
      alt: "An old black and white print of a beach and a promenade full of people and cars, dated June 1956",
      caption: "The beach on Tybee Island in June 1956, from a family album. The man who took it has died. A friend put it online so that people would remember.",
      credit: "Morglademover. CC BY-SA 3.0",
      creditUrl: `${COMMONS}Tybee_Georgia_-1956.jpg`,
    }),
    print("mark-15-bomb", 1200, 917, {
      alt: "A long fat metal bomb on a trolley with four small wheels, in front of a closed metal door",
      caption: "A Mark 15 hydrogen bomb. One like this has been lying in the mud off Tybee Island since 1958. She was running on the beach in front of it.",
      credit: "US Atomic Energy Commission. Public domain",
      creditUrl: `${COMMONS}Mk15.jpg`,
    }),
    print("joni-1974", 832, 948, {
      alt: "Joni Mitchell on a dark stage in a long pale dress, playing an acoustic guitar",
      caption: "Joni in Anaheim, California, on March 5, 1974, on tour with the L.A. Express. The band’s drummer was John Guerin. He’s back there in the dark somewhere.",
      credit: "Matt Gibbons. CC BY 2.0",
      creditUrl: `${COMMONS}Joni_Mitchell_in_1974.jpg`,
    }),
  ],
  refuge: [
    print("hitchhiker-boulder", 1200, 792, {
      alt: "A man in a hat sits by a mountain road beside his dog, holding up a cardboard sign",
      caption: "April 1972, by a road in the mountains of Colorado. The sign says Boulder, the town where Trungpa opened his school. The dog doesn’t seem worried.",
      credit: "Bruce McAllister, U.S. National Archives. Public domain",
      creditUrl: `${COMMONS}HITCHHIKER_WAITS_FOR_RIDE_FROM_BLACK_HAWK_TO_BOULDER_-_NARA_-_544807.jpg`,
    }),
    print("painted-bus", 798, 1200, {
      alt: "A family with three children and a big shaggy dog sit on the step of an old green bus",
      caption: "A family at home in Rifle, Colorado, in October 1972. Home is the bus. Joni wasn’t the only one who had thought of it.",
      credit: "David Hiser, U.S. National Archives. Public domain",
      creditUrl: `${COMMONS}THE_PAINTED_BUS_IS_HOME_-_NARA_-_552615.jpg`,
    }),
    print("shrimp-boats-1972", 1200, 795, {
      alt: "Two white fishing boats, the Maroni Belle and the Red Witch, tied up side by side",
      caption: "Shrimp boats in Florida, May 1972, back from work. The one on the right is called the Red Witch.",
      credit: "Flip Schulke, U.S. National Archives. Public domain",
      creditUrl: `${COMMONS}SHRIMP_BOATS_LIE_AT_ANCHOR_AT_THE_COMMERCIAL_FISHING_DOCK_-_NARA_-_548535.jpg`,
    }),
    print("island-in-the-sky", 786, 1200, {
      alt: "A dirt road turns again and again down the side of a deep red canyon",
      caption: "A road in Canyonlands, Utah, in May 1972. As far as we know she never drove this one. But look at it.",
      credit: "David Hiser, U.S. National Archives. Public domain",
      creditUrl: `${COMMONS}ROAD_FOLLOWS_THE_TWISTS_AND_TURNS_OF_ISLAND_IN_THE_SKY,_A_MESA_IN_THE_NORTHERN_SECTION_OF_THE_CANYONLANDS_-_NARA_-_545760.jpg`,
    }),
    print("earthrise", 1200, 1200, {
      alt: "The Earth, half in shadow, small and blue above the grey edge of the Moon",
      caption: "The Earth from the Moon, on Christmas Eve, 1968. Three men had gone all that way to look at the Moon, and this is the picture everybody remembers. You can’t see a road, or a car, or yourself.",
      credit: "Bill Anders, NASA. Public domain",
      creditUrl: `${COMMONS}NASA-Apollo8-Dec24-Earthrise.jpg`,
    }),
  ],
};

/**
 * The photographs of Joni are copyrighted, and shown large and blurred behind the words of a song.
 * `photographer` stays null until a source names one.
 */
export interface JoniPhoto {
  file: string;
  alt: string;
  photographer: string | null;
  /** Page that shows who took it */
  proof?: string;
  background?: { song: string; position: string };
}

const SEEFF_SESSION = "https://www.modernrocksgallery.com/shop/p/joni-mitchell-hejira-seeff";

export const JONI_PHOTOS: JoniPhoto[] = [
  {
    file: "Joni black crow skiing no look.jpg", photographer: "Joel Bernstein", proof: `${LIBRARY}4372`,
    alt: "Joni skating with her arms spread", background: { song: "coyote", position: "10% center" },
  },
  {
    file: "Joni smiling pretty, session with sky on her lap.jpg", photographer: null,
    alt: "Joni smiling in a black beret, with a pair of ice skates", background: { song: "amelia", position: "center" },
  },
  {
    file: "joni smoking.webp", photographer: null,
    alt: "Joni in a black beret, smoking", background: { song: "furry", position: "center" },
  },
  {
    file: "another skiing, very white joni.jfif", photographer: "Joel Bernstein", proof: `${LIBRARY}4372`,
    alt: "Joni skating on a white lake", background: { song: "strange-boy", position: "60% center" },
  },
  {
    file: "Hejira winter ice black crow smiling.jfif", photographer: "Joel Bernstein", proof: `${LIBRARY}4372`,
    alt: "Joni smiling on the ice in her cape", background: { song: "hejira", position: "35% center" },
  },
  {
    file: "Joni unedited album art.jpg", photographer: "Norman Seeff", proof: SEEFF_SESSION,
    alt: "Joni in a black beret and a fur cape, holding a cigarette", background: { song: "sharon", position: "40% center" },
  },
  {
    file: "Joni french model, black crow sitting down.webp", photographer: null,
    alt: "Joni in a feathered cap, wrapped in a fur cape", background: { song: "black-crow", position: "center 30%" },
  },
  {
    file: "Hejira_good_definition_albumart.jpg",
    photographer: "The cover of Hejira, by Joni Mitchell, with photographs by Norman Seeff and Joel Bernstein",
    proof: "https://jonimitchell.com/music/album.cfm?id=10",
    alt: "The cover of Hejira", background: { song: "blue-motel", position: "15% center" },
  },
  {
    file: "Very edited photo, hand man, black crow.webp", photographer: null,
    alt: "Joni in a feathered cap, behind a man’s raised hand", background: { song: "refuge", position: "center" },
  },
];

/** The two halves of components/encounter/GhostStreet.tsx, for the credits page */
export const GHOST_STREET_PHOTOS: EncounterPhoto[] = [
  {
    src: "/photos/furry/beale-empty.webp", width: 1200, height: 800,
    alt: "Beale Street with boarded-up buildings on both sides and nobody on the pavement",
    caption: "Beale Street, empty, before the rebuilding.",
    credit: "Historic American Buildings Survey, Library of Congress. Public domain",
    creditUrl: `${COMMONS}FROM_FOURTH_STREET,_LOOKING_WEST_-_Beale_Street_Historic_District,_Memphis,_Shelby_County,_TN_HABS_TENN,79-MEMPH,6-2.tif`,
  },
  {
    src: "/photos/furry/beale-1939.webp", width: 1200, height: 800,
    alt: "Men and women in hats and coats gather under the lamp of a cinema entrance",
    caption: "Outside a picture house on Beale Street, in October 1939.",
    credit: "Marion Post Wolcott, Library of Congress. Public domain",
    creditUrl: `${COMMONS}Entrance_to_a_movie_house,_Beale_Street,_Memphis,_Tennessee,..._(3110574828).jpg`,
  },
];

/** What the texts of a song are based on, when it isn’t listed under the person of that song */
export const EXTRA_SOURCES: Record<string, { name: string; url: string }[]> = {
  "strange-boy": [
    { name: "Doug Fischer, Ottawa Citizen, 2006", url: `${LIBRARY}1459` },
    { name: "Brian Kevin, “Damariscotta Becomes Joni Mitchell’s Mecca,” Down East, 2018", url: `${LIBRARY}4186` },
  ],
  hejira: [
    { name: "jonimitchell.com, the concerts of early 1976", url: "https://www.jonimitchell.com/chronology/tour.cfm?id=5" },
    { name: "The Daily Tar Heel, on the concert at Duke, February 12, 1976", url: "https://newspapers.digitalnc.org/lccn/sn92073228/1976-02-12/ed-1/seq-4/" },
  ],
  "blue-motel": [
    { name: "Wikipedia, “1958 Tybee Island mid-air collision”", url: "https://en.wikipedia.org/wiki/1958_Tybee_Island_mid-air_collision" },
  ],
};
