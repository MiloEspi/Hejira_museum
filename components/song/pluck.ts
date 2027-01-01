/**
 * Real recorded notes: a guitar, a fretless bass and an upright piano (public/sounds, credited on /credits).
 * There is one recording every few notes. The ones in between come from the nearest, a little faster or slower.
 */

import type { GuitarSound } from "@/lib/guitar-sound";

export type Instrument = "guitar" | "bass" | "piano";

/** The recorded notes, as numbers: C4 is 60. The files have the same numbers. */
const RECORDED: Record<Instrument, number[]> = {
  guitar: [37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69],
  bass: [28, 33, 38, 43, 52],
  piano: [61, 65, 69, 73, 77],
};
const VOLUME: Record<Instrument, number> = { guitar: 0.7, bass: 0.9, piano: 0.8 };
/** How fast a string goes quiet when it is played again or stopped, in seconds */
const DAMP = 0.035;

type Recordings = Map<number, AudioBuffer>;
interface Voice { string: string; at: number; gain: GainNode; sources: AudioBufferSourceNode[] }

let ctx: AudioContext | null = null;
let out: AudioNode | null = null;
const loading = new Map<Instrument, Promise<Recordings>>();
const voices = new Set<Voice>();
/** Goes up each time a group is stopped, so that notes still waiting for a recording know it */
const stops = new Map<string, number>();

/** Call the first time from a click or a key press: browsers block sound before that. */
export function audioContext(): AudioContext {
  ctx ??= new AudioContext();
  void ctx.resume();
  return ctx;
}

/** Where every note goes: it keeps six strings together from being too loud */
export function output(): AudioNode {
  if (out) return out;
  const audio = audioContext();
  const limit = audio.createDynamicsCompressor();
  limit.threshold.value = -10;
  limit.ratio.value = 6;
  // The compressor also makes everything louder: this takes it back, so that nothing distorts
  const level = audio.createGain();
  level.gain.value = 0.55;
  limit.connect(level).connect(audio.destination);
  return (out = limit);
}

const colours = new Map<GuitarSound, AudioNode>();
const EQ = [["lowshelf", 200, 1], ["peaking", 450, 0.9], ["peaking", 1000, 0.9], ["peaking", 2300, 0.9], ["highshelf", 5000, 1]] as const;
/** How much of the difference with the record is put on: all of it sounds strange */
const AS_MEASURED = 0.4;

/** Her colour in one song. One guitar and nothing that swirls: two of them, and the effect, sounded like a machine. */
function colour(sound: GuitarSound): AudioNode {
  const known = colours.get(sound);
  if (known) return known;
  const audio = audioContext();
  const start = audio.createGain();
  start.gain.value = 10 ** (sound.level / 20);
  let last: AudioNode = start;
  EQ.forEach(([type, frequency, width], i) => {
    const band = audio.createBiquadFilter();
    band.type = type;
    band.frequency.value = frequency;
    band.Q.value = width;
    band.gain.value = sound.eq[i] * AS_MEASURED;
    last.connect(band);
    last = band;
  });
  last.connect(output());
  colours.set(sound, start);
  return start;
}

/** Load an instrument before it is needed. It can be called many times. */
export function prepare(instrument: Instrument): Promise<Recordings> {
  const started = loading.get(instrument);
  if (started) return started;
  // This context only reads files, so it doesn't need a click
  const reader = new OfflineAudioContext(1, 1, 44100);
  const all = Promise.all(RECORDED[instrument].map(async (note) => {
    const file = await fetch(`/sounds/${instrument}-${note}.mp3`);
    if (!file.ok) throw new Error(`No recording: ${file.url}`);
    return [note, await reader.decodeAudioData(await file.arrayBuffer())] as const;
  })).then((pairs) => new Map(pairs));
  loading.set(instrument, all);
  // Without a connection there is silence, and the next touch tries again
  all.catch(() => loading.delete(instrument));
  return all;
}

export const toNote = (hz: number) => 69 + 12 * Math.log2(hz / 440);

function quiet(voice: Voice, at: number) {
  voice.gain.gain.setTargetAtTime(0, at, DAMP);
  for (const source of voice.sources) source.stop(at + DAMP * 8);
}

interface Options {
  instrument?: Instrument;
  /** Play it with her colour and her tuning in that song */
  sound?: GuitarSound;
  /** From 0 to 1 */
  strength?: number;
  /** Seconds from now */
  delay?: number;
  /** Seconds until the finger stops it. Left out: it rings until it dies away. */
  lasts?: number;
  /** "neck/3": a real string can't play two notes at once, so a new one stops the last */
  string?: string;
}

export async function pluck(hz: number, { instrument = "guitar", sound, strength = 1, delay = 0, lasts, string = "" }: Options = {}) {
  const audio = audioContext();
  const group = string.split("/")[0];
  const stopped = stops.get(group);
  const recordings = await prepare(instrument).catch(() => null);
  if (!recordings || stopped !== stops.get(group)) return;

  const at = audio.currentTime + delay;
  const note = toNote(hz) + (sound?.cents ?? 0) / 100;
  const byDistance = [...RECORDED[instrument]].sort((a, b) => Math.abs(a - note) - Math.abs(b - note));

  const gain = audio.createGain();
  // No two touches of a finger are the same
  gain.gain.value = VOLUME[instrument] * strength * (0.88 + Math.random() * 0.12);
  const recording = byDistance[0];
  const source = audio.createBufferSource();
  source.buffer = recordings.get(recording)!;
  source.playbackRate.value = 2 ** ((note - recording) / 12);
  if (sound) {
    // A soft touch also sounds darker
    const tone = audio.createBiquadFilter();
    tone.type = "lowpass";
    tone.Q.value = 0.5;
    tone.frequency.value = 1200 + 8000 * strength ** 2;
    source.connect(tone).connect(gain).connect(colour(sound));
  } else {
    source.connect(gain).connect(output());
  }
  source.start(at);

  if (string) for (const voice of voices) if (voice.string === string && voice.at <= at) quiet(voice, at);
  const voice: Voice = { string, at, gain, sources: [source] };
  voices.add(voice);
  if (lasts !== undefined) quiet(voice, at + lasts);
  source.onended = () => voices.delete(voice);
}

/** A hand flat on the strings: stops "neck/0", "neck/1"... and the notes that were still to come */
export function hush(group: string) {
  stops.set(group, (stops.get(group) ?? 0) + 1);
  if (!ctx) return;
  for (const voice of voices) if (voice.string.startsWith(`${group}/`)) quiet(voice, ctx.currentTime);
}
