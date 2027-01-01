"use client";

import { useEffect, useRef } from "react";
import LOOSE from "./loose.json";
import { MAP } from "./places";

/*
 * What moves on the map. All of it is moved by the SVG itself and not by CSS: the site stops CSS animations for whoever
 * asks for less motion, and a computer with its window effects turned off asks for it without knowing. There is a button to stop it.
 * Places are in units of the map (MAP); sharon_mapa.py paints what is under it.
 */

type Point = [x: number, y: number];

/** There and back, over and over: where it is at each moment, away from its own place */
const Wander = ({ to, dur, begin = 0 }: { to: Point[]; dur: number; begin?: number }) => (
  <animateTransform attributeName="transform" type="translate" dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite"
    values={[[0, 0], ...to, [0, 0]].map((point) => point.join(" ")).join(";")} />
);

/** A drawing that was cut out of the map, where it was painted */
const Cut = ({ name }: { name: keyof typeof LOOSE }) => {
  const [x, y, width, height] = LOOSE[name];
  return <image href={`/illustrations/sharon/map/${name}.webp`} x={x} y={y} width={width} height={height} />;
};

const BOATS: { name: keyof typeof LOOSE; to: Point[]; dur: number }[] = [
  { name: "ship-1", to: [[34, 3], [62, 4], [30, 2]], dur: 34 },
  { name: "ship-2", to: [[-26, 2], [-52, 6], [-20, 1]], dur: 30 },
  { name: "ship-3", to: [[-8, 26], [-16, 52], [-7, 24]], dur: 28 },
  { name: "tug-1", to: [[-32, 14], [-48, 26], [-18, 8]], dur: 19 },
  { name: "tug-2", to: [[44, 10], [82, 16], [40, 8]], dur: 23 },
  { name: "tug-3", to: [[-9, 34], [-18, 66], [-8, 30]], dur: 26 },
  { name: "sail-1", to: [[-16, -5], [-27, 3], [-10, 7]], dur: 15 },
  { name: "sail-2", to: [[12, 8], [4, 18], [-9, 9]], dur: 17 },
  { name: "sail-3", to: [[7, -18], [3, -36], [-4, -16]], dur: 21 },
  { name: "sail-4", to: [[19, -5], [36, 2], [17, 6]], dur: 16 },
  { name: "sail-5", to: [[-18, 6], [-31, -3], [-14, -8]], dur: 18 },
];

const GULLS: { path: string; dur: number; begin: number; size: number }[] = [
  { path: "M452 905C520 850 610 900 560 960S410 975 452 905", dur: 17, begin: 0, size: 1 },
  { path: "M706 930C660 870 590 880 640 950S760 1000 706 930", dur: 14, begin: 5, size: 0.9 },
  { path: "M560 1060C620 1010 720 1050 660 1100S520 1120 560 1060", dur: 19, begin: 9, size: 1.1 },
  { path: "M480 1010C470 1080 640 1150 700 1070S560 960 480 1010", dur: 24, begin: 3, size: 0.8 },
  { path: "M612 600C660 520 720 590 680 660S580 680 612 600", dur: 21, begin: 11, size: 0.7 },
  { path: "M200 1070C260 990 380 1040 330 1120S170 1150 200 1070", dur: 22, begin: 7, size: 0.9 },
];

/** From Maidstone to the city, on the line as it is painted */
const LINE = "M284 219C315 224 340 228 376 234S440 248 470 258S512 276 536 284S580 299 610 304S670 308 700 314S772 318 792 330S824 350 822 366S812 392 806 404";
const TRAIN = 26;

/** The chimneys of New Jersey, and the freighter's funnel */
const CHIMNEYS: Point[] = [[170, 814], [182, 808], [196, 820], [56, 820]];
const Smoke = ({ at: [x, y] }: { at: Point }) => (
  <g fill="#fbead0">
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={x} cy={y} r="4" opacity="0">
        <animate attributeName="cx" values={`${x};${x + 14};${x + 44}`} dur="5.2s" begin={`${-i * 1.3}s`} repeatCount="indefinite" />
        <animate attributeName="cy" values={`${y};${y - 20};${y - 30}`} dur="5.2s" begin={`${-i * 1.3}s`} repeatCount="indefinite" />
        <animate attributeName="r" values="3;8;13" dur="5.2s" begin={`${-i * 1.3}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0.65;0" dur="5.2s" begin={`${-i * 1.3}s`} repeatCount="indefinite" />
      </circle>
    ))}
  </g>
);

/** What shines: where, how far its light goes, and how long one breath of it takes */
const LIGHTS: [x: number, y: number, r: number, dur: number][] = [
  // The lamp and the window of the dress, the torch, the candle, the hotel and the signal
  [322, 1111, 26, 2.3], [219, 1154, 58, 4.6], [514, 689, 22, 1.1], [754, 719, 30, 0.9], [737, 548, 24, 3.4], [484, 170, 20, 1.7],
  // The strings of lights of the town rink, and the lamps in the park
  ...[0, 1, 2, 3, 4, 5, 6].map((i): [number, number, number, number] => [295 + i * 18.6, 126 + 13.4 * Math.sin(((i + 0.6) / 7) * Math.PI), 11, 1.3 + (i % 3) * 0.5]),
  [768, 457, 13, 2.1], [884, 453, 13, 2.7], [804, 435, 13, 1.9], [852, 436, 13, 2.5],
];

/** Windows of the city that go on and off */
const WINDOWS: Point[] = [[668, 704], [694, 762], [720, 806], [748, 828], [772, 796], [800, 818], [826, 652], [690, 668], [812, 610], [842, 590], [738, 778], [662, 780],
  [960, 640], [1004, 700], [952, 790], [1040, 880], [934, 900], [1066, 960], [880, 1000], [1012, 1120], [930, 1170], [1056, 1190], [866, 1100], [1030, 620], [1070, 742], [790, 1190]];

/** Where the sun glints on the water */
const GLINTS: Point[] = [[620, 878], [664, 944], [486, 962], [548, 996], [642, 1062], [524, 1102], [598, 1152], [694, 1028], [566, 900], [702, 940], [612, 722], [642, 648],
  [596, 786], [566, 724], [684, 596], [722, 500], [900, 640], [888, 722], [868, 802], [852, 868], [806, 948], [742, 992], [304, 938], [604, 1196], [660, 1180], [480, 900]];

export default function LetterLife({ moving }: { moving: boolean }) {
  const svg = useRef<SVGSVGElement>(null);

  // Nothing moves when it was asked to stop, or while it is out of sight
  useEffect(() => {
    const picture = svg.current;
    if (!picture) return;
    const watch = new IntersectionObserver(([seen]) => {
      if (seen.isIntersecting && moving) picture.unpauseAnimations();
      else picture.pauseAnimations();
    });
    watch.observe(picture);
    return () => watch.disconnect();
  }, [moving]);

  return (
    <svg ref={svg} viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden="true" className="letter-map__life">
      <defs>
        <radialGradient id="letter-light">
          <stop stopColor="#fff3bf" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#ffd46b" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd46b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* The water */}
      <g fill="none" stroke="#fff1cf" strokeWidth="2.6" strokeLinecap="round">
        {GLINTS.map(([x, y], i) => (
          <path key={i} d={`M${x - 9} ${y}q9 -3 18 0`} opacity="0">
            <animate attributeName="opacity" values="0;0.95;0" dur={`${2.4 + (i % 5) * 0.5}s`} begin={`${-i * 0.7}s`} repeatCount="indefinite" />
            <Wander to={[[12, 0]]} dur={4.8 + (i % 5)} begin={i} />
          </path>
        ))}
      </g>

      {BOATS.map(({ name, to, dur }, i) => (
        <g key={name}>
          <Wander to={to} dur={dur} begin={i * 3} />
          <g>
            <Wander to={[[0, 2.2]]} dur={2.6 + (i % 3) * 0.4} />
            <Cut name={name} />
            {name === "ship-2" && <Smoke at={[636, 1060]} />}
          </g>
        </g>
      ))}
      {/* The ferry sets off towards Manhattan, and comes back */}
      <g>
        <Wander to={[[22, -9], [46, -22], [24, -11], [-4, 1]]} dur={22} />
        <g>
          <Wander to={[[0, 2.6]]} dur={3.1} />
          <Cut name="ferry" />
        </g>
      </g>

      {/* The skaters: twenty-nine in the park, two in the town */}
      <g><Wander to={[[9, 3], [2, 7], [-9, 3], [-4, -3]]} dur={6} /><Cut name="skaters-1" /></g>
      <g><Wander to={[[-8, -2], [-3, 5], [8, 3], [4, -4]]} dur={7.5} /><Cut name="skaters-2" /></g>
      <g><Wander to={[[5, -5], [10, 1], [-2, 5], [-9, 0]]} dur={9} /><Cut name="skaters-3" /></g>
      <g><Wander to={[[13, 5], [0, 10], [-17, 3], [-6, -6]]} dur={5.4} /><Cut name="skater-blue" /></g>
      <g><Wander to={[[9, 8], [-9, 11], [-24, 2], [-9, -5]]} dur={5.4} begin={0.5} /><Cut name="skater-gold" /></g>

      {/* The children look for their balance */}
      {(["kid-1", "kid-2", "kid-3"] as const).map((name, i) => {
        const [x, y, width, height] = LOOSE[name];
        const feet = `${x + width / 2} ${y + height}`;
        return (
          <g key={name}>
            <animateTransform attributeName="transform" type="rotate" dur={`${2.2 + i * 0.5}s`} repeatCount="indefinite"
              values={`0 ${feet};11 ${feet};0 ${feet};-11 ${feet};0 ${feet}`} />
            <Cut name={name} />
          </g>
        );
      })}

      {/* The train */}
      {[0, 1, 2, 3].map((car) => {
        const late = { dur: `${TRAIN}s`, begin: `${car * 0.86 - TRAIN * 0.4}s`, repeatCount: "indefinite" };
        const colour = car ? "#6f7f86" : "#8c3436";
        return (
          <g key={car} opacity="0">
            <animateMotion {...late} path={LINE} rotate="auto" />
            <animate {...late} attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.94;1" />
            <rect x="-12" y="-13" width="24" height="12" rx="1.5" fill={colour} />
            <path d="M-12 -13h24l-2 -3.5h-20z" fill="#f0dcb4" />
            <path d="M-9 -10h3v4h-3zM-2.5 -10h3v4h-3zM4 -10h3v4h-3z" fill="#ffdf9a" />
            <path d="M-12 -4h24v3h-24z" fill="#3d2c38" />
          </g>
        );
      })}

      {CHIMNEYS.map((at) => <Smoke key={at[0]} at={at} />)}

      {/* Clouds that go over the sky of the prairie */}
      {[[40, 46, 1, 90], [420, 72, 0.7, 120], [760, 40, 1.2, 105]].map(([x, y, size, dur], i) => (
        <g key={i} opacity="0.8">
          <animateTransform attributeName="transform" type="translate" values={`${-x - 180} 0;${MAP.width - x + 60} 0`} dur={`${dur}s`} begin={`${-((x + 180) / (MAP.width + 240)) * dur}s`} repeatCount="indefinite" />
          <path transform={`translate(${x} ${y}) scale(${size})`} fill="#fff0d0" d="M0 20q8 -15 30 -11q12 -18 38 -9q24 -5 30 9q24 0 28 11q-60 7 -126 0z" />
        </g>
      ))}

      {GULLS.map(({ path, dur, begin, size }) => (
        <g key={path}>
          <animateMotion path={path} dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" />
          <path transform={`scale(${size})`} fill="none" stroke="#fffdf4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <animate attributeName="d" values="M-11 -5Q-5 -7 0 0Q5 -7 11 -5;M-11 3Q-5 -2 0 0Q5 -2 11 3;M-11 -5Q-5 -7 0 0Q5 -7 11 -5" dur="0.9s" repeatCount="indefinite" />
          </path>
        </g>
      ))}

      <g fill="url(#letter-light)">
        {LIGHTS.map(([x, y, r, dur]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={r}>
            <animate attributeName="opacity" values="1;0.25;0.85;0.4;1" dur={`${dur}s`} repeatCount="indefinite" />
            <animate attributeName="r" values={`${r};${r * 0.75};${r * 1.1};${r}`} dur={`${dur * 1.3}s`} repeatCount="indefinite" />
          </circle>
        ))}
        {WINDOWS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="8" opacity="0">
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.1;0.45;0.55;1" dur={`${4 + (i % 7) * 0.9}s`} begin={`${-i * 1.1}s`} repeatCount="indefinite" />
          </circle>
        ))}
        {/* The sun, low behind Maidstone */}
        <circle cx="300" cy="120" r="70">
          <animate attributeName="r" values="56;84;56" dur="7s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.3;0.65;0.3" dur="7s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>
  );
}
