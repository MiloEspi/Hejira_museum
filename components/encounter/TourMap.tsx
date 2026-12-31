"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import Vehicle from "@/components/map/Vehicle";
import type { UIText } from "@/lib/i18n";
import type { TourRoad } from "@/lib/tour-road";

/** The nights of "Coyote" on the map, and the side their name goes on */
const TOWNS: { id: string; name: UIText; side: "above" | "right" | "left" }[] = [
  { id: "new-haven", name: "New Haven", side: "right" },
  { id: "augusta", name: "Augusta", side: "left" },
  { id: "toronto", name: "Toronto", side: "above" },
  { id: "montreal", name: "Montreal", side: "left" },
];

/** How long the bus takes from one night to another, in ms */
const DRIVE = 1400;

/** The tour as far as Montreal. The bus is where the open verse was new. */
export default function TourMap({ road, here, onChoose }: { road: TourRoad; here: string; onChoose: (town: string) => void }) {
  const t = useT();
  const goal = road.stops.find(({ id }) => id === here)!;
  const [, , width, height] = road.viewBox.split(" ").map(Number);
  const [left, top] = road.viewBox.split(" ").map(Number);

  const line = useRef<SVGPathElement>(null);
  const bus = useRef<HTMLSpanElement>(null);
  const along = useRef(goal.along);

  // The bus goes by the road. As on the big map, it also does with reduced motion: it is small, and it says where you are.
  useEffect(() => {
    const path = line.current;
    if (!path || !bus.current) return;
    const total = path.getTotalLength();
    const from = along.current;
    const begun = performance.now();
    let frame = 0;
    const drive = (now: number) => {
      const part = Math.min(1, Math.max(0, (now - begun) / DRIVE));
      const eased = part < 0.5 ? 2 * part * part : 1 - 2 * (1 - part) ** 2;
      along.current = from + (goal.along - from) * eased;
      const { x, y } = path.getPointAtLength(along.current * total);
      path.style.strokeDasharray = `${along.current * total} ${total}`;
      bus.current!.style.left = `${((x - left) / width) * 100}%`;
      bus.current!.style.top = `${((y - top) / height) * 100}%`;
      if (part < 1) frame = requestAnimationFrame(drive);
    };
    frame = requestAnimationFrame(drive);
    return () => cancelAnimationFrame(frame);
  }, [goal.along, left, top, width, height]);

  return (
    <div className="tour-map">
      <Image src="/maps/new-england.webp" width={617} height={463} alt="" className="tour-map__ground" />
      <svg viewBox={road.viewBox} aria-hidden="true">
        <path d={road.path} className="tour-map__later" />
        <path d={road.path} ref={line} className="tour-map__road" />
        {road.stops.map(({ id, x, y }) => (
          <circle key={id} cx={x} cy={y} r={TOWNS.some((town) => town.id === id) ? 3.4 : 1.6} className={id === here ? "tour-map__here" : undefined} />
        ))}
      </svg>
      <span ref={bus} className="tour-map__bus" style={{ left: `${goal.left * 100}%`, top: `${goal.top * 100}%` }}>
        <Vehicle journey="thunder" facing="right" width={44} />
      </span>
      {TOWNS.map(({ id, name, side }) => {
        const stop = road.stops.find((one) => one.id === id)!;
        const place = {
          className: `tour-map__town tour-map__town--${side}${id === here ? " tour-map__town--here" : ""}`,
          style: { left: `${stop.left * 100}%`, top: `${stop.top * 100}%` },
        };
        return id === "new-haven"
          ? <span key={id} {...place}>{t(name)}</span>
          : <button key={id} type="button" {...place} onClick={() => onChoose(id)}>{t(name)}</button>;
      })}
    </div>
  );
}
