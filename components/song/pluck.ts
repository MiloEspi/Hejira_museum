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

/** The two guitars of the record: one on the left and one on the right */
type Pair = [AudioNode, AudioNode];
const pairs = new Map<GuitarSound, Pair>();
const EQ = [["lowshelf", 200, 1], ["peaking", 450, 0.9], ["peaking", 1000, 0.9], ["peaking", 2300, 0.9], ["highshelf", 5000, 1]] as const;

/** Her colour in one song, and the phase shifter that makes it swirl. Each side turns at its own speed. */
function pair(sound: GuitarSound): Pair {
  const known = pairs.get(sound);
  if (known) return known;
  const audio = audioContext();
  const guitar = (side: number, turns: number) => {
    const start = audio.createGain();
    start.gain.value = 10 ** (sound.level / 20);
    let last: AudioNode = start;
    const then = (node: AudioNode) => { last.connect(node); last = node; };
    EQ.forEach(([type, frequency, width], i) => {
      const band = audio.createBiquadFilter();
      band.type = type;
      band.frequency.value = frequency;
      band.Q.value = width;
      band.gain.value = sound.eq[i];
      then(band);
    });
    const pan = audio.createStereoPanner();
    pan.pan.value = side;
    const dry = audio.createGain();
    dry.gain.value = 0.62;
    last.connect(dry).connect(pan);

    const turn = audio.createOscillator();
    const depth = audio.createGain();
    turn.frequency.value = turns;
    depth.gain.value = 1300;
    turn.connect(depth);
    turn.start();
    for (const frequency of [500, 800, 1300, 2100]) {
      const shift = audio.createBiquadFilter();
      shift.type = "allpass";
      shift.frequency.value = frequency;
      shift.Q.value = 0.6;
      depth.connect(shift.detune);
      then(shift);
    }
    const wet = audio.createGain();
    wet.gain.value = 0.5;
    last.connect(wet).connect(pan);
    pan.connect(output());
    return start;
  };
  const made: Pair = [guitar(-0.6, 0.31), guitar(0.6, 0.43)];
  pairs.set(sound, made);
  return made;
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
  /** Play it as on the record: her colour in that song, twice, and never quite together */
  sound?: GuitarSound;
  /** From 0 to 1 */
  strength?: number;
  /** Seconds from now */
  delay?: number;
  /** "neck/3": a real string can't play two notes at once, so a new one stops the last */
  string?: string;
}

export async function pluck(hz: number, { instrument = "guitar", sound, strength = 1, delay = 0, string = "" }: Options = {}) {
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
  // The second time she played it, it was a little later and a little off, from another recording
  const takes = sound
    ? [{ recording: byDistance[0], off: -0.03, late: 0 }, { recording: byDistance[1], off: 0.04, late: 0.012 + Math.random() * 0.01 }]
    : [{ recording: byDistance[0], off: 0, late: 0 }];
  const split = sound ? audio.createChannelMerger(2) : null;
  const sources = takes.map(({ recording, off, late }, take) => {
    const source = audio.createBufferSource();
    source.buffer = recordings.get(recording)!;
    source.playbackRate.value = 2 ** ((note + off - recording) / 12);
    if (split) source.connect(split, 0, take);
    else source.connect(gain);
    source.start(at + late);
    return source;
  });
  if (sound && split) {
    const sides = audio.createChannelSplitter(2);
    split.connect(gain).connect(sides);
    pair(sound).forEach((side, take) => sides.connect(side, take));
  } else {
    gain.connect(output());
  }

  if (string) for (const voice of voices) if (voice.string === string && voice.at <= at) quiet(voice, at);
  const voice: Voice = { string, at, gain, sources };
  voices.add(voice);
  sources[0].onended = () => voices.delete(voice);
}

/** One string goes quiet, in so many seconds */
export function mute(string: string, delay = 0) {
  if (!ctx) return;
  const at = ctx.currentTime + delay;
  for (const voice of voices) if (voice.string === string && voice.at <= at) quiet(voice, at);
}

/** A hand flat on the strings: stops "neck/0", "neck/1"... and the notes that were still to come */
export function hush(group: string) {
  stops.set(group, (stops.get(group) ?? 0) + 1);
  if (!ctx) return;
  for (const voice of voices) if (voice.string.startsWith(`${group}/`)) quiet(voice, ctx.currentTime);
}
