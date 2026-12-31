/**
 * Encounters: the people Joni met, or talked to, on each song.
 * One entry per song slug, rendered by components/encounter/Encounter.tsx.
 */

import { SOLO_ENCOUNTERS } from "./encounters-solo";

export interface EncounterPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  credit: string;
  creditUrl: string;
}

export interface EncounterChapter {
  id: string;
  date: string;
  title: string;
  paragraphs: string[];
  photos: EncounterPhoto[];
}

export interface EncounterData {
  /** Short label for the page navigation */
  navLabel: string;
  name: string;
  role: string;
  years: string;
  lead: string;
  /** Shown beside the lyrics, as an invitation */
  portrait: Pick<EncounterPhoto, "src" | "width" | "height" | "alt">;
  chapters: EncounterChapter[];
  /** The interactive piece goes after this chapter, or after the last one if unset */
  interludeAfter?: string;
  closing: { title: string; paragraphs: string[] };
  sources: { name: string; url: string }[];
  /** In Spanish: says that the quotes are translated */
  translationNote?: string;
}

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export const ENCOUNTERS: Record<string, EncounterData> = {
  ...SOLO_ENCOUNTERS,
  amelia: {
    navLabel: "The Pilot",
    name: "Amelia Earhart",
    role: "Pilot",
    years: "1897 – 1937",
    lead: "Joni calls her by her first name, the way you talk to someone in the passenger seat. This is who she was talking to.",
    portrait: {
      src: "/photos/amelia/first-plane.webp",
      width: 773,
      height: 1227,
      alt: "Amelia Earhart, young, in helmet and goggles, in the cockpit of a biplane",
    },
    chapters: [
      {
        id: "scrapbook",
        date: "1897 – 1921",
        title: "The girl in brown",
        paragraphs: [
          "She was born in Atchison, Kansas. At ten she saw her first aeroplane, at the Iowa State Fair, and asked to go back to the merry-go-round. What she kept was a {scrapbook|scrapbook} of newspaper clippings about women who had got into jobs that belonged to men. A school yearbook gave her a single line: “{the girl in brown who walks alone}.”",
          "Then, in the last days of 1920, ten minutes in the air over Los Angeles, at ten dollars, settled it. She took lessons from another woman, Neta Snook, and covered them by working as a photographer, a truck driver and a {stenographer|stenographer}. To reach the airfield she rode a bus and walked the last four miles. Six months later she owned a second-hand yellow {biplane|biplane}. She named it the Canary.",
        ],
        photos: [
          {
            src: "/photos/amelia/first-plane.webp",
            width: 773,
            height: 1227,
            alt: "A young Amelia Earhart in helmet and goggles looks down from the cockpit of a biplane",
            caption: "In her first training plane. She printed this picture in her own book, in 1928.",
            credit: "From 20 Hrs. 40 Min. Public domain",
            creditUrl: `${COMMONS}Amelia_Earhart_in_her_first_training_plane,_1920.jpg`,
          },
        ],
      },
      {
        id: "baggage",
        date: "June 1928",
        title: "A sack of potatoes",
        paragraphs: [
          "She was working at Denison House, a {settlement house|settlement-house} in Boston, when a stranger telephoned and asked how she would like to be the first woman to cross the Atlantic by air. The sponsor wanted a woman aboard. She was given the title of commander, and {she never touched the controls}: they ran into fog and cloud early on, and she had not been trained to {fly on instruments|instruments}.",
          "After nearly twenty-one hours the Friendship came down off Burry Port, in Wales. The crowd wanted her, not the two men who had done the work, and she would not play along. “{I was just baggage}, like a sack of potatoes,” she said. Maybe some day, she added, she would try it alone.",
        ],
        photos: [
          {
            src: "/photos/amelia/friendship-model.webp",
            width: 540,
            height: 773,
            alt: "Amelia Earhart smiling, holding flowers and a model of the seaplane Friendship",
            caption: "1928. The model of the Friendship was a present from a Boston schoolboy.",
            credit: "From 20 Hrs. 40 Min. Public domain",
            creditUrl: `${COMMONS}Amelia_Earhart_with_a_model_of_the_Friendship,_presented_by_a_Boston_scholboy.jpg`,
          },
          {
            src: "/photos/amelia/on-the-piano.webp",
            width: 1200,
            height: 960,
            alt: "Amelia Earhart standing on top of a grand piano above a packed hall of people raising their hands",
            caption: "July 20, 1928, a month after the crossing. She is standing on the piano.",
            credit: "Underwood & Underwood, National Portrait Gallery. CC0",
            creditUrl:
              "https://npg.si.edu/object/npg_NPG.2011.77.2",
          },
        ],
      },
      {
        id: "dual-control",
        date: "February 1931",
        title: "Dual control",
        paragraphs: [
          "George Putnam, the publisher who had helped choose her for the Friendship, proposed six times before she said yes. On the day of the wedding she handed him a letter. She would not hold him to any medieval code of faithfulness, and she would not be held to one. She might need somewhere to go and be by herself now and then, because she could not promise to put up with even {an attractive cage}.",
          "She kept her own name, and described the marriage as a partnership with {dual control|dual-control}. Forty-five years later, in the sixth verse, Joni is arguing with the same clause.",
        ],
        photos: [
          {
            src: "/photos/amelia/putnam.webp",
            width: 1000,
            height: 1228,
            alt: "Amelia Earhart reading in an armchair while George Putnam leans over her shoulder",
            caption: "With George Putnam in 1931, the year they married.",
            credit: "International News Photos. Public domain",
            creditUrl: `${COMMONS}Amelia_Earhart_and_husband_George_Putnam_1931.jpg`,
          },
        ],
      },
      {
        id: "from-america",
        date: "May 1932",
        title: "“From America”",
        paragraphs: [
          "She tried it alone. On May 20, 1932, she left Harbour Grace, Newfoundland, in a red {Lockheed Vega|vega}, the little plane that marks this song on the map. She flew for almost fifteen hours, through ice, north wind and mechanical trouble, and she was aiming for Paris.",
          "She came down in a pasture outside Derry, in Northern Ireland. A farmhand asked whether she had flown far. “{From America},” she said. No woman had ever crossed the Atlantic alone in an aeroplane before.",
        ],
        photos: [
          {
            src: "/photos/amelia/derry.webp",
            width: 580,
            height: 425,
            alt: "Amelia Earhart in flying clothes beside her Lockheed Vega while a photographer takes her picture",
            caption: "Near Derry, May 21, 1932, with the Vega behind her.",
            credit: "National Library of Ireland. No known copyright restrictions",
            creditUrl: `${COMMONS}Amelia_Earhart_at_Derry.jpg`,
          },
        ],
      },
      {
        id: "electra",
        date: "1935 – 1937",
        title: "One flight left",
        paragraphs: [
          "In 1935 she flew alone from Honolulu to Oakland, from Los Angeles to Mexico City, and from Mexico City to Newark. Nobody, man or woman, had done any of the three. What she wanted now was the whole globe, as close to the equator as she could manage: 29,000 miles. Purdue University set up a fund that paid for a twin-engined Lockheed Electra, and she called it {her flying laboratory}.",
          "The first attempt, heading west in March 1937, ended with the Electra on its belly on a runway in Hawaii. While it was being repaired she turned the route around. The crew was now two: Earhart, and a navigator named {Fred Noonan|noonan} who had charted Pan Am’s routes across the Pacific. {The one skilled radio operator had left the crew}.",
        ],
        photos: [
          {
            src: "/photos/amelia/electra.webp",
            width: 1200,
            height: 950,
            alt: "Amelia Earhart standing in front of her twin-engined Lockheed Electra, its registration NR16020 on the wing",
            caption: "With the Electra, NR16020.",
            credit: "Smithsonian Institution / NASA. Public domain",
            creditUrl: `${COMMONS}Amelia_Earhart_-_GPN-2002-000211_(restored).jpg`,
          },
        ],
      },
    ],
    closing: {
      title: "What Joni was asking her",
      paragraphs: [
        "{The Itasca|itasca} began to search about an hour after the last message. The Navy joined in. They looked until July 19, and it was the most expensive search the United States had ever made. They found nothing: {no plane, no Noonan, no Earhart}. People were still going out to look in 2024.",
        "The song isn’t curious about any of that. Thirty-nine years on, a woman alone in a car looks up at six planes and starts talking to a pilot who can’t answer. She doesn’t ask what happened. She asks {what it costs to be the one who leaves}, whether a person can live at that height and still love somebody on the ground, and each time she gets close to an answer she takes it back.",
      ],
    },
    sources: [
      { name: "Wikipedia, “Amelia Earhart”", url: "https://en.wikipedia.org/wiki/Amelia_Earhart" },
      { name: "Smithsonian, Pioneers of Flight", url: "https://pioneersofflight.si.edu/node/646" },
      { name: "Doug Fischer, Ottawa Citizen, 2006", url: "https://jonimitchell.com/library/view.cfm?id=1459" },
    ],
  },
  furry: {
    navLabel: "The Bluesman",
    name: "Furry Lewis",
    role: "Bluesman, street sweeper",
    years: "1893 – 1981",
    lead: "She put his name in the title and her visit in the verses. He heard the record, and he was furious. Both of them had a point.",
    portrait: {
      src: "/photos/furry/furry-1970.webp",
      width: 1200,
      height: 877,
      alt: "Furry Lewis in glasses and a dark suit, bent over his guitar beside a microphone",
    },
    interludeAfter: "visit",
    chapters: [
      {
        id: "cigar-box",
        date: "1893 – 1916",
        title: "A cigar box and screen wire",
        paragraphs: [
          "Walter Lewis was born in Greenwood, Mississippi, in 1893, or perhaps in 1899: the records disagree. The family moved to Memphis when he was about seven, and it was the children he played with there who started calling him Furry. He made his first guitar from {a cigar box|cigar-box} and a length of two-by-four, with wire pulled out of a screen door for strings and bent nails to hold it tight.",
          "The first real one was {a Martin|martin}. W. C. Handy, the most famous musician in town, had a hand in giving it to him, and Furry was so proud he cried for a week. He kept it for twenty years. When a writer asked what had become of it, he said {it died}.",
        ],
        photos: [
          {
            src: "/photos/furry/handy-1941.webp",
            width: 900,
            height: 1247,
            alt: "W. C. Handy, an older man in a dark suit, holding a trumpet in front of a pale curtain",
            caption: "W. C. Handy in 1941. The song has him in bronze. Furry had known him alive.",
            credit: "Carl Van Vechten, Library of Congress. Public domain",
            creditUrl: `${COMMONS}W._C._Handy_(1941_Van_Vechten_portrait).jpg`,
          },
        ],
      },
      {
        id: "coupling",
        date: "1916 – 1928",
        title: "The price of a ticket",
        paragraphs: [
          "He travelled by {freight train|freight-train}. In 1916, on a downhill grade outside Du Quoin, Illinois, his foot caught in {a coupling|coupling} between two cars. He had a few hundred dollars in his pocket that day. He just hadn’t felt like paying for a seat. They took the leg off at a hospital in Carbondale, and what he remembered was the view from the window: an ice-cream factory.",
          "He went on playing, for {medicine shows|medicine-show} and on riverboats, at {fish fries|fish-fry} and house parties, with {a small metal cylinder|slide} on his little finger to make the strings slide. In 1927 the Vocalion label brought him to Chicago to record, and in 1928 Victor recorded him in Memphis. His “Kassie Jones” runs over both sides of a disc. It is about a railroad man who doesn’t survive the train.",
        ],
        photos: [
          {
            src: "/photos/furry/furry-1927.webp",
            width: 619,
            height: 652,
            alt: "Furry Lewis as a young man in a suit and tie, holding a guitar",
            caption: "Around 1927, the year of his first records.",
            credit: "Photographer unknown. Public domain",
            creditUrl: `${COMMONS}Furry_Lewis.jpg`,
          },
        ],
      },
      {
        id: "sweeper",
        date: "The 1920s – 1966",
        title: "Two in the morning",
        paragraphs: [
          "The records didn’t sell enough to live on, and then {the Depression|depression} came. For some forty years Furry Lewis worked for the city of Memphis, sweeping its streets.",
          "The writer Stanley Booth followed him through one of those days. Furry got up a little after two, strapped on his leg, drank his coffee with yesterday’s paper while his wife Versie slept, and walked out into the dark. His route took him along Beale Street. {He had played there when the street was full}. Now he pushed a broom down it before anyone was awake.",
        ],
        photos: [
          {
            src: "/photos/furry/fourth-street.webp",
            width: 1200,
            height: 831,
            alt: "A nearly empty street of low brick buildings, many of them boarded up, with two men sitting on the kerb",
            caption: "Beale at Fourth, photographed for a federal survey of historic buildings.",
            credit: "Historic American Buildings Survey, Library of Congress. Public domain",
            creditUrl: `${COMMONS}AREA_OF_FOURTH_STREET,_LOOKING_WEST_-_Beale_Street_Historic_District,_Memphis,_Shelby_County,_TN_HABS_TENN,79-MEMPH,6-3.tif`,
          },
        ],
      },
      {
        id: "found",
        date: "1959 – 1975",
        title: "Found, though he was never lost",
        paragraphs: [
          "In 1959 a researcher named Sam Charters came looking for the men on the old records and found one of them at home. There was a new album, then festivals, then a whole new public. He {opened for|opened} the Rolling Stones, twice. He sat on the Tonight Show. Burt Reynolds put him in a film.",
          "{None of it made him rich}. But by his eighties he had turned his bedroom into a theatre: he sat up in bed with the guitar, the bourbon within reach, a teddy bear, and a cigar box marked “Business.” People came from everywhere to sit at the foot of it, and he told them stories. They knew what to bring.",
        ],
        photos: [
          {
            src: "/photos/furry/furry-1970.webp",
            width: 1200,
            height: 877,
            alt: "Furry Lewis on stage in a dark suit and glasses, looking down at the neck of his guitar",
            caption: "At a blues festival in Beloit, Wisconsin, March 28, 1970.",
            credit: "Jeff Titon. CC BY-SA 4.0",
            creditUrl: `${COMMONS}Furry_Lewis_WDBF_1970_JT.jpg`,
          },
        ],
      },
      {
        id: "visit",
        date: "February 5, 1976",
        title: "Whiskey and Pall Malls",
        paragraphs: [
          "Joni had played Memphis the night before. She arrived with a bottle of Jack Daniel’s and a carton of cigarettes. He was in bed, and the artificial leg was standing in the corner. He played for her, and at some point he pointed at her and said {he didn’t like her}. Everybody laughed. She didn’t think it was a joke, and she put that in the song too.",
          "To get there she had seen what was left of Beale Street. The city had been knocking down the blocks around it for years, in the name of {renewal|renewal}. The law had declared it a {historic landmark|landmark} in 1966, and that hadn’t slowed the machines very much.",
        ],
        photos: [
          {
            src: "/photos/furry/rubble.webp",
            width: 1153,
            height: 819,
            alt: "A field of broken brick and timber, with the arched front of the Daisy theatre standing behind it",
            caption: "The Daisy, seen across what used to be a building.",
            credit: "Historic American Buildings Survey, Library of Congress. Public domain",
            creditUrl: `${COMMONS}DAISY_THEATER_AS_SEEN_FROM_ACROSS_RUBBLE_OF_DEMOLISHED_STRUCTURE_-_Beale_Street_Historic_District,_Memphis,_Shelby_County,_TN_HABS_TENN,79-MEMPH,6-4.tif`,
          },
        ],
      },
    ],
    closing: {
      title: "Whose name is it?",
      paragraphs: [
        "A year later a reporter from Rolling Stone sat at the foot of the same bed. Furry had heard the record. He had treated her well, he said, and told her about the old days because she’d said it was only for herself. Anybody could sing about Beale Street, because the street belongs to everybody. But {the name Furry belonged to him}, and she had used it and given him nothing. Her manager answered that the song never mentions his last name.",
        "What makes it hard to take sides is that {the song already knows}. She calls herself rich. She leaves her limousine shining in his street. She asks why an old man should give her anything true, and says she was only welcome for the drink and the smoke. She saw all of it, wrote it down with great care, and went home with the song.",
        "In 1977 Congress named Beale Street the Home of the Blues. The next year they began to rebuild it, for visitors. Furry Lewis died in September 1981. He has two {headstones|headstone}. The bigger one was paid for by his fans.",
      ],
    },
    sources: [
      { name: "Stanley Booth, “Furry’s Blues,” Playboy, 1970", url: "https://thestacksreader.com/furrys-blues/" },
      { name: "Mark Seal, Rolling Stone, February 24, 1977", url: "https://jonimitchell.com/library/view.cfm?id=107" },
      { name: "Doug Fischer, Ottawa Citizen, 2006", url: "https://jonimitchell.com/library/view.cfm?id=1459" },
      { name: "Wikipedia, “Furry Lewis”", url: "https://en.wikipedia.org/wiki/Furry_Lewis" },
      { name: "Wikipedia, “Beale Street”", url: "https://en.wikipedia.org/wiki/Beale_Street" },
    ],
  },
  coyote: {
    navLabel: "The Coyote",
    name: "Sam Shepard",
    role: "Playwright",
    years: "1943 – 2017",
    lead: "A cowboy who wrote plays, on a tour full of people pretending to be someone else. She gave him the name of an animal and three weeks later she had a song.",
    portrait: {
      src: "/photos/coyote/shepard-2004.webp",
      width: 1200,
      height: 857,
      alt: "Sam Shepard in sunglasses and a flight jacket, arms folded, on the deck of an aircraft carrier",
    },
    interludeAfter: "circus",
    chapters: [
      {
        id: "steve",
        date: "1943 – 1971",
        title: "A boy called Steve",
        paragraphs: [
          "He was Samuel Shepard Rogers III, and at home they called him Steve. His father had flown bombers in the war and came back a teacher, a farmer and a drinker. The boy grew up in southern California and worked on a ranch. He tried college for a while, to learn about livestock, found {Samuel Beckett|beckett} and jazz there instead, and left with a travelling theatre company.",
          "New York, 1963: he cleared tables at {the Village Gate|village-gate}, and the head waiter turned out to be starting a theatre. The next year it put on two of his plays, Cowboys and The Rock Garden. He was twenty, and {he had a new name}. The plays kept coming, short and loud, full of men who talk as if stopping would kill them.",
        ],
        photos: [
          {
            src: "/photos/coyote/killers-head.webp",
            width: 900,
            height: 1273,
            alt: "An actor in a white T-shirt and jeans, blindfolded and barefoot, strapped into a wooden electric chair",
            caption: "The actor Kenneth Hill in Killer’s Head, in 1976. A man in the electric chair talks about what he’ll do next. It was first staged the year before.",
            credit: "Lewis Day. Public domain",
            creditUrl: `${COMMONS}Kenneth_Hill_stars_in_%22Killer%27s_Head%22.jpg`,
          },
        ],
      },
      {
        id: "fundy",
        date: "1971 – 1975",
        title: "The place he ran to",
        paragraphs: [
          "In 1971 he wrote a play with Patti Smith, his lover at the time, and they acted in it themselves. It was about the two of them. He was married to somebody else. He did opening night, and {then he was gone}.",
          "Where he went, for two summers, was a cottage at West Advocate, Nova Scotia, on the Bay of Fundy, where the tide climbs higher than anywhere else on earth. By 1975 he was on a small ranch in Mill Valley, California, with a {colt|colt} named Drum and an {appaloosa|appaloosa} named Cody that he rode double with his little son. When Joni sings about the bay and the horses, she isn’t making up a landscape for him. Those are {the things he was missing}.",
        ],
        photos: [
          {
            src: "/photos/coyote/fundy.webp",
            width: 1200,
            height: 900,
            alt: "Grey waves coming in on a pebble beach under heavy cloud, a dark headland across the water",
            caption: "The Bay of Fundy.",
            credit: "Ian Mackenzie. CC BY 2.0",
            creditUrl: `${COMMONS}Bay_of_Fundy_(1644081626).jpg`,
          },
        ],
      },
      {
        id: "circus",
        date: "November 1975",
        title: "Running away with the circus",
        paragraphs: [
          "Bob Dylan was taking a tour through the small halls of New England with whoever felt like coming: Joan Baez, Allen Ginsberg, Roger McGuinn, a film crew. He hired Shepard to write the film. There was very little to write, because everybody was {making it up as they went along}. So he kept a notebook, and it became a book.",
          "Joni came on November 13, in New Haven, to play one show. She stayed until the end. She later compared it to {leaving home to join the circus}. She was in one hotel after another with a man who had a wife in California and somebody else on the tour, and who watched people for a living. {So did she}.",
        ],
        photos: [
          {
            src: "/photos/coyote/dylan-ginsberg.webp",
            width: 1200,
            height: 806,
            alt: "Bob Dylan in a hat plays guitar beside Allen Ginsberg, who leans in with his hand on the strings",
            caption: "Dylan and Ginsberg on the tour, November 2, 1975. Joni would join eleven days later.",
            credit: "Elsa Dorfman. CC BY 2.5",
            creditUrl: `${COMMONS}Allen_Ginsberg_and_Bob_Dylan_by_Elsa_Dorfman.jpg`,
          },
        ],
      },
      {
        id: "after",
        date: "1976 – 2017",
        title: "The one who got away with it",
        paragraphs: [
          "Shepard won the {Pulitzer Prize|pulitzer} in 1979 for Buried Child. He had started acting in films too, and the camera liked him for the same reason she had: he looked as if he might leave at any moment. In The Right Stuff he played {Chuck Yeager|yeager}, the pilot who broke {the sound barrier|sound-barrier}, and was nominated for an Academy Award.",
          "He died at home in Kentucky in 2017. By then he had written fifty-eight plays. For a good many people who never saw one, he is the man in the first song on Hejira, {staring at his eggs|breakfast}.",
        ],
        photos: [
          {
            src: "/photos/coyote/shepard-2004.webp",
            width: 1200,
            height: 857,
            alt: "Sam Shepard in sunglasses and a leather flight jacket beside a jet on the deck of an aircraft carrier",
            caption: "On the carrier Abraham Lincoln in 2004, dressed for another film with pilots in it.",
            credit: "U.S. Navy, Tyler J. Clements. Public domain",
            creditUrl: `${COMMONS}Sam_Shepard_Stealth.jpg`,
          },
        ],
      },
    ],
    closing: {
      title: "Two of a kind",
      paragraphs: [
        "She has said that {they were like twins}, and that it was a flirtation more than anything. It is a strange thing to say about a man you compare to a {predator|predator}, until you listen to the end. Coyote has two choices, to stand and fight or to take off. Then she admits that she has just been trying the second one herself.",
        "So it isn’t a song about a man who can’t be tamed and the woman who tried. She is the one with {her thumb out|thumb}. She gets in, she looks at him very closely, she gets off a little way up the road, and she tells him at the start and near the end that {she doesn’t regret it}. When people found the song aggressive, she noticed that what bothered them was hearing it from a woman.",
      ],
    },
    sources: [
      { name: "Les Irvin, “The evolution of Coyote”", url: "https://jonimitchell.com/library/view.cfm?id=4594" },
      { name: "Doug Fischer, Ottawa Citizen, 2006", url: "https://jonimitchell.com/library/view.cfm?id=1459" },
      { name: "Rolling Stone, on Joni and Shepard", url: "https://www.rollingstone.com/music/music-features/joni-mitchell-coyote-bob-dylan-flashback-1165045/" },
      { name: "Wikipedia, “Sam Shepard”", url: "https://en.wikipedia.org/wiki/Sam_Shepard" },
      { name: "Wikipedia, “Coyote (song)”", url: "https://en.wikipedia.org/wiki/Coyote_(song)" },
    ],
  },
};
