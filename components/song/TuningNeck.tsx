"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { NORMAL_TUNING, type SongGuitar } from "@/lib/guitar";
import type { GuitarSound } from "@/lib/guitar-sound";
import type { Passage } from "@/lib/passages";
import { toggle } from "@/lib/radio";
import ChordBox from "./ChordBox";
import { fingers, hz, letter, midi, toFrets, type Fret, type Tuning } from "./neck";
import ClipPolaroid, { type ClipPlayer } from "./ClipPolaroid";
import Mark from "./Mark";
import { useMarks, useTuningUp } from "./marks";
import PlayAlong from "./PlayAlong";
import { hush, pluck } from "./pluck";
import { useRecord } from "./useRecord";

const SHARPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const LETTERS = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
/** The black keys have two names. A tuning with sharps uses sharps, and the others use flats, except for F sharp. */
const name = (note: number, tuning: Tuning) => {
  if (tuning.some((open) => open[1] === "#")) return SHARPS[note % 12];
  return tuning.some((open) => open[1] === "b") ? LETTERS[note % 12] : LETTERS[note % 12].replace("G♭", "F#");
};
const OPEN: Fret[] = [0, 0, 0, 0, 0, 0];
const FRETS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
/** Where a fret goes on the part of the neck that shows, in % */
const at = (fret: number) => (1 - 2 ** (-fret / 12)) * 197;
/** Rounded, so that the server and the browser write the same */
const percent = (n: number) => `${n.toFixed(2)}%`;

/** Between one string and the next, in seconds, when you want to hear each one */
const SLOW = 0.16;

function moved(frets: number) {
  if (!frets) return "same";
  return `${Math.abs(frets)} ${frets < 0 ? "down" : "up"}`;
}

/** What is on the neck: a tuning with nothing pressed, one chord of a move, or a chord of the record */
type Shown = { tuning: "hers" | "normal" } | { move: number; step: number } | { frets: string };

interface Props {
  tuning: Tuning;
  moves: SongGuitar["moves"];
  sound: GuitarSound;
  passage: Passage;
  /** Puts the links in a text */
  linked: (text: string) => ReactNode;
}

/** The neck of her guitar. It shows how she tuned it, and what her hand does in this song. */
export default function TuningNeck({ tuning, moves, sound, passage, linked }: Props) {
  const [shown, setShown] = useState<Shown>({ tuning: "hers" });
  const [ringing, setRinging] = useState<ReadonlySet<number>>(new Set());
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      hush("neck");
    };
  }, []);

  const later = (action: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      action();
    }, ms);
    timers.current.add(timer);
  };

  const move = "move" in shown ? shown.move : null;
  const open = "tuning" in shown;
  const normal = open && shown.tuning === "normal";
  const frets = "move" in shown ? toFrets(moves[shown.move].shapes[shown.step].frets) : "frets" in shown ? toFrets(shown.frets) : OPEN;
  const strings = normal ? NORMAL_TUNING : tuning;

  /** The string moves on the screen */
  const shake = (i: number, delay: number, lasts = 900) => {
    later(() => setRinging((on) => new Set(on).add(i)), delay * 1000);
    later(() => setRinging((on) => new Set([...on].filter((n) => n !== i))), delay * 1000 + lasts);
  };

  /** The videos, to start and stop them */
  const clips = useRef(new Map<number, ClipPlayer>());
  const marks = useMarks();
  const marking = useTuningUp();
  /** Where each chord of a move sounds: as marked by ear, or else as it was found */
  const chordsOf = (index: number) => {
    const { title, clip } = moves[index];
    return (clip && marks[`${clip.video}|${title}`]) || clip?.chords;
  };

  /** One thing at a time */
  const hushRadio = () => {
    if (window.hejiraRadio?.radio.status === "playing") toggle();
  };

  const ring = (i: number, note: number, delay = 0, strength = 1) => {
    void pluck(hz(note), { delay, strength, sound, string: `neck/${i}` });
    shake(i, delay);
  };

  const quiet = () => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    setRinging(new Set());
    clips.current.forEach((clip) => clip.pause());
    hush("neck");
  };

  const record = useRecord({ passage, onStart: quiet, onChord: (chord) => setShown({ frets: chord }), onString: (i, delay) => shake(i, delay, 450) });

  const stop = () => {
    record.pause();
    quiet();
  };

  const strum = (of: Tuning, shape: Fret[], gap: number, after = 0) => {
    let played = 0;
    shape.forEach((fret, i) => {
      if (fret !== null) ring(i, midi(of[i]) + fret, after + played++ * gap);
    });
  };

  const playTuning = (which: "hers" | "normal") => {
    stop();
    setShown({ tuning: which });
    strum(which === "normal" ? NORMAL_TUNING : tuning, OPEN, SLOW);
  };

  /** One chord: where somebody plays it in the video, or else strummed here */
  const playChord = (index: number, step: number) => {
    stop();
    setShown({ move: index, step });
    const stretch = chordsOf(index)?.[step];
    if (!stretch) return strum(tuning, toFrets(moves[index].shapes[step].frets), sound.gap * 1.5);
    hushRadio();
    clips.current.get(index)?.play(...stretch);
  };

  /** All the chords of a move, one after the other */
  const playMove = (index: number) => {
    stop();
    hushRadio();
    setShown({ move: index, step: 0 });
    const found = chordsOf(index)?.filter((one) => one !== null) ?? [];
    if (found.length) clips.current.get(index)?.play(Math.min(...found.map(([from]) => from)), Math.max(...found.map(([, until]) => until)));
    else clips.current.get(index)?.play();
  };

  /** The chord on the neck follows the video */
  const follow = (index: number, at: number) => {
    const step = chordsOf(index)?.findIndex((one) => one && at >= one[0] && at < one[1]) ?? -1;
    if (step >= 0) setShown((was) => ("move" in was && was.move === index && was.step === step ? was : { move: index, step }));
  };

  return (
    <div className="tuning">
      <div className="tuning__body">
        <div className="tuning__wood" aria-hidden="true">
          {FRETS.map((fret) => <i key={fret} className="tuning__fret" style={{ left: percent(at(fret)) }} />)}
          {[3, 5, 7, 9, 12].map((fret) => <i key={fret} className="tuning__dot" style={{ left: percent((at(fret - 1) + at(fret)) / 2) }} />)}
        </div>
        {/* The thinnest string on top, as guitar players write it */}
        {[5, 4, 3, 2, 1, 0].map((i) => {
          const fret = frets[i];
          const change = midi(strings[i]) - midi(NORMAL_TUNING[i]);
          const note = fret === null ? null : name(midi(strings[i]) + fret, tuning);
          return (
            <button
              key={i}
              type="button"
              className={`tuning__string${ringing.has(i) ? " tuning__string--ringing" : ""}${fret === null ? " tuning__string--off" : ""}`}
              style={{ "--thick": `${1.4 + (5 - i) * 0.55}px`, "--turn": `${change * 28}deg` } as CSSProperties}
              onClick={() => ring(i, midi(strings[i]) + (fret ?? 0))}
              aria-label={open
                ? `Play ${letter(strings[i])}, ${change ? `${moved(change)} from a normal guitar` : "the same as on a normal guitar"}`
                : `Play this string: ${note ?? letter(strings[i])}`}
            >
              <span className="tuning__peg"><b>{letter(strings[i])}</b></span>
              <span className="tuning__line" />
              {open
                ? <span className={`tuning__moved${change ? "" : " tuning__moved--same"}`}>{moved(change)}</span>
                : <span className={`tuning__moved${fret ? "" : " tuning__moved--same"}`}>{note ?? "–"}</span>}
            </button>
          );
        })}
        <div className="tuning__hand" aria-hidden="true">
          {fingers(frets).map(({ fret, row, size }) => (
            <i key={`${fret}-${row}-${size}`} style={{ left: percent((at(fret - 1) + 2 * at(fret)) / 3), "--row": row, "--size": size } as CSSProperties} />
          ))}
        </div>
      </div>

      <div className="tuning__buttons">
        <button type="button" aria-pressed={open && !normal} onClick={() => playTuning("hers")}>▶ Her tuning</button>
        <button type="button" aria-pressed={normal} onClick={() => playTuning("normal")}>▶ A normal guitar</button>
      </div>
      <p className="tuning__explain" aria-live="polite">
        {open
          ? normal
            ? "With nothing pressed, a normal guitar doesn’t make a chord."
            : "On the right, how many frets she moved each string. Touch one to hear it."
          : "The bars are her fingers. On the right, the notes you hear."}
      </p>

      <PlayAlong passage={passage} record={record} />

      <h3>What her hand does</h3>
      <p className="move__key">Each little drawing is the neck, standing up, with the thickest string on the left. A dot or a bar is a finger, a circle is a string left open, and a number says at which fret.</p>
      {moves.map(({ title, text, shapes, clip }, index) => (
        <section key={title} className={`move${move === index ? " move--on" : ""}`}>
          {clip && <button type="button" className="move__play" onClick={() => playMove(index)} aria-label={`Play: ${title}`}><span aria-hidden="true">▶</span></button>}
          <h4>{title}</h4>
          <ol>
            {shapes.map((shape, step) => (
              <li key={step}>
                <button
                  type="button"
                  aria-pressed={"move" in shown && shown.move === index && shown.step === step}
                  aria-label={`Chord ${step + 1}: ${shape.says}`}
                  onClick={() => playChord(index, step)}
                >
                  <b>{shape.says}</b>
                  <ChordBox frets={shape.frets} />
                </button>
              </li>
            ))}
          </ol>
          <p>{linked(text)}</p>
          {clip && <ClipPolaroid clip={clip} onTime={(at) => follow(index, at)} ref={(player) => { if (player) clips.current.set(index, player); else clips.current.delete(index); }} />}
          {clip && marking && (
            <Mark
              move={`${clip.video}|${title}`}
              clip={clip}
              shapes={shapes}
              marked={marks[`${clip.video}|${title}`]}
              player={clips}
              index={index}
              quiet={stop}
              likeThis={(step) => { stop(); strum(tuning, toFrets(shapes[step].frets), sound.gap * 1.5); }}
            />
          )}
        </section>
      ))}
    </div>
  );
}
