import type { JourneySlug } from "./songs-data";

export interface RouteData {
  journey: JourneySlug;
  waypoints: [number, number][]; // [longitude, latitude]
  cities: string[]; // city name for each waypoint (same order)
}

export const ROUTES: RouteData[] = [
  // Joni's own dates on each tour, from the chronology at jonimitchell.com.
  // The Guerin tour lists selected stops, in order.
  {
    journey: "thunder",
    waypoints: [
      [-72.92, 41.3],
      [-79.04, 43.09],
      [-77.61, 43.16],
      [-71.8, 42.26],
      [-71.06, 42.36],
      [-72.68, 41.76],
      [-69.78, 44.31],
      [-68.77, 44.8],
      [-71.21, 46.81],
      [-79.38, 43.65],
      [-73.57, 45.5],
      [-73.94, 40.71],
    ],
    cities: [
      "New Haven, CT",
      "Niagara Falls, NY",
      "Rochester, NY",
      "Worcester, MA",
      "Boston, MA",
      "Hartford, CT",
      "Augusta, ME",
      "Bangor, ME",
      "Quebec City, QC",
      "Toronto, ON",
      "Montréal, QC",
      "New York City, NY",
    ],
  },
  {
    journey: "guerin",
    waypoints: [
      [-93.27, 44.98],
      [-90.2, 38.63],
      [-95.37, 29.76],
      [-96.8, 32.78],
      [-97.74, 30.27],
      [-91.15, 30.45],
      [-80.84, 35.23],
      [-87.57, 33.21],
      [-83.38, 33.96],
      [-90.05, 35.14],
      [-78.9, 35.99],
      [-84.5, 38.04],
      [-84.51, 39.1],
      [-80, 40.44],
      [-75.16, 39.95],
      [-71.06, 42.36],
      [-76.15, 43.05],
      [-83.74, 42.28],
      [-89.4, 43.07],
    ],
    cities: [
      "Minneapolis, MN",
      "St. Louis, MO",
      "Houston, TX",
      "Dallas, TX",
      "Austin, TX",
      "Baton Rouge, LA",
      "Charlotte, NC",
      "Tuscaloosa, AL",
      "Athens, GA",
      "Memphis, TN",
      "Durham, NC",
      "Lexington, KY",
      "Cincinnati, OH",
      "Pittsburgh, PA",
      "Philadelphia, PA",
      "Boston, MA",
      "Syracuse, NY",
      "Ann Arbor, MI",
      "Madison, WI",
    ],
  },
  {
    journey: "solo",
    waypoints: [
      [-69.52, 44.03],
      [-70.26, 43.66],
      [-71.06, 42.36],
      [-73.94, 40.71],
      [-74.12, 40.63],
      [-75.16, 39.95],
      [-77.04, 38.90],
      [-79.94, 37.27],
      [-80.85, 32.00],
      [-82.46, 27.95],
      [-85.66, 30.44],
      [-90.07, 29.95],
      [-95.37, 29.76],
      [-97.74, 30.27],
      [-101.85, 33.58],
      [-105.27, 40.02],
      [-111.00, 35.00],
      [-115.14, 36.17],
      [-118.24, 34.05],
    ],
    cities: [
      "Damariscotta, ME",
      "Portland, ME",
      "Boston, MA",
      "New York City, NY",
      "Staten Island, NY",
      "Philadelphia, PA",
      "Washington DC",
      "Roanoke, VA",
      "Savannah, GA",
      "Tampa, FL",
      "Panama City, FL",
      "New Orleans, LA",
      "Houston, TX",
      "Austin, TX",
      "Lubbock, TX",
      "Boulder, CO",
      "Arizona",
      "Las Vegas, NV",
      "Los Angeles, CA",
    ],
  },
];

export function getRouteByJourney(journey: JourneySlug): RouteData {
  const route = ROUTES.find((r) => r.journey === journey);
  if (!route) throw new Error(`Unknown route: ${journey}`);
  return route;
}
