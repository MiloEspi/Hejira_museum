/**
 * Encounters: the people Joni met, or talked to, on each song.
 * One entry per song slug, rendered by components/encounter/Encounter.tsx.
 */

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
  chapters: EncounterChapter[];
  closing: { title: string; paragraphs: string[] };
  sources: { name: string; url: string }[];
}

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export const ENCOUNTERS: Record<string, EncounterData> = {
  amelia: {
    navLabel: "The Pilot",
    name: "Amelia Earhart",
    role: "Pilot",
    years: "1897 – 1937",
    lead: "Joni calls her by her first name, the way you talk to someone in the passenger seat. This is who she was talking to.",
    chapters: [
      {
        id: "scrapbook",
        date: "1897 – 1921",
        title: "The girl in brown",
        paragraphs: [
          "She was born in Atchison, Kansas. At ten she saw her first aeroplane, at the Iowa State Fair, and asked to go back to the merry-go-round. What she kept was a scrapbook of newspaper clippings about women who had got into jobs that belonged to men. A school yearbook gave her a single line: “the girl in brown who walks alone.”",
          "Then, in the last days of 1920, ten minutes in the air over Los Angeles, at ten dollars, settled it. She took lessons from another woman, Neta Snook, and covered them by working as a photographer, a truck driver and a stenographer. To reach the airfield she rode a bus and walked the last four miles. Six months later she owned a second-hand yellow biplane. She named it the Canary.",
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
          "She was working at Denison House, a settlement house in Boston, when a stranger telephoned and asked how she would like to be the first woman to cross the Atlantic by air. The sponsor wanted a woman aboard. She was given the title of commander, and she never touched the controls: they ran into fog and cloud early on, and she had not been trained to fly on instruments.",
          "After nearly twenty-one hours the Friendship came down off Burry Port, in Wales. The crowd wanted her, not the two men who had done the work, and she would not play along. “I was just baggage, like a sack of potatoes,” she said. Maybe some day, she added, she would try it alone.",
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
          "George Putnam, the publisher who had helped choose her for the Friendship, proposed six times before she said yes. On the day of the wedding she handed him a letter. She would not hold him to any medieval code of faithfulness, and she would not be held to one. She might need somewhere to go and be by herself now and then, because she could not promise to put up with even an attractive cage.",
          "She kept her own name, and described the marriage as a partnership with dual control. Forty-five years later, in the sixth verse, Joni is arguing with the same clause.",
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
          "She tried it alone. On May 20, 1932, she left Harbour Grace, Newfoundland, in a red Lockheed Vega, the little plane that marks this song on the map. She flew for almost fifteen hours, through ice, north wind and mechanical trouble, and she was aiming for Paris.",
          "She came down in a pasture outside Derry, in Northern Ireland. A farmhand asked whether she had flown far. “From America,” she said. No woman had ever crossed the Atlantic alone in an aeroplane before.",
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
          "In 1935 she flew alone from Honolulu to Oakland, from Los Angeles to Mexico City, and from Mexico City to Newark. Nobody, man or woman, had done any of the three. What she wanted now was the whole globe, as close to the equator as she could manage: 29,000 miles. Purdue University set up a fund that paid for a twin-engined Lockheed Electra, and she called it her flying laboratory.",
          "The first attempt, heading west in March 1937, ended with the Electra on its belly on a runway in Hawaii. While it was being repaired she turned the route around. The crew was now two: Earhart, and a navigator named Fred Noonan who had charted Pan Am’s routes across the Pacific. The one skilled radio operator had left the crew.",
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
        "The Itasca began to search about an hour after the last message. The Navy joined in. They looked until July 19, and it was the most expensive search the United States had ever made. They found nothing: no plane, no Noonan, no Earhart. People were still going out to look in 2024.",
        "The song isn’t curious about any of that. Thirty-nine years on, a woman alone in a car looks up at six planes and starts talking to a pilot who can’t answer. She doesn’t ask what happened. She asks what it costs to be the one who leaves, whether a person can live at that height and still love somebody on the ground, and each time she gets close to an answer she takes it back.",
      ],
    },
    sources: [
      { name: "Wikipedia, “Amelia Earhart”", url: "https://en.wikipedia.org/wiki/Amelia_Earhart" },
      { name: "Smithsonian, Pioneers of Flight", url: "https://pioneersofflight.si.edu/node/646" },
      { name: "Doug Fischer, Ottawa Citizen, 2006", url: "https://jonimitchell.com/library/view.cfm?id=1459" },
    ],
  },
};
