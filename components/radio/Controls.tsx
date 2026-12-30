"use client";

import { useRef, useState, type CSSProperties } from "react";
import { clock, playNext, seek, toggle, useRadio, type Radio } from "@/lib/radio";
import { getSongBySlug } from "@/lib/songs-data";
import "@/styles/now-playing.css";

const STATE: Record<Radio["status"], string> = {
  off: "",
  loading: "Loading…",
  stuck: "Press play",
  tap: "Tap the video",
  playing: "Now playing",
  paused: "Paused",
  failed: "Didn’t load",
};

/** "Now playing", with its three bars */
export function RadioState() {
  const status = useRadio((r) => r.status);
  return (
    <span className="now-playing__state" role="status">
      {(status === "playing" || status === "paused") && (
        <span className="now-playing__bars" aria-hidden="true"><i /><i /><i /></span>
      )}
      {STATE[status]}
    </span>
  );
}

/** The song in the player */
export function useSong() {
  const slug = useRadio((r) => r.slug);
  return slug ? getSongBySlug(slug) : undefined;
}

export function Toggle() {
  const playing = useRadio((r) => r.status === "playing");
  return (
    <button type="button" className="now-playing__toggle" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5l11 7-11 7z" />}
      </svg>
    </button>
  );
}

export function Next() {
  return (
    <button type="button" className="now-playing__next" onClick={playNext} aria-label="Another song" title="Another song">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l10 7-10 7zM16 5h3v14h-3z" /></svg>
    </button>
  );
}

export function Time() {
  const at = useRadio((r) => clock(r.position));
  const duration = useRadio((r) => clock(r.duration));
  return <span className="now-playing__time">{at} / {duration}</span>;
}

export function Progress() {
  const position = useRadio((r) => r.position);
  const duration = useRadio((r) => r.duration);
  // Where the visitor is dragging the bar to, until they let go
  const [dragged, setDragged] = useState<number | null>(null);
  const target = useRef<number | null>(null);
  const at = dragged ?? position;
  const drop = () => {
    if (target.current !== null) seek(target.current);
    target.current = null;
    setDragged(null);
  };
  return (
    <input
      type="range"
      className="now-playing__progress"
      aria-label="Position in the song"
      aria-valuetext={`${clock(at)} of ${clock(duration)}`}
      disabled={!duration}
      min={0}
      max={Math.max(1, Math.round(duration))}
      value={Math.round(at)}
      style={{ "--played": `${duration ? Math.min(100, (at / duration) * 100) : 0}%` } as CSSProperties}
      onChange={(e) => { target.current = Number(e.target.value); setDragged(target.current); }}
      onPointerUp={drop}
      onKeyUp={drop}
      onBlur={drop}
    />
  );
}
