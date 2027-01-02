"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { FlightStep, LastFlightData } from "@/lib/last-flight";
import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { lyrics } from "@/lib/lyrics";
import { playSong, toggle, useRadio } from "@/lib/radio";
import MapLife, { Itasca } from "./amelia/MapLife";
import { heardAt, landingOf, lineAt, LOST_AT, scheduleOf, secondsAt, SONG, STARTS, WHOLE, whereAt, type Spot } from "./amelia/schedule";
import { hourAt, momentsAt, QUIET, Sky, type Moments } from "./amelia/sky";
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
const LEG_MS = 1500;
const PACIFIC_MS = 30_000;
const LOOK_MS = 1600;
const WORD_MS = 240;
const waitAt = ({ note, photo, art }: FlightStep) => 900 + (note ? note.split(" ").length * WORD_MS : 0) + (photo || art ? LOOK_MS : 0);

/** How close the camera is when it follows the plane. On a phone the whole world doesn’t fit, so it always follows. */
const NEAR = 2.3;
const NEAR_PHONE = 2.6;
const PHONE = 768;

const LABEL_OFFSET = { above: [0, -9], below: [0, 17], left: [-9, 4] } as const;
/** How close, in map units, a stop has to be for the plane's own label to cover it */
const CROWDED = 62;

const OCEANS: { x: number; y: number; name: UIText }[] = [
  { x: 262, y: 153, name: "Atlantic Ocean" },
  { x: 628, y: 303, name: "Indian Ocean" },
  { x: 902, y: 153, name: "Pacific Ocean" },
];

const PLANE = "M11.4 0 L10.6 -1.5 L7 -2 L3.4 -2 L2.2 -5 L1.2 -11.6 L-1.4 -11.6 L-2 -5 L-2 -2 L-7.6 -1.2 L-8 -4.8 L-10.2 -4.8 L-10 0 L-10.2 4.8 L-8 4.8 L-7.6 1.2 L-2 2 L-2 5 L-1.4 11.6 L1.2 11.6 L2.2 5 L3.4 2 L7 2 L10.6 1.5 Z";
const ENGINES = [-4.3, 4.3];

/** Names near the edges are pushed inwards: half of the name has to fit on each side */
const inside = (x: number, name: string, width: number, letter = 5.1) => {
  const half = name.length * letter + 6;
  return Math.min(width - half, Math.max(half, x));
};

function StopLabel({ step, down = 0 }: { step: FlightStep; down?: number }) {
  const side = step.label ?? "above";
  const [dx, dy] = LABEL_OFFSET[side];
  return (
    <text x={side === "left" ? step.x + dx : inside(step.x, step.city, 1000)} y={step.y + dy + down} textAnchor={side === "left" ? "end" : "middle"} className="flight__label">
      {step.city}
    </text>
  );
}

const SIZES = "(max-width: 768px) 46vw, 400px";

/** What there was to see at a stop */
function Picture({ step: { photo, art } }: { step: FlightStep }) {
  if (photo) {
    return (
      <figure className="flight__figure">
        <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes={SIZES} className="encounter__photo" />
        <PhotoCredit photo={photo} />
      </figure>
    );
  }
  return art ? <Image src={art.src} width={960} height={640} alt={art.alt} sizes={SIZES} className="flight__art" /> : null;
}

const between = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, low: number, high: number) => (low > high ? (low + high) / 2 : Math.min(high, Math.max(low, v)));

export default function LastFlight({ steps, grid, equatorY, dateLine, dateLineX, joniRoad, radioLog, width, height }: Props) {
  const t = useT();
  const last = steps.length - 1;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [follow, setFollow] = useState(false);
  /** The plane is in the air, on its way to the next stop */
  const [flying, setFlying] = useState(false);
  /** On the last leg, the message that the ship is hearing */
  const [heard, setHeard] = useState(-1);
  const [road, setRoad] = useState(false);
  const engines = useRef<Engines | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const under = useRef<SVGGElement>(null);
  const over = useRef<SVGGElement>(null);
  const plane = useRef<SVGGElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const legs = useRef<(SVGGElement | null)[]>([]);
  /** The player begins an instant before the second it is asked for: until it gets to this stop, the plane waits there */
  const arriving = useRef<number | null>(null);
  /** While the line is dragged the plane follows the hand, and the song waits for the end */
  const dragging = useRef(false);
  /** Where the plane is, and the second of the song, if there is one */
  const spot = useRef<Spot>({ stop: 0, way: 0, rest: 0 });
  const second = useRef<number | null>(null);
  /** When the plane flies by itself to another stop, or without the song: where it goes, and since when (null: since the next frame) */
  const glide = useRef<{ from: number; to: number; at: number | null } | null>(null);
  /** When it touched the ground, to know how long it has been there */
  const landed = useRef<number | null>(null);

  const schedule = useMemo(() => scheduleOf(steps), [steps]);
  const { arrivals } = schedule;
  const sung = useSungLine(SONG, STARTS);
  const songPlaying = useRadio((r) => r.slug === SONG && r.status === "playing");
  const songHere = useRadio((r) => r.slug === SONG && r.status !== "off" && r.status !== "failed");
  const moveSong = useMoveSong(SONG);
  const withSong = songHere && !playing;

  const step = steps[index];
  const lost = index === last;
  const ours = useRadio((r) => r.slug === SONG && r.until === WHOLE && (r.status === "playing" || r.status === "paused"));

  /** What the words say. The picture itself moves without React. */
  const tell = useCallback((stop: number, inTheAir: boolean, message: number) => {
    setIndex(stop);
    setFlying(inTheAir);
    setHeard(message);
  }, []);

  useSongClock(SONG, (seconds) => {
    if (playing || dragging.current) return;
    let now = whereAt(schedule, seconds);
    const wanted = arriving.current;
    if (wanted !== null) {
      if (seconds < arrivals[wanted] && seconds > arrivals[wanted] - 3) now = { stop: wanted, way: 0, rest: 0 };
      else arriving.current = null;
    }
    glide.current = null;
    spot.current = now;
    second.current = seconds;
    tell(now.stop, now.way > 0, heardAt(schedule, seconds));
  });
  useEffect(() => {
    if (!withSong) second.current = null;
  }, [withSong]);

  // Everything that moves, moved here: the plane, the camera, the line of the route, the light and the weather
  const mode = useRef({ playing, songPlaying, follow, index });
  useEffect(() => { mode.current = { playing, songPlaying, follow, index }; });
  useEffect(() => {
    const [el, box, top, bottom, screen] = [map.current, plane.current, over.current, under.current, canvas.current];
    if (!el || !box || !top || !bottom || !screen) return;
    let frame = 0;
    let before = performance.now();
    let visible = true;
    let quiet = 0;
    let seen = "";
    let zoom = 0;
    let turn = 0;
    let drawn = -1;
    let drift = 0;
    const centre = { x: steps[0].x, y: steps[0].y };
    const sky = new Sky(screen, steps, () => { quiet = 0; });

    /** Without the song, its own clock carries the plane from one stop to the next */
    const fly = (time: number) => {
      const going = glide.current;
      if (going) {
        going.at ??= time;
        const pacific = going.to === last && going.from >= last - 1 && mode.current.playing;
        const t = Math.min(1, (time - going.at) / (pacific ? PACIFIC_MS : LEG_MS));
        const at = between(going.from, going.to, pacific ? t * LOST_AT : t * t * (3 - 2 * t));
        const stop = Math.min(last - 1, Math.floor(at));
        spot.current = { stop, way: at - stop, rest: 1 };
        if (mode.current.playing) tell(stop, true, pacific ? heardAt(schedule, secondsAt(schedule, { stop, way: at - stop })) : -1);
        if (t < 1) return;
        glide.current = null;
        landed.current = time;
        spot.current = { stop: going.to, way: 0, rest: 0 };
        tell(going.to, false, -1);
        if (going.to === last) setPlaying(false);
        return;
      }
      if (!mode.current.playing) return;
      const { stop } = spot.current;
      landed.current ??= time;
      const wait = waitAt(steps[stop]);
      const rest = Math.min(1, (time - landed.current) / wait);
      spot.current = { stop, way: 0, rest };
      if (rest === 1 && stop < last) glide.current = { from: stop, to: stop + 1, at: time };
    };

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      const passed = Math.min(1, (time - before) / 1000);
      before = time;
      if (!visible) return;
      const still = isStill();
      const active = mode.current.playing || mode.current.songPlaying || dragging.current || glide.current !== null;
      fly(time);
      // With less motion, the map only moves while somebody makes it move
      const asked = `${spot.current.stop} ${spot.current.way} ${mode.current.follow}`;
      quiet = active || asked !== seen ? 0 : quiet + passed;
      seen = asked;
      if (still && quiet > 2.5) return;

      const now = spot.current;
      const sings = second.current;
      const moments: Moments = sings === null || dragging.current ? QUIET : momentsAt(sings);
      if (!still || active) drift += passed;

      // The plane
      const end = now.stop === last;
      const path = legs.current[end ? last : now.stop + 1]?.querySelector("path");
      let { x, y, angle } = steps[now.stop];
      const way = end ? LOST_AT : now.way;
      if (way > 0 && path) {
        const length = path.getTotalLength();
        const [at, ahead, behind] = [way, Math.min(1, way + 0.004), Math.max(0, way - 0.004)].map((part) => path.getPointAtLength(length * part));
        [x, y] = [at.x, at.y];
        angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
      }
      // It turns towards the next stop while it is on the ground, and never spins the long way round
      const flies = way > 0 && !end;
      const off = ((((angle - turn) % 360) + 540) % 360) - 180;
      turn += off * (1 - Math.exp(-passed * 7));
      const high = flies ? Math.min(1, Math.sin(Math.PI * way) * 1.15) : 0;
      const rough = steps[Math.min(last, now.stop + 1)].sky === "rain" ? 2.6 : steps[Math.min(last, now.stop + 1)].sky === "sand" ? 2 : 1;
      const roll = flies ? (Math.sin(drift * 2.1) + Math.sin(drift * 3.7) * 0.6) * 1.5 * rough : 0;
      const bob = flies ? Math.sin(drift * 2.9) * 0.28 * rough : 0;
      const wide = el.clientWidth <= PHONE;
      const size = (mode.current.follow || wide ? 1.05 : 1.75) * (1 + high * 0.28 + moments.sun * 0.5 + moments.icy * 0.25);
      box.style.transform = `translate(${x.toFixed(2)}px, ${(y + bob).toFixed(2)}px) rotate(${(turn + roll).toFixed(2)}deg) scale(${size.toFixed(3)}, ${(size * (1 - Math.abs(roll) * 0.012)).toFixed(3)})`;
      box.style.opacity = end ? "" : String(1 - Math.min(0.94, moments.ghost * 0.55 + moments.swallowed * 0.5));
      box.style.setProperty("--high", high.toFixed(3));
      // At this speed a propeller is a line that comes and goes
      box.style.setProperty("--blade", flies ? (0.35 + 0.65 * Math.abs(Math.cos(drift * 23))).toFixed(2) : "1");

      // The line of the route, as far as the plane. The last one never gets there.
      if (drawn !== now.stop) {
        legs.current.forEach((leg, i) => leg?.style.setProperty("--left", i > now.stop ? "1" : i === last ? String(1 - LOST_AT) : "0"));
        legs.current.forEach((leg, i) => { if (leg) leg.style.visibility = i <= now.stop ? "visible" : "hidden"; });
        drawn = now.stop;
      }
      const leg = legs.current[now.stop + 1];
      if (leg) {
        leg.style.visibility = now.way > 0 ? "visible" : "hidden";
        leg.style.setProperty("--left", String(1 - now.way));
      }

      // The camera
      const unit = Math.min(el.clientWidth / width, el.clientHeight / height) || 1;
      const all = Math.max(el.clientWidth / unit / width, el.clientHeight / unit / height);
      const near = wide ? NEAR_PHONE : mode.current.follow ? NEAR : all;
      const wanted = near + (all - near) * moments.above;
      const first = zoom === 0;
      zoom = first ? wanted : zoom + (wanted - zoom) * (1 - Math.exp(-passed * (moments.above > 0 ? 6 : 3.4)));
      const [halfX, halfY] = [el.clientWidth / unit / zoom / 2, el.clientHeight / unit / zoom / 2];
      const pull = first ? 1 : 1 - Math.exp(-passed * (mode.current.playing || sings !== null ? 9 : 6));
      centre.x += (x - centre.x) * pull;
      centre.y += (y - centre.y) * pull;
      const [cx, cy] = [clamp(centre.x, halfX, width - halfX), clamp(centre.y, halfY, height - halfY)];
      top.style.transform = bottom.style.transform = `translate(${width / 2}px, ${height / 2}px) scale(${zoom.toFixed(4)}) translate(${(-cx).toFixed(2)}px, ${(-cy).toFixed(2)}px)`;

      if (slider.current && !dragging.current) slider.current.value = String(now.stop + now.way);
      sky.paint({ x: cx, y: cy, scale: unit * zoom, hour: hourAt(steps, now) + moments.spin, spot: now, moments, passed, windy: !still || active });
    };
    frame = requestAnimationFrame(draw);
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { rootMargin: "80px" });
    watch.observe(el);
    const resized = new ResizeObserver(() => { quiet = 0; zoom = 0; });
    resized.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      resized.disconnect();
    };
  }, [steps, schedule, last, width, height, tell]);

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

  /** Takes the plane to a stop, and the song with it. To the next one, or the one before, it flies. */
  const go = (next: number) => {
    const stop = Math.min(last, Math.max(0, next));
    setPlaying(false);
    setRoad(false);
    // If she is singing, the song goes to that stop too
    arriving.current = stop;
    const at = arrivals[stop];
    if (songPlaying) {
      playSong(SONG, at, WHOLE);
    } else {
      const from = spot.current.stop + spot.current.way;
      second.current = null;
      // The last leg has no landing
      if (!moveSong(at) && Math.abs(stop - from) <= 1 && stop !== last && from < last) glide.current = { from, to: stop, at: null };
      else {
        glide.current = null;
        spot.current = { stop, way: 0, rest: 0 };
      }
    }
    tell(stop, false, -1);
  };

  /** The line in the hand: the plane goes along the route with it, and the words are those of the nearest stop */
  const drag = (value: number) => {
    const stop = Math.min(last - 1, Math.floor(value));
    const way = value >= last ? 0 : value - stop;
    glide.current = null;
    second.current = null;
    setPlaying(false);
    setRoad(false);
    spot.current = value >= last ? { stop: last, way: 0, rest: 0 } : { stop, way, rest: 1 };
    if (stop === last - 1 && way > 0.25) tell(stop, true, heardAt(schedule, secondsAt(schedule, { stop, way })));
    else tell(Math.round(value), way > 0.12 && way < 0.88, -1);
  };
  const drop = () => {
    if (!dragging.current) return;
    dragging.current = false;
    const { stop, way } = spot.current;
    // Over the Pacific it stays where it was left
    const pacific = stop === last - 1 && way > 0.25;
    const at = pacific ? secondsAt(schedule, spot.current) : arrivals[Math.round(stop + way)];
    if (songPlaying) playSong(SONG, at, WHOLE);
    else if (!moveSong(at) && !pacific && way > 0) glide.current = { from: stop + way, to: Math.round(stop + way), at: null };
    arriving.current = pacific ? null : Math.round(stop + way);
  };

  const togglePlay = () => {
    if (!playing && songPlaying) toggle();
    second.current = null;
    glide.current = null;
    setRoad(false);
    if (!playing) {
      const { stop, way } = spot.current;
      const start = lost ? 0 : stop;
      if (!lost && way > 0) glide.current = { from: stop + way, to: stop + 1, at: null };
      else spot.current = { stop: start, way: 0, rest: 0 };
      landed.current = null;
      tell(start, !lost && way > 0, -1);
    }
    setPlaying(!playing);
  };

  const toggleSound = () => {
    engines.current ??= startEngines();
    setSound(!sound);
  };

  const startSong = () => {
    arriving.current = index && !lost ? index : null;
    setPlaying(false);
    setRoad(false);
    setFollow(true);
    // The bar of the player comes down over the top of the window: the words and the map have to stay under it
    const place = stage.current?.getBoundingClientRect();
    if (place && (place.top < COVERED || Math.min(place.bottom, place.top + 560) > window.innerHeight - BELOW)) {
      window.scrollBy({ top: place.top - COVERED, behavior: isStill() ? "auto" : "smooth" });
    }
  };

  const message = heard >= 0 && !lost ? radioLog[heard] : null;
  const atTucson = step.city === "Tucson";
  const next = steps[index + 1];
  const line = withSong && sung >= 0 ? sung : lineAt(arrivals[index]);
  const alarm = withSong && landingOf(sung) === index && !flying;
  /** From the first stop, the song begins with the guitar; from any other, where the plane is */
  const from = ours || index === 0 || lost ? 0 : arrivals[index];

  return (
    <div ref={panel} className={`flight${lost ? " flight--lost" : ""}${withSong ? " flight--song" : ""}${songPlaying ? " flight--singing" : ""}${playing ? " flight--playing" : ""}${withSong && (sung === 9 || sung === 10) ? " flight--postcard" : ""}`}>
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

        <div ref={map} className={`flight__map${follow ? " flight__map--follow" : ""}`}>
          <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            <g ref={under} className="flight__camera">
              <image href="/illustrations/amelia/world.webp" width={width} height={height} className="flight__land" />
              <path d={grid} className="flight__grid" />
              <path d={dateLine} className="flight__meridian" />
              <line x1={0} x2={width} y1={equatorY} y2={equatorY} className="flight__meridian" />
              {OCEANS.map(({ x, y, name }) => (
                <text key={name} x={x} y={y} className="flight__ocean">
                  {t(name).split(" ").map((word, i) => <tspan key={word} x={x} dy={i * 15}>{word}</tspan>)}
                </text>
              ))}
              <text x={8} y={equatorY - 5} className="flight__line-name">{t("Equator")}</text>
              {!lost && (
                <text transform={`translate(${dateLineX - 5} ${height - 8}) rotate(-90)`} className="flight__line-name">{t("Date line")}</text>
              )}
              <MapLife />
            </g>
          </svg>
          <canvas ref={canvas} aria-hidden="true" className="flight__sky" />
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={t("Map of Earhart’s route eastward from California to the Pacific")} className="flight__over">
            <g ref={over} className="flight__camera">
              {index >= 1 && index <= 3 && <path d={joniRoad} className={`flight__road${road ? " flight__road--lit" : ""}`} />}
              {lost && <path d={step.path ?? ""} pathLength={1} className="flight__never" />}
              {steps.map((s, i) => s.path && (
                <g key={i} ref={(leg) => { legs.current[i] = leg; }} className="flight__leg">
                  <path d={s.path} pathLength={1} className="flight__glow" />
                  <path d={s.path} pathLength={1} className="flight__line" />
                </g>
              ))}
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
              {index >= last - 1 && <Itasca x={steps[last].x} y={steps[last].y} />}
              {steps.map((s, i) =>
                s.label && Math.hypot(s.x - step.x, s.y - step.y) > CROWDED ? <StopLabel key={i} step={s} down={i === last ? 12 : 0} /> : null
              )}
              {lost && [14, 26, 40].map((r) => (
                <circle key={r} cx={step.x} cy={step.y} r={r} className="flight__signal" />
              ))}
              {alarm && !lost && <circle cx={step.x} cy={step.y} r={15} className="flight__touch" />}
              <g ref={plane} className="flight__plane" style={{ transform: `translate(${steps[0].x}px, ${steps[0].y}px)` }}>
                <path d={PLANE} className="flight__shadow" />
                {ENGINES.map((y) => <rect key={y} x={0} y={y - 1} width={4.6} height={2} rx={0.9} className="flight__engine" />)}
                <path d={PLANE} className="flight__body" />
                <path d="M2.2 -5 L1.2 -11.6 L0.3 -11.6 L1.2 -5 Z M2.2 5 L1.2 11.6 L0.3 11.6 L1.2 5 Z M-8 -4.8 L-8.8 -4.8 L-8.5 -1 L-7.6 -1.2 Z M-8 4.8 L-8.8 4.8 L-8.5 1 L-7.6 1.2 Z" className="flight__stripe" />
                <path d="M7.2 -1.1 L8.7 -0.9 L8.7 0.9 L7.2 1.1 Z" className="flight__glass" />
                {ENGINES.map((y) => <line key={y} x1={5} x2={5} y1={y - 2.7} y2={y + 2.7} className="flight__blade" />)}
              </g>
              <text
                x={inside(step.x, step.city, width, 5.9)}
                y={step.y + (lost ? 60 : -21)}
                className={`flight__label flight__label--here${flying ? " flight__label--left" : ""}`}
              >
                {step.city}
              </text>
            </g>
          </svg>
        </div>

        <div className="flight__play">
          <Listen slug={SONG} from={from} until={WHOLE} label="Fly with the song" onStart={startSong} />
          <button type="button" onClick={togglePlay} className="flight__button">
            {t(playing ? "Pause" : lost ? "Fly again" : "Fly without music")}
          </button>
        </div>

        <div className="flight__controls">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="flight__button" aria-label={t("Previous stop")}>
            ←
          </button>
          <input
            ref={slider}
            type="range"
            min={0}
            max={last}
            step="any"
            defaultValue={0}
            onChange={(e) => {
              if (dragging.current) drag(Number(e.target.value));
              else go(Math.round(Number(e.target.value)));
            }}
            onKeyDown={(e) => {
              const to = { ArrowRight: index + 1, ArrowUp: index + 1, ArrowLeft: index - 1, ArrowDown: index - 1, PageUp: index + 5, PageDown: index - 5, Home: 0, End: last }[e.key];
              if (to === undefined) return;
              e.preventDefault();
              go(to);
            }}
            aria-label={t("Stop on the route")}
            aria-valuetext={`${step.date}, ${step.city}`}
            onPointerDown={() => { dragging.current = true; }}
            onPointerUp={drop}
            onPointerCancel={drop}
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
              {t("{date}, 1937", { date: message ? steps[last].date : step.date })}{" "}
              <span className="flight__miles">
                {lost ? t("Never arrived") : message ? message.time : t("{miles} miles flown", {
                  miles: step.miles.toLocaleString("en-US"),
                  // To the nearest ten, with the thin space that Spanish puts in large numbers
                  km: String(Math.round(step.miles * 0.1609344) * 10).replace(/\B(?=(\d{3})+$)/g, "\u202f"),
                })}
              </span>
            </p>
            <p className="flight__city">
              {message ? t("Over the Pacific") : step.city}
              <span className="flight__place">{message ? t("What the Itasca heard") : step.place}</span>
            </p>
            <p key={message?.time ?? (road ? "road" : index)} className="flight__note">
              {message ? message.text : road
                ? t("Joni crosses Arizona in 1976, alone in a car, on her way home from Maine. She is 32; Amelia was 39. Both tell the trip while they make it: one in songs, the other in articles for the newspapers.")
                : step.note}
            </p>
            {atTucson && (
              <button type="button" onClick={() => setRoad(!road)} aria-pressed={road} className="flight__button flight__joni">
                {t(road ? "Back to 1937" : "And Joni, in 1976?")}
              </button>
            )}
          </div>

          <Picture key={message ? "radio" : index} step={message ? steps[last] : step} />
          {/* The next one comes early, so that it doesn’t arrive after the plane */}
          {(next?.art ?? next?.photo) && (
            <Image src={(next.art ?? next.photo)!.src} width={960} height={640} alt="" aria-hidden="true" loading="eager" sizes={SIZES} className="flight__ahead" />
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
