/**
 * How her guitar sounds and moves in each song, measured on the record:
 * the speed and the colour. When her hand falls is measured stroke by stroke, in passages.ts.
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
}

export const GUITAR_SOUNDS: Record<string, GuitarSound> = {
  coyote: {
    bpm: 113, cents: 16, eq: [0, -2, -5, -1, 5], level: 5, gap: 0.011,
  },
  amelia: {
    bpm: 117, cents: 13, eq: [4, 7, 3, 4, -6], level: -3, gap: 0.02,
  },
  furry: {
    bpm: 106, cents: 10, eq: [-7, -7, 0, -2, 11], level: 8, gap: 0.016,
  },
  "strange-boy": {
    bpm: 110, cents: 13, eq: [-1, -1, 4, 2, 4], level: 4, gap: 0.014,
  },
  hejira: {
    bpm: 85.8, cents: -8, eq: [-2, 0, -1, -1, 1], level: 6, gap: 0.014,
  },
  sharon: {
    bpm: 105, cents: 19, eq: [-1, -6, 5, -3, 11], level: 5, gap: 0.015,
  },
  "black-crow": {
    bpm: 85, cents: 18, eq: [-3, -8, -4, 0, 11], level: 6, gap: 0.009,
  },
  "blue-motel": {
    bpm: 66, cents: 8, eq: [-5, 8, -3, -5, 6], level: 2, gap: 0.032,
  },
  refuge: {
    bpm: 120, cents: 16, eq: [4, -2, -4, -2, 4], level: 4, gap: 0.013,
  },
};
