import Image from "next/image";
import { legsOf, project, ROUTES } from "@/lib/routes-coords";

/** The part of the big map in public/maps/new-england.webp, in units of that map */
const CORNER = { x: 970, y: 185, width: 240, height: 180 };

/** The nights of "Coyote", and the side their name goes on */
const NAMES: Record<string, "above" | "below" | "left"> = {
  "new-haven": "below",
  augusta: "left",
  toronto: "above",
  montreal: "left",
};

/** The tour as far as one night: what they had driven, and what was still to come. */
export default function TourMap({ stop }: { stop: string }) {
  const route = ROUTES.thunder;
  const here = route.findIndex(({ id }) => id === stop);
  const last = route.findIndex(({ id }) => id === "montreal");
  const legs = legsOf("thunder");
  const { x, y, width, height } = CORNER;

  return (
    <div className="tour-map" aria-hidden="true">
      <Image src="/maps/new-england.webp" width={617} height={463} alt="" className="tour-map__ground" />
      <svg viewBox={`${x} ${y} ${width} ${height}`}>
        {legs.slice(here, last).map(({ d }) => <path key={d} d={d} className="tour-map__later" />)}
        {legs.slice(0, here).map(({ d }) => <path key={d} d={d} className="tour-map__road" />)}
        {route.slice(0, last + 1).map(({ id, city, coords }, i) => {
          const [cx, cy] = project(coords);
          const side = NAMES[id];
          return (
            <g key={id} className={i === here ? "tour-map__here" : i > here ? "tour-map__ahead" : undefined}>
              <circle cx={cx} cy={cy} r={i === here ? 4.2 : side ? 2.4 : 1.5} />
              {side && (
                <text
                  x={side === "left" ? cx - 7 : cx}
                  y={side === "above" ? cy - 8 : side === "below" ? cy + 12 : cy + 3}
                  textAnchor={side === "left" ? "end" : "middle"}
                >
                  {city}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
