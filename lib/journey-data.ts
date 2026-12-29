import type { JourneySlug } from "./songs-data";

export interface Journey {
  slug: JourneySlug;
  name: string;
  dateRange: string;
  colorToken: string;
  glowToken: string;
  strokeDasharray: string;
  fontFamily: string;
  vibe: string;
  description: string;
}

export const JOURNEYS: Journey[] = [
  {
    slug: "thunder",
    name: "Rolling Thunder Revue",
    dateRange: "Nov–Dec 1975",
    colorToken: "var(--thunder)",
    glowToken: "var(--thunder-glow)",
    strokeDasharray: "2,3",
    fontFamily: "var(--font-italiana), serif",
    vibe: "Bohemian, electric, nocturnal",
    description:
      "Bob Dylan's travelling carnival was already on the road when Joni joined it in November 1975, in New Haven. She stayed to the end: through New England and Maine, up to Quebec, Toronto and Montreal, and down to the benefit at Madison Square Garden. Sam Shepard was along to write. There was a great deal of cocaine, and there was the affair that became \"Coyote\".",
  },
  {
    slug: "guerin",
    name: "Tour with Guerin",
    dateRange: "Jan–Feb 1976",
    colorToken: "var(--guerin)",
    glowToken: "var(--guerin-glow)",
    strokeDasharray: "6,5",
    fontFamily: "var(--font-cormorant-garamond), serif",
    vibe: "Breakup, grey cities, farewell",
    description:
      "Six weeks of concerts with the L.A. Express, and with their drummer, John Guerin, as the two of them came apart. The tour opened in Minneapolis in January 1976 and wound through Texas and the South. The day after playing Memphis, Joni went to find Furry Lewis off Beale Street. It ended in Madison, Wisconsin, on February 29, in the middle of an ice storm. She had called off the rest. She went out on frozen Lake Mendota in a black cape and let the wind push her.",
  },
  {
    slug: "solo",
    name: "Cross-country solo",
    dateRange: "Spring 1976",
    colorToken: "var(--solo)",
    glowToken: "var(--solo-glow)",
    strokeDasharray: "none",
    fontFamily: "var(--font-courier-prime), monospace",
    vibe: "Luminous solitude, contemplation",
    description:
      "She had only been home a few days when two friends proposed driving to New England. Joni left them in Maine and turned back alone, without a driver's licence: down the coast to Florida, around the Gulf of Mexico and across the southwest to California. She drove by daylight, stayed behind the truckers, and gave a false name when she needed one. On the way she spent three days with Chögyam Trungpa in Colorado.",
  },
];

export function getJourneyBySlug(slug: JourneySlug): Journey {
  const journey = JOURNEYS.find((j) => j.slug === slug);
  if (!journey) throw new Error(`Unknown journey: ${slug}`);
  return journey;
}
