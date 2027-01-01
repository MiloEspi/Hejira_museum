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
import Duke from "./Duke";
import { MISTED, createPane, isMisted, type Pane } from "./pane";
import { ramp, sceneAt } from "./play";
import "@/styles/hejira.css";

const SONG = "hejira";
const LINES = lyrics.hejira.flat();
const LIT = MOMENTS.map(({ from }) => from);
/** Seconds that the snow takes to cover one window and uncover the next, when nobody is singing */
const CROSSING = 1.7;
/** How far one has to drag to get to the next window, in parts of the width */
const FAR = 0.22;
/** The drawings are asked for this long before the song needs them */
const SOON = 14;
/** The first verse and the last one, to hear one after the other. They end a little before the next line. */
const VERSES = [[STARTS[0] - 0.3, STARTS[4] - 0.3], [STARTS[49] - 0.3, STARTS[52] + 3.8]] as const;
const CIRCLE = MOMENTS.length - 1;

/** One window, and what there is on the other side of it changes as she sings. */
export default function SongWindow() {
  const t = useT();
  const sung = useSungLine(SONG, STARTS);
  const singing = useSungLine(SONG, LIT);
  const playing = useRadio((r) => r.slug === SONG && r.status === "playing");
  const over = useRadio((r) => r.slug === SONG && r.position >= END - 0.4);
  /** Which of the two verses is being compared, if any, and whether it is over */
  const verse = useRadio((r) => (r.slug === SONG ? VERSES.findIndex(([, until]) => until === r.until) : -1));
  const said = useRadio((r) => r.slug === SONG && r.status === "paused" && r.until !== undefined && r.position >= r.until);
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
    if (singing >= 0 && arriving < 0 && singing !== open && verse < 0) { setOpen(singing); setThing(-1); }
  }

  useEffect(() => { if (verse === 0 && said) playSong(SONG, ...VERSES[1]); }, [verse, said]);

  useSongClock(SONG, (seconds) => {
    const v = view.current;
    // The two verses are heard with both halves of the window in sight
    if (verse >= 0) return;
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
    let made: Pane | null = null;
    let paper: HTMLCanvasElement | null = null;
    let [asked, gone, seen, density] = [false, false, false, 1];
    let [request, last, slow, wind] = [0, 0, 0, 0];
    /** How much snow hides a jump, or a window that isn’t here yet, and the second that was shown before */
    let [hidden, before] = [0, v.second];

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
        // It waits in the white until the next window is here
        if (c.done >= 0.5 && c.done < 0.56 && !pane.has(sceneAt(v.playing ? v.second : MOMENTS[c.to].rest))) c.done = 0.5;
        if (c.done >= 0.5) {
          if (!v.playing) v.second = MOMENTS[c.to].rest;
          second = c.held ? MOMENTS[c.to].rest : v.second;
        }
        white = ramp(0, 0.42, c.done) * (1 - ramp(0.56, 1, c.done));
        if (!c.held && c.done === c.goal) { v.change = null; v.slide = 0; }
      }
      const scene = sceneAt(second);
      const beside = MOMENTS[Math.min(CIRCLE, (c ? c.to : MOMENTS.findLastIndex(({ from }) => second >= from)) + 1)].rest;
      pane.want([scene, sceneAt(v.playing ? Math.min(END, second + SOON) : beside), ...(c ? [sceneAt(MOMENTS[c.to].rest)] : [])]);
      if (!pane.has(scene) || (!c && Math.abs(second - before) > 1.5)) hidden = 1;
      else hidden = Math.max(0, hidden - passed / 0.9);
      before = second;
      white = Math.max(white, hidden);
      pane.draw(scene, wind, white, v.slide);

      // A slow computer gets a window with fewer dots
      // (longer than a quarter of a second, it is the browser that has put the page to sleep)
      if (gap && gap < 250) {
        slow = gap > 30 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 30 && density > 0.7) { slow = 0; density *= 0.8; pane.resize(box.clientWidth, box.clientHeight, density); }
      }
      const more = lively || v.change !== null || hidden > 0 || pane.written();
      last = more ? now : 0;
      if (more) request = requestAnimationFrame(step);
    };
    v.awake = () => { if (!request && pane && seen) request = requestAnimationFrame(step); };

    const fit = () => {
      if (!pane) return;
      pane.resize(box.clientWidth, box.clientHeight, density);
      v.awake();
    };
    const flatten = (error: unknown) => {
      // Without WebGL, or without one of its drawings, there is still a picture of each window
      if (gone) return;
      console.warn("The window stays still:", error);
      made?.dispose();
      paper?.remove();
      [made, pane, writer.current] = [null, null, null];
      setReady(false);
      setFlat(true);
    };
    /** When the drawings of a window arrive. With the first one, the picture is replaced by the real thing. */
    const arrive = () => {
      if (gone || !made) return;
      if (pane) { v.awake(); return; }
      const scene = sceneAt(v.second);
      made.want([scene]);
      if (!made.has(scene)) return;
      const ours = pane = made;
      writer.current = (x, y, begins) => { ours.write(x, y, begins); v.awake(); };
      before = v.second;
      box.prepend(paper!);
      fit();
      setReady(true);
    };
    const load = () => {
      asked = true;
      const small = window.matchMedia("(max-width: 860px)").matches;
      density = Math.min(window.devicePixelRatio, small ? 1.75 : 1.5);
      paper = document.createElement("canvas");
      paper.className = "pane__paper";
      paper.setAttribute("aria-hidden", "true");
      paper.addEventListener("webglcontextlost", () => flatten("the graphics card let go of it"));
      try {
        made = createPane(paper, Math.round(box.clientWidth * density), arrive, flatten);
        arrive();
      } catch (error) { flatten(error); }
    };
    const coming = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !asked) load(); }, { rootMargin: "900px" });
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
      made?.dispose();
      paper?.remove();
      v.awake = () => {};
    };
  }, []);

  const misted = isMisted(sceneAt(MOMENTS[open].rest));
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
    const writes = misted && x > MISTED[0] && x < MISTED[0] + MISTED[2] && y > MISTED[1] && y < MISTED[1] + MISTED[3];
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
  const line = LINES[verse >= 0 ? sung : singing === open && sung >= 0 ? Math.max(sung, moment.line) : chosen?.lines[0] ?? moment.line];
  /** Which of the four lines of the verse is sung, while the two are compared */
  const ofFour = verse < 0 || said ? -1 : sung - (verse ? 49 : 0);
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
            {open === CIRCLE && verse >= 0 && !said && <span className={`pane__other pane__other--${verse ? "left" : "right"}`} aria-hidden="true" />}
            {misted && ready && <span className="pane__misted" aria-hidden="true" />}
          </div>
        </div>

        <div className="pane__side">
          <Listen slug={SONG} from={from} until={END} label={from ? "Play from here" : "Play the song"} onStart={bring} />
          <SungLine line={line} />
          <div className={`pane__card${open === CIRCLE ? " pane__card--short" : ""}`} aria-live="polite">
            <h4>{t(chosen ? chosen.title : moment.title)}</h4>
            <p>{t(chosen ? chosen.text : moment.text)}</p>
          </div>
          {open === CIRCLE && (
            <>
              <div className="pane__verses" lang="en">
                <p>{LINES.slice(0, 3).map((text, i) => <span key={text} className={ofFour === i ? "pane__now" : ""}>{text}</span>)}</p>
                <p className={verse === 0 && ofFour === 3 ? "pane__now" : ""}><small>{t("The first time")}</small>{LINES[3]}</p>
                <p className={verse === 1 && ofFour === 3 ? "pane__now" : ""}><small>{t("The last time")}</small>{LINES[52]}</p>
              </div>
              <Listen slug={SONG} from={VERSES[verse === 1 && !said ? 1 : 0][0]} until={VERSES[verse === 1 && !said ? 1 : 0][1]} label="Hear both verses" />
            </>
          )}
          <div className="pane__things">
            {moment.things.map(({ name }, i) => (
              <button key={name} type="button" aria-pressed={thing === i} onClick={() => setThing(thing === i ? -1 : i)}>{t(name)}</button>
            ))}
          </div>
          {chosen && <Listen key={chosen.name} slug={SONG} from={STARTS[chosen.lines[0]]} until={untilOf(chosen.lines[1])} label="Hear that line" />}
        </div>

        <div className="pane__strip">
          <button type="button" className="pane__turn" aria-label={t("The window before")} disabled={open === 0} onClick={() => go(open - 1)}>‹</button>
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
          <button type="button" className="pane__turn" aria-label={t("The next window")} disabled={open === CIRCLE} onClick={() => go(open + 1)}>›</button>
        </div>
      </div>

      <Duke />

      <p className="pane__footnote">
        {t("These places are imagined: she doesn’t say which road it is, or which café. The car is painted after her own, a white Mercedes 280SE.")}
        {" "}{t("Where a narrow pane is misted over, you can write on it with a finger.")}
      </p>
    </div>
  );
}
