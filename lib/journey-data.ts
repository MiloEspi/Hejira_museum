import type { JourneySlug } from "./songs-data";

export interface Journey {
  slug: JourneySlug;
  name: string;
  dateRange: string;
  /** Shown before setting off, one paragraph each */
  description: string[];
}

export const JOURNEYS: Journey[] = [
  {
    slug: "thunder",
    name: "Rolling Thunder Revue",
    dateRange: "Nov–Dec 1975",
    description: [
      "Bob Dylan took a bus full of friends around the small halls of New England. Joni came to New Haven to play one show, and stayed for twenty-five days.",
      "There were poets, a film crew, and a great deal of cocaine. There was also Sam Shepard, who had been hired to write the film. She wrote about him instead, one verse at a time.",
    ],
  },
  {
    slug: "guerin",
    name: "Tour with Guerin",
    dateRange: "Jan–Feb 1976",
    description: [
      "Her own tour, this time, with the L.A. Express. The drummer was John Guerin. They were engaged the last time anybody had looked. For six weeks they came apart, in a different city every other night.",
      "It was supposed to go on to other countries. It ended in Wisconsin, in an ice storm.",
    ],
  },
  {
    slug: "solo",
    name: "Cross-country solo",
    dateRange: "Spring 1976",
    description: [
      "She had been home a few days when two friends asked if she wanted to drive to Maine. She said yes, left them there, and came back alone, the long way: down the coast to Florida, around the Gulf of Mexico, and across the desert.",
      "She had no driving licence. She drove only by day and stayed behind the trucks, because truckers warn each other about the police. When somebody asked her name, she gave a different one.",
    ],
  },
];

export function getJourneyBySlug(slug: JourneySlug): Journey {
  const journey = JOURNEYS.find((j) => j.slug === slug);
  if (!journey) throw new Error(`Unknown journey: ${slug}`);
  return journey;
}
