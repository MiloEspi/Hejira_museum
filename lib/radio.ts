import { useSyncExternalStore } from "react";
import { SONGS } from "./songs-data";

/**
 * The music of the whole site: one player that goes on from page to page.
 * The sound comes from the album as Joni Mitchell's label publishes it on YouTube,
 * so nothing is hosted here and nobody needs an account.
 * YouTube asks for its player to stay in sight while it sounds: see RadioDock.
 */

/**
 * The night "Coyote" was sung for the first time: Augusta, Maine, November 26, 1975.
 * It was recorded in the audience and shared by James Milliken. No label has published it,
 * so it could be taken down one day. The library of jonimitchell.com links to it (id=6012).
 */
export const AUGUSTA = "coyote-augusta";

/**
 * Eight days later, in Montreal, December 4, 1975: the same tour, recorded with good microphones.
 * Published by her label in "Joni Mitchell Archives, Vol. 4" (2024).
 */
export const MONTREAL = "coyote-montreal";
/** Toronto, December 1, 1975: the first night of the verse about the fire. Shared by MrBroaderSensibilities, and like Augusta it could be taken down. */
export const TORONTO = "coyote-toronto";
/**
 * "Song for Sharon" in Fort Worth, Texas, May 16, 1976, six months before the record.
 * Published by her label in "Joni Mitchell Archives, Vol. 4" (2024).
 */
export const FORT_WORTH = "sharon-fort-worth";
/**
 * "Hejira" at Duke University in Durham, North Carolina, February 7, 1976, when it was still called "Traveling".
 * Published by her label in "Joni Mitchell Archives, Vol. 4" (2024).
 */
export const DUKE = "hejira-duke";
/**
 * "Furry Sings the Blues" at the Music Hall of Boston, February 19, 1976, two weeks after the visit to Furry Lewis.
 * Published by her label in "Joni Mitchell Archives, Vol. 4" (2024).
 */
export const BOSTON = "furry-boston";
/** "Black Crow" at Fort Worth, on the same stage as FORT_WORTH and from the same publication. */
export const CROW_LIVE = "black-crow-fort-worth";
/**
 * Sharon Bell herself, the Sharon of the song: "Both Sides Now", on the record that she made in 1979 as Sharon Veer.
 * Shared by Prairie to Pine, not by her, and like Augusta it could be taken down. jonimitchell.com lists the recording.
 */
export const SHARON_RECORD = "sharon-record";
/** Other nights of a song, or with a title, another song that belongs to its story. Whoever asks for one does not want any other song instead. */
export const NIGHTS: Record<string, { song: string; title?: string; place: string; year: number }> = {
  [AUGUSTA]: { song: "coyote", place: "Augusta", year: 1975 },
  [TORONTO]: { song: "coyote", place: "Toronto", year: 1975 },
  [MONTREAL]: { song: "coyote", place: "Montreal", year: 1975 },
  [FORT_WORTH]: { song: "sharon", place: "Fort Worth", year: 1976 },
  [DUKE]: { song: "hejira", place: "Durham", year: 1976 },
  [BOSTON]: { song: "furry", place: "Boston", year: 1976 },
  [CROW_LIVE]: { song: "black-crow", place: "Fort Worth", year: 1976 },
  [SHARON_RECORD]: { song: "sharon", title: "Both Sides Now", place: "Sharon Veer", year: 1979 },
};

const VIDEOS: Record<string, string> = {
  "coyote": "LsJunrvPw_g",
  "amelia": "BsWVRN8DDjs",
  "furry": "1BF4nnl4c0I",
  "strange-boy": "10DtMv_0MqA",
  "hejira": "3V6Qq1QHttI",
  "sharon": "ON3SPq2w1pA",
  "black-crow": "cuxJm33eGHU",
  "blue-motel": "4Raw8Hmlj4c",
  "refuge": "VfLH0xJByiI",
  [AUGUSTA]: "6OYosh321MQ",
  [TORONTO]: "tdg31R8Tf_c",
  [MONTREAL]: "EhlKHPpFvS0",
  [FORT_WORTH]: "vYQtbG5drBs",
  [DUKE]: "tm4wFvl1-2Y",
  [BOSTON]: "PW2kb_QGO7o",
  [CROW_LIVE]: "4A01jxiPzls",
  [SHARON_RECORD]: "Ld3hyRfgXiQ",
};

export interface Radio {
  /** The song in the player; null while there is none */
  slug: string | null;
  /**
   * "stuck": no sound came, and the play button may help. "tap": it did not help,
   * so this browser wants a tap on the video itself.
   */
  status: "off" | "loading" | "stuck" | "tap" | "playing" | "paused" | "failed";
  /** In seconds */
  position: number;
  duration: number;
  /** Where it will stop by itself, when only a piece was asked for */
  until?: number;
}

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/* ───────── YouTube ───────── */

interface Player {
  loadVideoById(video: { videoId: string; startSeconds: number }): void;
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  destroy(): void;
}

interface YouTube {
  Player: new (element: HTMLElement, options: {
    host: string;
    width: string;
    height: string;
    videoId: string;
    playerVars: Record<string, string | number>;
    events: {
      onReady(): void;
      onStateChange(event: { data: number }): void;
      onError(): void;
    };
  }) => Player;
}

declare global {
  interface Window {
    YT?: YouTube;
    onYouTubeIframeAPIReady?: () => void;
    hejiraRadio?: Live;
  }
}

interface Live {
  radio: Radio;
  listeners: Set<() => void>;
  player: Player | null;
  ready: boolean;
  /** What YouTube last said the player was doing */
  state: number | null;
  /** What the player was last told to play */
  loaded: { slug: string; from: number } | null;
  /** A piece of the song: it pauses at the end. It has begun once the player is inside it. */
  clip?: { until: number; begun: boolean };
  /** Songs in a row that would not play */
  failures: number;
  /** Times in a row that the play button did not help */
  silences: number;
  /** Goes up when the music is stopped, so that a late answer from YouTube is ignored */
  session: number;
  ticking?: ReturnType<typeof setInterval>;
  waiting?: ReturnType<typeof setTimeout>;
  /** The songs still to come, so that none repeats until all nine have been heard */
  bag: string[];
}

const OFF: Radio = { slug: null, status: "off", position: 0, duration: 0 };
const fresh = (): Live => ({
  radio: OFF, listeners: new Set(), player: null, ready: false, state: null,
  loaded: null, failures: 0, silences: 0, session: 0, bag: [],
});

/**
 * It lives on the window: while the site is being edited this file is loaded again
 * and again, and the buttons must not lose the video that is already sounding.
 */
const live: Live = typeof window === "undefined" ? fresh() : (window.hejiraRadio ??= fresh());

/* Its script announces itself only once: ask for it once, and look whether it is already here */
let youtube: Promise<YouTube> | null = null;

function loadYouTube() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  youtube ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      script.remove();
      youtube = null;
      reject(new Error("YouTube did not load"));
    };
    document.body.appendChild(script);
  });
  return youtube;
}

/* ───────── What everyone can read ───────── */

function set(change: Partial<Radio>) {
  live.radio = { ...live.radio, ...change };
  live.listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  live.listeners.add(listener);
  return () => void live.listeners.delete(listener);
}

/** Pick only what you need: a component renders again when that changes, not at every tick. */
export function useRadio<T extends string | number | boolean | null | Radio>(pick: (radio: Radio) => T): T {
  return useSyncExternalStore(subscribe, () => pick(live.radio), () => pick(OFF));
}

/* ───────── The player ───────── */

const ENDED = 0, PLAYING = 1, PAUSED = 2;
/** How long to wait for a sound before asking the visitor for help */
const PATIENCE = 8000;

/** Where the video goes, in RadioDock */
const findHost = () => document.getElementById("radio-video");

function wait() {
  clearTimeout(live.waiting);
  live.waiting = setTimeout(() => {
    live.silences += 1;
    set({ status: live.silences > 1 ? "tap" : "stuck" });
  }, PATIENCE);
}

/** Asks the player, so that the bar is right even if one of its messages gets lost */
function tick() {
  const { player, ready, radio } = live;
  if (!player || !ready) return;
  // The video is gone from the page
  if (!findHost()?.firstChild) return stop();
  onState(player.getPlayerState());
  if (live.radio.status !== "playing") return;
  const position = player.getCurrentTime();
  const duration = player.getDuration();
  if (position !== radio.position || duration !== radio.duration) set({ position, duration });
  if (!live.clip) return;
  // Until the player gets there, it still answers with where it was before
  if (position < live.clip.until) live.clip.begun = true;
  else if (live.clip.begun) {
    live.clip = undefined;
    player.pauseVideo();
  }
}

function onState(state: number) {
  if (state === live.state) return;
  live.state = state;
  if (state === PLAYING) {
    clearTimeout(live.waiting);
    live.failures = 0;
    live.silences = 0;
    set({ status: "playing" });
    tick();
  } else if (state === PAUSED) {
    clearTimeout(live.waiting);
    set({ status: "paused" });
  } else if (state === ENDED) {
    playNext();
  }
}

function onError() {
  live.failures += 1;
  if (live.failures < 3 && !(live.radio.slug && live.radio.slug in NIGHTS)) return playNext();
  clearTimeout(live.waiting);
  clearInterval(live.ticking);
  set({ status: "failed" });
}

function load(slug: string, from: number) {
  live.loaded = { slug, from };
  clearInterval(live.ticking);
  live.ticking = setInterval(tick, 250);
  if (live.player && live.ready) {
    live.player.loadVideoById({ videoId: VIDEOS[slug], startSeconds: from });
    return;
  }
  // Still on its way: it looks at what is wanted when it is ready
  if (live.player) return;

  const mine = live.session;
  loadYouTube().then((YT) => {
    const host = findHost();
    const first = live.loaded;
    if (mine !== live.session || live.player || !host || !first) return;
    // YouTube swaps this element for its iframe, so React must not own it
    const slot = document.createElement("div");
    host.replaceChildren(slot);
    live.ready = false;
    live.state = null;
    live.player = new YT.Player(slot, {
      host: "https://www.youtube-nocookie.com",
      width: "100%",
      height: "100%",
      videoId: VIDEOS[first.slug],
      // The site has its own buttons
      playerVars: { autoplay: 1, controls: 0, playsinline: 1, rel: 0, start: Math.floor(first.from) },
      events: {
        onReady: () => {
          if (mine !== live.session) return;
          live.ready = true;
          if (live.loaded && live.loaded !== first) load(live.loaded.slug, live.loaded.from);
        },
        onStateChange: ({ data }) => { if (mine === live.session) onState(data); },
        onError: () => { if (mine === live.session) onError(); },
      },
    });
  }, () => {
    if (mine !== live.session) return;
    clearTimeout(live.waiting);
    clearInterval(live.ticking);
    set({ status: "failed" });
  });
}

/** Takes the video away, and forgets it */
function clear() {
  live.session += 1;
  clearInterval(live.ticking);
  clearTimeout(live.waiting);
  live.player?.destroy();
  findHost()?.replaceChildren();
  live.player = null;
  live.ready = false;
  live.state = null;
  live.loaded = null;
  live.failures = 0;
}

/* ───────── What the buttons do ───────── */

/** With `until`, only that piece of the song sounds */
export function playSong(slug: string, from?: number, until?: number) {
  live.bag = live.bag.filter((s) => s !== slug);
  const { radio, ready, player } = live;
  if (radio.slug === slug && ready && (radio.status === "playing" || radio.status === "paused")) {
    if (from !== undefined) seek(from);
    if (until !== undefined) {
      live.clip = { until, begun: false };
      set({ until });
    }
    player?.playVideo();
    return;
  }
  live.clip = until === undefined ? undefined : { until, begun: false };
  set({ slug, status: "loading", position: from ?? 0, duration: 0, until });
  wait();
  load(slug, from ?? 0);
}

/** Any of the nine */
export function playNext() {
  if (!live.bag.length) {
    const bag = SONGS.map((s) => s.slug).filter((s) => s !== live.radio.slug);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    live.bag = bag;
  }
  playSong(live.bag[live.bag.length - 1]);
}

export function toggle() {
  const { slug, status, position } = live.radio;
  if (!slug) playNext();
  else if (status === "playing") live.player?.pauseVideo();
  else if (status === "paused") live.player?.playVideo();
  else {
    // It never got to sound: start over, now that there is a click to back it
    clear();
    playSong(slug, position, live.clip?.until);
  }
}

export function seek(seconds: number) {
  live.clip = undefined;
  live.player?.seekTo(seconds, true);
  set({ position: seconds, until: undefined });
}

export function stop() {
  clear();
  live.silences = 0;
  set(OFF);
}
