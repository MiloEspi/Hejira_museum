"use client";

import { useState } from "react";
import { pluck } from "./pluck";

const WHITE = [
  { name: "C", hz: 261.63 }, { name: "D", hz: 293.66 }, { name: "E", hz: 329.63 }, { name: "F", hz: 349.23 },
  { name: "G", hz: 392 }, { name: "A", hz: 440 }, { name: "B", hz: 493.88 }, { name: "high C", hz: 523.25 },
];
const BLACK = [
  { name: "C sharp", hz: 277.18, after: 0 }, { name: "D sharp", hz: 311.13, after: 1 }, { name: "F sharp", hz: 369.99, after: 3 },
  { name: "G sharp", hz: 415.3, after: 4 }, { name: "A sharp", hz: 466.16, after: 5 },
];
/** A wide C chord, rolled from the bottom up */
const CHORD = [261.63, 392, 523.25, 659.25, 783.99];

const DOLLS = [
  [34, "#c96f63", "#4a2d1c"], [84, "#6f93ad", "#d9b45c"], [134, "#e3d3ae", "#7a3f22"], [184, "#7f8f62", "#2c1d15"],
  [234, "#b98aa6", "#d9b45c"], [284, "#d9a24c", "#5a3a26"], [336, "#57748a", "#a8552e"], [380, "#b04a42", "#e3c882"],
] as const;

/** The old piano in the cellar of the inn, with the dolls watching. */
export default function PlayablePiano({ still }: { still?: boolean }) {
  const [pressed, setPressed] = useState<string | null>(null);

  const press = (name: string, hz: number) => {
    setPressed(name);
    pluck(hz);
  };
  const keyProps = (name: string, hz: number) => (still ? {} : {
    onPointerDown: () => press(name, hz),
    onPointerUp: () => setPressed(null),
    onPointerLeave: () => setPressed(null),
    style: { cursor: "pointer" },
  });

  return (
    <div className="strings">
      <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: an old upright piano in a dark cellar, under two shelves of antique dolls with glass eyes" className="ref__drawing">
        <rect width="400" height="300" fill="#2b211d" />
        <path d="M0 26 H400 M0 52 H400 M0 78 H400 M60 0 V26 M160 0 V26 M260 0 V26 M360 0 V26 M20 26 V52 M110 26 V52 M210 26 V52 M310 26 V52" stroke="#211815" strokeWidth="3" />
        <circle cx="200" cy="60" r="150" fill="#ffcf7d" opacity=".1" />
        {DOLLS.map(([x, dress, hair], i) => (
          <g key={x} transform={`translate(${x} ${i % 2 ? 50 : 46})`}>
            <path d="M-20 52 Q-15 14 0 12 Q15 14 20 52 Z" fill={dress} /><path d="M-7 14 q7 7 14 0" fill="none" stroke="#fff" strokeWidth="3" />
            <ellipse cx="0" cy="-3" rx="16" ry="19" fill={hair} /><ellipse cx="0" cy="1" rx="11.5" ry="13" fill="#f5dfcd" />
            <circle cx="-4.6" cy="0" r="3.3" fill="#fff" /><circle cx="4.6" cy="0" r="3.3" fill="#fff" /><circle cx="-4.6" cy="0.6" r="1.9" fill="#22415c" /><circle cx="4.6" cy="0.6" r="1.9" fill="#22415c" /><circle cx="-5.3" cy="-0.6" r=".8" fill="#fff" /><circle cx="3.9" cy="-0.6" r=".8" fill="#fff" />
            <path d="M-2.4 7.6 q2.4 2 4.8 0" stroke="#b0453c" strokeWidth="1.8" fill="none" /><circle cx="-7.6" cy="5" r="2" fill="#e79a86" opacity=".7" /><circle cx="7.6" cy="5" r="2" fill="#e79a86" opacity=".7" />
          </g>
        ))}
        <path d="M0 100 H400 V110 H0 Z" fill="#5e4130" />
        <path d="M44 124 H356 V300 H44 Z" fill="#6d3f27" /><path d="M36 118 H364 V130 H36 Z" fill="#85502f" />
        <path d="M62 140 H338 V176 H62 Z" fill="#542e1c" /><path d="M176 144 h48 v28 h-48 z" fill="#f2e6c8" /><path d="M182 151 h36 M182 157 h36 M182 163 h28" stroke="#7a5b3a" strokeWidth="1.4" />
        <path d="M36 186 H364 V198 H36 Z" fill="#85502f" /><path d="M36 264 H364 V276 H36 Z" fill="#85502f" />
        {WHITE.map(({ name, hz }, i) => (
          <rect key={name} x={48 + i * 38} y="198" width="36.5" height="66" rx="2" fill={pressed === name ? "#e9c98a" : "#f6ecd4"} stroke="#3b2418" strokeWidth="1.5" {...keyProps(name, hz)} />
        ))}
        {BLACK.map(({ name, hz, after }) => (
          <rect key={name} x={74 + after * 38} y="198" width="22" height="40" rx="2" fill={pressed === name ? "#7a5433" : "#1c130f"} {...keyProps(name, hz)} />
        ))}
      </svg>
      {!still && (
        <button type="button" className="strings__button" onClick={() => CHORD.forEach((hz, i) => pluck(hz, i * 0.09))}>
          Play a sweet chord
        </button>
      )}
    </div>
  );
}
