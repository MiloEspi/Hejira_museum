"use client";

import { useState } from "react";

type Point = [number, number];

/** The right half of the same outline, three times. The left half is its mirror. */
const SKATER: Point[] = [[0, -94], [9, -84], [7, -66], [22, -60], [31, -20], [38, 20], [34, 24], [29, 30], [23, 31], [17, 35], [14, 36], [16, 42], [31, 84], [9, 87], [9, 103], [18, 111], [3, 111], [0, 88]];
const CAPE: Point[] = [[0, -94], [9, -84], [7, -66], [24, -63], [70, -78], [130, -88], [112, -62], [120, -44], [92, -32], [92, -8], [58, -4], [19, 28], [31, 84], [9, 87], [9, 103], [18, 111], [3, 111], [0, 88]];
const CROW: Point[] = [[0, -104], [11, -76], [11, -60], [28, -52], [86, -76], [178, -60], [138, -42], [160, -24], [118, -20], [128, 2], [74, -4], [17, 24], [30, 82], [19, 86], [16, 94], [9, 90], [5, 98], [0, 94]];

const mix = (a: Point[], b: Point[], t: number): Point[] => a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t]);

function outline(open: number): string {
  const half = open < 0.5 ? mix(SKATER, CAPE, open * 2) : mix(CAPE, CROW, open * 2 - 1);
  const mirror = half.slice(1, -1).reverse().map(([x, y]): Point => [-x, y]);
  return `M${[...half, ...mirror].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
}

/** Joni on the ice opens her arms, the wind gets into the cape, and it is a crow. */
export default function CapeWings() {
  const [value, setValue] = useState(18);
  const open = value / 100;
  const text = value < 25
    ? "A woman in a long skirt and a fur cape stands on a frozen lake. The black skates are for men."
    : value < 70
      ? "She opens her arms, and the wind comes in under the fur. She isn’t skating any more. She’s being taken."
      : "And there it is. Same colour, same wind. All it needs now is something shiny on the ice.";

  return (
    <div className="piece piece--crow">
      <div className="piece__intro">
        <h3 className="piece__heading">Open the cape</h3>
        <p>Drag the line, and be the wind on Lake Mendota.</p>
      </div>

      <svg viewBox="0 0 800 340" role="img" aria-label="Drawing: a figure in a black cape on a frozen lake, whose cape opens into the wings of a crow" className="cape">
        <rect width="800" height="340" fill="#c3d2da" />
        <rect width="800" height="340" fill="#5f97bd" opacity={Math.max(0, open * 1.6 - 0.6)} />
        <g opacity={1 - Math.max(0, open * 1.8 - 0.8)}>
          <path d="M0 196 Q120 176 250 190 T520 184 T800 192 V214 H0 Z" fill="#7d929e" /><rect y="212" width="800" height="128" fill="#e9f0f2" />
          <path d="M60 262 Q200 246 340 268 M430 306 Q560 286 740 300 M560 244 Q640 236 720 246 M90 316 Q190 306 280 318" stroke="#b9cbd3" strokeWidth="3" fill="none" />
          <ellipse cx="400" cy="296" rx={40 + open * 70} ry="7" fill="#93a8b3" opacity=".6" />
        </g>
        <g stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity={0.25 + open * 0.5}>
          <path d="M70 90 H190 M130 128 H220 M610 70 H720 M584 150 H690 M40 160 H110" />
        </g>
        <g transform={`translate(400 ${184 - open * 22}) rotate(${open * -9}) scale(1.02)`} fill="#14141a" stroke="#14141a" strokeWidth="6" strokeLinejoin="round">
          <path d={outline(open)} />
          <ellipse cy={-82 + open * 14} rx={14 - open * 5} ry={16 - open * 2} />
        </g>
      </svg>

      <div className="piece__slider">
        <button type="button" onClick={() => setValue(0)}>The skater</button>
        <input type="range" min={0} max={100} value={value} onChange={(e) => setValue(Number(e.target.value))} aria-label="How far the cape is open" aria-valuetext={`${value} percent open`} />
        <button type="button" onClick={() => setValue(100)}>The crow</button>
      </div>
      <p className="piece__text" aria-live="polite">{text}</p>
    </div>
  );
}
