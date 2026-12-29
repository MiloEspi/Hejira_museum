"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { FlightStep, LastFlightData } from "@/lib/last-flight";
import { PhotoCredit } from "./Encounter";
import { startEngines, type Engines } from "./engines";

interface Props extends LastFlightData {
  radioLog: { time: string; text: string }[];
  width: number;
  height: number;
}

/** Stops with something to read stay on screen longer while the flight plays */
const LEG_MS = 900;
const NOTE_MS = 3200;
const PHOTO_MS = 4500;

const LABEL_OFFSET = { above: [0, -9], below: [0, 17], left: [-9, 4] } as const;
/** How close, in map units, a stop has to be for the plane's own label to cover it */
const CROWDED = 62;

const OCEANS = [
  { x: 262, y: 118, name: ["Atlantic", "Ocean"] },
  { x: 628, y: 268, name: ["Indian", "Ocean"] },
  { x: 902, y: 128, name: ["Pacific", "Ocean"] },
];

function StopLabel({ step }: { step: FlightStep }) {
  const side = step.label ?? "above";
  const [dx, dy] = LABEL_OFFSET[side];
  return (
    <text x={Math.min(946, step.x + dx)} y={step.y + dy} textAnchor={side === "left" ? "end" : "middle"} className="flight__label">
      {step.city}
    </text>
  );
}

export default function LastFlight({ steps, grid, equatorY, dateLine, dateLineX, radioLog, width, height }: Props) {
  const last = steps.length - 1;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [follow, setFollow] = useState(false);
  const engines = useRef<Engines | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  const step = steps[index];
  const lost = index === last;

  useEffect(() => {
    if (!playing) return;
    const wait = step.photo ? PHOTO_MS : step.note ? NOTE_MS : LEG_MS;
    const timer = setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 >= last) setPlaying(false);
    }, wait);
    return () => clearTimeout(timer);
  }, [playing, index, last, step]);

  // The engines stop where her voice does
  useEffect(() => {
    if (sound && !lost) engines.current?.run();
    else engines.current?.fade(lost ? 5 : 0.6);
  }, [sound, lost]);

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
    setPlaying(false);
    setIndex(Math.min(last, Math.max(0, next)));
  };

  const togglePlay = () => {
    if (lost) setIndex(0);
    setPlaying(!playing);
  };

  const toggleSound = () => {
    engines.current ??= startEngines();
    setSound(!sound);
  };

  return (
    <div ref={panel} className={`flight${lost ? " flight--lost" : ""}`}>
      <div className="flight__intro">
        <h3 className="flight__heading">The last flight</h3>
        <p>
          Oakland to Howland Island, May 20 to July 2, 1937. Fly it yourself: play it through,
          drag the line, or click a stop on the map.
        </p>
      </div>

      <div className={`flight__map${follow ? " flight__map--follow" : ""}`}>
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Map of Earhart’s route eastward from California to the Pacific">
          <g
            className="flight__camera"
            style={{
              "--x": `${step.x}px`,
              "--y": `${step.y}px`,
              "--cx": `${width / 2}px`,
              "--cy": `${height / 2}px`,
            } as React.CSSProperties}
          >
            <path d={grid} className="flight__grid" />
            <path d={dateLine} className="flight__meridian" />
            <line x1={0} x2={width} y1={equatorY} y2={equatorY} className="flight__meridian" />
            {OCEANS.map(({ x, y, name }) => (
              <text key={name[0]} x={x} y={y} className="flight__ocean">
                {name.map((word, i) => <tspan key={word} x={x} dy={i * 15}>{word}</tspan>)}
              </text>
            ))}
            <image href="/maps/flight-land.svg" width={width} height={height} className="flight__land" />
            <text x={8} y={equatorY - 5} className="flight__line-name">Equator</text>
            {!lost && (
              <text transform={`translate(${dateLineX - 5} 330) rotate(-90)`} className="flight__line-name">Date line</text>
            )}

            {steps.map((s, i) =>
              s.path && i <= index ? (
                <g key={i} className={`flight__leg${i === last ? " flight__leg--lost" : ""}`}>
                  <path d={s.path} pathLength={1} className="flight__glow" />
                  <path d={s.path} pathLength={1} className="flight__line" />
                </g>
              ) : null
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
            <g
              className="flight__plane"
              style={{ transform: `translate(${step.x}px, ${step.y}px) rotate(${step.angle}deg)` }}
            >
              <path d="M11 0 L7 -1.6 L3 -1.8 L0.5 -11 L-2 -11 L-1.6 -1.8 L-7 -1.3 L-8.4 -4.6 L-10 -4.6 L-9.4 0 L-10 4.6 L-8.4 4.6 L-7 1.3 L-1.6 1.8 L-2 11 L0.5 11 L3 1.8 L7 1.6 Z" />
            </g>
            {/* Names near the edges are pushed inwards */}
            <text
              x={Math.min(width - 74, Math.max(38, step.x))}
              y={step.y + (lost ? 60 : -19)}
              className="flight__label flight__label--here"
            >
              {step.city}
            </text>
          </g>
        </svg>
        <button type="button" onClick={() => setFollow(!follow)} aria-pressed={follow} className="flight__button flight__zoom">
          {follow ? "See the whole route" : "Follow the plane"}
        </button>
      </div>

      <div className="flight__controls">
        <button type="button" onClick={togglePlay} className="flight__button">
          {playing ? "Pause" : lost ? "Fly again" : "Play"}
        </button>
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="flight__button" aria-label="Previous stop">
          ←
        </button>
        <input
          type="range"
          min={0}
          max={last}
          value={index}
          onChange={(e) => go(Number(e.target.value))}
          aria-label="Stop on the route"
          aria-valuetext={`${step.date}, ${step.city}`}
          className="flight__slider"
        />
        <button type="button" onClick={() => go(index + 1)} disabled={lost} className="flight__button" aria-label="Next stop">
          →
        </button>
        <button type="button" onClick={toggleSound} aria-pressed={sound} className="flight__button">
          {sound ? "Engines on" : "Engines off"}
        </button>
      </div>

      <div className="flight__stop-info" aria-live={playing ? "off" : "polite"}>
        <div className="flight__stop-text">
          <p className="flight__date">
            {step.date}, 1937 ·{" "}
            {lost ? "Never arrived" : `${step.miles.toLocaleString("en-US")} miles flown`}
          </p>
          <p className="flight__city">
            {step.city}
            <span className="flight__place">{step.place}</span>
          </p>
          {step.note && <p className="flight__note">{step.note}</p>}
        </div>

        {step.photo && (
          <figure className="flight__figure">
            <Image
              src={step.photo.src}
              width={step.photo.width}
              height={step.photo.height}
              alt={step.photo.alt}
              sizes="(max-width: 768px) 88vw, 320px"
              className="encounter__photo"
            />
            <PhotoCredit photo={step.photo} />
          </figure>
        )}

        {lost && (
          <ol className="flight__radio" aria-label="What the Itasca heard">
            {radioLog.map((entry) => (
              <li key={entry.time}>
                <span className="flight__radio-time">{entry.time}</span>
                <span>{entry.text}</span>
              </li>
            ))}
            <li className="flight__silence">
              <span className="flight__radio-time" />
              <span>Then nothing.</span>
            </li>
          </ol>
        )}
      </div>

      <details className="flight__all">
        <summary>Every stop, as a list</summary>
        <ol>
          {steps.map((s, i) => (
            <li key={i}>
              {s.date}: {s.city}, {s.place}
              {i === last && " (never arrived)"}
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
