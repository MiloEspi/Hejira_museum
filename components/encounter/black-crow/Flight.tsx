"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import { lyrics } from "@/lib/lyrics";
import { clock, useRadio } from "@/lib/radio";
import { BELOW, COVERED, isStill, startsOf, useMoveSong, useSongClock } from "../song/clock";
import Listen from "../song/Listen";
import SungLine from "../song/SungLine";
import { NOTES, RIDES, noteAt, noteOf } from "./notes";
import { FROM, LAST } from "./path";
import type { Spots, Thing, World } from "./world";
import "@/styles/black-crow.css";

const SONG = "black-crow";
const LINES = lyrics[SONG].flat();
const STARTS = startsOf(SONG);
/** Between these two lines the guitar is alone, and there is nothing to read */
const ALONE = [46.2, STARTS[8] - 0.2];
const THINGS: Thing[] = ["ferry", "train", "plane", "car", "taxi", "shiny", "her", "crow"];
/** The fastest that it flies by itself, in seconds of the song for each second */
const RUN = 14;
const STROLL = 7;

const lineAt = (second: number) => (second > ALONE[0] && second < ALONE[1] ? -1 : STARTS.findLastIndex((start) => second >= start - 0.05));

/** The journey of the song from the height of the crow: he flies with it, and she goes below, from a ferry to a train. */
export default function Flight() {
  const t = useT();
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const watch = useRef<HTMLSpanElement>(null);
  const spots = useRef<Partial<Record<Thing, HTMLButtonElement | null>>>({});
  const [note, setNote] = useState(0);
  /** The one that has been touched; -1 when the text goes with the flight */
  const [open, setOpen] = useState(-1);
  const [line, setLine] = useState(-1);
  const [from, setFrom] = useState(FROM);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  /** Where it is, in seconds of the song, and where it goes. It lives outside React: it changes at every frame. */
  const flight = useRef({ now: 6, goal: 6, speed: 0, limit: RUN, lean: 0, pull: 0, time: 0, held: false, free: true, awake: () => {} });
  const playing = useRadio((r) => r.slug === SONG && r.status === "playing");
  const sounding = useRef(playing);
  useEffect(() => { sounding.current = playing; flight.current.awake(); }, [playing]);

  const go = useCallback((second: number, limit = RUN) => {
    const f = flight.current;
    f.goal = Math.min(LAST, Math.max(FROM, second));
    f.limit = limit;
    f.awake();
  }, []);

  // The song takes the crow, unless the visitor has gone to look at something else
  useSongClock(SONG, (seconds) => {
    const f = flight.current;
    if (!f.free && !f.held) go(seconds);
  });
  /** The drawing, the words and the buttons, all in the window at once */
  const bring = () => {
    const place = stage.current!.getBoundingClientRect();
    const bottom = window.innerHeight - (window.innerWidth < 1360 ? BELOW : 12);
    if (place.top >= COVERED - 12 && place.bottom <= bottom) return;
    window.scrollBy({ top: place.top - COVERED, behavior: isStill() ? "auto" : "smooth" });
  };
  const follow = () => { flight.current.free = false; setOpen(-1); bring(); };

  const moveSong = useMoveSong(SONG);
  const hold = () => { flight.current.held = true; setOpen(-1); };
  const release = () => {
    const f = flight.current;
    if (!f.held) return;
    f.held = false;
    f.free = !moveSong(f.goal);
  };
  /** Goes to look at one thing, slowly, and tells about it */
  const visit = (i: number, fly = true) => {
    const f = flight.current;
    setOpen(i);
    if (!fly) return;
    f.free = !moveSong(NOTES[i].look);
    go(NOTES[i].look, STROLL);
    bring();
  };
  /** On the drawing, what is touched is already there: it only stops to be looked at */
  const touch = (thing: Thing) => {
    const i = noteOf(thing);
    visit(i, thing !== "crow" && !sounding.current);
  };

  useEffect(() => {
    const box = view.current!;
    const f = flight.current;
    const still = isStill();
    let world: World | null = null;
    let [asked, gone, seen] = [false, false, false];
    let [request, last, density, slow] = [0, 0, 1, 0];
    let [shownNote, shownLine, shownFrom, shownTime] = [-1, -2, -1, ""];

    const mark = (where: Spots) => {
      for (const thing of THINGS) {
        const one = spots.current[thing];
        if (!one) continue;
        const at = where[thing];
        one.style.visibility = at ? "visible" : "hidden";
        if (at) one.style.cssText = `visibility:visible;left:${at[0].toFixed(2)}%;top:${at[1].toFixed(2)}%;width:max(48px,${at[2].toFixed(2)}%)`;
      }
    };
    const fit = () => {
      if (!world) return;
      world.resize(box.clientWidth, box.clientHeight, density);
      f.awake();
    };
    const step = (now: number) => {
      request = 0;
      if (!world || !seen) return;
      const passed = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);

      // With the song it keeps its time exactly; if it is behind, or ahead, it gets there without any jump
      const withSong = sounding.current && !f.free && !f.held && f.goal < LAST;
      const gap = f.goal - f.now;
      const wish = Math.max(-f.limit, Math.min(f.limit, gap * (f.held ? 9 : 3.2))) + (withSong ? 1 : 0);
      f.speed += (wish - f.speed) * (1 - Math.exp(-(f.held ? 18 : 9) * passed));
      f.now = Math.min(LAST, Math.max(FROM, f.now + f.speed * passed));
      const resting = !withSong && Math.abs(gap) < 0.004 && Math.abs(f.speed) < 0.02;
      if (resting) { f.now = f.goal; f.speed = 0; }
      f.lean += (f.pull - f.lean) * (1 - Math.exp(-3.4 * passed));
      const leaning = Math.abs(f.pull - f.lean) > 0.002;
      const lively = sounding.current || !still;
      if (lively || !resting) f.time += passed * (still ? 0.6 : 1);

      mark(world.draw(f.now, f.lean * (still ? 0.6 : 1), f.time));

      if (slider.current && !(f.held && document.activeElement === slider.current)) slider.current.value = String(f.now);
      const time = clock(f.now);
      if (time !== shownTime && watch.current) { shownTime = time; watch.current.textContent = time; }
      const [n, l] = [noteAt(f.now), lineAt(f.now)];
      if (n !== shownNote) { shownNote = n; setNote(n); }
      if (l !== shownLine) { shownLine = l; setLine(l); }
      // The button plays from where the crow is going. While it sounds, it has to go on being the same button.
      const start = f.goal > LAST - 2 ? FROM : Math.floor(f.goal * 2) / 2;
      if (!sounding.current && start !== shownFrom) { shownFrom = start; setFrom(start); }

      // A slow computer gets a drawing with fewer dots
      if (last && !resting) {
        slow = now - last > 27 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 24 && density > 0.8) { slow = 0; density = Math.max(0.75, density * 0.8); world.resize(box.clientWidth, box.clientHeight, density); }
      }
      const more = !resting || leaning || lively;
      last = more ? now : 0;
      if (more) request = requestAnimationFrame(step);
    };
    f.awake = () => { if (!request && world && seen) request = requestAnimationFrame(step); };

    const load = async () => {
      asked = true;
      try {
        const { createWorld } = await import("./world");
        if (gone) return;
        const small = window.matchMedia("(max-width: 860px)").matches;
        density = Math.min(window.devicePixelRatio, small ? 1.75 : 2);
        const round = createWorld(canvas.current!, small);
        world = round;
        canvas.current!.addEventListener("webglcontextlost", () => { if (!gone) setFailed(true); }, { once: true });
        await round.ready;
        if (gone) return;
        fit();
        setLoaded(true);
      } catch (error) {
        console.warn("The flight can’t be drawn:", error);
        if (!gone) setFailed(true);
      }
    };
    const coming = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !asked) void load(); }, { rootMargin: "900px" });
    const watching = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; last = 0; if (seen) f.awake(); });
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
      world?.dispose();
      f.awake = () => {};
    };
  }, []);

  // On the drawing: the crow leans to where the pointer is. Pulling the ground takes him on or back:
  // down with a mouse, to the side with a finger, that needs up and down to move the page.
  const finger = useRef<{ at: number; moved: boolean } | null>(null);
  const along = (e: PointerEvent) => (e.pointerType === "mouse" ? e.clientY : -e.clientX);
  const press = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.button) finger.current = { at: along(e), moved: false };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const f = flight.current;
    const box = e.currentTarget.getBoundingClientRect();
    f.pull = Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width) * 2 - 1));
    f.awake();
    const one = finger.current;
    if (!one) return;
    const gone = along(e) - one.at;
    if (!one.moved) {
      if (Math.abs(gone) < 8) return;
      one.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      hold();
    }
    go(f.goal + (gone / (e.pointerType === "mouse" ? box.height : box.width)) * 9);
    one.at = along(e);
  };
  const lift = () => {
    if (finger.current?.moved) release();
    finger.current = null;
  };
  const leave = () => { flight.current.pull = 0; flight.current.awake(); };

  // With the keyboard it counts from where it is going, and not from where it is
  const type = (e: KeyboardEvent<HTMLInputElement>) => {
    const goal = flight.current.goal;
    const to: Record<string, number> = {
      ArrowRight: goal + 1, ArrowUp: goal + 1, ArrowLeft: goal - 1, ArrowDown: goal - 1, PageUp: goal + 8, PageDown: goal - 8, Home: FROM, End: LAST,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    hold();
    go(to[e.key]);
  };

  const told = NOTES[open < 0 ? note : open];
  return (
    <div className="flight">
      <div className="flight__intro">
        <h3 className="flight__heading">{t("The journey, as the crow sees it")}</h3>
        <p>{t("To get out of her own house, she needed a ferry, a car, a seaplane, a taxi and a train. Press play and fly over all of it with the crow. Without the song, drag the picture or the line below it.")}</p>
      </div>

      <div className="flight__stage" ref={stage}>
        <div
          ref={view}
          className={`flight__view${loaded ? " flight__view--on" : ""}`}
          onPointerDown={press}
          onPointerMove={move}
          onPointerUp={lift}
          onPointerCancel={lift}
          onPointerLeave={leave}
        >
          {failed
            ? <Image src="/illustrations/black-crow.webp" alt={t("A crow dives over the water. Behind it there are a ferry and a seaplane.")} fill sizes="100vw" className="flight__still" />
            : <canvas ref={canvas} role="img" aria-label={t("A drawing seen from above, that moves with the song: a crow flies over a wooded coast, a ferry, a highway, a seaplane, a city and a train.")} />}
          {!failed && THINGS.map((thing) => (
            <button
              key={thing} type="button" ref={(el) => { spots.current[thing] = el; }} className={`flight__spot flight__spot--${thing}`} style={{ visibility: "hidden" }}
              aria-label={t(NOTES[noteOf(thing)].title)} title={t(NOTES[noteOf(thing)].title)} onClick={() => touch(thing)}
            />
          ))}
        </div>

        <div className="flight__desk">
          <SungLine line={line < 0 ? undefined : LINES[line]} />
          <ol className="flight__rides">
            {RIDES.map((i, n) => (
              <li key={i}>
                <button type="button" aria-pressed={open === i} className={(open < 0 ? note : open) === i ? "is-on" : undefined} onClick={() => visit(i)}>
                  <span aria-hidden="true">{n + 1}</span> {t(NOTES[i].ride!)}
                </button>
              </li>
            ))}
          </ol>
          <div className="flight__line">
            <span ref={watch} className="flight__time">0:06</span>
            <input
              ref={slider} type="range" min={FROM} max={LAST} step={0.1} defaultValue={6} aria-label={t("Where the flight is, in the song")}
              onPointerDown={hold} onKeyDown={type} onChange={(e) => go(Number(e.target.value))} onPointerUp={release} onPointerCancel={release} onKeyUp={release} onBlur={release}
            />
          </div>
        </div>

        <aside className="flight__side">
          <Listen slug={SONG} from={from} until={LAST} label="Fly with the song" onStart={follow} />
          <div className="flight__note" aria-live={playing ? "off" : "polite"}>
            <h4>{t(told.title)}</h4>
            <p>{t(told.text)}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
