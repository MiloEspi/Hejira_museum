/** Plucked strings, synthesised in the browser (Karplus–Strong), so there is no audio file to load. */

const VOLUME = 0.35;
let ctx: AudioContext | null = null;
const buffers = new Map<number, AudioBuffer>();

function stringBuffer(audio: AudioContext, frequency: number): AudioBuffer {
  const cached = buffers.get(frequency);
  if (cached) return cached;

  const period = Math.round(audio.sampleRate / frequency);
  const buffer = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
  const data = buffer.getChannelData(0);
  // A burst of noise goes round and round, losing its highs on every trip
  for (let i = 0; i < period; i++) data[i] = Math.random() * 2 - 1;
  for (let i = period; i < data.length; i++) {
    data[i] = 0.4994 * (data[i - period] + data[Math.max(0, i - period - 1)]);
  }
  buffers.set(frequency, buffer);
  return buffer;
}

/** Call the first time from a click or a key press: browsers block sound before that. */
export function audioContext(): AudioContext {
  ctx ??= new AudioContext();
  void ctx.resume();
  return ctx;
}

export function pluck(frequency: number, delay = 0) {
  const ctx = audioContext();
  const at = ctx.currentTime + delay;

  const source = ctx.createBufferSource();
  source.buffer = stringBuffer(ctx, frequency);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(VOLUME, at);
  gain.gain.setValueAtTime(VOLUME, at + 2.5);
  gain.gain.linearRampToValueAtTime(0, at + 3.9);
  source.connect(gain).connect(ctx.destination);
  source.start(at);
}
