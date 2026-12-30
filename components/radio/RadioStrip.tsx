"use client";

import Link from "next/link";
import { playNext, useRadio } from "@/lib/radio";
import { Next, Progress, RadioState, Time, Toggle, useSong } from "./Controls";
import "@/styles/radio.css";

/** What is sounding, in a strip of paper. Before that, the offer to listen. */
export default function RadioStrip() {
  const song = useSong();
  const paused = useRadio((r) => r.status !== "playing");

  if (!song) {
    return (
      <button type="button" className="radio-strip radio-strip--off" onClick={playNext}>
        <span className="now-playing__toggle" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" /></svg>
        </span>
        <span className="now-playing__names">
          <span className="now-playing__title">Listen while you read</span>
          <span className="now-playing__state">Nine songs, shuffled</span>
        </span>
      </button>
    );
  }

  return (
    <section className={`radio-strip${paused ? " now-playing--paused" : ""}`} aria-label="Now playing">
      <Toggle />
      <div className="radio-strip__song">
        <div className="radio-strip__top"><RadioState /><Time /></div>
        <Link href={`/song/${song.slug}`} className="now-playing__title" title="Enter the song">
          {song.title} <span aria-hidden="true">→</span>
        </Link>
        <Progress />
      </div>
      <Next />
    </section>
  );
}
