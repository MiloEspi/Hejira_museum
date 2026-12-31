"use client";

import Image from "next/image";
import { useState } from "react";
import { useT } from "@/components/i18n/hooks";
import CapeFigure from "./CapeFigure";

/** Joni on the ice opens her arms, the wind gets into the cape, and it is a crow. */
export default function CapeWings() {
  const t = useT();
  const [value, setValue] = useState(18);
  const open = value / 100;
  // Off the ice, once she is more bird than woman
  const lift = Math.max(0, (open - 0.68) / 0.32);
  const text = value < 25
    ? t("A woman in a long skirt and a fur cape stands on a frozen lake. The black skates are for men.")
    : value < 70
      ? t("She opens her arms, and the wind comes in under the fur. She isn’t skating any more. She’s being taken.")
      : t("And there it is. Same colour, same wind. All it needs now is something shiny on the ice.");

  return (
    <div className="piece piece--crow">
      <div className="piece__intro">
        <h3 className="piece__heading">{t("Open the cape")}</h3>
        <p>{t("Drag the line, and be the wind on Lake Mendota.")}</p>
      </div>

      <div className="cape" role="img" aria-label={t("Drawing: a woman seen from behind on a frozen lake, whose black cape opens into the wings of a crow")}>
        <Image src="/illustrations/lake.svg" alt="" width={1060} height={450} unoptimized className="cape__lake" />
        <svg viewBox="0 0 1060 450" aria-hidden="true" className="cape__figure">
          <ellipse cx="530" cy="386" rx={52 + open * 80} ry={7 - open * 2} fill="#6d7c8b" opacity={0.6 - open * 0.42} />
          <g transform={`translate(530 ${254 - open * 14 - lift * 34}) rotate(${lift * -7}) scale(.86)`}>
            <CapeFigure open={open} />
          </g>
        </svg>
      </div>

      <div className="piece__slider">
        <button type="button" onClick={() => setValue(0)}>{t("The skater")}</button>
        <input type="range" min={0} max={100} value={value} onChange={(e) => setValue(Number(e.target.value))} aria-label={t("How far the cape is open")} aria-valuetext={t("{n} percent open", { n: value })} />
        <button type="button" onClick={() => setValue(100)}>{t("The crow")}</button>
      </div>
      <p className="piece__text" aria-live="polite">{text}</p>
    </div>
  );
}
