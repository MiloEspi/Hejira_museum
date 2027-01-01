"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useT } from "@/components/i18n/hooks";
import { lyrics } from "@/lib/lyrics";
import { useRadio } from "@/lib/radio";
import { BELOW, COVERED, isStill, startsOf, useMoveSong, useSongClock, useSungLine } from "../song/clock";
import Listen from "../song/Listen";
import SungLine from "../song/SungLine";
import { ARRIVES, LEAVES, calmViewAt, ramp, viewAt } from "./path";
import { PLACES, THINGS, placeAt, type ThingId } from "./things";
import type { World } from "./world";
import "@/styles/furry.css";

const SONG = "furry";
const LINES = lyrics["furry-sings-the-blues"].flat();
const STARTS = startsOf(SONG);
/** Farther than this, in seconds of the walk, the drawing fades out and comes back there instead of running down the street */
const FAR = 7;
/** How long each half of that fade is, in seconds */
const FADE = 0.3;
/** She walks a little behind what she is told, so with the song she is told it a little before, in seconds */
const EARLY = 0.3;
/** Across the whole drawing, a finger walks this many seconds */
const REACH = 24;

const lineAt = (second: number) => Math.max(0, STARTS.findLastIndex((start) => second + 0.01 >= start));
const place = (second: number) => Math.min(ARRIVES, Math.max(LEAVES, second));

/** Down Beale Street with the song, in at Furry’s door each time she says his name, and out again. */
export default function StreetAndRoom() {
  const t = useT();
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLInputElement>(null);
  const told = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const [here, setHere] = useState(0);
  const [words, setWords] = useState(0);
  const [open, setOpen] = useState<ThingId | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  /** Where she is on the walk and where she goes, in seconds of the song. It lives outside React: it changes at every frame. */
  const walk = useRef({ at: LEAVES, goal: LEAVES, speed: 0, veil: 0, fading: false, held: false, free: true, awake: () => {} });
  const playing = useRadio((r) => r.slug === SONG && r.status === "playing");

  const go = useCallback((second: number) => {
    const w = walk.current;
    w.goal = place(second);
    w.awake();
  }, []);

  // The song takes her, unless the visitor has gone to look at something else
  useSongClock(SONG, (second) => {
    const w = walk.current;
    if (!w.free && !w.held) go(playing ? second + EARLY : second);
  });

  /** The drawing, the words and the line, all in the window at once */
  const bring = () => {
    const box = stage.current!.getBoundingClientRect();
    const bottom = window.innerHeight - (window.innerWidth < 1360 ? BELOW : 12);
    if (box.top >= COVERED - 12 && box.bottom <= bottom) return;
    window.scrollBy({ top: box.top - COVERED, behavior: isStill() ? "auto" : "smooth" });
  };
  const follow = () => { walk.current.free = false; bring(); };

  /** On a narrow window the text is under the drawing: the page goes down just enough to read it */
  const show = () => requestAnimationFrame(() => {
    if (window.innerWidth > 1020) return;
    const low = told.current!.getBoundingClientRect().bottom - (window.innerHeight - BELOW);
    if (low > 0) window.scrollBy({ top: low, behavior: isStill() ? "auto" : "smooth" });
  });

  const moveSong = useMoveSong(SONG);
  const hold = () => { walk.current.held = true; };
  const release = () => {
    const w = walk.current;
    if (!w.held) return;
    w.held = false;
    // If the song is in the player, it goes to where the visitor has let go
    w.free = !moveSong(w.goal);
  };
  /** To another part of the walk, and the song with her if it is in the player */
  const visit = (second: number) => {
    walk.current.free = !moveSong(second);
    go(second);
    bring();
  };

  useEffect(() => {
    const box = frame.current!;
    const paper = canvas.current!;
    const w = walk.current;
    const still = isStill();
    let asked = false;
    let gone = false;
    let seen = false;
    let request = 0;
    let last = 0;
    let density = 1;
    let slow = 0;
    let [shown, written] = [0, 0];

    const fit = () => {
      if (!world.current) return;
      world.current.resize(box.clientWidth, box.clientHeight, density);
      w.awake();
    };
    const step = (now: number) => {
      request = 0;
      if (!world.current || !seen) return;
      const passed = Math.min(0.6, last ? (now - last) / 1000 : 1 / 60);

      if (!w.held && Math.abs(w.goal - w.at) > FAR) w.fading = true;
      if (w.fading) {
        w.veil = Math.min(1, w.veil + passed / FADE);
        if (w.veil === 1) { w.at = w.goal; w.speed = 0; w.fading = false; }
      } else {
        w.veil = Math.max(0, w.veil - passed / FADE);
        // She speeds up and slows down like somebody with weight. With the song she goes at its pace, one second in each second.
        const pull = still ? 5 : 7;
        // In small steps, so that a slow computer doesn’t leave her behind.
        for (let left = passed; left > 0; left -= 0.02) {
          const time = Math.min(0.02, left);
          const wish = Math.max(-14, Math.min(14, (w.goal - w.at) * pull * 0.5));
          w.speed += (wish - w.speed) * (1 - Math.exp(-pull * 1.6 * time));
          w.at = place(w.at + w.speed * time);
        }
      }
      const resting = !w.fading && w.veil === 0 && Math.abs(w.goal - w.at) < 2e-3 && Math.abs(w.speed) < 4e-3;
      if (resting) { w.at = w.goal; w.speed = 0; }

      const view = still ? calmViewAt(w.at) : viewAt(w.at);
      // Two steps in every metre and a half. Not for those who have asked for less movement.
      const bob = still ? 0 : Math.abs(Math.sin((view.s + view.x) * 2.1)) * 0.022 * ramp(0, 1, Math.abs(w.speed));
      world.current.draw(view, bob);
      paper.style.opacity = String(1 - ramp(0, 1, w.veil));

      if (line.current && !(w.held && document.activeElement === line.current)) line.current.value = String(w.at);
      const at = placeAt(w.at);
      if (at !== shown) { shown = at; setHere(at); }
      const sung = lineAt(w.at);
      if (sung !== written) { written = sung; setWords(sung); }

      // A slow computer gets a drawing with fewer dots
      if (last && !resting) {
        slow = now - last > 26 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 24 && density > 0.8) { slow = 0; density = Math.max(0.75, density * 0.8); world.current.resize(box.clientWidth, box.clientHeight, density); }
      }
      last = resting ? 0 : now;
      if (!resting) request = requestAnimationFrame(step);
    };
    w.awake = () => { if (!request && world.current && seen) request = requestAnimationFrame(step); };

    const load = async () => {
      asked = true;
      try {
        const { createWorld } = await import("./world");
        if (gone) return;
        const small = window.matchMedia("(max-width: 860px)").matches;
        density = Math.min(window.devicePixelRatio, small ? 1.75 : 2);
        const made = createWorld(paper, small);
        world.current = made;
        paper.addEventListener("webglcontextlost", () => { if (!gone) { world.current = null; setFailed(true); } }, { once: true });
        await made.ready;
        if (gone) return;
        fit();
        setLoaded(true);
      } catch (error) {
        console.warn("The street couldn’t be drawn:", error);
        world.current = null;
        if (!gone) setFailed(true);
      }
    };
    const coming = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !asked) void load(); }, { rootMargin: "900px" });
    const watching = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; last = 0; if (seen) w.awake(); });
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
      world.current?.dispose();
      world.current = null;
      w.awake = () => {};
    };
  }, []);

  // On the drawing: a tap touches what is there, and dragging walks. To the left is forward, as if the street were pulled.
  const finger = useRef<{ x: number; from: number; walks: boolean } | null>(null);
  const under = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return world.current?.pick(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2) ?? null;
  };
  const press = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    finger.current = { x: e.clientX, from: walk.current.at, walks: false };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const f = finger.current;
    if (!f) {
      if (e.pointerType === "mouse") e.currentTarget.style.cursor = under(e) ? "pointer" : "";
      return;
    }
    const gone = e.clientX - f.x;
    if (!f.walks) {
      if (Math.abs(gone) < 8) return;
      Object.assign(f, { walks: true, x: e.clientX, from: walk.current.at });
      e.currentTarget.style.cursor = "";
      hold();
      return;
    }
    go(f.from - (gone / e.currentTarget.clientWidth) * REACH);
  };
  const lift = (e: PointerEvent<HTMLDivElement>) => {
    const f = finger.current;
    finger.current = null;
    if (f?.walks) release();
    else if (f && e.type === "pointerup") {
      const thing = under(e);
      if (thing) { setOpen(thing); show(); }
    }
  };

  // With the keyboard it counts from where she is going, and not from where she is
  const type = (e: KeyboardEvent<HTMLInputElement>) => {
    const goal = walk.current.goal;
    const to: Record<string, number> = {
      ArrowRight: goal + 1, ArrowUp: goal + 1, ArrowLeft: goal - 1, ArrowDown: goal - 1,
      PageUp: goal + 8, PageDown: goal - 8, Home: LEAVES, End: ARRIVES,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    hold();
    go(to[e.key]);
  };

  /** Opens it, or closes it, and goes to where it is seen well */
  const touch = (id: ThingId, at: number) => {
    setOpen(open === id ? null : id);
    if (open !== id) { visit(at); show(); }
  };

  const sung = useSungLine(SONG, STARTS);
  const spot = PLACES[here];
  const about = THINGS.find(({ id }) => id === open);

  return (
    <div className="beale">
      <div className="beale__intro">
        <h3 className="beale__heading">{t("The street and the room")}</h3>
        <div>
          <p>{t("Walk down Beale Street as she did in February 1976. When she sings Furry’s name, a door opens and you are in his room. Then you are outside again. Press play, or drag the drawing to walk.")}</p>
          <Listen slug={SONG} from={LEAVES} until={ARRIVES} label="Walk with the song" onStart={follow} />
        </div>
      </div>

      <div className="beale__scene">
        <div className="beale__stage" ref={stage}>
          <div
            ref={frame}
            className={`beale__view${loaded ? " beale__view--on" : ""}`}
            role="img"
            aria-label={t("A drawing of Beale Street that can be walked, with the room of Furry Lewis behind one of its doors. Now: {place}", { place: t(spot.name) })}
            onPointerDown={press}
            onPointerMove={move}
            onPointerUp={lift}
            onPointerCancel={lift}
          >
            <canvas ref={canvas} />
            {!loaded && !failed && <p>{t("Loading…")}</p>}
            {failed && <p>{t("This browser can’t draw the street.")}</p>}
          </div>

          <div className="beale__desk">
            <SungLine line={LINES[playing && sung >= 0 ? sung : words]} />
            <input
              ref={line}
              type="range"
              min={LEAVES}
              max={ARRIVES}
              step={0.1}
              defaultValue={LEAVES}
              aria-label={t("How far you have walked")}
              aria-valuetext={t(spot.name)}
              onPointerDown={hold}
              onKeyDown={type}
              onChange={(e) => go(Number(e.target.value))}
              onPointerUp={release}
              onPointerCancel={release}
              onKeyUp={release}
              onBlur={release}
            />
            <div className="beale__places">
              {PLACES.map(({ id, at, name }, i) => (
                <button key={id} type="button" aria-current={i === here ? "location" : undefined} onClick={() => visit(at)}>{t(name)}</button>
              ))}
            </div>
          </div>
        </div>

        <aside className="beale__things">
          <h4>{t(spot.name)}</h4>
          <ul>
            {THINGS.filter(({ place }) => place === spot.id).map(({ id, name, at }) => (
              <li key={id}><button type="button" aria-expanded={open === id} onClick={() => touch(id, at)}>{t(name)}</button></li>
            ))}
          </ul>
          <div className="beale__about" ref={told} aria-live="polite">
            {about ? (
              <>
                <h5 className={about.place === spot.id ? "is-listed" : undefined}>{t(about.name)}</h5>
                <p>{t(about.text)}</p>
                <Listen
                  slug={SONG}
                  from={STARTS[LINES.indexOf(about.line)] - 0.3}
                  until={STARTS[LINES.indexOf(about.until) + 1]}
                  label="Hear that line"
                  onStart={() => { walk.current.free = true; }}
                />
              </>
            ) : <p>{t("Touch something in the drawing, or one of these names, and it tells you what it was.")}</p>}
          </div>
        </aside>
      </div>

      <div className="beale__note">
        <p>{t("The places are real. Their order is the one of the song, and not that of the real street. The colours, and what is behind each door, are ours.")}</p>
        <p>{t("We read: the Memphis Press-Scimitar, 1976; Rolling Stone, 1977; Stanley Booth in Playboy, 1970; the Tennessee Encyclopedia; and StoryBoard Memphis.")}</p>
      </div>
    </div>
  );
}
