"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { lyrics } from "@/lib/lyrics";
import { playSong, toggle, useRadio } from "@/lib/radio";
import { BELOW, COVERED, isStill, startsOf, useMoveSong, useSongClock, useSungLine } from "../song/clock";
import Listen from "../song/Listen";
import SungLine from "../song/SungLine";
import { bigWave, cam, ramp, slope, type Panorama } from "./panorama";
import { anchorOf, createStage, type Stage } from "./stage";
import "@/styles/strange-boy.css";

const SONG = "strange-boy";
const LINES = lyrics["a-strange-boy"].flat();
const STARTS = startsOf(SONG);
const PICTURE = "/illustrations/strange-boy/panorama.json";
/** The part that is drawn, in seconds of the song */
const [FROM, TO] = [69, 128];
/** A finger moves the song at least at this speed, in units of the drawing for each second: when he stops, the street says nothing about the time */
const LEAST = 60;

interface Sight {
  name: UIText;
  text: UIText;
  /** The seconds in which it can be seen */
  seen: [number, number];
  /** The seconds to hear, and what the button says */
  hear: [number, number];
  label: UIText;
  /** Where it is in the picture, counted from him: left, top, width and height. Without it, it can only be touched in the list. */
  box?: (seconds: number, road: Panorama) => [number, number, number, number];
}

const lineOf = (i: number): [number, number] => [STARTS[i] - 0.2, STARTS[i + 1] ?? TO];
const SIGHTS: Sight[] = [
  {
    name: "What is playing",
    text: "There is no bass in this song, and no drum kit. Her guitar rocks from side to side, Larry Carlton’s guitar slides in and out of it, and Bobbye Hall taps with her hands. So nothing here stands quite still. Move the mouse from side to side, and he rocks too.",
    seen: [FROM, 92], hear: [18, 33], label: "Hear how it begins",
  },
  {
    name: "The yellow skateboard",
    text: "In the middle of the seventies there were narrow boards like this one, made of plastic, in every colour. The yellow ones gave them their name: banana boards. The wheels were of a soft plastic that held the road. We don’t know which board he had. The song only says that it was yellow.",
    seen: [FROM, TO], hear: [STARTS[2] - 0.2, STARTS[3]], label: "Hear that line",
    box: (s) => [-150, 640 - bigWave(0, s), 300, 70],
  },
  {
    name: "The shadow on the wall",
    text: "He is over thirty, but he goes back again and again to when he was at school. So here his shadow is a boy with a school bag, and three bigger boys come close to him. “Bullied” is what happens when stronger children hurt you or make you afraid.",
    seen: [74, 87], hear: [STARTS[11] - 0.2, STARTS[14]], label: "Hear those lines",
    box: () => [40, 270, 460, 240],
  },
  {
    name: "“Give me one good reason why”",
    text: "She has shouted “Grow up!”, and he asks her for one good reason. The song stops for a moment, and no answer comes. At the beginning she said that she has a fool and a child inside her too. Maybe that is why she can’t find one.",
    seen: [92.6, 105.4], hear: [STARTS[17] - 0.2, STARTS[20]], label: "Hear the question",
    box: () => [-110, 350, 220, 290],
  },
  {
    name: "The cars",
    text: "The waves of the sea come in groups. Surfers call each group a set: some big waves, some small ones, and then an empty space. He sees the traffic in the same way.",
    seen: [89, 117], hear: [STARTS[21] - 0.2, STARTS[23]], label: "Hear those lines",
    box: () => [250, 400, 900, 220],
  },
  {
    name: "Her, in the wave",
    text: "“The damage in my face” is what life has done to her. She never told him, and he sees it. The water does the same: it shows her in pieces.",
    seen: [116.5, 123.5], hear: lineOf(23), label: "Hear that line",
    box: (s, road) => [5150 - cam(road, s) * 0.74 - 160, 360, 230, 260],
  },
];

/** The verses of the middle of the song in one long drawing, that never cuts: a school yard, a street, and the sea. */
export default function SkateRide() {
  const t = useT();
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const whole = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLInputElement>(null);
  const [words, setWords] = useState(-1);
  const [sights, setSights] = useState("");
  const [open, setOpen] = useState(-1);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  /** Where the drawing is and where it goes. It lives outside React: it changes at every frame. */
  const ride = useRef({ at: FROM, goal: FROM, held: false, free: true, wish: 0, lean: 0, road: null as Panorama | null, stage: null as Stage | null, awake: () => {} });
  const playing = useRadio((r) => r.slug === SONG && r.status === "playing");
  const status = useRadio((r) => (r.slug === SONG && r.until === TO ? r.status : "off"));
  const sounding = useRef(playing);
  useEffect(() => { sounding.current = playing; ride.current.awake(); }, [playing]);

  const go = useCallback((seconds: number) => {
    const r = ride.current;
    r.goal = Math.min(TO, Math.max(FROM, seconds));
    r.awake();
  }, []);

  // The song takes the drawing, unless the visitor has gone to look at another part, or it is singing what isn't drawn
  useSongClock(SONG, (seconds) => {
    const r = ride.current;
    if (!r.free && !r.held && seconds >= FROM - 0.5 && seconds <= TO + 0.5) go(seconds);
  });
  const moveSong = useMoveSong(SONG);
  const release = () => {
    const r = ride.current;
    if (!r.held) return;
    r.held = false;
    // What was asked for here still ends where the drawing ends
    if (status === "playing") playSong(SONG, Math.min(r.goal, TO - 0.5), TO);
    else r.free = !moveSong(r.goal);
  };

  /** The drawing, the words and the line, all in the window at once */
  const bring = () => {
    const place = whole.current!.getBoundingClientRect();
    if (place.top >= COVERED - 12 && place.bottom <= window.innerHeight - (window.innerWidth < 1360 ? BELOW : 12)) return;
    window.scrollBy({ top: place.top - COVERED, behavior: isStill() ? "auto" : "smooth" });
  };
  const play = () => {
    const r = ride.current;
    r.free = false;
    bring();
    // It goes on from what is being looked at, and at the end it begins again
    if (status === "playing" || (status === "paused" && Math.abs(r.at - r.goal) < 0.5 && r.goal < TO - 0.6)) toggle();
    else if (status !== "loading") playSong(SONG, r.goal > TO - 1 ? FROM : r.goal, TO);
  };

  useEffect(() => {
    const box = frame.current!;
    const r = ride.current;
    const calm = isStill();
    let asked = false, gone = false, seen = false;
    let request = 0, last = 0, density = 1, slow = 0, clock = 0;
    let [sung, near] = [-2, ""];
    const fit = () => { r.stage?.resize(box.clientWidth, box.clientHeight, density); r.awake(); };
    const step = (now: number) => {
      request = 0;
      if (!r.stage || !r.road || !seen) return;
      const passed = Math.min(0.5, last ? (now - last) / 1000 : 1 / 60);
      const gap = r.goal - r.at;
      // It catches up softly: a jump to another part is seen as a fast ride, and never as a cut
      r.at = Math.abs(gap) < 0.004 ? r.goal : r.at + gap * (1 - Math.exp(-passed * (r.held ? 22 : Math.abs(gap) > 1 ? 4 : 14)));
      const live = sounding.current;
      if (live && !calm) clock += passed;
      r.lean += (r.wish - r.lean) * (1 - Math.exp(-passed * 5));
      if (Math.abs(r.wish - r.lean) < 0.0005) r.lean = r.wish;

      const s = r.at;
      const run = cam(r.road, s);
      const goes = (1 - ramp(89, 92.5, s) * (1 - ramp(102, 105.5, s)));
      const street = goes * (1 - ramp(105, 110, s));
      const rock = calm ? 0 : Math.sin(clock * 2.3) * Math.min(1, clock);
      r.stage.draw({
        seconds: s,
        roll: (calm ? 0 : rock * 0.0045) + r.lean * (calm ? 0.05 : 0.09),
        lean: slope(s, run) * ramp(105, 111, s) + r.lean * (0.35 + 0.65 * goes) + rock * 0.03 * goes,
        across: Math.sin(run / 210) * 34 * street + r.lean * 130 * goes,
        near: Math.sin(run / 330 + 1) * 13 * street,
      });

      if (line.current && !(r.held && document.activeElement === line.current)) line.current.value = String(s);
      const heard = STARTS.findLastIndex((start) => s >= start - 0.01);
      if (heard !== sung) { sung = heard; setWords(heard); }
      const list = SIGHTS.flatMap(({ seen: [from, to] }, i) => (s >= from && s <= to ? [i] : [])).join();
      if (list !== near) { near = list; setSights(list); }

      // A slow computer gets a drawing with fewer dots
      if (last && now - last < 250) {
        slow = now - last > 27 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 24 && density > 0.8) { slow = 0; density = Math.max(0.75, density * 0.8); r.stage.resize(box.clientWidth, box.clientHeight, density); }
      }
      const more = r.at !== r.goal || r.lean !== r.wish || (live && !calm);
      last = more ? now : 0;
      if (more) request = requestAnimationFrame(step);
    };
    r.awake = () => { if (!request && r.stage && seen) request = requestAnimationFrame(step); };
    const load = async () => {
      asked = true;
      try {
        const answer = await fetch(PICTURE);
        if (!answer.ok) throw new Error(String(answer.status));
        const road = await answer.json() as Panorama;
        if (gone) return;
        r.road = road;
        r.stage = createStage(canvas.current!, road);
        density = Math.min(window.devicePixelRatio, 2);
        fit();
        setState("ready");
      } catch (error) {
        console.warn("The panorama couldn’t be painted:", error);
        if (!gone) setState("failed");
      }
    };
    const coming = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !asked) void load(); }, { rootMargin: "900px" });
    const watching = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; last = 0; if (seen) r.awake(); });
    const sizes = new ResizeObserver(fit);
    coming.observe(box);
    watching.observe(box);
    sizes.observe(box);
    return () => {
      gone = true;
      cancelAnimationFrame(request);
      coming.disconnect();
      watching.disconnect();
      sizes.disconnect();
      r.stage?.dispose();
      r.stage = null;
      r.awake = () => {};
    };
  }, []);

  /** So many units to the left or to the right, and at what second that is */
  const pull = (units: number) => {
    const r = ride.current;
    if (!r.road) return;
    let s = r.goal;
    let left = Math.abs(units);
    const way = Math.sign(units);
    while (left > 0 && s >= FROM && s <= TO) {
      const pace = Math.max(LEAST, (cam(r.road, s + 0.1) - cam(r.road, s - 0.1)) / 0.2);
      const bit = Math.min(left, pace * 0.1);
      s += way * (bit / pace);
      left -= bit;
    }
    go(s);
  };

  const finger = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const unit = () => ride.current.stage?.unit() ?? 1;
  const press = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    finger.current = { x: e.clientX, from: e.clientX, moved: false };
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const r = ride.current;
    const place = e.currentTarget.getBoundingClientRect();
    const f = finger.current;
    if (!f) {
      // The mouse alone makes him rock
      if (e.pointerType === "mouse") { r.wish = ((e.clientX - place.left) / place.width - 0.42) * (isStill() ? 0.18 : 0.42); r.awake(); }
      return;
    }
    if (!f.moved && Math.abs(e.clientX - f.from) < 6) return;
    f.moved = true;
    r.held = true;
    const moved = e.clientX - f.x;
    f.x = e.clientX;
    r.wish = Math.max(-0.2, Math.min(0.2, r.wish * 0.8 - moved * 0.006)) * (isStill() ? 0.5 : 1);
    pull(-moved * unit());
  };
  const lift = (e: PointerEvent<HTMLDivElement>) => {
    const f = finger.current;
    finger.current = null;
    const r = ride.current;
    if (f?.moved) { r.wish = 0; r.awake(); release(); return; }
    if (!f || e.type !== "pointerup" || !r.road) return;
    // A tap: what is there?
    const place = e.currentTarget.getBoundingClientRect();
    const [x, y] = [(e.clientX - place.left) * unit() - anchorOf(place.width * unit()), (e.clientY - place.top) * unit()];
    const hit = SIGHTS.findIndex(({ box, seen: [from, to] }) => {
      if (!box || r.at < from || r.at > to) return false;
      const [left, top, width, height] = box(r.at, r.road!);
      return x >= left && x <= left + width && y >= top && y <= top + height;
    });
    if (hit >= 0) setOpen(hit);
  };
  const leave = () => { if (!finger.current) { ride.current.wish = 0; ride.current.awake(); } };

  const type = (e: KeyboardEvent<HTMLInputElement>) => {
    const goal = ride.current.goal;
    const to: Record<string, number> = { ArrowRight: goal + 1, ArrowUp: goal + 1, ArrowLeft: goal - 1, ArrowDown: goal - 1, PageUp: goal + 8, PageDown: goal - 8, Home: FROM, End: TO };
    if (!(e.key in to)) return;
    e.preventDefault();
    ride.current.held = true;
    go(to[e.key]);
  };

  const sung = useSungLine(SONG, STARTS);
  const shown = LINES[sung >= 0 && playing ? sung : words]?.replace(/^"/, "“").replace(/"$/, "”");
  const sight = SIGHTS[open];

  return (
    <div className="ride">
      <div className="ride__intro">
        <h3 className="ride__heading">{t("The skateboard ride")}</h3>
        <p>{t("One long drawing that goes past while she sings. Press play and ride with him, or drag the picture. Watch the cars.")}</p>
      </div>
      <div className="ride__whole" ref={whole}>
        <div
          ref={frame}
          className={`ride__view ride__view--${state}`}
          role="img"
          aria-label={t("A drawing that never cuts: a man on a yellow skateboard passes a school yard and stops in a street, where a woman shouts at him. When he goes on, the cars are waves and he rides them.")}
          onPointerDown={press}
          onPointerMove={drag}
          onPointerUp={lift}
          onPointerCancel={lift}
          onPointerLeave={leave}
        >
          <canvas ref={canvas} />
          {state === "failed" && <p>{t("The picture couldn’t be loaded.")}</p>}
        </div>
        <div className="ride__desk">
          <div className="ride__words">
            <SungLine line={shown} />
            <div className="ride__line">
              <button type="button" className="hear ride__play" onClick={play}>
                <span aria-hidden="true">{status === "playing" ? "❚❚" : "▶"}</span>{" "}
                {t(status === "playing" ? "Pause" : status === "loading" ? "Loading…" : status === "stuck" ? "Press play" : status === "tap" ? "Tap the video" : status === "failed" ? "Didn’t load" : "Ride with the song")}
              </button>
              <input
                ref={line}
                type="range"
                min={FROM}
                max={TO}
                step={0.05}
                defaultValue={FROM}
                aria-label={t("How far he has gone")}
                aria-valuetext={shown}
                onPointerDown={() => { ride.current.held = true; }}
                onKeyDown={type}
                onChange={(e) => go(Number(e.target.value))}
                onPointerUp={release}
                onPointerCancel={release}
                onKeyUp={release}
                onBlur={release}
              />
            </div>
            <ul className="ride__sights">
              {sights && sights.split(",").map(Number).map((i) => (
                <li key={i}><button type="button" aria-pressed={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{t(SIGHTS[i].name)}</button></li>
              ))}
            </ul>
          </div>
          <div className="ride__told" aria-live="polite">
            {sight ? (
              <>
                <h4>{t(sight.name)}</h4>
                <p>{t(sight.text)}</p>
                <Listen key={open} slug={SONG} from={sight.hear[0]} until={sight.hear[1]} label={sight.label} onStart={() => { ride.current.free = sight.hear[0] < FROM; }} />
              </>
            ) : <p>{t("Touch something in the picture, or one of these names, and it tells you what it is.")}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
