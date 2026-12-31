"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import RadioSlot from "@/components/radio/RadioSlot";
import RadioStrip from "@/components/radio/RadioStrip";
import { JOURNEYS, getJourneyBySlug } from "@/lib/journey-data";
import { SONG_PLACES, SOURCES, STOPS } from "@/lib/map-stops";
import { PHOTOS } from "@/lib/photos";
import { MAP_HEIGHT, MAP_WIDTH, ROUTES, project, segmentsOf } from "@/lib/routes-coords";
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
    return [slug, {
      points,
      segments: segmentsOf(points),
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as [number, number, number, number],
      /** For each stop, its place along the route */
      stops: STOPS[slug].map((stop) => ROUTES[slug].findIndex((w) => w.id === stop.id)),
    }];
  }),
) as Record<JourneySlug, {
  points: [number, number][];
  segments: ReturnType<typeof segmentsOf>;
  box: [number, number, number, number];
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

/** The nine songs, with room for their names */
const ALL: [number, number, number, number] = [240, 80, 1210, 770];

/** On the Gulf the stops are so close that the car would sit on the next name */
const ELBOW_ROOM: Record<JourneySlug, number> = { thunder: 0, guerin: 0, solo: 75 };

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
}

/* ───────── The vehicle ───────── */

/** Follows a number. With reduced motion it is simply there. */
function useTravel(journey: JourneySlug | null, target: number) {
  const [state, setState] = useState({ journey, at: target });
  const at = state.journey === journey ? state.at : target;
  const from = useRef(at);

  useEffect(() => {
    from.current = at;
  });

  useEffect(() => {
    const start = from.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const time = still ? 0 : Math.min(2200, 700 + Math.abs(target - start) * 220);
    let frame = 0;
    let first = 0;
    const tick = (now: number) => {
      first ||= now;
      const t = time ? Math.min(1, (now - first) / time) : 1;
      const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      setState({ journey, at: t === 1 ? target : start + (target - start) * eased });
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [journey, target]);

  return at;
}

function whereIs(journey: JourneySlug, at: number) {
  const { points, segments } = DRAWN[journey];
  const leg = Math.min(Math.floor(at), segments.length - 1);
  const t = at - leg;
  const point = t === 0 ? points[leg] : segments[leg].at(t);
  // Standing still, it keeps facing the way it came; before setting off, the way it will go
  const [behind, ahead] = t > 0
    ? [segments[leg].at(Math.max(0, t - 0.05)), point]
    : at === 0 ? [points[0], points[1]] : [segments[leg - 1].at(0.9), point];
  return { point, facing: ahead[0] > behind[0] ? "right" as const : "left" as const };
}

/* ───────── Where a song is, on hover ───────── */

const CANADA = ["Saskatchewan", "British Columbia"];

/** "Beale Street, Memphis, Tennessee" is a place, and the region it is in */
function placeOf(slug: string) {
  const { where } = SONG_PLACES[slug];
  const comma = where.lastIndexOf(", ");
  const region = where.slice(comma + 2);
  return {
    name: where.slice(0, comma),
    region: `${region}, ${CANADA.includes(region) ? "Canada" : "United States"}`,
  };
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
  tip.toggleAttribute("data-above", bottom + room > frame.bottom && top - room > frame.top);
}

/* ───────── What comes next ───────── */

/** The next stop, and after the last one the next journey. Its colour is the journey it leads to. */
function wayOn(journey: JourneySlug, stop: number) {
  const next = STOPS[journey][stop];
  if (next) {
    const city = ROUTES[journey].find((w) => w.id === next.id)!.city.replace("?", "");
    return { journey, stop: stop + 1, small: stop ? "Next stop" : "Start in", big: city };
  }
  const after = JOURNEYS[JOURNEYS.findIndex((j) => j.slug === journey) + 1];
  return after
    ? { journey: after.slug, stop: 0, small: "Next journey", big: after.name }
    : { journey: null, stop: 0, small: "Back to", big: "The nine songs" };
}

/* ───────── The map ───────── */

export default function JourneyMap() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const { journey, stop } = useMemo(() => readPlace(hash), [hash]);
  const [openSong, setOpenSong] = useState<string | null>(null);
  const cardRef = useRef<HTMLElement>(null);

  const stops = journey ? STOPS[journey] : [];
  const current = stop > 0 ? stops[stop - 1] : null;
  const target = journey ? DRAWN[journey].stops[Math.max(0, stop - 1)] : 0;
  const at = useTravel(journey, target);
  const vehicle = journey ? whereIs(journey, at) : null;
  const way = journey ? wayOn(journey, stop) : null;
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

  const mapTarget: MapTarget = journey
    ? {
        key: `${journey}/${stop}`,
        box: DRAWN[journey].box,
        center: DRAWN[journey].points[target],
        phoneZoom: PHONE_ZOOM[journey],
      }
    : { key: "all", box: ALL, center: [960, 430] };

  /** A click near a stop goes there. The slider and the buttons do the same for the keyboard. */
  const pickStop = (x: number, y: number, k: number) => {
    if (!journey) {
      if (openSong) closeSong();
      return;
    }
    const { points, stops: indexes } = DRAWN[journey];
    const distances = indexes.map((i) => Math.hypot(points[i][0] - x, points[i][1] - y) * k);
    const nearest = Math.min(...distances);
    if (nearest < 30) goTo(journey, distances.indexOf(nearest) + 1);
  };

  return (
    <div className="map-page" data-journey={journey ?? undefined}>
      <header className="map-head">
        <div>
          <h1>Hejira</h1>
          <p>a map of three journeys, 1975 – 1976</p>
        </div>
        <RadioStrip />
        <div className="map-tabs" role="group" aria-label="What the map shows">
          <button type="button" aria-pressed={!journey} onClick={() => choose(null)}>
            <strong>Nine songs</strong>
            <span>All of the map</span>
          </button>
          {JOURNEYS.map((j) => (
            <button key={j.slug} type="button" data-journey={j.slug} aria-pressed={journey === j.slug} onClick={() => choose(j.slug)}>
              <strong>{j.name}</strong>
              <span>{j.dateRange}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="map-body">
        <div className="map-body__map">
          <MapView
            target={mapTarget}
            onPick={pickStop}
            label={journey ? `Map of the ${getJourneyBySlug(journey).name}` : "Map of the nine songs"}
            around={!journey && <><Keepsake what="feather" /><Keepsake what="motel-key" /></>}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a backdrop that has to stretch with the zoom */}
            <img className="map-paint" src="/maps/journey-ground.webp" alt="" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="map-paint" src="/maps/journey-lines.svg" alt="" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="map-paint" src="/maps/journey-relief.webp" alt="" draggable={false} />

            {REGIONS.map((region) => (
              <span key={region.text} className="map-region" aria-hidden="true" style={{ ...placed(project(region.coords)), rotate: `${region.turn ?? 0}deg` }}>
                {region.text}
              </span>
            ))}

            <svg className="map-routes" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
              {JOURNEYS.map(({ slug }) => (
                <g key={slug} data-journey={slug} className={!journey ? "is-quiet" : slug === journey ? "is-chosen" : "is-faint"}>
                  <path className="map-routes__edge" d={DRAWN[slug].segments.map((segment) => segment.d).join("")} />
                  {DRAWN[slug].segments.map((segment, i) => (
                    <path key={i} d={segment.d} className={slug === journey && i < at ? "is-done" : undefined} />
                  ))}
                </g>
              ))}
            </svg>

            {journey && ROUTES[journey].map((waypoint, i) => {
              const n = DRAWN[journey].stops.indexOf(i);
              const point = DRAWN[journey].points[i];
              // The drive ends where it began: one label is enough
              const again = i > 0 && point.join() === DRAWN[journey].points[0].join();
              if (n < 0) return <span key={waypoint.id} className="map-pass" aria-hidden="true" style={placed(point)} />;
              const s = stops[n];
              const near = Math.abs(n + 1 - Math.max(1, stop)) <= 1;
              const [hx, hy] = DRAWN[journey].points[target];
              const gap = Math.hypot(point[0] - hx, point[1] - hy);
              const crowded = stop > 0 && gap > 0 && gap < ELBOW_ROOM[journey];
              return (
                <span
                  key={waypoint.id}
                  className={`map-stop${stop === n + 1 ? " is-here" : ""}${near ? " is-near" : ""}${n + 1 <= stop ? " is-seen" : ""}`}
                  data-side={s.side}
                  aria-hidden="true"
                  style={placed(point)}
                >
                  <i>{s.songs && <Note />}</i>
                  {!again && !crowded && <b>{waypoint.city}</b>}
                </span>
              );
            })}

            {journey && vehicle && (
              <span className="map-vehicle" style={placed(vehicle.point)}>
                <Vehicle journey={journey} facing={vehicle.facing} />
              </span>
            )}

            {!journey && SONGS.map((s) => {
              const point = project(s.coords);
              const place = placeOf(s.slug);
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
                  aria-label={`${s.title}, ${SONG_PLACES[s.slug].where}`}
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
              <span className="map-hint__touch">Push the map sideways to look around. Two fingers bring it closer.</span>
              <span className="map-hint__mouse">Drag the map to look around.</span>
            </p>
          )}

          {journey && way && (
            <div className="map-travel" role="group" aria-label="Travel the journey">
              <button type="button" className="map-button map-button--back" aria-disabled={stop <= 1} onClick={() => stop > 1 && goTo(journey, stop - 1)}>
                <span aria-hidden="true">←</span> <span>Back</span>
              </button>
              <div className="map-travel__slider">
                <input
                  type="range"
                  min={1}
                  max={stops.length}
                  value={Math.max(1, stop)}
                  onChange={(e) => goTo(journey, Number(e.target.value))}
                  aria-label="Stop"
                  aria-valuetext={current ? `${stop} of ${stops.length}: ${current.title}, ${current.date}` : "Not started"}
                />
                <span className="map-travel__ticks" aria-hidden="true">
                  {stops.map((s, i) => <i key={s.id} className={s.songs ? "has-song" : undefined} data-on={i < stop || undefined} />)}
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
              <h2 className="map-card__title">Where the songs come from</h2>
              <p className="map-card__text">
                Between November 1975 and the summer of 1976 Joni Mitchell joined a circus, lost a drummer,
                and drove home the long way round. These nine songs are what she brought back.
              </p>
              <p className="map-card__text">
                Choose a song on the map to see where it happened. Or choose a journey, and travel it one stop at a time.
              </p>
              <PhotoPlate photo={PHOTOS.motelPostcard} />
            </div>
          )}
          {journey && !current && <JourneyStart journey={journey} />}
          {journey && current && <StopCard stop={current} journey={journey} number={stop} total={stops.length} />}
          <RadioSlot />
        </aside>
      </div>

      {journey && (
        <p className="map-sources">
          {journey === "solo"
            ? "Nobody wrote down the route. The stops come from her songs and interviews, and the line between them is a guess. "
            : "The line follows every concert in order. The small dots are the ones without a stop of their own. "}
          Sources:{" "}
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
  const data = getJourneyBySlug(journey);
  return (
    <div className="map-card" data-journey={journey}>
      <p className="map-card__when">{data.dateRange}</p>
      <h2 className="map-card__title">{data.name}</h2>
      {data.description.map((paragraph) => <p key={paragraph} className="map-card__text">{paragraph}</p>)}
      <button type="button" className="map-ticket" onClick={() => goTo(journey, 1)}>
        <TicketFace picture={<Vehicle journey={journey} facing="right" />} small="Start in" big={ROUTES[journey][0].city} />
      </button>
    </div>
  );
}
