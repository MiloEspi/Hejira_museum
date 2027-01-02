"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { useT } from "@/components/i18n/hooks";
import { lyrics } from "@/lib/lyrics";
import { playSong, toggle, useRadio } from "@/lib/radio";
import { BELOW, COVERED, isStill, startsOf, useMoveSong, useSongClock, useSungLine } from "../song/clock";
import Listen from "../song/Listen";
import SungLine from "../song/SungLine";
import { ARRIVES, DOORS, HIS_SIDE, LEAVES, NIGHT, calmViewAt, ramp, viewAt } from "./path";
import Boston from "./Boston";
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

/** The streets and the rooms, along the line under the drawing */
const part = (second: number) => `${(((second - LEAVES) / (ARRIVES - LEAVES)) * 100).toFixed(1)}%`;
const TRACK = `linear-gradient(90deg, ${PLACES.map(({ from, indoors }, i) => {
  const colour = indoors ? "#edb457" : "#7d6678";
  return `${colour} ${part(Math.max(LEAVES, from))} ${part(PLACES[i + 1]?.from ?? ARRIVES)}`;
}).join(", ")})`;
/** Where the line of the ghosts can be moved, and the place from where they are seen best */
const STREET_OF_GHOSTS = { from: DOORS[2].out, to: NIGHT.gone, at: 238.4 };

const numberOf = (line: string | number) => (typeof line === "number" ? line : LINES.indexOf(line));
const lineAt = (second: number) => Math.max(0, STARTS.findLastIndex((start) => second + 0.01 >= start));
const place = (second: number) => Math.min(ARRIVES, Math.max(LEAVES, second));

/** The words, apart from the rest: they change while she walks, and drawing everything again would make her stumble */
function Words({ tellRef }: { tellRef: RefObject<(line: number) => void> }) {
  const [here, setHere] = useState(0);
  const sung = useSungLine(SONG, STARTS);
  const playing = useRadio((r) => r.slug === SONG && r.status === "playing");
  useEffect(() => { tellRef.current = setHere; }, [tellRef]);
  return <SungLine line={LINES[playing && sung >= 0 ? sung : here]} />;
}

/** Down Beale Street with the song, in at Furry’s door each time she says his name, and out again. */
export default function StreetAndRoom() {
  const t = useT();
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLInputElement>(null);
  const parts = useRef<HTMLElement>(null);
  const told = useRef<HTMLDivElement>(null);
  const his = useRef<HTMLDivElement>(null);
  const full = useRef<HTMLInputElement>(null);
  const world = useRef<World | null>(null);
  const [here, setHere] = useState(0);
  const words = useRef<(line: number) => void>(() => {});
  const [open, setOpen] = useState<ThingId | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  /** The visitor has stopped to look, and the song doesn’t take them with it any more */
  const [alone, setAlone] = useState(true);
  /** In the last scene, whose eyes these are */
  const [side, setSide] = useState<"hers" | "his">("hers");

  /** Where she is on the walk and where she goes, in seconds of the song. It lives outside React: it changes at every frame. */
  const walk = useRef({ at: LEAVES, goal: LEAVES, speed: 0, veil: 0, fading: false, held: false, free: true, crowd: null as number | null, night: 0, begun: false, playing: false, awake: () => {} });
  const status = useRadio((r) => (r.slug === SONG ? r.status : "off"));
  const playing = useRadio((r) => r.slug === SONG && r.status === "playing");

  const go = useCallback((second: number) => {
    const w = walk.current;
    w.goal = place(second);
    w.begun = true;
    w.awake();
  }, []);

  // The song takes her, unless the visitor has gone to look at something else
  useSongClock(SONG, (second) => {
    const w = walk.current;
    if (!w.free && !w.held) go(playing ? second + EARLY : second);
  });

  useEffect(() => {
    walk.current.playing = playing;
    walk.current.awake();
  }, [playing]);

  /** With the song, or on one’s own */
  const letGo = (free: boolean) => {
    walk.current.free = free;
    if (!free) walk.current.crowd = null;
    setAlone(free);
  };

  /** The drawing, the words and the line, all in the window at once */
  const bring = () => {
    const box = stage.current!.getBoundingClientRect();
    const bottom = window.innerHeight - (window.innerWidth < 1360 ? BELOW : 12);
    // The names of the parts are under it. On a telephone they are not there, and this is 0.
    const names = parts.current!.getBoundingClientRect().bottom;
    if (box.top >= COVERED - 12 && Math.max(box.bottom, names) <= bottom) return;
    window.scrollBy({ top: box.top - COVERED, behavior: isStill() ? "auto" : "smooth" });
  };
  const follow = () => {
    letGo(false);
    setOpen(null);
    bring();
  };
  /** One button for both things: to stop and look around, and to go on with the song from where one is */
  const ended = useRadio((r) => r.slug === SONG && r.status === "paused" && r.position > ARRIVES - 1.5);
  const ride = () => {
    if (status === "loading") return;
    if (playing && !alone) return toggle();
    if (!playing) playSong(SONG, walk.current.goal > ARRIVES - 1.5 ? LEAVES : walk.current.goal, ARRIVES);
    follow();
  };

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
    // If she walks with the song, it goes to where the visitor has let go
    if (!w.free && !moveSong(w.goal)) letGo(true);
    w.awake();
  };
  /** To another part of the walk, and the song with her if it is in the player */
  const visit = (second: number) => {
    walk.current.crowd = null;
    letGo(!moveSong(second));
    go(second);
    bring();
  };
  /** To look at one thing. The song can go on, but it waits for the visitor here. */
  const stay = (second: number) => {
    letGo(true);
    go(second);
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
    let [shown, written, seat] = [0, 0, "hers"];

    /** All that changes outside the drawing. `veil` is how much of it is faded out. */
    const tell = (second: number, veil: number) => {
      if (line.current && !(w.held && document.activeElement === line.current)) line.current.value = String(second);
      const at = placeAt(second);
      if (at !== shown) { shown = at; setHere(at); }
      const sung = lineAt(second);
      if (sung !== written) { written = sung; words.current(sung); }
      const eyes = second >= HIS_SIDE ? "his" : "hers";
      if (eyes !== seat) { seat = eyes; setSide(eyes as "hers" | "his"); }
      if (his.current) his.current.style.opacity = String(ramp(HIS_SIDE - 0.7, HIS_SIDE + 0.7, second) * (1 - ramp(0, 1, veil)));
    };
    /** Without 3D there is one picture for each part, and no way between them */
    const plain = () => {
      world.current = null;
      w.awake = () => { w.at = w.goal; tell(w.at, 0); };
      w.awake();
      setFailed(true);
    };

    const fit = () => {
      if (!world.current) return;
      world.current.resize(box.clientWidth, box.clientHeight, density);
      w.awake();
    };
    const step = (now: number) => {
      request = 0;
      if (!world.current || !seen) return;
      const passed = Math.min(0.6, last ? (now - last) / 1000 : 1 / 60);

      // From one end of the street of the ghosts to the other she walks: it is the same place
      const near = [w.goal, w.at].every((at) => at > STREET_OF_GHOSTS.from + 3 && at < STREET_OF_GHOSTS.to);
      if (!w.held && !near && Math.abs(w.goal - w.at) > FAR) w.fading = true;
      let jump = false;
      if (w.fading) {
        w.veil = Math.min(1, w.veil + passed / FADE);
        if (w.veil === 1) { w.at = w.goal; w.speed = 0; w.fading = false; jump = true; }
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
      const walks = w.fading || w.veil > 0 || Math.abs(w.goal - w.at) >= 2e-3 || Math.abs(w.speed) >= 4e-3;
      if (!walks) { w.at = w.goal; w.speed = 0; }

      const view = still ? calmViewAt(w.at) : viewAt(w.at);
      // The visitor’s hand goes before the song, until they go on with it. From one to the other, the light changes little by little.
      const wish = w.crowd !== null && w.at > STREET_OF_GHOSTS.from && w.at < STREET_OF_GHOSTS.to ? w.crowd : view.night;
      w.night = jump || Math.abs(wish - w.night) < 4e-3 ? wish : w.night + (wish - w.night) * (1 - Math.exp(-passed * 5));
      view.night = w.night;
      if (w.crowd === null && full.current) full.current.value = String(Math.round(w.night * 100));
      // Two steps in every metre and a half. Not for those who have asked for less movement.
      const bob = still ? 0 : Math.abs(Math.sin((view.s + view.x) * 2.1)) * 0.022 * ramp(0, 1, Math.abs(w.speed));
      // Those who have asked for less movement see it once they have begun
      const alive = (!still || w.begun) && world.current.alive(view);
      world.current.draw(view, bob, { second: w.at, playing: w.playing, passed: alive ? passed : 0, jump });
      paper.style.opacity = String(1 - ramp(0, 1, w.veil));
      // From his bed, his own hands go on playing
      if (alive && w.at > HIS_SIDE - 0.7 && his.current) {
        const { neck, strings } = world.current.hands(w.playing);
        const [, onNeck, onStrings] = his.current.children as unknown as HTMLElement[];
        onNeck.style.transform = `translate(${(-neck * 0.085).toFixed(3)}%, ${((28 - neck) * 0.027).toFixed(3)}%)`;
        onStrings.style.transform = `translate(${(-strings * 0.3).toFixed(3)}%, ${(strings * 1.9).toFixed(3)}%)`;
      }

      tell(w.at, w.veil);

      // A slow computer gets a drawing with fewer dots
      if (last) {
        slow = now - last > 26 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 24 && density > 0.8) { slow = 0; density = Math.max(0.75, density * 0.8); world.current.resize(box.clientWidth, box.clientHeight, density); }
      }
      const goes = walks || w.night !== wish;
      last = goes || alive ? now : 0;
      // When nobody walks, those who are in the drawing go on
      if (goes || alive) request = requestAnimationFrame(step);
    };
    w.awake = () => { if (!request && world.current && seen) request = requestAnimationFrame(step); };

    const load = async () => {
      asked = true;
      try {
        const { createWorld } = await import("./world");
        if (gone) return;
        const small = window.matchMedia("(max-width: 860px)").matches;
        density = Math.min(window.devicePixelRatio, small ? 1.75 : 2);
        const made = createWorld(paper, small, () => w.awake());
        world.current = made;
        paper.addEventListener("webglcontextlost", () => { if (!gone) plain(); }, { once: true });
        await made.ready;
        if (gone) return;
        fit();
        setLoaded(true);
      } catch (error) {
        console.warn("The street couldn’t be drawn:", error);
        if (!gone) plain();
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

  const spot = PLACES[here];
  // In the last scene one chooses whose eyes: there is always one of the two, or the harmonica
  const about = THINGS.find(({ id }) => id === (spot.id === "versions" ? (side === "hers" && open === "harmonica" ? open : side) : open));
  const photo = about?.place === spot.id ? about.photo : undefined;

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
      // A tap on a photograph takes it away
      const thing = photo ? null : under(e);
      if (photo) setOpen(null);
      if (thing) { stay(walk.current.at); setOpen(thing === "thieves" && spot.id === "versions" ? "harmonica" : thing); show(); }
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
  const touch = ({ id, at, photo }: (typeof THINGS)[number]) => {
    const closes = open === id;
    // In the last scene one of the two is always open, so there is nothing to remember
    setOpen(closes || id === "hers" || id === "his" ? null : id);
    if (closes) return;
    walk.current.crowd = null;
    stay(at);
    bring();
    // A photograph is for looking at: the page stays where it is seen
    if (!photo) show();
  };

  /** How many of them are in the street. She stops there and looks, and the song goes on without her. */
  const fill = (much: number) => {
    const w = walk.current;
    w.crowd = much;
    stay(w.at > 232 && w.at < 241 ? w.at : STREET_OF_GHOSTS.at);
  };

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
            {/* eslint-disable @next/next/no-img-element -- the same files as the drawing, already of the right size */}
            {failed && <img src={`/illustrations/furry/still-${spot.id}.webp`} alt="" draggable={false} />}
            {(loaded || failed) && (
              <div ref={his} className="beale__his" style={{ opacity: 0 }}>
                {["from-his-pillow", "his-neck-hand", "his-hand"].map((name) => <img key={name} src={`/illustrations/furry/${name}.webp`} alt="" draggable={false} decoding="async" />)}
              </div>
            )}
            {photo && <img className="beale__photo" src={photo.src} alt={t(photo.alt)} draggable={false} />}
            {/* eslint-enable @next/next/no-img-element */}
            {!loaded && !failed && <p>{t("Loading…")}</p>}
          </div>

          <div className="beale__desk">
            <div className="beale__now">
              <Words tellRef={words} />
              {spot.id === "ghosts" && !failed && (
                <label className="beale__fill">
                  <span>{t("Empty")}</span>
                  <input ref={full} type="range" min={0} max={100} defaultValue={0} aria-label={t("How many people there are in the street")} onChange={(e) => fill(Number(e.target.value) / 100)} />
                  <span>{t("Full")}</span>
                </label>
              )}
              <button type="button" className="beale__ride" onClick={ride}>
                <span aria-hidden="true">{playing && !alone ? "❚❚" : "▶"}</span>
                <b>{t(status === "loading" ? "Loading…" : playing ? (alone ? "Back to the song" : "Stop and look") : ended ? "Walk again" : "Go on with the song")}</b>
              </button>
            </div>
            <input
              ref={line}
              type="range"
              min={LEAVES}
              max={ARRIVES}
              step={0.1}
              defaultValue={LEAVES}
              style={{ backgroundImage: TRACK }}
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
            <div className="beale__steps">
              <button type="button" disabled={here === 0} onClick={() => visit(PLACES[here - 1].at)} aria-label={t("The part before")}>←</button>
              <span>{t(spot.name)}</span>
              <button type="button" disabled={here === PLACES.length - 1} onClick={() => visit(PLACES[here + 1].at)} aria-label={t("The next part")}>→</button>
            </div>
          </div>
        </div>

        <nav className="beale__places" ref={parts} aria-label={t("The parts of the song")}>
          {PLACES.map(({ id, at, name, indoors }, i) => (
            <button key={id} type="button" className={indoors && "is-indoors"} aria-current={i === here ? "location" : undefined} onClick={() => visit(at)}>{t(name)}</button>
          ))}
        </nav>

        <aside className="beale__things">
          <h4>{t(spot.name)}</h4>
          <ul>
            {THINGS.filter(({ place }) => place === spot.id).map((thing) => (
              <li key={thing.id}><button type="button" aria-expanded={about?.id === thing.id} onClick={() => touch(thing)}>{t(thing.name)}</button></li>
            ))}
          </ul>
          <div className="beale__about" ref={told} aria-live="polite">
            {about ? (
              <>
                <h5 className={about.place === spot.id ? "is-listed" : undefined}>{t(about.name)}</h5>
                <p>{t(about.text)}</p>
                {about.photo && <p className="beale__credit"><a href={about.photo.url} target="_blank" rel="noreferrer">{about.photo.credit}</a></p>}
                {about.line !== undefined && about.until !== undefined && <Listen
                  slug={SONG}
                  from={STARTS[numberOf(about.line)] - 0.3}
                  until={STARTS[numberOf(about.until) + 1] ?? 272}
                  label="Hear that line"
                  onStart={() => letGo(true)}
                />}
              </>
            ) : <p>{t("Touch something in the drawing, or one of these names, and it tells you what it was.")}</p>}
          </div>
        </aside>
      </div>

      <Boston />

      <div className="beale__note">
        <p>{t("The places are real, except the little houses, the music shop and the car park. Their order is the one of the song, and not that of the real street. The colours, and what is behind each door, are ours.")}</p>
        <p>{t("We read: the Memphis Press-Scimitar, 1976; Rolling Stone, 1977; the Ottawa Citizen, 2006; Stanley Booth in Playboy, 1970; the Tennessee Encyclopedia; StoryBoard Memphis; and, for the harmonica, Encyclopedia.com and AllMusic.")}</p>
      </div>
    </div>
  );
}
