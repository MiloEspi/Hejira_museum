"use client";

import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from "react";
import Image from "next/image";
import type { Playback } from "./SpotifyPlayer";
import "@/styles/now-playing.css";

export interface NowPlayingHandle {
  /** The words being sung come with it, when they are known */
  update(playback: Playback | null, words?: string): void;
  /** The visitor asked for the song and Spotify, which can be slow, has not answered yet */
  wait(): void;
}

interface Props {
  title: string;
  /** The id of the Spotify player on the page; the bar stays away while that one is in sight */
  playerId: string;
  onToggle: () => void;
  onSeek: (seconds: number) => void;
  /** It keeps the seconds to itself, so the page around it doesn't render at every tick */
  ref?: Ref<NowPlayingHandle>;
}

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Under the navigation: the song that is sounding, while its player is off the screen. */
export default function NowPlaying({ title, playerId, onToggle, onSeek, ref }: Props) {
  const [now, setNow] = useState<{ playback: Playback; words?: string } | "waiting" | null>(null);
  const [playerInSight, setPlayerInSight] = useState(true);
  // Where the visitor is dragging the bar to, until they let go
  const [dragged, setDragged] = useState<number | null>(null);
  const target = useRef<number | null>(null);

  useImperativeHandle(ref, () => ({
    update: (playback, words) => setNow(playback && { playback, words }),
    wait: () => setNow((prev) => prev ?? "waiting"),
  }), []);

  useEffect(() => {
    const player = document.getElementById(playerId);
    if (!player) return;
    const observer = new IntersectionObserver(([entry]) => setPlayerInSight(entry.intersectionRatio > 0.5), {
      threshold: 0.5,
      // What is under the navigation is not in sight
      rootMargin: "-80px 0px 0px 0px",
    });
    observer.observe(player);
    return () => observer.disconnect();
  }, [playerId]);

  if (!now || playerInSight) return null;

  const cover = <Image src="/photos/Hejira_good_definition_albumart.jpg" width={48} height={48} alt="The cover of Hejira" className="now-playing__cover" />;

  if (now === "waiting") {
    return (
      <section className="now-playing now-playing--paused" aria-label="Now playing">
        <div className="now-playing__song" role="status">
          {cover}
          <span className="now-playing__names">
            <span className="now-playing__state">Loading from Spotify…</span>
            <span className="now-playing__title">{title}</span>
          </span>
        </div>
      </section>
    );
  }

  const { playback: { position, duration, playing, preview }, words } = now;
  const at = dragged ?? position;
  const drop = () => {
    if (target.current !== null) onSeek(target.current);
    target.current = null;
    setDragged(null);
  };

  return (
    <section className={`now-playing${playing ? "" : " now-playing--paused"}`} aria-label="Now playing">
      <a href={`#${playerId}`} className="now-playing__song" title="Back to the player">
        {cover}
        <span className="now-playing__names">
          <span className="now-playing__state">
            <span className="now-playing__bars" aria-hidden="true"><i /><i /><i /></span>
            {playing ? "Now playing" : "Paused"}{preview && " · preview"}
          </span>
          <span className="now-playing__title">{title}</span>
        </span>
      </a>
      {words && <a href="#lyrics" className="now-playing__words">{words}</a>}
      <span className="now-playing__time">{clock(at)} / {clock(duration)}</span>
      <button type="button" className="now-playing__toggle" onClick={onToggle} aria-label={playing ? "Pause" : "Play"}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5l11 7-11 7z" />}
        </svg>
      </button>
      <input
        type="range"
        className="now-playing__progress"
        aria-label="Position in the song"
        aria-valuetext={`${clock(at)} of ${clock(duration)}`}
        min={0}
        max={Math.max(1, Math.round(duration))}
        value={Math.round(at)}
        style={{ "--played": `${duration ? Math.min(100, (at / duration) * 100) : 0}%` } as CSSProperties}
        onChange={(e) => { target.current = Number(e.target.value); setDragged(target.current); }}
        onPointerUp={drop}
        onKeyUp={drop}
        onBlur={drop}
      />
    </section>
  );
}
