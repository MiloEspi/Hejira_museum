"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { lyrics } from "@/lib/lyrics";
import { playSong, toggle, useRadio } from "@/lib/radio";
import { BELOW, COVERED, isStill, startsOf, useMoveSong, useSongClock, useSungLine } from "../song/clock";
import Listen from "../song/Listen";
import SungLine from "../song/SungLine";
import { cam, ramp, slope, type Panorama } from "./panorama";
import { createRider, type Held, type Rider } from "./play";
import { createGame, partOf, type Game } from "./game";
import { anchorOf, createStage, type Stage } from "./stage";
import "@/styles/strange-boy.css";

const SONG = "strange-boy";
const LINES = lyrics["a-strange-boy"].flat();
const STARTS = startsOf(SONG);
const PICTURE = "/illustrations/strange-boy/panorama.json";
/** The part that is drawn, in seconds of the song */
const [FROM, TO] = [69, 128];
/** Where the ride ends, a little before the drawing does, and until when it counts as begun in the yard */
const [FINISH, EARLY] = [TO - 0.9, 73];
const BEST = "hejira.tie-best";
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

/** The keys, by their place on the keyboard: in France the same place has other letters */
const KEYS: Record<string, keyof Held> = { KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down" };

/** What to do in each part: with the keys, and with a finger */
const ADVICE: [UIText, UIText][] = [
  ["He goes back to his school days. Jump over what is on the ground. Hold W and jump, and he lands on a bench: stay up there when the three big shadows come.",
    "He goes back to his school days. Tap to jump over what is on the ground, or onto a bench: stay up there when the three big shadows come."],
  ["She shouts “Grow up!”, and he can’t go. Keep him on his board with A and D.",
    "She shouts “Grow up!”, and he can’t go. Hold a finger on the side where he has to lean."],
  ["He sees the cars as waves. Hold W, and hold Space for a high jump: he lands on a roof while it turns into water.",
    "He sees the cars as waves. Tap when one comes: he lands on its roof while it turns into water."],
  ["With W he climbs the wave. The higher, the better, but don’t go over the top, and mind the buoys.",
    "Slide your finger to the left and he climbs the wave. The higher, the better, but don’t go over the top."],
];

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
  },
  {
    name: "The jump",
    text: "The jump, the turns and the tie that grows are our idea: the song only says that he rides. In 1976 people didn’t jump like this in the street. The first jumps without hands came at the end of the seventies, on curved walls. On flat ground, the first one that we know of is from 1982.",
    seen: [FROM, 89], hear: [STARTS[2] - 0.2, STARTS[3]], label: "Hear that line",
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
  const ride = useRef({ at: FROM, goal: FROM, held: false, free: true, wish: 0, lean: 0, road: null as Panorama | null, rider: null as Rider | null, hand: 0, played: false, drove: false, stage: null as Stage | null, game: null as Game | null, auto: false, awake: () => {} });
  /** What is said beside the drawing while somebody plays. `auto`: he goes by himself, without the song. */
  const [told, setTold] = useState<{ part: number; tie: string; best: string; over: boolean; auto: boolean } | null>(null);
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
  /** The song is taking the picture along: then the keys move him, and not the street */
  const led = () => ride.current.auto || (sounding.current && !ride.current.free);
  /** Nobody plays any more: he goes back to what he does by himself */
  const stop = () => {
    const r = ride.current;
    r.auto = r.played = false;
    r.game = null;
    r.rider?.drop();
    setTold(null);
    r.awake();
  };
  /** Somebody plays. If the song isn't taking him along, he goes by himself. */
  const begin = () => {
    const r = ride.current;
    r.played = true;
    if (r.auto || (sounding.current && !r.free) || status === "loading") return;
    r.auto = r.free = true;
    r.held = false;
    r.wish = 0;
    // From the end it goes back to the school yard, all the way
    if (r.goal >= FINISH - 0.1) { r.goal = FROM; r.game = null; }
  };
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
  /** Without the song, for who has no keys or doesn't know that they are enough */
  const alone = () => {
    if (ride.current.auto) { stop(); return; }
    bring();
    begin();
    frame.current!.focus({ preventScroll: true });
    ride.current.awake();
  };
  const play = () => {
    const r = ride.current;
    r.free = r.auto = false;
    bring();
    // So that the space bar is for him, and doesn't press this button again
    frame.current!.focus({ preventScroll: true });
    // It goes on from what is being looked at, and at the end it begins again
    if (status === "playing" || (status === "paused" && !r.drove && Math.abs(r.at - r.goal) < 0.5 && r.goal < FINISH)) toggle();
    else if (status !== "loading") playSong(SONG, r.goal > TO - 1 ? FROM : r.goal, TO);
    r.drove = false;
  };

  useEffect(() => {
    const box = frame.current!;
    const r = ride.current;
    const calm = isStill();
    const rider = r.rider ??= createRider();
    let asked = false, gone = false, seen = false;
    let request = 0, last = 0, density = 1, slow = 0, clock = 0;
    let [sung, near, said] = [-2, "", ""];
    let best = 0;
    // Private windows can refuse to keep things
    try { best = Number(localStorage.getItem(BEST)) || 0; } catch {}
    const metres = new Intl.NumberFormat(document.documentElement.lang || "en", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const fit = () => { r.stage?.resize(box.clientWidth, box.clientHeight, density); r.awake(); };
    const step = (now: number) => {
      request = 0;
      if (!r.stage || !r.road || !seen) return;
      const passed = Math.min(0.5, last ? (now - last) / 1000 : 1 / 60);
      const live = sounding.current;
      const going = live && !r.free;
      if (going) r.auto = false;
      // In silence he goes as fast as she sings, a little more if he pushes and less if he brakes
      if (r.auto && !r.held && Math.abs(r.goal - r.at) < 1.2) {
        r.goal = Math.min(TO, r.goal + Math.min(0.1, passed) * (1 + 0.3 * Number(rider.keys.right) - 0.35 * Number(rider.keys.left)));
        r.drove = true;
      }
      const gap = r.goal - r.at;
      // It catches up softly: a jump to another part is seen as a fast ride, and never as a cut
      r.at = Math.abs(gap) < 0.004 ? r.goal : r.at + gap * (1 - Math.exp(-passed * (r.held ? 22 : Math.abs(gap) > 1 ? 4 : 14)));
      if (live && !calm) clock += passed;
      r.lean += (r.wish - r.lean) * (1 - Math.exp(-passed * 5));
      if (Math.abs(r.wish - r.lean) < 0.0005) r.lean = r.wish;

      const s = r.at;
      const run = cam(r.road, s);
      const goes = (1 - ramp(89, 92.5, s) * (1 - ramp(102, 105.5, s)));
      const street = goes * (1 - ramp(105, 110, s));
      const across = box.clientWidth * (r.stage.unit());
      const middle = anchorOf(across);
      const him = rider.step(Math.min(0.05, passed), r.road, { seconds: s, free: goes > 0.6, played: r.played && (going || r.auto), span: [-Math.min(430, middle - 110), Math.min(560, across - middle - 130)] });
      r.hand += ((r.played ? 1 : 0) - r.hand) * (1 - Math.exp(-passed * 4));
      const alone = 1 - r.hand;
      const rock = calm ? 0 : Math.sin(clock * 2.3) * Math.min(1, clock);
      // He rides from one place to the next: if somebody takes him elsewhere, the tie begins again
      if (r.held || Math.abs(r.goal - r.at) > 1.2) r.game = null;
      else if (r.played && (going || r.auto)) {
        r.game ??= createGame(s);
        if (r.game.step(Math.min(0.1, passed), r.road, s, FINISH, him)) rider.bump();
      }
      const { game = null, metres: long = null } = r.game ?? {};
      if (game?.over) {
        r.auto = false;
        if (game.from < EARLY && long!() > best) { best = long!(); try { localStorage.setItem(BEST, String(best)); } catch {} }
      }
      if (game) {
        const next = { part: partOf(s), tie: metres.format(long!()), best: best ? metres.format(best) : "", over: game.over, auto: r.auto };
        const key = Object.values(next).join();
        if (key !== said) { said = key; setTold(next); }
      } else said = "";
      r.stage.draw({
        seconds: s,
        roll: (calm ? 0 : rock * 0.0045) + r.lean * (calm ? 0.05 : 0.09),
        lean: slope(s, run, him.x) * ramp(105, 111, s) * (him.high > 1 ? 0.6 : 1) + r.lean * (0.35 + 0.65 * goes) * (1 - r.hand * 0.6) + rock * 0.03 * goes + him.tilt,
        across: (Math.sin(run / 210) * 34 * street + r.lean * 130 * goes) * alone + him.x,
        near: Math.sin(run / 330 + 1) * 13 * street * alone + him.near,
        high: him.high,
        moves: him.moves,
        tie: { more: r.hand > 0.05 ? game?.tie ?? 0 : 0, air: going || r.auto ? (cam(r.road, s + 0.2) - cam(r.road, s - 0.2)) / 0.4 : 0, passed: Math.min(0.1, passed) },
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
      const more = r.auto || him.busy || (alone > 0.01 && r.played) || (r.hand > 0.01 && !r.played) || r.at !== r.goal || r.lean !== r.wish || (live && !calm);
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
    const watching = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting; last = 0;
      if (seen) r.awake();
      else { rider.drop(); r.auto = false; }
    });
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

  const finger = useRef<{ x: number; from: number; moved: boolean; start: number } | null>(null);
  const unit = () => ride.current.stage?.unit() ?? 1;
  /** A click turns the board. A finger has no keys, so the first tap jumps, and another one in the air turns the board. */
  const act = (mouse: boolean) => {
    const r = ride.current;
    if (!r.rider) return;
    begin();
    if (mouse || r.rider.flying()) r.rider.trick(r.at > 108);
    else r.rider.jump(true);
    r.awake();
  };
  /** The keys are for him without a click, while most of the drawing is in the window and nothing is over its middle */
  const facing = () => {
    const box = frame.current!;
    if (document.activeElement === box) return true;
    const place = box.getBoundingClientRect();
    const shown = Math.min(place.bottom, window.innerHeight) - Math.max(place.top, COVERED);
    return shown >= place.height * 0.6 && box.contains(document.elementFromPoint(place.left + place.width / 2, place.top + place.height / 2));
  };
  const steer = (e: globalThis.KeyboardEvent) => {
    const r = ride.current;
    const way = KEYS[e.code];
    if (e.code === "Escape" && r.played) { stop(); return; }
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !r.rider || !(way || e.code === "Space" || e.code === "Enter")) return;
    // Whoever is writing keeps all the keys, and a button keeps the ones that press it
    const on = e.target as Element;
    if (on.closest("input:not([type=range]), textarea, select, [contenteditable]") || (!way && on.closest("button, a, summary, [role=button]"))) return;
    if (!facing()) return;
    e.preventDefault();
    begin();
    if (way) r.rider.keys[way] = true;
    else if (!e.repeat) { if (e.code === "Space") r.rider.jump(); else r.rider.trick(r.at > 108); }
    r.awake();
  };
  const letGo = (e: globalThis.KeyboardEvent) => {
    const r = ride.current;
    const way = KEYS[e.code];
    if (!r.rider) return;
    if (e.code === "Space") r.rider.release();
    if (way) r.rider.keys[way] = false;
    r.awake();
  };
  /** He waits for whoever goes to another window */
  const away = () => { const r = ride.current; r.rider?.drop(); if (r.auto) { r.auto = false; setTold((now) => now && { ...now, auto: false }); } };
  useEffect(() => {
    window.addEventListener("keydown", steer);
    window.addEventListener("keyup", letGo);
    window.addEventListener("blur", away);
    return () => {
      window.removeEventListener("keydown", steer);
      window.removeEventListener("keyup", letGo);
      window.removeEventListener("blur", away);
    };
  });
  const press = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    finger.current = { x: e.clientX, from: e.clientX, moved: false, start: ride.current.rider?.place() ?? 0 };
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
    if (e.pointerType !== "mouse" && led()) {
      // While she sings, a finger on the picture moves him. The line below moves the song.
      r.played = true;
      r.rider!.follow(f.start + (e.clientX - f.from) * unit() * 1.4);
      r.awake();
      return;
    }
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
    r.rider?.follow(null);
    if (f?.moved && !r.held) return;
    if (f?.moved) { r.wish = 0; r.awake(); release(); return; }
    if (!f || e.type !== "pointerup" || !r.road) return;
    // While somebody plays, a tap is a trick. If not, it asks what is there.
    if (led() || r.played) { act(e.pointerType === "mouse"); return; }
    const place = e.currentTarget.getBoundingClientRect();
    const [x, y] = [(e.clientX - place.left) * unit() - anchorOf(place.width * unit()), (e.clientY - place.top) * unit()];
    const hit = SIGHTS.findIndex(({ box, seen: [from, to] }) => {
      if (!box || r.at < from || r.at > to) return false;
      const [left, top, width, height] = box(r.at, r.road!);
      return x >= left && x <= left + width && y >= top && y <= top + height;
    });
    if (hit >= 0) setOpen(hit);
    else act(e.pointerType === "mouse");
  };
  const leave = () => { if (!finger.current) { ride.current.wish = 0; ride.current.awake(); } };

  const type = (e: KeyboardEvent<HTMLInputElement>) => {
    const goal = ride.current.goal;
    const to: Record<string, number> = { ArrowRight: goal + 1, ArrowUp: goal + 1, ArrowLeft: goal - 1, ArrowDown: goal - 1, PageUp: goal + 8, PageDown: goal - 8, Home: FROM, End: TO };
    if (!(e.key in to)) return;
    e.preventDefault();
    stop();
    ride.current.held = true;
    go(to[e.key]);
  };

  const sung = useSungLine(SONG, STARTS);
  const shown = LINES[sung >= 0 && playing ? sung : words]?.replace(/^"/, "“").replace(/"$/, "”");
  const sight = SIGHTS[open];

  return (
    <div className="ride">
      <div className="ride__intro">
        <h2 className="ride__heading">{t("The skateboard ride")}</h2>
        <p>{t("One long drawing that goes past while she sings. Ride it yourself, with the song or without it, or just watch the cars.")}</p>
      </div>
      <div className="ride__whole" ref={whole}>
        <div
          ref={frame}
          className={`ride__view ride__view--${state}`}
          role="application"
          tabIndex={0}
          aria-describedby="ride-keys"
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
                onPointerDown={() => { stop(); ride.current.held = true; }}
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
                <h3>{t(sight.name)}</h3>
                <p>{t(sight.text)}</p>
                <Listen key={open} slug={SONG} from={sight.hear[0]} until={sight.hear[1]} label={sight.label} onStart={() => { stop(); ride.current.free = sight.hear[0] < FROM; }} />
              </>
            ) : (
              <div id="ride-keys">
                <div className="ride__yours">
                  <h3>{t("Ride it yourself")}</h3>
                  {told && <p className="ride__tie">{t("His tie:")} <strong>{told.tie} m</strong>{told.best && <> · {t("your longest:")} {told.best} m</>}</p>}
                  {status !== "playing" && <button type="button" onClick={alone}>{t(told?.auto ? "Stop the ride" : told?.over ? "Ride again" : "Ride without the song")}</button>}
                </div>
                <ul className="ride__keys">
                  <li><kbd>A</kbd><kbd>D</kbd> {t("brake, or push")}</li>
                  <li><kbd>W</kbd><kbd>S</kbd> {t("to the road, or to you")}</li>
                  <li><kbd>{t("Space")}</kbd> {t("jump")}</li>
                  <li><kbd>{t("Click")}</kbd> {t("in the air: turn the board")}</li>
                </ul>
                {[0, 1].map((finger) => (
                  <p key={finger} className={finger ? "ride__with-finger" : "ride__with-keys"}>
                    {t(told?.over ? "He has come to the sea. What he did well made his tie longer, and every blow cut a piece off."
                      : told ? ADVICE[told.part][finger]
                      : finger ? "Press a button, and he is yours. What he does well makes his red tie longer. Tap to jump, and tap again in the air to turn the board."
                      : "Press any of these keys, and he is yours. What he does well makes his red tie longer, and every blow cuts a piece off.")}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
