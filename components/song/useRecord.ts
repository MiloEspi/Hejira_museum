"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { APPLE_AUDIO, type Passage } from "@/lib/passages";
import { toggle } from "@/lib/radio";
import { audioContext } from "./pluck";

/** The whole band, or only her guitars */
export type Mix = "song" | "guitars";

/** How loud it sounds, on average. Some songs were recorded louder than others. */
const LOUDNESS = 0.09;
/** How far ahead the strings are told to move, in seconds */
const AHEAD = 0.3;

/** The player of the site, the one with the whole songs */
const radioPlays = () => window.hejiraRadio?.radio.status === "playing";

interface Sample { whole: AudioBuffer; guitars: AudioBuffer }

/* The sample of each song, so that Apple is asked only once */
const samples = new Map<number, Promise<Sample>>();

/** So that every song, and her guitars alone, sound equally loud */
function even(sample: AudioBuffer) {
  const waves = Array.from({ length: sample.numberOfChannels }, (_, i) => sample.getChannelData(i));
  let sum = 0;
  let top = 0;
  for (const wave of waves) for (const value of wave) {
    sum += value ** 2;
    top = Math.max(top, Math.abs(value));
  }
  const volume = Math.min(LOUDNESS / Math.sqrt(sum / (waves.length * waves[0].length)), 0.95 / top);
  for (const wave of waves) for (let i = 0; i < wave.length; i++) wave[i] *= volume;
  return sample;
}

/**
 * She recorded her guitar twice, one to each side. The voice, the bass and the drums are in the middle, the same
 * in both ears: take one side from the other and they are gone. What is left is her.
 */
function guitarsOf(whole: AudioBuffer) {
  const [left, right] = [whole.getChannelData(0), whole.getChannelData(1)];
  const guitars = new AudioBuffer({ length: whole.length, sampleRate: whole.sampleRate, numberOfChannels: 1 });
  guitars.getChannelData(0).set(left.map((value, i) => (value - right[i]) / 2));
  return guitars;
}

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
  }).then((whole) => ({ guitars: even(guitarsOf(whole)), whole: even(whole) }));
  samples.set(id, sample);
  sample.catch(() => samples.delete(id));
  return sample;
}

interface Options {
  passage: Passage;
  /** Before it sounds: whatever else is playing should stop */
  onStart: () => void;
  /** A chord arrives: its frets */
  onChord: (frets: string) => void;
  /** She is about to touch a string, in so many seconds. 0 is the thickest. */
  onString: (string: number, delay: number) => void;
}

/** Thirty seconds of the record, chord by chord and stroke by stroke */
export function useRecord(options: Options) {
  const { passage } = options;
  const [status, setStatus] = useState<"off" | "loading" | "playing" | "failed">("off");
  const [chord, setChord] = useState(-1);
  const [mix, setMixState] = useState<Mix>("song");
  const latest = useRef(options);
  useEffect(() => { latest.current = options; });

  const playing = useRef<{ zero: number; sources: AudioBufferSourceNode[]; volumes: Record<Mix, GainNode>; timer: ReturnType<typeof setInterval> } | null>(null);
  const mixing = useRef<Mix>("song");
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
      for (const source of now.sources) {
        source.onended = null;
        source.stop();
      }
      playing.current = null;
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
    const sample = await loadSample(passage).catch(() => null);
    if (mine !== turn.current) return;
    if (!sample) return setStatus("failed");

    // Both play at once and only one is heard: changing between them loses nothing
    const start = audio.currentTime + 0.1;
    const zero = start - from;
    const part = (which: Mix, buffer: AudioBuffer) => {
      const volume = audio.createGain();
      volume.gain.value = mixing.current === which ? 1 : 0;
      volume.connect(audio.destination);
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(volume);
      source.start(start, from);
      return { source, volume };
    };
    const song = part("song", sample.whole);
    const guitars = part("guitars", sample.guitars);
    song.source.onended = () => {
      pause();
      paused.current = 0;
    };

    const strokes = passage.strokes.split(" ").map((stroke) => {
      const [at, strings] = stroke.split(":");
      return { at: Number(at), strings: [...strings].map((string) => 6 - Number(string)) };
    });
    let next = strokes.findIndex((stroke) => stroke.at >= from);
    if (next < 0) next = strokes.length;
    let shown = -1;
    let alone = false;
    const work = () => {
      // It takes a moment to pause. If it plays after that, someone started it, and this one stops.
      if (!radioPlays()) alone = true;
      else if (alone) return pause();
      const heard = position();
      for (; next < strokes.length && strokes[next].at < heard + AHEAD; next++) {
        const delay = strokes[next].at - heard;
        // The page was asleep: better nothing than all of it at once
        if (delay > -0.05) for (const string of strokes[next].strings) latest.current.onString(string, Math.max(0, delay));
      }
      const index = Math.max(0, passage.changes.findLastIndex(([at]) => at <= heard + 0.03));
      if (index !== shown) {
        shown = index;
        setChord(index);
        latest.current.onChord(passage.changes[index][1]);
      }
    };
    playing.current = { zero, sources: [song.source, guitars.source], volumes: { song: song.volume, guitars: guitars.volume }, timer: setInterval(work, 30) };
    setStatus("playing");
    work();
  };

  const setMix = (which: Mix) => {
    mixing.current = which;
    setMixState(which);
    const now = playing.current;
    if (!now) return;
    for (const part of ["song", "guitars"] as const) {
      now.volumes[part].gain.setTargetAtTime(part === which ? 1 : 0, audioContext().currentTime, 0.04);
    }
  };

  useEffect(() => pause, [pause]);

  return { status, chord, mix, setMix, play, pause, position };
}

export type RecordPlayer = ReturnType<typeof useRecord>;
