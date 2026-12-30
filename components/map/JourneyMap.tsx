"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { SYMBOL_MAP } from "@/components/shared/SymbolSVG";
import { JOURNEYS, getJourneyBySlug } from "@/lib/journey-data";
import { JOURNEY_SONGS, SONG_PLACES, SOURCES, STOPS } from "@/lib/map-stops";
import { PHOTOS } from "@/lib/photos";
import { MAP_HEIGHT, MAP_WIDTH, ROUTES, project, segmentsOf } from "@/lib/routes-coords";
import { SONGS, getSongBySlug, type JourneySlug } from "@/lib/songs-data";
import MapView, { placed, type MapTarget } from "./MapView";
import PhotoPlate from "./PhotoPlate";
import SongCard from "./SongCard";
import StopCard, { Note } from "./StopCard";
import Vehicle from "./Vehicle";

/* ───────── The three routes, on paper ───────── */

const DRAWN = Object.fromEntries(
  JOURNEYS.map(({ slug }) => {
    const points = ROUTES[slug].map((w) => project(w.coords));
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    // New York is almost at the edge of the drive: leave room for its label
    const room = slug === "solo" ? 45 : 0;
    return [slug, {
      points,
      segments: segmentsOf(points),
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs) + room, Math.max(...ys)] as [number, number, number, number],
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

const REGIONS: { text: string; coords: [number, number]; turn?: number }[] = [
  { text: "Pacific Ocean", coords: [-125.6, 38], turn: -72 },
  { text: "the Rockies", coords: [-109.6, 44.2], turn: -4 },
  { text: "the plains", coords: [-99, 44.6] },
  { text: "Texas", coords: [-100, 32.8] },
  { text: "the South", coords: [-84.4, 35.4] },
  { text: "Canada", coords: [-97.4, 51.4], turn: 2 },
  { text: "Ontario", coords: [-86.5, 50.3], turn: -3 },
  { text: "Gulf of Mexico", coords: [-91.6, 26], turn: -4 },
];

/** The nine songs, with room for their names */
const ALL: [number, number, number, number] = [240, 80, 1210, 770];

/** On the Gulf the stops are so close that the car would sit on the next name */
const ELBOW_ROOM: Record<JourneySlug, number> = { thunder: 0, guerin: 0, solo: 88 };

/** Elsewhere it is one name at a time. While you are at the first, the second keeps quiet. */
const IN_THE_WAY: Record<string, string> = {
  "thunder/niagara": "toronto",
  "thunder/toronto": "niagara",
  "guerin/durham": "college-park",
  "guerin/cincinnati": "lafayette",
};
/** The same, only on a small screen */
const IN_THE_WAY_PHONE: Record<string, string> = {
  "solo/damariscotta": "new-york",
  "solo/boulder": "arizona",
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
  // The name of the song may be on that side too: 30px
  const room = tip.offsetHeight + 38;
  tip.toggleAttribute("data-above", bottom + room > frame.bottom && top - room > frame.top);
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
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a backdrop that has to stretch with the zoom */}
            <img className="map-paint" src="/maps/journey-wash.webp" alt="" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="map-paint" src="/maps/journey-lines.svg" alt="" draggable={false} />

            {REGIONS.map((region) => (
              <span key={region.text} className="map-region" aria-hidden="true" style={{ ...placed(project(region.coords)), rotate: `${region.turn ?? 0}deg` }}>
                {region.text}
              </span>
            ))}

            <svg className="map-routes" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
              {JOURNEYS.map(({ slug }) => (
                <g key={slug} data-journey={slug} className={!journey ? "is-quiet" : slug === journey ? "is-chosen" : "is-faint"}>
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
              const here = stop === n + 1;
              const spot = `${journey}/${current?.id}`;
              const crowded = stop > 0 && !here && (gap === 0 || gap < ELBOW_ROOM[journey] || IN_THE_WAY[spot] === s.id);
              return (
                <span
                  key={waypoint.id}
                  className={`map-stop${here ? " is-here" : ""}${IN_THE_WAY_PHONE[spot] === s.id ? " is-in-the-way" : ""}${near ? " is-near" : ""}${n + 1 <= stop ? " is-seen" : ""}`}
                  data-side={s.side}
                  aria-hidden="true"
                  style={placed(point)}
                >
                  <i>{here ? stop : s.songs && <Note />}</i>
                  {(here || !again) && !crowded && <b>{waypoint.city}</b>}
                </span>
              );
            })}

            {journey && vehicle && (
              <span className="map-vehicle" style={placed(vehicle.point)}>
                <Vehicle journey={journey} facing={vehicle.facing} />
              </span>
            )}

            {!journey && SONGS.map((s) => {
              const Symbol = SYMBOL_MAP[s.slug];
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
                  style={placed(point)}
                  onPointerEnter={(e) => fitTip(e.currentTarget)}
                  onFocus={(e) => fitTip(e.currentTarget)}
                  onClick={() => setOpenSong(s.slug)}
                >
                  <span aria-hidden="true"><Symbol size={54} /></span>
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

          {journey && (
            <div className="map-travel" role="group" aria-label="Travel the journey">
              <p className="map-travel__here" aria-hidden="true">
                {current
                  ? <>You are here: <strong>{current.title}</strong></>
                  : <>{stops.length} stops. The first is <strong>{ROUTES[journey][0].city}</strong></>}
              </p>
              <button type="button" className="map-button" aria-disabled={stop <= 1} onClick={() => stop > 1 && goTo(journey, stop - 1)}>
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
                  {stops.map((s, i) => <i key={s.id} data-on={i < stop || undefined} />)}
                </span>
                <span className="map-travel__number" aria-hidden="true" style={{ left: `calc(18px + (100% - 36px) * ${(Math.max(1, stop) - 1) / (stops.length - 1)})` }}>
                  {Math.max(1, stop)}
                </span>
              </div>
              <button type="button" className="map-button" aria-disabled={stop === stops.length} onClick={() => stop < stops.length && goTo(journey, stop + 1)}>
                <span>{stop ? "Next" : "Start"}</span> <span aria-hidden="true">→</span>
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
          {journey && current && (
            <>
              <StopCard stop={current} journey={journey} number={stop} total={stops.length} />
              {stop === stops.length && <NextJourney after={journey} onChoose={choose} />}
            </>
          )}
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
  const { note, songs } = JOURNEY_SONGS[journey];
  return (
    <div className="map-card" data-journey={journey}>
      <p className="map-card__when">{data.dateRange}</p>
      <h2 className="map-card__title">{data.name}</h2>
      {data.description.map((paragraph) => <p key={paragraph} className="map-card__text">{paragraph}</p>)}
      <button type="button" className="map-button map-button--song" onClick={() => goTo(journey, 1)}>
        Start in {ROUTES[journey][0].city}
      </button>
      <section className="map-born">
        <h3>{songs.length === 1 ? "The song it left behind" : "The songs it left behind"}</h3>
        <ul>
          {songs.map(({ slug, stop, how }) => {
            const number = STOPS[journey].findIndex((s) => s.id === stop) + 1;
            return (
              <li key={slug}>
                <button type="button" onClick={() => goTo(journey, number)}>
                  <strong><Note /> {getSongBySlug(slug)!.title}</strong>
                  <span>{how}</span>
                  <small>Go to stop {number} <span aria-hidden="true">→</span></small>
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

function NextJourney({ after, onChoose }: { after: JourneySlug; onChoose: (slug: JourneySlug | null) => void }) {
  const next = JOURNEYS[JOURNEYS.findIndex((j) => j.slug === after) + 1];
  return (
    <button type="button" className="map-button map-button--next" onClick={() => onChoose(next?.slug ?? null)}>
      {next ? `Next journey: ${next.name}` : "Back to the nine songs"} <span aria-hidden="true">→</span>
    </button>
  );
}
