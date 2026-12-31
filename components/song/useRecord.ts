"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { APPLE_AUDIO, type Passage } from "@/lib/passages";
import { touches, type GuitarSound } from "@/lib/guitar-sound";
import { toggle } from "@/lib/radio";
import { hz, midi, toFrets, type Tuning } from "./neck";
import { audioContext, hush, mute, pluck, prepare } from "./pluck";

export type Mix = "both" | "record" | "guitar";

/** How loud the record is, on average. Some songs were recorded louder than others. */
const LOUDNESS = 0.09;
/** With the record, the guitar stays a little behind it */
const BEHIND = 0.65;
/** How far ahead the guitar is put in line, in seconds */
const AHEAD = 0.3;

/** The player of the site, the one with the whole songs */
const radioPlays = () => window.hejiraRadio?.radio.status === "playing";

/* The sample of each song, so that Apple is asked only once */
const samples = new Map<number, Promise<AudioBuffer>>();

function loadSample({ id, audio }: Passage) {
  const known = samples.get(id);
  if (known) return known;
  const read = async (url: string) => {
    const file = await fetch(url);
    if (!file.ok) throw new Error(`No sample: ${url}`);
    return new OfflineAudioContext(2, 1, 44100).decodeAudioData(await file.arrayBuffer());
  };
  const sample = read(APPLE_AUDIO + audio).catch(async () => {
    // The address changed: ask the shop for the new one
    const found = await (await fetch(`https://itunes.apple.com/lookup?id=${id}`)).json();
    return read(found.results[0].previewUrl);
  });
  samples.set(id, sample);
  sample.catch(() => samples.delete(id));
  return sample;
}

/** What to multiply a sample by, so that all nine sound equally loud */
function evenly(sample: AudioBuffer) {
  const wave = sample.getChannelData(0);
  let sum = 0;
  for (let i = 0; i < wave.length; i += 16) sum += wave[i] ** 2;
  return LOUDNESS / Math.sqrt(sum / (wave.length / 16));
}

interface Stroke { at: number; string: number; /** null: the string goes quiet */ note: number | null; strength: number }

/** What the guitar plays over the record: every chord whole when it arrives, and then the pattern of the song, on its beats */
function strokes({ changes, beats }: Passage, tuning: Tuning, sound: GuitarSound): Stroke[] {
  const last = beats.length - 1;
  /** The moment of a sixteenth note, counted from a beat */
  const time = (beat: number, step: number) => {
    const from = Math.min(beat + Math.floor(step / 2), last - 1);
    return beats[from] + ((beat + step / 2 - from) * (beats[from + 1] - beats[from]));
  };
  return changes.flatMap(([at, shape], i) => {
    const notes = toFrets(shape).map((fret, string) => (fret === null ? null : midi(tuning[string]) + fret));
    const beat = beats.findIndex((b) => b >= at - 0.02);
    const until = i + 1 < changes.length ? beats.findIndex((b) => b >= changes[i + 1][0] - 0.02) : last;
    const steps = (until - beat) * 2;
    let struck = 0;
    const whole = notes.map((note, string) => ({ at: at + (note === null ? 0 : struck++ * sound.gap), string, note, strength: 1 }));
    const rest: Stroke[] = [];
    for (let bar = 0; bar < steps; bar += 16) {
      for (const { step, string, delay, strength } of touches(sound, Math.min(16, steps - bar))) {
        if (bar + step < 2 || notes[string] === null) continue;
        rest.push({ at: time(beat, bar + step) + delay - (step * 15) / sound.bpm, string, note: notes[string], strength: strength * 0.8 });
      }
    }
    return [...whole, ...rest];
  }).sort((a, b) => a.at - b.at);
}

interface Options {
  passage: Passage;
  tuning: Tuning;
  sound: GuitarSound;
  /** Before it sounds: whatever else is playing should stop */
  onStart: () => void;
  /** A chord arrives: its frets */
  onChord: (frets: string) => void;
  /** A string is about to sound, in so many seconds */
  onString: (string: number, delay: number) => void;
}

/** The sample of the record, with the guitar playing its chords on top */
export function useRecord(options: Options) {
  const { passage } = options;
  const [status, setStatus] = useState<"off" | "loading" | "playing" | "failed">("off");
  const [chord, setChord] = useState(-1);
  const [mix, setMixState] = useState<Mix>("both");
  const latest = useRef(options);
  useEffect(() => { latest.current = options; });

  const playing = useRef<{ zero: number; source: AudioBufferSourceNode; volume: GainNode; loud: number; timer: ReturnType<typeof setInterval> } | null>(null);
  const mixing = useRef<Mix>("both");
  const paused = useRef(0);
  /** Goes up at every play and stop, so that a slow download doesn't start to sound later */
  const turn = useRef(0);

  /** Where the record is, as you hear it, in seconds */
  const position = useCallback(() => {
    const now = playing.current;
    if (!now) return paused.current;
    const audio = audioContext();
    return Math.max(0, audio.currentTime - now.zero - (audio.outputLatency || 0));
  }, []);

  const pause = useCallback(() => {
    turn.current += 1;
    const now = playing.current;
    if (now) {
      paused.current = position();
      clearInterval(now.timer);
      now.source.onended = null;
      now.source.stop();
      playing.current = null;
      hush("record");
    }
    setStatus("off");
  }, [position]);

  const play = async (from = paused.current) => {
    pause();
    const mine = turn.current;
    latest.current.onStart();
    // One song at a time
    if (radioPlays()) toggle();
    const audio = audioContext();
    setStatus("loading");
    const [sample] = await Promise.all([loadSample(passage), prepare("guitar")]).catch(() => [null]);
    if (mine !== turn.current) return;
    if (!sample) return setStatus("failed");

    const { tuning, sound } = latest.current;
    const volume = audio.createGain();
    const loud = evenly(sample);
    volume.gain.value = mixing.current === "guitar" ? 0 : loud;
    volume.connect(audio.destination);
    const source = audio.createBufferSource();
    source.buffer = sample;
    source.connect(volume);
    const start = audio.currentTime + 0.1;
    const zero = start - from;
    source.start(start, from);
    source.onended = () => {
      pause();
      paused.current = 0;
    };

    const line = strokes(passage, tuning, sound);
    let next = line.findIndex((stroke) => stroke.at >= from - 0.03);
    if (next < 0) next = line.length;
    let shown = -1;
    let alone = false;
    const work = () => {
      // It takes a moment to pause. If it plays after that, someone started it, and this one stops.
      if (!radioPlays()) alone = true;
      else if (alone) return pause();
      const now = audio.currentTime - zero;
      for (; next < line.length && line[next].at < now + AHEAD; next++) {
        const { at, string, note, strength } = line[next];
        const delay = at - now;
        // The page was asleep: better nothing than all of it at once
        if (delay < -0.05) continue;
        if (note === null) {
          mute(`record/${string}`, Math.max(0, delay));
          continue;
        }
        if (mixing.current !== "record") {
          const force = mixing.current === "both" ? strength * BEHIND : strength;
          void pluck(hz(note), { delay: Math.max(0, delay), strength: force, sound, string: `record/${string}` });
        }
        latest.current.onString(string, Math.max(0, delay));
      }
      const heard = position();
      const index = Math.max(0, passage.changes.findLastIndex(([at]) => at <= heard + 0.03));
      if (index !== shown) {
        shown = index;
        setChord(index);
        latest.current.onChord(passage.changes[index][1]);
      }
    };
    playing.current = { zero, source, volume, loud, timer: setInterval(work, 30) };
    setStatus("playing");
    work();
  };

  const setMix = (which: Mix) => {
    mixing.current = which;
    setMixState(which);
    const now = playing.current;
    now?.volume.gain.setTargetAtTime(which === "guitar" ? 0 : now.loud, audioContext().currentTime, 0.03);
    if (which === "record") hush("record");
  };

  useEffect(() => pause, [pause]);

  return { status, chord, mix, setMix, play, pause, position };
}

export type RecordPlayer = ReturnType<typeof useRecord>;
