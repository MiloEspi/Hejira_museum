"use client";

import { useState } from "react";
import Image from "next/image";
import { useSay, useT } from "@/components/i18n/hooks";
import { PHOTOS } from "@/lib/photos";

const between = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));
/** Zooms evenly to the eye, from one scale to another */
const zoom = (from: number, to: number, t: number) => from * (to / from) ** t;

const VIEWS = [
  { until: 14, place: "The restroom door", text: "Cold water, too many suitcases, and one tired face. From here, she’s the biggest thing in the world." },
  { until: 36, place: "The service station", text: "A few metres back. You could still wave to somebody." },
  { until: 62, place: "Ten kilometres up", text: "No faces. The road is down there somewhere, and so is the car." },
  { until: 88, place: "29,000 kilometres away", text: "No cities and no highways. This is the photograph on the calendar, and nobody in it is having a bad day." },
  { until: 100, place: "Nearly at the Moon", text: "Everybody you’ve ever loved is on that dot. She turned round, went back to the car, and drove home." },
] as const;

/** The last verse as a zoom: from the restroom door to the whole Earth. */
export default function Perspective() {
  const t = useT();
  const say = useSay();
  const [away, setAway] = useState(0);
  const view = VIEWS.find(({ until }) => away <= until) ?? VIEWS[VIEWS.length - 1];
  const place = t(view.place);

  const station = { opacity: 1 - between(away, 34, 44), transform: `scale(${zoom(5, 1, between(away, 0, 34))})`, transformOrigin: "50% 62%" };
  const clouds = { opacity: 1 - between(away, 58, 68), transform: `scale(${zoom(2.4, 1, between(away, 34, 64))})` };
  const earth = { transform: `scale(${away < 78 ? zoom(2.6, 0.96, between(away, 58, 78)) : zoom(0.96, 0.05, between(away, 78, 100))})` };

  return (
    <div className="piece piece--earth">
      <div className="piece__intro">
        <h3 className="piece__heading">{t("Step back")}</h3>
        <p>{t("She did this in one verse, standing in front of a calendar. Drag the line and go with her.")}</p>
      </div>

      <div className="space" role="img" aria-label={t("The view from: {place}", { place })}>
        <Image src={PHOTOS.blueMarble.src} fill alt="" sizes="(max-width: 1100px) 100vw, 1060px" className="space__earth" style={earth} />
        <Image src={PHOTOS.clouds.src} fill alt="" sizes="(max-width: 1100px) 100vw, 1060px" className="space__photo" style={clouds} />
        <Image src={PHOTOS.gasStation.src} loading="eager" fill alt="" sizes="(max-width: 1100px) 100vw, 1060px" className="space__photo" style={station} />
      </div>

      <div className="piece__slider">
        <button type="button" onClick={() => setAway(0)}>{t("Close|near")}</button>
        <input type="range" min={0} max={100} value={away} onChange={(e) => setAway(Number(e.target.value))} aria-label={t("How far away you are")} aria-valuetext={place} />
        <button type="button" onClick={() => setAway(100)}>{t("Far")}</button>
      </div>
      <p className="piece__text" aria-live="polite"><strong>{place}.</strong> {t(view.text)}</p>
      <p className="piece__credits">
        {t("Photographs:")}{" "}
        {say([PHOTOS.gasStation, PHOTOS.clouds, PHOTOS.blueMarble]).map((photo, i) => (
          <span key={photo.src}>{i > 0 && " · "}<a href={photo.creditUrl} target="_blank" rel="noreferrer">{photo.credit}</a></span>
        ))}
      </p>
    </div>
  );
}
