"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { APPLE_PAGE, type Passage, type Says } from "@/lib/passages";
import type { Mix, RecordPlayer } from "./useRecord";

/** The width of a second, in px */
const SECOND = 64;
/** How high each chord floats: the ones that ask are up in the air, and the ones that answer are on the ground */
const HEIGHT: Record<Says, number> = { asks: 0, "won’t say": 1, sad: 1, almost: 2, answers: 3 };
const MIXES: [Mix, string][] = [["song", "The song"], ["guitars", "Only her guitars"]];

/** Thirty seconds of the record, with its chords passing by */
export default function PlayAlong({ passage, record }: { passage: Passage; record: RecordPlayer }) {
  const { chords, changes, beats } = passage;
  const { status, chord, mix, setMix, play, pause, position } = record;
  const road = useRef<HTMLDivElement>(null);
  const playing = status === "playing";
  const end = beats[beats.length - 1];

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const move = () => {
      if (road.current) road.current.scrollLeft = position() * SECOND;
      frame = requestAnimationFrame(move);
    };
    move();
    return () => cancelAnimationFrame(frame);
  }, [playing, position]);

  const [name, says] = chord < 0 ? [] : chords[changes[chord][1]];
  const next = changes[chord + 1];

  return (
    <section className="along" aria-label="With the record">
      <h3>With the record</h3>
      <div className="along__now">
        <button type="button" className="move__play" onClick={() => (playing || status === "loading" ? pause() : void play())} aria-label={playing ? "Pause" : "Play thirty seconds of the song, with her chords"}>
          <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
        </button>
        {name ? (
          <p className="along__chord"><b>{name}</b> {says}</p>
        ) : (
          <p className="along__chord along__chord--none">
            {status === "loading" ? "Loading…" : "Thirty seconds of the song. The neck shows her chords, and a string lights up when she touches it."}
          </p>
        )}
        {name && <p className="along__next">{next ? <>then <b>{chords[next[1]][0]}</b></> : "the end"}</p>}
      </div>
      {status === "failed" && <p role="status">The song didn’t load. Try again in a moment.</p>}

      <div className="along__view">
        <div ref={road} className="along__road">
          <div className="along__line" style={{ width: `${Math.round(end * SECOND)}px` }}>
            {beats.map((beat, i) => i % 2 === 0 && <i key={beat} className="along__beat" style={{ left: `${Math.round(beat * SECOND)}px` }} aria-hidden="true" />)}
            {changes.map(([at, frets], i) => {
              const width = Math.round(((changes[i + 1]?.[0] ?? end) - at) * SECOND) - 3;
              const [label, does] = chords[frets];
              return (
                <button
                  key={at}
                  type="button"
                  className={`along__block along__block--${HEIGHT[does]}${i === chord ? " along__block--on" : ""}`}
                  style={{ left: `${Math.round(at * SECOND)}px`, width: `${width}px`, "--up": HEIGHT[does] } as CSSProperties}
                  onClick={() => void play(at)}
                  aria-label={`${label}, ${does}. Play from here`}
                  title={label}
                >
                  {/* Only when it fits: the whole name is above */}
                  {label.length * 8.5 + 8 < width && label}
                </button>
              );
            })}
          </div>
        </div>
        <span className="along__side along__side--up" aria-hidden="true">asks</span>
        <span className="along__side along__side--down" aria-hidden="true">answers</span>
      </div>

      <div className="tuning__buttons along__mix" role="group" aria-label="What you hear">
        {MIXES.map(([which, label]) => (
          <button key={which} type="button" aria-pressed={mix === which} onClick={() => setMix(which)}>{label}</button>
        ))}
      </div>
      <p className="along__note">
        {mix === "guitars"
          ? "This is really her. She recorded the guitar twice, one to each side, so we took out what both sides share: the voice, the bass and the drums. A little of them can stay behind. "
          : "Touch a chord to start there. "}
        The sample comes from <a href={APPLE_PAGE + passage.page} target="_blank" rel="noreferrer">Apple Music, where the whole song is</a>.
      </p>
    </section>
  );
}
