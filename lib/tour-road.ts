import { legsOf, project, ROUTES } from "./routes-coords";

/** The part of the big map in public/maps/new-england.webp, in units of that map */
const CORNER = { x: 970, y: 185, width: 240, height: 180 };

export interface TourRoad {
  viewBox: string;
  /** From New Haven to Montreal, in one line */
  path: string;
  /** Where each town is: in units of the map, in parts of the picture, and how far along the road */
  stops: { id: string; x: number; y: number; left: number; top: number; along: number }[];
}

/** The road of the Rolling Thunder Revue as far as the last night of "Coyote". Worked out on the server, so that the page doesn't carry the projection. */
export function getTourRoad(): TourRoad {
  const route = ROUTES.thunder.slice(0, ROUTES.thunder.findIndex(({ id }) => id === "montreal") + 1);
  const legs = legsOf("thunder").slice(0, route.length - 1);
  const total = legs.reduce((sum, { length }) => sum + length, 0);
  return {
    viewBox: `${CORNER.x} ${CORNER.y} ${CORNER.width} ${CORNER.height}`,
    // Each leg begins where the last one ended, so only the first one has to say where
    path: legs.map(({ d }, i) => (i ? d.replace(/^M[^C]*/, "") : d)).join(""),
    stops: route.map(({ id, coords }, i) => {
      const [x, y] = project(coords);
      const done = legs.slice(0, i).reduce((sum, { length }) => sum + length, 0);
      return { id, x, y, left: (x - CORNER.x) / CORNER.width, top: (y - CORNER.y) / CORNER.height, along: done / total };
    }),
  };
}
