"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useLocale, useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { lyrics } from "@/lib/lyrics";
import { useRadio } from "@/lib/radio";
import { BELOW, COVERED, isStill, startsOf, useMoveSong, useSongClock, useSungLine } from "../song/clock";
import Listen from "../song/Listen";
import SungLine from "../song/SungLine";
import { LEAVES, awayAt, awayOf, distanceOf, ramp, secondOf } from "./path";
import { createSheets } from "./sheets";
import type { World } from "./world";
import "@/styles/refuge.css";

const SONG = "refuge";
const LINES = lyrics["refuge-of-the-roads"].flat();
const STARTS = startsOf(SONG);
/** The first line of the last verse */
const VERSE = LINES.indexOf("In a highway service station");
/** Where the music has faded out, for one button and for the other */
const [VERSE_ENDS, SONG_ENDS] = [398, 400];

const PLACES: [number, UIText][] = [
  [4.2, "The calendar, for the month of June"],
  [70, "The gas station, and her car"],
  [2200, "The town, the pier and the fishing boats"],
  [6e4, "The coast"],
  [8e5, "The Gulf of Mexico"],
  [8e6, "The edge of the Earth"],
  [1.6e8, "The whole Earth"],
  [Infinity, "The Earth, seen from the Moon"],
];
const placeAt = (away: number) => PLACES.findIndex(([until]) => distanceOf(away) < until);

/**
 * What she says that can’t be seen, in the order in which an eye would lose it: up to how many metres, from where it is seen well, and the line that names it.
 * An eye with good sight tells apart two things if there is one minute of arc between them: 1 metre at 3.4 km.
 * Her, 0.5 m wide. A tree, 10 m. A highway, 30 m, but the astronauts of the space station have seen them from 400 km.
 * A city, a stain of 20 km with very little contrast: four minutes instead of one.
 */
const LOST: { name: UIText; until: number; from: number; line: string; text: UIText }[] = [
  { name: "Her", until: 1.7e3, from: 24, line: "Or me here least of all", text: "Nobody can make out one person from much more than a kilometre and a half. With real eyes, she is the first to go, and not the last. “Least of all” is not about the distance. It’s how small she feels. The ring on the drawing is ours: it marks where she would be." },
  { name: "The forest", until: 3.5e4, from: 420, line: "Or a forest or a highway", text: "At some 35 kilometres, one big tree is too small to see. The forest is still there, but only as a dark green stain." },
  { name: "The highway", until: 4e5, from: 7e3, line: "Or a forest or a highway", text: "A line is easier to see than a dot. Astronauts have made out highways from the space station, about 400 kilometres up." },
  { name: "The city", until: 1.7e7, from: 1.6e5, line: "And you couldn't see a city", text: "By day, from the space station, a city is a grey stain. We worked out that the stain is lost at some 17,000 kilometres. Nobody has measured it, so it isn’t exact." },
];

/** Where the car is seen best, for the way back */
const CAR = awayOf(17);
/** The slowest and the fastest that the camera goes by itself: how much of the way in a second */
const STROLL = 0.12;
const RUN = 0.5;

/** Two figures are enough: 2,400 and not 2,381 */
function round(metres: number) {
  const km = metres >= 1000;
  const n = km ? metres / 1000 : metres;
  const step = n < 10 ? 1 : 10 ** (Math.floor(Math.log10(n)) - 1);
  return { km, n: Math.max(1, Math.round(n / step) * step) };
}

const figures = (n: number, locale: string) => (n < 10 ? n.toLocaleString(locale) : String(n).replace(/\B(?=(\d{3})+$)/g, locale === "es" ? "\u202f" : ","));

/** The last verse of the song in a single take: from the calendar on the wall to the Moon. */
export default function StepBack() {
  const t = useT();
  const locale = useLocale();
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLInputElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState(0);
  const [verse, setVerse] = useState(VERSE);
  const [lost, setLost] = useState(0);
  const [open, setOpen] = useState(-1);
  const [flat, setFlat] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  /** Where the camera is and where it goes. It lives outside React: it changes at every frame. */
  const camera = useRef({ away: 0, goal: 0, speed: 0, limit: RUN, spin: 0, push: 0, drift: 0, seconds: 0, held: false, free: true, awake: () => {} });
  const playing = useRadio((r) => r.slug === SONG && r.status === "playing");
  const sounding = useRef(playing);
  useEffect(() => { sounding.current = playing; camera.current.awake(); }, [playing]);

  const go = useCallback((away: number, limit = RUN) => {
    const c = camera.current;
    c.goal = Math.min(1, Math.max(0, away));
    c.limit = limit;
    c.awake();
  }, []);

  // The song takes the camera, unless the visitor has gone to look at something else
  useSongClock(SONG, (seconds) => {
    const c = camera.current;
    if (!c.free && !c.held) go(awayAt(seconds));
  });
  /** The drawing, the words and the line, all in the window at once */
  const bring = () => {
    const place = stage.current!.getBoundingClientRect();
    const bottom = window.innerHeight - (window.innerWidth < 1360 ? BELOW : 12);
    if (place.top >= COVERED - 12 && place.bottom <= bottom) return;
    window.scrollBy({ top: place.top - COVERED, behavior: isStill() ? "auto" : "smooth" });
  };
  const follow = () => { camera.current.free = false; bring(); };

  const moveSong = useMoveSong(SONG);
  const hold = () => { camera.current.held = true; };
  const release = () => {
    const c = camera.current;
    if (!c.held) return;
    c.held = false;
    // If the song is in the player, it goes to where the visitor has let go
    c.free = !moveSong(secondOf(c.goal));
  };

  useEffect(() => {
    const box = frame.current!;
    let world: World | null = null;
    let asked = false;
    let gone = false;
    let seen = false;
    let request = 0;
    let last = 0;
    let shown = -1;
    let written = -1;
    let missing = 0;
    let density = 1;
    let slow = 0;
    const c = camera.current;
    const still = isStill();
    const write = (metres: number) => {
      const { km, n } = round(metres);
      if (meter.current) meter.current.textContent = `${figures(n, locale)} ${t(km ? (n === 1 ? "kilometre" : "kilometres") : n === 1 ? "metre" : "metres")}`;
    };
    const fit = () => {
      if (!world) return;
      world.resize(box.clientWidth, box.clientHeight, density);
      c.awake();
    };
    const step = (now: number) => {
      request = 0;
      if (!world || !seen) return;
      const passed = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);

      // It speeds up and slows down like something with weight, so that no order is ever a jump
      const pull = c.held ? 16 : 7;
      const wish = Math.max(-c.limit, Math.min(c.limit, (c.goal - c.away) * pull * 0.5));
      c.speed += (wish - c.speed) * (1 - Math.exp(-pull * 1.6 * passed));
      c.away = Math.min(1, Math.max(0, c.away + c.speed * passed));
      const resting = Math.abs(c.goal - c.away) < 2e-5 && Math.abs(c.speed) < 2e-4;
      if (resting) { c.away = c.goal; c.speed = 0; }

      // The Earth turns when it is seen whole
      const whole = ramp(7, 7.5, Math.log10(distanceOf(c.away)));
      const turning = whole > 0 && (sounding.current || !still);
      if (turning) { c.spin += passed * whole * (still ? 0.035 : 0.06); c.drift += passed * whole * 0.008; }
      c.spin += c.push * passed;
      c.push *= Math.exp(-2.6 * passed);
      if (Math.abs(c.push) < 0.002) c.push = 0;
      if (whole === 0) { c.spin = 0; c.drift = 0; }

      // Life in the town goes on while the picture moves or the song plays, and always for those who like movement
      const lively = c.away > 0.08 && c.away < 0.46 && (sounding.current || !still);
      c.seconds += passed;

      world.draw(c.away, c.spin, c.drift, c.seconds);
      write(distanceOf(c.away));
      if (line.current && !(c.held && document.activeElement === line.current)) line.current.value = String(c.away);
      const here = placeAt(c.away);
      if (here !== shown) { shown = here; setPlace(here); }
      const gone = LOST.filter(({ until }) => distanceOf(c.away) > until).length;
      if (gone !== missing) { missing = gone; setLost(gone); }
      // Without the song, the words of that height
      const second = secondOf(c.away) + 0.01;
      let words = VERSE;
      while (STARTS[words + 1] <= second) words++;
      if (words !== written) { written = words; setVerse(words); }

      // A slow computer gets a drawing with fewer dots
      if (last && !resting) {
        slow = now - last > 26 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 24 && density > 0.8) { slow = 0; density = Math.max(0.75, density * 0.8); world.resize(box.clientWidth, box.clientHeight, density); }
      }
      const more = !resting || turning || lively || c.push !== 0;
      last = more ? now : 0;
      if (more) request = requestAnimationFrame(step);
    };
    c.awake = () => { if (!request && world && seen) request = requestAnimationFrame(step); };

    /** Without 3D, or if the browser takes it away in the middle */
    const five = async () => {
      if (gone) return;
      world?.dispose();
      world = createSheets(box);
      setFlat(true);
      try {
        await world.ready;
        if (gone) return;
        fit();
        setLoaded(true);
      } catch { if (!gone) setFailed(true); }
    };
    const load = async () => {
      asked = true;
      const paper = canvas.current!;
      try {
        if (!document.createElement("canvas").getContext("webgl2")) { void five(); return; }
        const { createWorld } = await import("./world");
        if (gone) return;
        const small = window.matchMedia("(max-width: 860px)").matches;
        density = Math.min(window.devicePixelRatio, small ? 1.75 : 2);
        const round = createWorld(paper, small);
        world = round;
        paper.addEventListener("webglcontextlost", () => { if (world === round) void five(); }, { once: true });
        await round.ready;
        if (gone) return;
        fit();
        setLoaded(true);
      } catch (error) {
        console.warn("The drawing goes without 3D:", error);
        void five();
      }
    };
    const coming = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !asked) void load(); }, { rootMargin: "900px" });
    const watching = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; last = 0; if (seen) c.awake(); });
    const sizes = new ResizeObserver(fit);
    coming.observe(box);
    watching.observe(box);
    sizes.observe(box);
    write(distanceOf(c.away));
    return () => {
      gone = true;
      cancelAnimationFrame(request);
      coming.disconnect();
      watching.disconnect();
      sizes.disconnect();
      world?.dispose();
      c.awake = () => {};
    };
  }, [locale, t]);

  // On the drawing: across turns the Earth, and with a mouse, up and down goes up and down
  const finger = useRef<{ x: number; y: number; at: number; climbs: boolean } | null>(null);
  const press = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    finger.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, climbs: false };
    camera.current.push = 0;
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const f = finger.current;
    if (!f) return;
    const c = camera.current;
    const [dx, dy] = [e.clientX - f.x, e.clientY - f.y];
    const size = e.currentTarget.clientHeight;
    if (e.pointerType === "mouse" && (f.climbs || Math.abs(dy) > 8 + Math.abs(dx))) {
      if (!f.climbs) { f.climbs = true; f.y = e.clientY; hold(); return; }
      go(c.goal + (dy / size) * 0.4);
      f.y = e.clientY;
    }
    if (!f.climbs && ramp(7, 7.5, Math.log10(distanceOf(c.away))) > 0.5) {
      c.spin += (dx / size) * 3;
      c.push = Math.max(-2, Math.min(2, ((dx / size) * 3000) / Math.max(8, e.timeStamp - f.at)));
      f.x = e.clientX;
      f.at = e.timeStamp;
      c.awake();
    }
  };
  const lift = (e: PointerEvent<HTMLDivElement>) => {
    const f = finger.current;
    finger.current = null;
    if (f?.climbs) release();
    else if (f && e.timeStamp - f.at > 80) camera.current.push = 0;
    camera.current.awake();
  };

  // With the keyboard it counts from where it is going, and not from where it is
  const type = (e: KeyboardEvent<HTMLInputElement>) => {
    const goal = camera.current.goal;
    const to: Record<string, number> = {
      ArrowRight: goal + 0.01, ArrowUp: goal + 0.01, ArrowLeft: goal - 0.01, ArrowDown: goal - 0.01,
      PageUp: goal + 0.1, PageDown: goal - 0.1, Home: 0, End: 1,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    hold();
    go(to[e.key]);
  };

  const home = () => {
    const c = camera.current;
    c.free = true;
    go(CAR, STROLL);
  };

  /** Goes down, or up, to where it is still seen */
  const look = (i: number) => {
    const c = camera.current;
    setOpen(open === i ? -1 : i);
    if (open === i) return;
    const away = awayOf(LOST[i].from);
    c.free = !moveSong(secondOf(away));
    go(away, STROLL * 1.6);
    bring();
  };

  const sung = useSungLine(SONG, STARTS);
  const here = t(PLACES[place][1]);
  const whole = place >= PLACES.length - 2;

  return (
    <div className="away">
      <div className="away__intro">
        <h3 className="away__heading">{t("Step back")}</h3>
        <p>{t("In the last verse she sees a photograph of the Earth on the wall of a gas station. Go up from that wall to the Moon, without stopping. Press play and the song takes you, or drag the line below the picture.")}</p>
        <div className="away__buttons">
          <Listen slug={SONG} from={LEAVES} until={VERSE_ENDS} label="Hear the last verse" onStart={follow} />
          <Listen slug={SONG} from={0} until={SONG_ENDS} label="Hear the whole song from the start" onStart={follow} />
        </div>
      </div>

      <div className="away__scene">
        <div className="away__stage" ref={stage}>
          <div
            ref={frame}
            className={`away__view${loaded ? " away__view--on" : ""}${whole ? " away__view--whole" : ""}`}
            role="img"
            aria-label={t("A drawing that goes, in one movement, from the calendar on the wall of a gas station to the Moon. Now: {place}", { place: here })}
            onPointerDown={press}
            onPointerMove={drag}
            onPointerUp={lift}
            onPointerCancel={lift}
          >
            <canvas ref={canvas} />
            {failed && <p>{t("The picture couldn’t be loaded.")}</p>}
          </div>

          <div className="away__desk">
            <SungLine line={sung < 0 ? LINES[verse] : LINES[sung]} />
            <p className="away__where"><span ref={meter} className="away__meter" /> <span>{here}. {whole && t("Drag the Earth to turn it.")}</span></p>
            <div className="away__line">
              <button type="button" onClick={() => { camera.current.free = true; go(0); }}>{t("The wall")}</button>
              <input
                ref={line}
                type="range"
                min={0}
                max={1}
                step={0.001}
                defaultValue={0}
                aria-label={t("How far away you are")}
                aria-valuetext={here}
                onPointerDown={hold}
                onKeyDown={type}
                onChange={(e) => go(Number(e.target.value))}
                onPointerUp={release}
                onPointerCancel={release}
                onKeyUp={release}
                onBlur={release}
              />
              <button type="button" onClick={() => { camera.current.free = true; go(1); }}>{t("The Moon")}</button>
            </div>
            <button type="button" className="away__home" onClick={home}>{t("Back to the car")}</button>
          </div>
        </div>

        <aside className="away__lost">
          <h4>{t("What can’t be seen any more")}</h4>
          <ul>
            {LOST.map(({ name, until, line: words, text }, i) => {
              const from = STARTS[LINES.indexOf(words)];
              return (
                <li key={name} className={i < lost ? "is-lost" : undefined}>
                  <button type="button" aria-expanded={open === i} onClick={() => look(i)}>
                    <span className="away__name">{t(name)}</span>
                    <span className="away__until">{t("up to {n} km", { n: figures(until / 1000, locale) })}</span>
                  </button>
                  {open === i && (
                    <div className="away__why">
                      <p>{t(text)}</p>
                      <Listen slug={SONG} from={from - 0.3} until={STARTS[LINES.indexOf(words) + 1]} label="Hear that line" onStart={() => { camera.current.free = true; }} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {open < 0 && <p>{t("In the song, the city goes first and she goes last. For an eye that goes up, it’s the other way round. Touch one of them to go to where it can still be seen.")}</p>}
        </aside>
      </div>

      <div className="away__note">
        <p>{t("The song doesn’t say where the gas station was, and we don’t know. We drew it on the Gulf of Mexico, where she had been cooking for some strangers.")}</p>
        <p>{t("It doesn’t say which photograph was on the calendar either: ours is a drawing. The first colour pictures of the whole Earth are from 1967. When she wrote this, nobody had seen them ten years before.")}</p>
        {flat && <p>{t("This browser can’t draw in 3D, so here is the same climb in five drawings.")}</p>}
      </div>
    </div>
  );
}
