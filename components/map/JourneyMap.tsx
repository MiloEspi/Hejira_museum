"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { useSay, useT } from "@/components/i18n/hooks";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import RadioSlot from "@/components/radio/RadioSlot";
import RadioStrip from "@/components/radio/RadioStrip";
import { JOURNEYS, getJourneyBySlug } from "@/lib/journey-data";
import { RIDES } from "@/lib/map-rides";
import { JOURNEY_SONGS, PASSES, SONG_PLACES, SOURCES, STOPS } from "@/lib/map-stops";
import { PHOTOS } from "@/lib/photos";
import { MAP_HEIGHT, MAP_WIDTH, ROUTES, legsOf, project, type Segment } from "@/lib/routes-coords";
import type { Translate } from "@/lib/i18n";
import type { Say } from "@/lib/say";
import { SONGS, getSongBySlug, type JourneySlug } from "@/lib/songs-data";
import Keepsake from "./Keepsake";
import MapView, { placed, type MapTarget } from "./MapView";
import PhotoPlate from "./PhotoPlate";
import SongCard from "./SongCard";
import SongCut, { cutSize } from "./SongCut";
import StopCard, { Note } from "./StopCard";
import { TicketFace, Way } from "./Ticket";
import Vehicle from "./Vehicle";

/* ───────── The three routes, on paper ───────── */

const DRAWN = Object.fromEntries(
  JOURNEYS.map(({ slug }) => {
    const points = ROUTES[slug].map((w) => project(w.coords));
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    // New York is almost at the edge of the drive: leave room for its label
    const room = slug === "solo" ? 45 : 0;
    const segments = legsOf(slug);
    const box: [number, number, number, number] = [
      Math.min(...xs),
      // The vehicle stands above the highest stop
      Math.min(...ys) - (Math.max(...ys) - Math.min(...ys)) * 0.05,
      Math.max(...xs) + room,
      Math.max(...ys),
    ];
    return [slug, {
      points,
      segments,
      box,
      /** How far from the start each waypoint is */
      far: segments.reduce((list, s) => [...list, list[list.length - 1] + s.length], [0]),
      /** For each stop, its place along the route */
      stops: STOPS[slug].map((stop) => ROUTES[slug].findIndex((w) => w.id === stop.id)),
    }];
  }),
) as Record<JourneySlug, {
  points: [number, number][];
  segments: Segment[];
  box: [number, number, number, number];
  far: number[];
  stops: number[];
}>;

/** The names on the land have a clearing in the drawing: moving one means painting it again (mapa.py) */
const REGIONS: { text: string; coords: [number, number]; turn?: number }[] = [
  { text: "Pacific Ocean", coords: [-127.2, 40], turn: -76 },
  { text: "Atlantic Ocean", coords: [-70.2, 34.6], turn: -8 },
  { text: "Gulf of Mexico", coords: [-91.6, 26], turn: -4 },
  { text: "Canada", coords: [-91.6, 53.4], turn: -1 },
  { text: "Saskatchewan", coords: [-106, 55.5], turn: 3 },
  { text: "Ontario", coords: [-86.5, 50.6], turn: -3 },
  { text: "the Rockies", coords: [-105.6, 45.2], turn: 2 },
  { text: "the plains", coords: [-96.3, 41.3] },
  { text: "the desert", coords: [-107.2, 31.2], turn: 2 },
  { text: "Texas", coords: [-99.6, 31.6] },
  { text: "the South", coords: [-86.4, 31.9], turn: -3 },
];

/** Where the names of the stops need the paper for themselves */
const QUIET_LAND: Partial<Record<JourneySlug, string[]>> = {
  guerin: ["Texas"],
  solo: ["Texas", "the South", "the desert"],
};

/** The nine songs, with room for their names */
const ALL: [number, number, number, number] = [240, 80, 1210, 770];

/** On the Gulf the stops are so close that the car would sit on the next name */
const ELBOW_ROOM: Record<JourneySlug, number> = { thunder: 0, guerin: 0, solo: 88 };

/** Elsewhere it is a few names at a time. While you are at the first, the others keep quiet. */
const IN_THE_WAY: Record<string, string[]> = {
  "thunder/niagara": ["toronto"],
  "thunder/toronto": ["niagara"],
  "guerin/lafayette": ["cincinnati", "college-park"],
  "guerin/durham": ["college-park"],
  "guerin/cincinnati": ["lafayette"],
  "guerin/boston": ["new-haven"],
  "guerin/new-haven": ["boston"],
  "guerin/college-park": ["durham"],
  "solo/damariscotta": ["new-york"],
  "solo/arizona": ["los-angeles"],
};
/** The same, only on a small screen */
const IN_THE_WAY_PHONE: Record<string, string[]> = {
  "solo/boulder": ["arizona"],
  "thunder/bangor": ["quebec", "augusta"],
  "solo/fort-worth": ["new-orleans"],
};

const PHONE_ZOOM: Record<JourneySlug, number> = { thunder: 1.7, guerin: 1.7, solo: 1.9 };

/* ───────── The address remembers the stop: #solo/4 ───────── */

interface Place {
  journey: JourneySlug | null;
  /** 0 is before setting off */
  stop: number;
}

function readPlace(hash: string): Place {
  const [name, number] = hash.replace("#", "").split("/");
  const journey = JOURNEYS.find((j) => j.slug === name)?.slug ?? null;
  if (!journey) return { journey: null, stop: 0 };
  const stop = Math.trunc(Number(number)) || 0;
  return { journey, stop: Math.min(Math.max(stop, 0), STOPS[journey].length) };
}

const CHANGE = "hejira:place";
function subscribe(callback: () => void) {
  const events = ["hashchange", "popstate", CHANGE];
  events.forEach((name) => window.addEventListener(name, callback));
  return () => events.forEach((name) => window.removeEventListener(name, callback));
}

function goTo(journey: JourneySlug | null, stop = 0) {
  const hash = journey ? `#${journey}${stop ? `/${stop}` : ""}` : "";
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${hash}`);
  window.dispatchEvent(new Event(CHANGE));
  // After the new card is there: its height moves the page
  if (stop) requestAnimationFrame(showMap);
}

/** On a phone the map may be out of sight, above the text. The trip is worth seeing. */
function showMap() {
  const frame = document.querySelector(".map-view__frame")?.getBoundingClientRect();
  const bar = document.querySelector(".map-travel")?.getBoundingClientRect();
  if (!frame || !bar || (frame.top >= 0 && frame.bottom <= bar.top + 1)) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: frame.top - 12, behavior: still ? "auto" : "smooth" });
}

/* ───────── The vehicle ───────── */

/** Places along a route: 3.5 is half of the way from the fourth waypoint to the fifth */
function toDistance(journey: JourneySlug, at: number) {
  const { far, segments } = DRAWN[journey];
  const leg = Math.min(Math.floor(at), segments.length - 1);
  return far[leg] + (at - leg) * segments[leg].length;
}

function fromDistance(journey: JourneySlug, distance: number) {
  const { far, segments } = DRAWN[journey];
  const next = far.findIndex((d) => d > distance);
  const leg = next < 0 ? segments.length - 1 : next - 1;
  return leg + (distance - far[leg]) / segments[leg].length;
}

/**
 * The vehicle goes to each stop at the pace of a vehicle. It also does with reduced motion:
 * it only moves because the visitor sent it, and the way it goes is what the map is for.
 * The page around it stays still.
 */
function useTravel(journey: JourneySlug | null, target: number) {
  const [state, setState] = useState({ journey, at: target });
  // On another journey, the vehicle is already waiting there
  const at = state.journey === journey ? state.at : target;
  const from = useRef(at);

  useEffect(() => {
    from.current = at;
  });

  useEffect(() => {
    const start = from.current;
    if (!journey) return;
    const [x0, y0, x1, y1] = DRAWN[journey].box;
    const a = toDistance(journey, start);
    const b = toDistance(journey, target);
    const time = a === b ? 0 : Math.min(4200, 900 + (Math.abs(b - a) / Math.hypot(x1 - x0, y1 - y0)) * 3800);
    let frame = 0;
    let first = 0;
    const tick = (now: number) => {
      first ||= now;
      const t = time ? Math.min(1, (now - first) / time) : 1;
      const eased = (1 - Math.cos(Math.PI * t)) / 2;
      setState({ journey, at: t === 1 ? target : fromDistance(journey, a + (b - a) * eased) });
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [journey, target]);

  return at;
}

function whereIs(journey: JourneySlug, at: number, back: boolean) {
  const { points, segments } = DRAWN[journey];
  const leg = Math.min(Math.floor(at), segments.length - 1);
  const t = at - leg;
  const point = t === 0 ? points[leg] : segments[leg].at(t);
  // Standing still, it keeps facing the way it came; before setting off, the way it will go
  const [behind, ahead] = t > 0
    ? [segments[leg].at(Math.max(0, t - 0.05)), point]
    : at === 0 ? [points[0], points[1]] : [segments[leg - 1].at(0.9), point];
  return { point, facing: (ahead[0] > behind[0]) !== back ? "right" as const : "left" as const };
}

/** At a stop it stands above the dot and the label. On the way it comes down to the road. */
function liftOf(journey: JourneySlug, at: number, from: number, to: number) {
  const [x0, y0, x1, y1] = DRAWN[journey].box;
  const now = toDistance(journey, at);
  const near = Math.min(...[from, to].map((i) => Math.abs(now - toDistance(journey, i))));
  return 30 - 25 * Math.min(1, near / (Math.hypot(x1 - x0, y1 - y0) * 0.07));
}

/** How full the bar is: every stop is one step, however far away */
function progressOf(journey: JourneySlug, at: number) {
  const { stops } = DRAWN[journey];
  const next = stops.findIndex((i) => i > at);
  if (next < 0) return 1;
  const from = toDistance(journey, stops[next - 1]);
  const to = toDistance(journey, stops[next]);
  return (next - 1 + (toDistance(journey, at) - from) / (to - from)) / (stops.length - 1);
}

/** "November 29, 1975" is on the page. On the map the year is always the same. */
const shortDate = (date: string) => date.replace(/(,| de)? 197\d$/, "");

/* ───────── Where a song is, on hover ───────── */

const CANADA = ["Saskatchewan", "British Columbia"];

/** "Beale Street, Memphis, Tennessee" is a place, and the region it is in */
function placeOf(slug: string, say: Say, t: Translate) {
  const english = SONG_PLACES[slug].where;
  const country = CANADA.some((region) => english.endsWith(region)) ? t("Canada") : t("United States");
  const where = say(english);
  const comma = where.lastIndexOf(", ");
  return { name: where.slice(0, comma), region: `${where.slice(comma + 2)}, ${country}` };
}

/** The night and the hall of a small dot */
const hall = (pass: { date: string; venue: string }, say: Say) => ({ ...say(pass), venue: say(pass.venue) });

/** A label with the city, the night and the hall */
function DotTip({ city, date, venue }: { city: string; date: string; venue?: string }) {
  return (
    <span className="map-tip">
      <small className="map-tip__date">{date}</small>
      <strong>{city}</strong>
      {venue && <small>{venue}</small>}
    </span>
  );
}

/** The label opens under the marker: keep it inside the map, wherever that has been dragged */
function fitTip(marker: HTMLElement) {
  const tip = marker.querySelector<HTMLElement>(".map-tip");
  const frame = marker.closest(".map-view__frame")?.getBoundingClientRect();
  if (!tip || !frame) return;
  const { left, width, top, bottom } = marker.getBoundingClientRect();
  const center = left + width / 2;
  const half = tip.offsetWidth / 2 + 8;
  const nudge = Math.max(frame.left + half - center, 0) || Math.min(frame.right - half - center, 0);
  tip.style.setProperty("--nudge", `${nudge}px`);
  // The name of the song may be on that side too: 42px
  const room = tip.offsetHeight + 50;
  // Nor under the zoom buttons
  const zoom = marker.closest(".map-view__frame")?.parentElement?.querySelector(".map-view__zoom")?.getBoundingClientRect();
  const floor = zoom && center + nudge + half > zoom.left ? zoom.top : frame.bottom;
  tip.toggleAttribute("data-above", bottom + room > floor && top - room > frame.top);
}

/* ───────── What comes next ───────── */

/** The next stop, and after the last one the next journey. Its colour is the journey it leads to. */
function wayOn(journey: JourneySlug, stop: number, say: Say, t: Translate) {
  const next = STOPS[journey][stop];
  if (next) {
    const city = ROUTES[journey].find((w) => w.id === next.id)!.city;
    return { journey, stop: stop + 1, small: stop ? t("Next stop|on the map") : t("Start in"), big: say(city).replace(/[¿?]/g, "") };
  }
  const after = JOURNEYS[JOURNEYS.findIndex((j) => j.slug === journey) + 1];
  return after
    ? { journey: after.slug, stop: 0, small: t("Next journey"), big: say(after.name) }
    : { journey: null, stop: 0, small: t("Back to"), big: t("The nine songs") };
}

/* ───────── The map ───────── */

export default function JourneyMap() {
  const t = useT();
  const say = useSay();
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const { journey, stop } = useMemo(() => readPlace(hash), [hash]);
  const [openSong, setOpenSong] = useState<string | null>(null);
  /** The small dot that a finger has opened, and where the vehicle was then */
  const [open, setOpen] = useState<{ hash: string; i: number } | null>(null);
  const openDot = open?.hash === hash ? open.i : -1;
  const cardRef = useRef<HTMLElement>(null);

  const stops = useMemo(() => (journey ? say(STOPS[journey]) : []), [journey, say]);
  const current = stop > 0 ? stops[stop - 1] : null;
  const target = journey ? DRAWN[journey].stops[Math.max(0, stop - 1)] : 0;
  const at = useTravel(journey, target);
  const moving = at !== target;
  const vehicle = journey ? whereIs(journey, at, moving && at > target) : null;
  /** The leg that brought us here: from the stop before this one */
  const lastLeg = journey && stop > 1 ? DRAWN[journey].stops[stop - 2] : target;
  /** The concert it has just gone through */
  const passing = journey && moving
    ? ROUTES[journey][at < target ? Math.floor(at) : Math.ceil(at)]
    : undefined;
  const passed = passing && say(PASSES[`${journey}/${passing.id}`]);
  const way = journey ? wayOn(journey, stop, say, t) : null;
  const song = openSong && !journey ? getSongBySlug(openSong) : undefined;

  const choose = (next: JourneySlug | null) => {
    setOpenSong(null);
    goTo(next);
  };

  const closeSong = useCallback(() => {
    setOpenSong(null);
    if (openSong) document.getElementById(`marker-${openSong}`)?.focus();
  }, [openSong]);

  useEffect(() => {
    if (!song) return;
    cardRef.current?.focus({ preventScroll: true });
  }, [song]);

  useEffect(() => {
    if (!song) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSong();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [song, closeSong]);

  useEffect(() => {
    if (openDot < 0) return;
    const dot = document.querySelector<HTMLElement>(".map-dot.is-open");
    if (dot) fitTip(dot);
  }, [openDot]);

  const mapTarget: MapTarget = journey
    ? {
        key: `${journey}/${stop}`,
        box: DRAWN[journey].box,
        center: vehicle?.point ?? DRAWN[journey].points[target],
        following: moving,
        phoneZoom: PHONE_ZOOM[journey],
      }
    : { key: "all", box: ALL, center: [960, 430] };

  /**
   * A click near a stop goes there. The slider and the buttons do the same for the keyboard.
   * A small dot only says what it is; the list under the map says it too.
   */
  const pickStop = (x: number, y: number, k: number) => {
    if (!journey) {
      if (openSong) closeSong();
      return;
    }
    const { points, stops: indexes } = DRAWN[journey];
    const distances = points.map((p) => Math.hypot(p[0] - x, p[1] - y) * k);
    const nearest = Math.min(...distances);
    if (nearest > 30) {
      setOpen(null);
      return;
    }
    // The drive ends where it began: the first stop wins
    const i = distances.indexOf(nearest);
    if (indexes.includes(i)) goTo(journey, indexes.indexOf(i) + 1);
    else setOpen(openDot === i ? null : { hash, i });
  };

  return (
    <div className="map-page" data-journey={journey ?? undefined}>
      <header className="map-head">
        <div>
          <h1>Hejira</h1>
          <p>{t("a map of three journeys, 1975 – 1976")}</p>
        </div>
        <RadioStrip />
        <LanguageSwitch />
        <div className="map-tabs" role="group" aria-label={t("What the map shows")}>
          <button type="button" aria-pressed={!journey} onClick={() => choose(null)}>
            <strong>{t("Nine songs")}</strong>
            <span>{t("All of the map")}</span>
          </button>
          {JOURNEYS.map((j) => (
            <button key={j.slug} type="button" data-journey={j.slug} aria-pressed={journey === j.slug} onClick={() => choose(j.slug)}>
              <strong>{say(j.name)}</strong>
              <span>{say(j.dateRange)}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="map-body">
        <div className="map-body__map">
          <MapView
            target={mapTarget}
            onPick={pickStop}
            label={journey ? t("Map of the {journey}", { journey: say(getJourneyBySlug(journey).name) }) : t("Map of the nine songs")}
            around={!journey && <><Keepsake what="feather" /><Keepsake what="motel-key" /></>}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a backdrop that has to stretch with the zoom */}
            <img className="map-paint" src="/maps/journey-ground.webp" alt="" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="map-paint" src="/maps/journey-lines.svg" alt="" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="map-paint" src="/maps/journey-relief.webp" srcSet="/maps/journey-relief-small.webp 1800w, /maps/journey-relief.webp 3600w" sizes="(max-width: 900px) 900px, 3600px" alt="" draggable={false} />

            {REGIONS.filter((region) => !journey || !QUIET_LAND[journey]?.includes(region.text)).map((region) => (
              <span key={region.text} className="map-region" aria-hidden="true" style={{ ...placed(project(region.coords)), rotate: `${region.turn ?? 0}deg` }}>
                {say(region.text)}
              </span>
            ))}

            <svg className="map-routes" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
              {JOURNEYS.map(({ slug }) => (
                <g key={slug} data-journey={slug} className={!journey ? "is-quiet" : slug === journey ? "is-chosen" : "is-faint"}>
                  <path className="map-routes__edge" d={DRAWN[slug].segments.map((segment) => segment.d).join("")} />
                  {DRAWN[slug].segments.map((segment, i) => <path key={i} d={segment.d} />)}
                  {slug === journey && DRAWN[slug].segments.map((segment, i) => i < at && (
                    <path
                      key={i}
                      d={at >= i + 1 ? segment.d : segment.upTo(at - i)}
                      className={i >= lastLeg ? "is-done is-latest" : "is-done"}
                    />
                  ))}
                </g>
              ))}
            </svg>

            {journey && ROUTES[journey].map((waypoint, i) => {
              const n = DRAWN[journey].stops.indexOf(i);
              const point = DRAWN[journey].points[i];
              // The drive ends where it began: one label is enough
              const again = i > 0 && point.join() === DRAWN[journey].points[0].join();
              if (n < 0) {
                return (
                  <span
                    key={waypoint.id}
                    className={`map-pass map-dot${i <= at ? " is-seen" : ""}${openDot === i ? " is-open" : ""}`}
                    aria-hidden="true"
                    style={placed(point)}
                    onPointerEnter={(e) => fitTip(e.currentTarget)}
                  >
                    <DotTip city={say(waypoint.city)} {...hall(PASSES[`${journey}/${waypoint.id}`], say)} />
                  </span>
                );
              }
              const s = stops[n];
              const near = Math.abs(n + 1 - Math.max(1, stop)) <= 1;
              const [hx, hy] = DRAWN[journey].points[target];
              const gap = Math.hypot(point[0] - hx, point[1] - hy);
              const here = stop === n + 1;
              const spot = `${journey}/${current?.id}`;
              const crowded = stop > 0 && !here && (gap === 0 || gap < ELBOW_ROOM[journey] || IN_THE_WAY[spot]?.includes(s.id));
              return (
                <span
                  key={waypoint.id}
                  className={`map-stop map-dot${here ? " is-here" : ""}${IN_THE_WAY_PHONE[spot]?.includes(s.id) ? " is-in-the-way" : ""}${near ? " is-near" : ""}${i <= at ? " is-seen" : ""}`}
                  data-side={s.side}
                  aria-hidden="true"
                  style={placed(point)}
                  onPointerEnter={(e) => fitTip(e.currentTarget)}
                >
                  <i>{here ? stop : s.songs && <Note />}</i>
                  {(here || !again) && !crowded && (
                    <b>{say(waypoint.city)}{here && <small>{shortDate(s.date)}</small>}</b>
                  )}
                  {!here && !again && <DotTip city={s.title} date={shortDate(s.date)} venue={s.venue && say(s.venue.name)} />}
                </span>
              );
            })}

            {passing && passed && (
              <span key={passing.id} className="map-passing" aria-hidden="true" style={placed(project(passing.coords))}>
                <small>{passed.date}</small> {say(passing.city)}
              </span>
            )}

            {journey && vehicle && (
              <span className="map-vehicle" style={{ ...placed(vehicle.point), marginTop: -liftOf(journey, at, lastLeg, target) }}>
                <Vehicle journey={journey} facing={vehicle.facing} />
              </span>
            )}

            {!journey && SONGS.map((s) => {
              const point = project(s.coords);
              const place = placeOf(s.slug, say, t);
              return (
                <button
                  key={s.slug}
                  id={`marker-${s.slug}`}
                  type="button"
                  className="map-marker"
                  data-journey={s.journey}
                  data-side={SONG_PLACES[s.slug].side}
                  data-map-x={point[0]}
                  data-map-y={point[1]}
                  aria-haspopup="dialog"
                  aria-expanded={openSong === s.slug}
                  aria-label={`${s.title}, ${say(SONG_PLACES[s.slug].where)}`}
                  style={{ ...placed(point), ...cutSize(s.slug) }}
                  onPointerEnter={(e) => fitTip(e.currentTarget)}
                  onFocus={(e) => fitTip(e.currentTarget)}
                  onClick={() => setOpenSong(s.slug)}
                >
                  <SongCut slug={s.slug} />
                  <b aria-hidden="true">{s.title}</b>
                  <i className="map-tip" aria-hidden="true">
                    <strong>{place.name}</strong>
                    <small>{place.region}</small>
                  </i>
                </button>
              );
            })}
          </MapView>

          {!journey && (
            <p className="map-hint">
              <span className="map-hint__touch">{t("Push the map sideways to look around. Two fingers bring it closer.")}</span>
              <span className="map-hint__mouse">{t("Drag the map to look around.")}</span>
            </p>
          )}

          {journey && way && (
            <div className="map-travel" role="group" aria-label={t("Travel the journey")}>
              <p className="map-travel__here" aria-hidden="true">
                {current ? (
                  <>
                    <time>{shortDate(current.date)}</time>
                    <span><strong>{current.title}</strong>{t(", stop {n} of {total}", { n: stop, total: stops.length })}</span>
                  </>
                ) : (
                  <>
                    <time>{shortDate(stops[0].date)}</time>
                    <span>{t("{n} stops. The first is", { n: stops.length })} <strong>{say(ROUTES[journey][0].city)}</strong></span>
                  </>
                )}
              </p>
              <button type="button" className="map-button map-button--back" aria-disabled={stop <= 1} onClick={() => stop > 1 && goTo(journey, stop - 1)}>
                <span aria-hidden="true">←</span> <span>{t("Back")}</span>
              </button>
              <div className="map-travel__slider">
                <input
                  type="range"
                  min={1}
                  max={stops.length}
                  value={Math.max(1, stop)}
                  onChange={(e) => goTo(journey, Number(e.target.value))}
                  aria-label={t("Stop")}
                  aria-valuetext={current ? t("{n} of {total}: {title}, {date}", { n: stop, total: stops.length, title: current.title, date: current.date }) : t("Not started")}
                />
                <span className="map-travel__road" aria-hidden="true" style={{ "--gone": progressOf(journey, at) } as CSSProperties}>
                  <span className="map-travel__gone" />
                  {stops.map((s, i) => (
                    <i
                      key={s.id}
                      style={{ left: `${(i / (stops.length - 1)) * 100}%` }}
                      data-on={DRAWN[journey].stops[i] <= at || undefined}
                      data-here={i === Math.max(1, stop) - 1 || undefined}
                    />
                  ))}
                  <span className="map-travel__vehicle">
                    <Vehicle journey={journey} facing={moving && at > target ? "left" : "right"} width={56} />
                  </span>
                </span>
              </div>
              <button type="button" className="map-button map-button--next" data-journey={way.journey ?? undefined} onClick={() => goTo(way.journey, way.stop)}>
                <Way small={way.small} big={way.big} />
              </button>
            </div>
          )}
        </div>

        <aside className="map-side" aria-live={journey ? "polite" : undefined}>
          {song && <SongCard ref={cardRef} song={song} onClose={closeSong} />}
          {!journey && (
            <div className={`map-card map-card--intro${song ? " is-behind" : ""}`}>
              <h2 className="map-card__title">{t("Where the songs come from")}</h2>
              <p className="map-card__text">
                {t("Between November 1975 and the summer of 1976 Joni Mitchell joined a circus, lost a drummer, and drove home the long way round. These nine songs are what she brought back.")}
              </p>
              <p className="map-card__text">
                {t("Choose a song on the map to see where it happened. Or choose a journey, and travel it one stop at a time.")}
              </p>
              <PhotoPlate photo={say(PHOTOS.motelPostcard)} />
            </div>
          )}
          {journey && !current && <JourneyStart journey={journey} />}
          {journey && current && <StopCard stop={current} journey={journey} number={stop} total={stops.length} />}
          <RadioSlot />
        </aside>
      </div>

      {journey && <OtherNights journey={journey} />}

      {journey && (
        <p className="map-sources">
          {journey === "solo"
            ? t("Nobody wrote down the route. The stops come from her songs and interviews, and the line between them is a guess.")
            : t("The line goes through every concert in order. Nobody kept the drivers’ maps, so between the towns it follows the big roads.")}{" "}
          {t("Sources:")}{" "}
          {SOURCES[journey].map((source, i) => (
            <span key={source.url}>
              {i > 0 && ", "}
              <a href={source.url} target="_blank" rel="noreferrer">{source.name}</a>
            </span>
          ))}.
        </p>
      )}
    </div>
  );
}

function JourneyStart({ journey }: { journey: JourneySlug }) {
  const t = useT();
  const say = useSay();
  const data = say(getJourneyBySlug(journey));
  const { note, songs } = say(JOURNEY_SONGS[journey]);
  const ride = say(RIDES[journey]);
  return (
    <div className="map-card" data-journey={journey}>
      <p className="map-card__when">{data.dateRange}</p>
      <h2 className="map-card__title">{say(data.name)}</h2>
      <PhotoPlate photo={ride.cover} />
      {data.description.map((paragraph) => <p key={paragraph} className="map-card__text">{paragraph}</p>)}
      <button type="button" className="map-ticket" onClick={() => goTo(journey, 1)}>
        <TicketFace picture={<Vehicle journey={journey} facing="right" />} small={t("Start in")} big={say(ROUTES[journey][0].city)} />
      </button>
      <section className="map-venue">
        <p className="map-venue__label">{journey === "solo" ? t("How she travelled") : t("How they travelled")}</p>
        <h3>{ride.title}</h3>
        {ride.text.map((paragraph) => <p key={paragraph} className="map-card__text">{paragraph}</p>)}
        {ride.sources.length > 0 && (
          <p className="map-venue__source">
            {t("Source:")} {ride.sources.map((source, i) => (
              <span key={source.url}>
                {i > 0 && ", "}
                <a href={source.url} target="_blank" rel="noreferrer">{source.name}</a>
              </span>
            ))}
          </p>
        )}
        {ride.photos.map((photo) => <PhotoPlate key={photo.src} photo={photo} />)}
      </section>
      <section className="map-born">
        <h3>{songs.length === 1 ? t("The song it left behind") : t("The songs it left behind")}</h3>
        <ul>
          {songs.map(({ slug, stop, how }) => {
            const number = STOPS[journey].findIndex((s) => s.id === stop) + 1;
            return (
              <li key={slug}>
                <button type="button" onClick={() => goTo(journey, number)}>
                  <strong><Note /> {getSongBySlug(slug)!.title}</strong>
                  <span>{how}</span>
                  <small>{t("Go to stop {n}", { n: number })} <span aria-hidden="true">→</span></small>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="map-card__text">{note}</p>
      </section>
    </div>
  );
}

/** The small dots, for anybody who can't point at them */
function OtherNights({ journey }: { journey: JourneySlug }) {
  const t = useT();
  const say = useSay();
  const nights = ROUTES[journey].filter((w) => `${journey}/${w.id}` in PASSES);
  if (!nights.length) return null;
  return (
    <section className="map-nights" data-journey={journey}>
      <h2>{t("The other nights")}</h2>
      <p className="map-card__text">
        {t("The small dots on the map. We don’t have a story for these, but somebody bought a ticket, and there was a concert.")}
      </p>
      <ol>
        {nights.map((w) => {
          const { date, venue } = hall(PASSES[`${journey}/${w.id}`], say);
          return <li key={w.id}><time>{date}</time><strong>{say(w.city)}</strong><span>{venue}</span></li>;
        })}
      </ol>
    </section>
  );
}
