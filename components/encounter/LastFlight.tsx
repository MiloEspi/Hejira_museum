"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { FlightStep, LastFlightData } from "@/lib/last-flight";
import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { lyrics } from "@/lib/lyrics";
import { playSong, toggle, useRadio } from "@/lib/radio";
import { landingOf, lineAt, SAMPLE, scheduleOf, SONG, STARTS, WHOLE, whereAt } from "./amelia/schedule";
import { PhotoCredit } from "./Encounter";
import { startEngines, type Engines } from "./engines";
import { BELOW, COVERED, isStill, useMoveSong, useSongClock, useSungLine } from "./song/clock";
import Listen from "./song/Listen";
import SungLine from "./song/SungLine";
import "@/styles/amelia.css";

interface Props extends LastFlightData {
  radioLog: { time: string; text: string }[];
  width: number;
  height: number;
}

const LINES = lyrics.amelia.flat();

/** Without the song, a stop stays on screen for as long as it takes to read it */
const LEG_MS = 900;
const LOOK_MS = 1600;
const WORD_MS = 240;
const waitAt = ({ note, photo, art }: FlightStep) =>
  LEG_MS + (note ? note.split(" ").length * WORD_MS : 0) + (photo || art ? LOOK_MS : 0);

const LABEL_OFFSET = { above: [0, -9], below: [0, 17], left: [-9, 4] } as const;
/** How close, in map units, a stop has to be for the plane's own label to cover it */
const CROWDED = 62;

const OCEANS: { x: number; y: number; name: UIText }[] = [
  { x: 262, y: 118, name: "Atlantic Ocean" },
  { x: 628, y: 268, name: "Indian Ocean" },
  { x: 902, y: 128, name: "Pacific Ocean" },
];

const PLANE = "M11 0 L7 -1.6 L3 -1.8 L0.5 -11 L-2 -11 L-1.6 -1.8 L-7 -1.3 L-8.4 -4.6 L-10 -4.6 L-9.4 0 L-10 4.6 L-8.4 4.6 L-7 1.3 L-1.6 1.8 L-2 11 L0.5 11 L3 1.8 L7 1.6 Z";

/** Names near the edges are pushed inwards: half of the name has to fit on each side */
const inside = (x: number, name: string, width: number, letter = 5.1) => {
  const half = name.length * letter + 6;
  return Math.min(width - half, Math.max(half, x));
};

function StopLabel({ step }: { step: FlightStep }) {
  const side = step.label ?? "above";
  const [dx, dy] = LABEL_OFFSET[side];
  return (
    <text x={side === "left" ? step.x + dx : inside(step.x, step.city, 1000)} y={step.y + dy} textAnchor={side === "left" ? "end" : "middle"} className="flight__label">
      {step.city}
    </text>
  );
}

export default function LastFlight({ steps, grid, equatorY, dateLine, dateLineX, radioLog, width, height }: Props) {
  const t = useT();
  const last = steps.length - 1;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [follow, setFollow] = useState(false);
  /** The plane has left for the next stop, and the song is carrying it */
  const [flying, setFlying] = useState(false);
  const engines = useRef<Engines | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const plane = useRef<SVGGElement>(null);
  const camera = useRef<SVGGElement>(null);
  const nextLeg = useRef<SVGGElement>(null);
  /** The player begins an instant before the second it is asked for: until it gets to this stop, the plane waits there */
  const arriving = useRef<number | null>(null);
  /** While the line is dragged the plane follows the hand, and the song waits for the end */
  const dragging = useRef(false);

  const schedule = useMemo(() => scheduleOf(steps), [steps]);
  const { arrivals, departures } = schedule;
  /** Where the sample stops: an instant before the plane leaves again */
  const end = departures[SAMPLE] - 0.4;
  const sung = useSungLine(SONG, STARTS);
  const songPlaying = useRadio((r) => r.slug === SONG && r.status === "playing");
  const songHere = useRadio((r) => r.slug === SONG && r.status !== "off" && r.status !== "failed");
  const moveSong = useMoveSong(SONG);
  const withSong = songHere && !playing;

  const step = steps[index];
  const lost = index === last;
  const until = index > SAMPLE ? WHOLE : end;
  const ours = useRadio((r) => r.slug === SONG && r.until === until && (r.status === "playing" || r.status === "paused"));

  /** Puts the plane, the camera and the line of the route where they go. It moves at every frame, so it doesn't go through React. */
  const draw = useCallback((stop: number, way: number) => {
    const here = steps[stop];
    let { x, y, angle } = here;
    const path = nextLeg.current?.querySelector("path");
    if (way > 0 && path) {
      const length = path.getTotalLength();
      const at = path.getPointAtLength(length * way);
      const ahead = path.getPointAtLength(Math.min(length, length * way + 1));
      const behind = path.getPointAtLength(Math.max(0, length * way - 1));
      ({ x, y } = at);
      angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
    }
    nextLeg.current?.style.setProperty("--left", String(1 - way));
    // In the middle of a flight it is higher: bigger, and further from its shadow
    const high = Math.sin(Math.PI * way);
    plane.current?.style.setProperty("transform", `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${1 + high * 0.3})`);
    plane.current?.style.setProperty("--high", String(high));
    camera.current?.style.setProperty("--x", `${x}px`);
    camera.current?.style.setProperty("--y", `${y}px`);
  }, [steps]);

  useSongClock(SONG, (seconds) => {
    if (playing || dragging.current) return;
    let { stop, way } = whereAt(schedule, seconds);
    const wanted = arriving.current;
    if (wanted !== null) {
      if (seconds < arrivals[wanted] && seconds > arrivals[wanted] - 3) [stop, way] = [wanted, 0];
      else arriving.current = null;
    }
    if (stop !== index) setIndex(stop);
    if (way > 0 !== flying) setFlying(way > 0);
    // The line of the next leg is on the map only when the new stop has been drawn
    if (stop === index) draw(stop, way);
  });

  useLayoutEffect(() => {
    if (!withSong || !flying) draw(index, 0);
  }, [draw, index, withSong, flying]);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 >= last) setPlaying(false);
    }, waitAt(step));
    return () => clearTimeout(timer);
  }, [playing, index, last, step]);

  // The engines stop where her voice does. While Joni sings, they are silent too.
  const running = sound && !lost && !songPlaying;
  useEffect(() => {
    if (running) engines.current?.run();
    else engines.current?.fade(lost ? 5 : 0.6);
  }, [running, lost]);

  // Leaving the section, or the page, pauses the flight and silences it
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        setPlaying(false);
        setSound(false);
      }
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      engines.current?.stop();
      engines.current = null;
    };
  }, []);

  const go = (next: number) => {
    const stop = Math.min(last, Math.max(0, next));
    setPlaying(false);
    setFlying(false);
    setIndex(stop);
    if (dragging.current) return;
    // If she is singing, the song goes to that stop too
    arriving.current = stop;
    const at = arrivals[stop];
    if (songPlaying) playSong(SONG, at, stop > SAMPLE ? WHOLE : end);
    else moveSong(at);
  };

  const togglePlay = () => {
    if (!playing && songPlaying) toggle();
    setFlying(false);
    if (lost) setIndex(0);
    setPlaying(!playing);
  };

  const toggleSound = () => {
    engines.current ??= startEngines();
    setSound(!sound);
  };

  const startSong = () => {
    arriving.current = index || null;
    setPlaying(false);
    setFollow(true);
    // The bar of the player comes down over the top of the window: the words and the map have to stay under it
    const place = stage.current?.getBoundingClientRect();
    if (place && (place.top < COVERED || Math.min(place.bottom, place.top + 560) > window.innerHeight - BELOW)) {
      window.scrollBy({ top: place.top - COVERED, behavior: isStill() ? "auto" : "smooth" });
    }
  };

  const line = withSong && sung >= 0 ? sung : lineAt(arrivals[index]);
  const alarm = withSong && landingOf(sung) === index && !flying;
  /** From the first stop, the song begins with the guitar; from any other, where the plane is */
  const from = ours || index === 0 || index === SAMPLE ? 0 : arrivals[index];

  return (
    <div ref={panel} className={`flight${lost ? " flight--lost" : ""}${withSong ? " flight--song" : ""}${songPlaying ? " flight--singing" : ""}${playing ? " flight--playing" : ""}`}>
      <div className="flight__intro">
        <h3 className="flight__heading">{t("The last flight")}</h3>
        <p>
          {t("Oakland to Howland Island, May 20 to July 2, 1937. Fly it with the song or without it, drag the line, or click a stop on the map.")}
        </p>
      </div>

      <div ref={stage} className="flight__stage">
        <div className={`flight__sung${alarm ? " flight__sung--alarm" : ""}${withSong && sung >= 0 ? "" : " flight__sung--waiting"}`}>
          <SungLine line={LINES[line]} />
        </div>

        <div className={`flight__map${follow ? " flight__map--follow" : ""}`}>
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={t("Map of Earhart’s route eastward from California to the Pacific")}>
            <g
              ref={camera}
              className="flight__camera"
              style={{
                "--x": `${steps[0].x}px`,
                "--y": `${steps[0].y}px`,
                "--cx": `${width / 2}px`,
                "--cy": `${height / 2}px`,
              } as React.CSSProperties}
            >
              <path d={grid} className="flight__grid" />
              <path d={dateLine} className="flight__meridian" />
              <line x1={0} x2={width} y1={equatorY} y2={equatorY} className="flight__meridian" />
              {OCEANS.map(({ x, y, name }) => (
                <text key={name} x={x} y={y} className="flight__ocean">
                  {t(name).split(" ").map((word, i) => <tspan key={word} x={x} dy={i * 15}>{word}</tspan>)}
                </text>
              ))}
              <image href="/maps/flight-land.svg" width={width} height={height} className="flight__land" />
              <text x={8} y={equatorY - 5} className="flight__line-name">{t("Equator")}</text>
              {!lost && (
                <text transform={`translate(${dateLineX - 5} ${height - 8}) rotate(-90)`} className="flight__line-name">{t("Date line")}</text>
              )}

              {steps.map((s, i) =>
                s.path && i <= index ? (
                  <g key={i} className={`flight__leg${i === last ? " flight__leg--lost" : ""}`}>
                    <path d={s.path} pathLength={1} className="flight__glow" />
                    <path d={s.path} pathLength={1} className="flight__line" />
                  </g>
                ) : null
              )}
              {withSong && !lost && (
                <g key={`next-${index}`} ref={nextLeg} className="flight__next">
                  <path d={steps[index + 1].path ?? ""} pathLength={1} className="flight__glow" />
                  <path d={steps[index + 1].path ?? ""} pathLength={1} className="flight__line" />
                </g>
              )}
              {steps.map((s, i) => (
                <g key={i} onClick={() => go(i)} className="flight__stop">
                  <title>{s.city}</title>
                  <circle cx={s.x} cy={s.y} r={9} className="flight__stop-target" />
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r={i === last ? 5 : 2.8}
                    className={`flight__dot${i <= index && i !== last ? " flight__dot--flown" : ""}${i === last ? " flight__dot--howland" : ""}`}
                  />
                </g>
              ))}
              {steps.map((s, i) =>
                s.label && Math.hypot(s.x - step.x, s.y - step.y) > CROWDED ? <StopLabel key={i} step={s} /> : null
              )}
              {lost && [14, 26, 40].map((r) => (
                <circle key={r} cx={step.x} cy={step.y} r={r} className="flight__signal" />
              ))}
              {alarm && !lost && <circle cx={step.x} cy={step.y} r={13} className="flight__touch" />}
              <g ref={plane} className="flight__plane" style={{ transform: `translate(${steps[0].x}px, ${steps[0].y}px)` }}>
                <path d={PLANE} className="flight__shadow" />
                <path d={PLANE} />
              </g>
              <text
                x={inside(step.x, step.city, width, 5.9)}
                y={step.y + (lost ? 60 : -19)}
                className={`flight__label flight__label--here${flying ? " flight__label--left" : ""}`}
              >
                {step.city}
              </text>
            </g>
          </svg>
        </div>

        <div className="flight__play">
          <Listen slug={SONG} from={from} until={until} label="Fly with the song" onStart={startSong} />
          <button type="button" onClick={togglePlay} className="flight__button">
            {t(playing ? "Pause" : lost ? "Fly again" : "Fly without music")}
          </button>
        </div>

        <div className="flight__controls">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="flight__button" aria-label={t("Previous stop")}>
            ←
          </button>
          <input
            type="range"
            min={0}
            max={last}
            value={index}
            onChange={(e) => go(Number(e.target.value))}
            aria-label={t("Stop on the route")}
            aria-valuetext={`${step.date}, ${step.city}`}
            onPointerDown={() => { dragging.current = true; }}
            onPointerUp={(e) => { dragging.current = false; go(Number(e.currentTarget.value)); }}
            onPointerCancel={() => { dragging.current = false; }}
            className="flight__slider"
          />
          <button type="button" onClick={() => go(index + 1)} disabled={lost} className="flight__button" aria-label={t("Next stop")}>
            →
          </button>
          <button type="button" onClick={() => setFollow(!follow)} aria-pressed={follow} className="flight__button flight__zoom">
            {t(follow ? "See the whole route" : "Follow the plane")}
          </button>
          <button type="button" onClick={toggleSound} disabled={songPlaying} aria-pressed={running} className="flight__button flight__engines">
            {t(running ? "Engines on" : "Engines off")}
          </button>
        </div>

        <div className="flight__stop-info" aria-live={playing || songPlaying ? "off" : "polite"}>
          <div className="flight__stop-text">
            <p className="flight__date">
              {t("{date}, 1937", { date: step.date })}{" "}
              <span className="flight__miles">
                {lost ? t("Never arrived") : t("{miles} miles flown", {
                  miles: step.miles.toLocaleString("en-US"),
                  // To the nearest ten, with the thin space that Spanish puts in large numbers
                  km: String(Math.round(step.miles * 0.1609344) * 10).replace(/\B(?=(\d{3})+$)/g, "\u202f"),
                })}
              </span>
            </p>
            <p className="flight__city">
              {step.city}
              <span className="flight__place">{step.place}</span>
            </p>
            {step.note && <p className="flight__note">{step.note}</p>}
          </div>

          {step.photo ? (
            <figure className="flight__figure">
              <Image
                src={step.photo.src}
                width={step.photo.width}
                height={step.photo.height}
                alt={step.photo.alt}
                sizes="(max-width: 768px) 88vw, 380px"
                className="encounter__photo"
              />
              <PhotoCredit photo={step.photo} />
            </figure>
          ) : step.art && (
            <Image key={step.art.src} src={step.art.src} width={960} height={640} alt={step.art.alt} sizes="(max-width: 768px) 92vw, 400px" className="flight__art" />
          )}
        </div>
      </div>

      {lost && (
        <ol className="flight__radio" aria-label={t("What the Itasca heard")}>
          {radioLog.map((entry) => (
            <li key={entry.time}>
              <span className="flight__radio-time">{entry.time}</span>
              <span>{entry.text}</span>
            </li>
          ))}
          <li className="flight__silence">
            <span className="flight__radio-time" />
            <span>{t("Then nothing.")}</span>
          </li>
        </ol>
      )}

      <details className="flight__all">
        <summary>{t("Every stop, as a list")}</summary>
        <ol>
          {steps.map((s, i) => (
            <li key={i}>
              {s.date}: {s.city}, {s.place}
              {i === last && ` (${t("never arrived")})`}
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
