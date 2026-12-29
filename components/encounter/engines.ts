/**
 * Two radial engines, slightly out of step with each other, and the wind.
 * Synthesized in the browser, so there is no recording to license or download.
 */

export interface Engines {
  run(): void;
  /** Fade to silence over the given seconds */
  fade(seconds: number): void;
  stop(): void;
}

const VOLUME = 0.4;

/** Must be called from a click: browsers don't allow sound before one. */
export function startEngines(): Engines {
  const ctx = new AudioContext();
  const now = () => ctx.currentTime;

  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const muffle = ctx.createBiquadFilter();
  muffle.type = "lowpass";
  muffle.frequency.value = 480;
  muffle.connect(master);

  // The gap between the two pitches is what makes the slow throb
  for (const [frequency, pan] of [[65.4, -0.5], [66.1, 0.5], [130.8, -0.3], [132, 0.3]] as const) {
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = frequency;
    const level = ctx.createGain();
    level.gain.value = frequency > 100 ? 0.16 : 0.4;
    const side = ctx.createStereoPanner();
    side.pan.value = pan;
    osc.connect(level).connect(side).connect(muffle);
    osc.start();
  }

  // Wind: looped noise through a slow-moving filter
  const seconds = 4;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 480;
  band.Q.value = 0.7;
  const sway = ctx.createOscillator();
  sway.frequency.value = 0.11;
  const swayDepth = ctx.createGain();
  swayDepth.gain.value = 160;
  sway.connect(swayDepth).connect(band.frequency);
  sway.start();
  const wind = ctx.createGain();
  wind.gain.value = 0.12;
  noise.connect(band).connect(wind).connect(master);
  noise.start();

  const ramp = (target: number, duration: number) => {
    master.gain.cancelScheduledValues(now());
    master.gain.setValueAtTime(master.gain.value, now());
    master.gain.linearRampToValueAtTime(target, now() + duration);
  };

  return {
    run() {
      void ctx.resume();
      ramp(VOLUME, 1.5);
    },
    fade(duration) {
      ramp(0, duration);
    },
    stop() {
      void ctx.close();
    },
  };
}
