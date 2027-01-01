"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import { lyrics } from "@/lib/lyrics";
import { playSong, useRadio } from "@/lib/radio";
import { BELOW, COVERED, isStill, useMoveSong, useSongClock, useSungLine } from "../song/clock";
import Listen from "../song/Listen";
import Spot from "../song/Spot";
import SungLine from "../song/SungLine";
import { END, MOMENTS, STARTS, untilOf } from "./moments";
import { MISTED, createPane, type Pane } from "./pane";
import { ramp, sceneAt } from "./play";
import "@/styles/hejira.css";

const SONG = "hejira";
const LINES = lyrics.hejira.flat();
const LIT = MOMENTS.map(({ from }) => from);
/** Seconds that the snow takes to cover one window and uncover the next, when nobody is singing */
const CROSSING = 1.7;
/** How far one has to drag to get to the next window, in parts of the width */
const FAR = 0.22;

/** One window, and what there is on the other side of it changes as she sings. */
export default function SongWindow() {
  const t = useT();
  const sung = useSungLine(SONG, STARTS);
  const singing = useSungLine(SONG, LIT);
  const playing = useRadio((r) => r.slug === SONG && r.status === "playing");
  const over = useRadio((r) => r.slug === SONG && r.position >= END - 0.4);
  const [open, setOpen] = useState(Math.max(0, singing));
  const [thing, setThing] = useState(-1);
  const [ready, setReady] = useState(false);
  const [flat, setFlat] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const writer = useRef<Pane["write"] | null>(null);
  const table = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLOListElement>(null);

  /** What the window shows. It lives outside React: it changes at every frame. */
  const view = useRef({ second: MOMENTS[Math.max(0, singing)].rest, playing: false, change: null as null | { to: number; done: number; goal: number; held: boolean }, slide: 0, awake: () => {} });

  // The song opens each window. When it is taken to another one, the player still answers for a moment with where it was.
  const [heard, setHeard] = useState(singing);
  const [arriving, setArriving] = useState(-1);
  if (singing !== heard) {
    setHeard(singing);
    if (arriving === singing) setArriving(-1);
    if (singing >= 0 && arriving < 0 && singing !== open) { setOpen(singing); setThing(-1); }
  }

  useSongClock(SONG, (seconds) => {
    const v = view.current;
    if (!v.change || v.change.done > 0.5) v.second = Math.min(END, seconds);
    v.awake();
  });
  useEffect(() => {
    const v = view.current;
    const stopped = v.playing && !playing;
    v.playing = playing;
    // If the song stops when everything is white, the snow goes away by itself
    const { glass, veil } = sceneAt(v.second);
    if (stopped && !v.change && (glass > 0.6 || veil > 0)) v.change = { to: MOMENTS.findLastIndex(({ from }) => v.second >= from), done: 0.45, goal: 1, held: false };
    v.awake();
  }, [playing]);

  const moveSong = useMoveSong(SONG);
  /** Goes to a window through the snow, and takes the song there */
  const go = (to: number, from = 0) => {
    const v = view.current;
    if (to === open && !v.change) return;
    v.change = { to, done: from, goal: 1, held: false };
    setOpen(to);
    setThing(-1);
    if (playing) playSong(SONG, MOMENTS[to].from, END);
    if ((playing || moveSong(MOMENTS[to].from)) && singing !== to) setArriving(to);
    v.awake();
  };

  useEffect(() => {
    const box = stage.current!;
    const v = view.current;
    const still = isStill();
    let pane: Pane | null = null;
    let paper: HTMLCanvasElement | null = null;
    let [asked, gone, seen, density] = [false, false, false, 1];
    let [request, last, slow, wind] = [0, 0, 0, 0];

    const step = (now: number) => {
      request = 0;
      if (!pane || !seen) return;
      const gap = last ? now - last : 0;
      const passed = Math.min(0.25, gap / 1000);
      // For whoever asked for less movement, what the song moves goes slower, and nothing moves in silence
      const lively = v.playing || !still;
      if (lively || v.change) wind += passed * (still ? 0.55 : 1);
      const c = v.change;
      let white = 0;
      let second = v.second;
      if (c) {
        if (!c.held) {
          c.done += Math.sign(c.goal - c.done) * Math.min(Math.abs(c.goal - c.done), passed / CROSSING);
          v.slide *= Math.exp(-5 * passed);
        }
        if (c.done >= 0.5) {
          if (!v.playing) v.second = MOMENTS[c.to].rest;
          second = c.held ? MOMENTS[c.to].rest : v.second;
        }
        white = ramp(0, 0.42, c.done) * (1 - ramp(0.56, 1, c.done));
        if (!c.held && c.done === c.goal) { v.change = null; v.slide = 0; }
      }
      const scene = sceneAt(second);
      pane.draw(scene, wind, white, v.slide);

      // A slow computer gets a window with fewer dots
      // (longer than a quarter of a second, it is the browser that has put the page to sleep)
      if (gap && gap < 250) {
        slow = gap > 30 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 30 && density > 0.7) { slow = 0; density *= 0.8; pane.resize(box.clientWidth, box.clientHeight, density); }
      }
      const more = lively || v.change !== null || pane.written();
      last = more ? now : 0;
      if (more) request = requestAnimationFrame(step);
    };
    v.awake = () => { if (!request && pane && seen) request = requestAnimationFrame(step); };

    const fit = () => {
      if (!pane) return;
      pane.resize(box.clientWidth, box.clientHeight, density);
      v.awake();
    };
    const load = async () => {
      asked = true;
      const small = window.matchMedia("(max-width: 860px)").matches;
      density = Math.min(window.devicePixelRatio, small ? 1.75 : 1.5);
      paper = document.createElement("canvas");
      paper.className = "pane__paper";
      paper.setAttribute("aria-hidden", "true");
      try {
        const made = createPane(paper, small);
        await made.ready;
        if (gone) { made.dispose(); return; }
        paper.addEventListener("webglcontextlost", () => { if (!gone) { pane = null; paper?.remove(); setReady(false); setFlat(true); } });
        pane = made;
        writer.current = (x, y, begins) => { made.write(x, y, begins); v.awake(); };
        box.prepend(paper);
        fit();
        setReady(true);
      } catch (error) {
        // Without WebGL there is still a picture of each window
        console.warn("The window stays still:", error);
        if (!gone) setFlat(true);
      }
    };
    const coming = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !asked) void load(); }, { rootMargin: "900px" });
    const watching = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; last = 0; if (seen) v.awake(); });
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
      writer.current = null;
      pane?.dispose();
      paper?.remove();
      v.awake = () => {};
    };
  }, []);

  // Dragging across goes to the window beside this one; on the misted pane, a finger writes
  const finger = useRef<{ x: number; y: number; id: number; writes: boolean; moves: boolean } | null>(null);
  const dragged = useRef(false);
  const onSheet = (e: PointerEvent<HTMLDivElement>) => {
    const box = stage.current!.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * 1600, ((e.clientY - box.top) / box.height) * 1000] as const;
  };
  const press = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button || view.current.change || !ready) return;
    const [x, y] = onSheet(e);
    const writes = open > 0 && x > MISTED[0] && x < MISTED[0] + MISTED[2] && y > MISTED[1] && y < MISTED[1] + MISTED[3];
    finger.current = { x: e.clientX, y: e.clientY, id: e.pointerId, writes, moves: writes };
    dragged.current = false;
    if (!writes) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragged.current = true;
    writer.current?.(x, y, true);
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const f = finger.current;
    if (!f) return;
    if (f.writes) { writer.current?.(...onSheet(e), false); return; }
    const dx = e.clientX - f.x;
    if (!f.moves) {
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - f.y)) return;
      f.moves = true;
      dragged.current = true;
      e.currentTarget.setPointerCapture(f.id);
    }
    const v = view.current;
    const to = open + (dx < 0 ? 1 : -1);
    const part = Math.abs(dx) / stage.current!.clientWidth;
    if (to < 0 || to >= MOMENTS.length) { v.change = null; v.slide = Math.max(-60, Math.min(60, dx * 0.3)); v.awake(); return; }
    v.slide = dx * 0.5;
    v.change = { to, done: Math.min(0.94, (part / FAR) * 0.5), goal: 0, held: true };
    v.awake();
  };
  const lift = () => {
    const f = finger.current;
    finger.current = null;
    const v = view.current;
    if (!f || f.writes || !f.moves) return;
    const c = v.change;
    if (!c) { v.slide = 0; v.awake(); return; }
    if (c.done >= 0.5) go(c.to, c.done);
    else { c.held = false; v.awake(); }
  };

  const withKeys = (event: KeyboardEvent<HTMLOListElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(MOMENTS.length - 1, Math.max(0, open + step));
    go(next);
    event.currentTarget.querySelectorAll<HTMLElement>("button")[next].focus({ preventScroll: true });
  };

  // The row of little windows is wider than a phone
  useEffect(() => {
    const list = row.current;
    const button = list?.children[open] as HTMLElement | undefined;
    if (!list || !button) return;
    list.scrollTo({ left: button.offsetLeft - list.offsetLeft - (list.clientWidth - button.offsetWidth) / 2, behavior: isStill() ? "instant" : "smooth" });
  }, [open]);

  /** The window, the words and the buttons, all in sight at once */
  const bring = () => {
    const place = table.current!.getBoundingClientRect();
    const bottom = window.innerHeight - (window.innerWidth < 1360 ? BELOW : 8);
    if (place.top >= COVERED - 12 && place.bottom <= bottom) return;
    window.scrollBy({ top: place.top - COVERED, behavior: isStill() ? "auto" : "smooth" });
  };

  const moment = MOMENTS[open];
  const chosen = moment.things[thing];
  // The window opens a little before its first line
  const line = LINES[singing === open && sung >= 0 ? Math.max(sung, moment.line) : chosen?.lines[0] ?? moment.line];
  const from = over ? 0 : moment.from;

  return (
    <div className="pane">
      <div className="pane__intro">
        <h3 className="pane__heading">{t("One window, and the song outside")}</h3>
        <p>{t("Sit down by the window and press play. What’s outside changes as she sings, and the snow takes you from one place to the next. You can also drag the window sideways, or touch what you see.")}</p>
      </div>

      <div ref={table} className="pane__table">
        <div className="pane__frame">
          <div ref={stage} className={`pane__stage${ready ? " pane__stage--ready" : ""}`} onPointerDown={press} onPointerMove={drag} onPointerUp={lift} onPointerCancel={lift} onClickCapture={(e) => { if (dragged.current) { e.stopPropagation(); e.preventDefault(); dragged.current = false; } }}>
            {(flat || !ready) && <Image src={`/illustrations/hejira/still-${moment.id}.webp`} alt="" width={1280} height={800} sizes="(max-width: 860px) 150vw, 1050px" className="pane__still" draggable={false} />}
            <p className="sr-only">{t(moment.alt)}</p>
            {moment.things.map(({ name, boxes }, i) => boxes.map((box) => (
              <Spot key={`${moment.id}-${box.join()}`} name={t(name)} box={box} open={thing === i} onOpen={() => setThing(thing === i ? -1 : i)} />
            )))}
            {open > 0 && ready && <span className="pane__misted" aria-hidden="true" />}
          </div>
        </div>

        <div className="pane__side">
          <Listen slug={SONG} from={from} until={END} label={from ? "Play from here" : "Play the song"} onStart={bring} />
          <SungLine line={line} />
          <div className="pane__card" aria-live="polite">
            <h4>{t(chosen ? chosen.title : moment.title)}</h4>
            <p>{t(chosen ? chosen.text : moment.text)}</p>
          </div>
          <div className="pane__things">
            {moment.things.map(({ name }, i) => (
              <button key={name} type="button" aria-pressed={thing === i} onClick={() => setThing(thing === i ? -1 : i)}>{t(name)}</button>
            ))}
          </div>
          {chosen && <Listen key={chosen.name} slug={SONG} from={STARTS[chosen.lines[0]]} until={untilOf(chosen.lines[1])} label="Hear that line" />}
        </div>

        <ol ref={row} className="pane__row" onKeyDown={withKeys}>
          {MOMENTS.map(({ id, name }, i) => (
            <li key={id}>
              <button type="button" aria-pressed={open === i} onClick={() => go(i)}>
                <Image src={`/illustrations/hejira/still-${id}.webp`} alt="" width={160} height={100} sizes="160px" />
                <span>{t(name)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <p className="pane__footnote">
        {t("These places are imagined: she doesn’t say which road it is, or which café. The car is painted after her own, a white Mercedes 280SE.")}
        {" "}{t("From the café on, the narrow pane is misted over, and you can write on it with a finger.")}
      </p>
    </div>
  );
}
