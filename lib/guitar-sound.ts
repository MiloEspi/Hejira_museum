/**
 * How her guitar sounds and moves in each song, measured on the record:
 * the speed, the colour, and where the hand falls. The rolling pattern of "Hejira" and the strum of "Coyote"
 * follow Howard Wright's transcriptions. The others are simpler than what she plays.
 */
export interface GuitarSound {
  /** Quarter notes in a minute */
  bpm: number;
  /** The record runs a little fast or slow: hundredths of a semitone */
  cents: number;
  /** Louder or softer, in dB, at 200, 450, 1000, 2300 and 5000 Hz */
  eq: [number, number, number, number, number];
  /** So that no song is louder than another, in dB */
  level: number;
  /** Seconds between one string and the next in a strum */
  gap: number;
  /** One bar in sixteenths: "2:4321" is strings 4 to 1 on the third one. 6 is the thickest, and ! is a harder touch. */
  bar: string;
  /** For chords that last less than half a bar */
  short?: string;
}

export const GUITAR_SOUNDS: Record<string, GuitarSound> = {
  coyote: {
    bpm: 113, cents: 16, eq: [0, -2, -5, -1, 5], level: 5, gap: 0.011,
    bar: "0:65! 2:654321 3:4321 4:654321! 5:1234 7:654321 8:4321 10:654321! 13:4321",
    short: "0:654321! 3:4321",
  },
  amelia: {
    bpm: 117, cents: 13, eq: [4, 7, 3, 4, -6], level: -3, gap: 0.02,
    bar: "0:6! 1:5 2:4321 4:4321 6:654321! 8:65 10:4321 12:654321! 14:4321",
  },
  furry: {
    bpm: 106, cents: 10, eq: [-7, -7, 0, -2, 11], level: 8, gap: 0.016,
    bar: "0:65! 3:4321 4:654321! 6:4321 8:65 10:4321 12:654321! 14:1234",
  },
  "strange-boy": {
    bpm: 110, cents: 13, eq: [-1, -1, 4, 2, 4], level: 4, gap: 0.014,
    bar: "0:6! 2:4321 4:65 6:4321! 8:654321 10:1234 11:4321 13:654321",
  },
  hejira: {
    bpm: 85.8, cents: -8, eq: [-2, 0, -1, -1, 1], level: 6, gap: 0.014,
    bar: "0:6! 1:5 2:4 3:3 4:4 5:6! 6:5 7:4 8:3 9:4 10:6! 11:5 12:4 13:3 14:4 15:21",
  },
  sharon: {
    bpm: 105, cents: 19, eq: [-1, -6, 5, -3, 11], level: 5, gap: 0.015,
    bar: "0:6! 2:5 4:4321! 7:4 8:65 10:4321! 12:65 14:4321",
    short: "0:4321! 4:4",
  },
  "black-crow": {
    bpm: 85, cents: 18, eq: [-3, -8, -4, 0, 11], level: 6, gap: 0.009,
    bar: "0:654321! 1:65 3:654321 4:1234 6:654321! 8:65 9:654321 10:1234 12:654321! 14:4321 15:1234",
  },
  "blue-motel": {
    bpm: 66, cents: 8, eq: [-5, 8, -3, -5, 6], level: 2, gap: 0.032,
    bar: "0:654321! 3:43 4:4321 7:1234 8:654321! 11:43 12:4321 15:1234",
  },
  refuge: {
    bpm: 120, cents: 16, eq: [4, -2, -4, -2, 4], level: 4, gap: 0.013,
    bar: "0:65! 2:4321 4:654321! 6:1234 8:65 10:654321! 12:4321 14:1234",
  },
};

interface Touch { step: number; /** 0 is the thickest string */ string: number; delay: number; strength: number }

/** One chord of a move: which strings, and when, in seconds */
export function touches({ bpm, gap, bar, short }: GuitarSound, steps = 16): Touch[] {
  const sixteenth = 15 / bpm;
  return (steps < 8 && short ? short : bar).split(" ").flatMap((stroke) => {
    const [step, strings] = stroke.split(":");
    if (Number(step) >= steps) return [];
    const strength = strings.endsWith("!") ? 1 : 0.72;
    return [...strings.replace("!", "")].map((string, i) => ({
      step: Number(step), string: 6 - Number(string), delay: Number(step) * sixteenth + i * gap, strength,
    }));
  });
}
