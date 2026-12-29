import PlayableStrings, { type PlayableString } from "./PlayableStrings";

/** Open C, the tuning she uses for "Amelia": C G C E G C */
const AMELIA_TUNING = [65.41, 98, 130.81, 164.81, 196, 261.63];
const TRAILS: PlayableString[] = AMELIA_TUNING.map((hz, i) => ({
  hz,
  from: [-10, 172 - i * 15],
  to: [250 + i * 17, 112 - i * 17],
}));

/** Standard bass: E A D G */
const BASS: PlayableString[] = [41.2, 55, 73.42, 98].map((hz, i) => ({
  hz,
  from: [-10, 176 - i * 18],
  to: [410, 180 - i * 20],
}));

function Trails() {
  return (
    <PlayableStrings
      strings={TRAILS}
      strum="Strum the sky"
      label="Drawing: six jets leave six white trails, side by side, over a desert road with one small car on it"
      front={TRAILS.map(({ to: [x, y] }, i) => (
        <path key={i} d="M9 0 L2 -1.4 L-3 -6 L-5 -6 L-2 -1.4 L-6 -1.2 L-8 -3 L-9 -3 L-8 0 L-9 3 L-8 3 L-6 1.2 L-2 1.4 L-5 6 L-3 6 L2 1.4 Z"
          fill="#f8f1e2" transform={`translate(${x} ${y}) rotate(-15)`} pointerEvents="none" />
      ))}
    >
      <defs>
        <linearGradient id="trails-sky" x2="0" y2="1">
          <stop offset="0" stopColor="#2f5d7c" />
          <stop offset=".6" stopColor="#8fb0b5" />
          <stop offset=".8" stopColor="#ecc793" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#trails-sky)" />
      <path d="M0 232 L28 228 L44 206 L96 204 L112 226 L170 230 L252 229 L268 212 L282 210 L290 196 L332 195 L342 212 L372 216 L400 230 V300 H0 Z" fill="#a8603d" />
      <path d="M0 240 Q200 232 400 241 V300 H0 Z" fill="#c98d56" />
      <path d="M196 237 L204 237 L262 300 H122 Z" fill="#5b4a41" />
      <path d="M200 239 L201 246 M200 251 L200.5 261 M198.5 268 L198 286" stroke="#f3dfb4" strokeWidth="1.6" />
      <path d="M205 252 q0 -5 4 -5 h5 q4 0 4 5 v5 h-13 z" fill="#3a1d18" />
      <path d="M205.5 254 h1.6 M216 254 h1.6" stroke="#ff8a5c" strokeWidth="1.6" />
    </PlayableStrings>
  );
}

function Fretless() {
  return (
    <PlayableStrings
      strings={BASS}
      strum="Play the open strings"
      label="Drawing: the neck of a fretless bass, four strings over bare dark wood with only side dots to show the way"
    >
      <rect width="400" height="300" fill="#d8b98a" />
      <path d="M0 82 L400 76 V224 L0 218 Z" fill="#33201a" />
      <path d="M0 106 Q120 98 240 108 T400 102 M0 142 Q150 150 280 140 T400 146 M0 190 Q100 182 230 194 T400 186" fill="none" stroke="#4c3128" strokeWidth="2" />
      <path d="M0 212 L400 218" stroke="#6d4a36" strokeWidth="8" />
      {[52, 148, 236, 316, 388].map((x) => <circle key={x} cx={x} cy={213 + x / 66} r="2.6" fill="#f3e3c1" />)}
    </PlayableStrings>
  );
}

function Hexagram() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: the first hexagram of the I Ching, six unbroken lines painted in ink" className="ref__drawing">
      <rect width="400" height="300" fill="#efe2c4" />
      <path d="M0 40 H400 M0 262 H400" stroke="#c9b283" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const y = 78 + i * 28;
        const d = i % 2 ? 2 : -1;
        return (
          <path key={i} fill="#251a13"
            d={`M112 ${y + d} Q118 ${y - 6} 134 ${y - 5} Q200 ${y - 3 - d} 272 ${y - 6} Q290 ${y - 6} 289 ${y + 1} Q288 ${y + 6} 270 ${y + 5} Q190 ${y + 7 + d} 126 ${y + 6} Q113 ${y + 6} 112 ${y + d} Z`} />
        );
      })}
      <rect x="316" y="196" width="34" height="34" rx="3" fill="#a8392c" />
      <text x="333" y="221" textAnchor="middle" fontSize="22" fill="#efe2c4">乾</text>
    </svg>
  );
}

function Motel() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: a neon sign reading Cactus Tree Motel, vacancy, alone at night by the road" className="ref__drawing">
      <rect width="400" height="300" fill="#17202b" />
      {[[40, 40], [92, 86], [150, 28], [338, 58], [372, 120], [30, 150], [300, 24], [62, 206]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.2" fill="#d9d4c4" />
      ))}
      <path d="M0 262 Q200 252 400 262 V300 H0 Z" fill="#0d131a" />
      <path d="M20 262 v-22 h84 v22 M104 262 v-18 h52 v18" fill="#0d131a" />
      <rect x="36" y="247" width="11" height="9" fill="#e9b45e" />
      <path d="M205 262 V60 M292 262 V60" stroke="#39434d" strokeWidth="6" />
      <rect x="176" y="70" width="172" height="126" rx="10" fill="#212e3b" stroke="#39434d" strokeWidth="3" />
      <g className="neon" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path className="neon__green" strokeWidth="4" d="M204 178 V104 q0 -10 7 -10 q7 0 7 10 V178 M204 146 h-6 q-7 0 -7 -8 v-14 M218 156 h7 q7 0 7 -8 v-18" />
        <text x="288" y="118" className="neon__pink">Cactus</text>
        <text x="288" y="146" className="neon__pink">Tree</text>
        <text x="288" y="180" className="neon__amber">MOTEL</text>
      </g>
      <rect x="208" y="206" width="82" height="24" rx="4" fill="#212e3b" stroke="#39434d" strokeWidth="2" />
      <text x="249" y="223" className="neon__vacancy">VACANCY</text>
    </svg>
  );
}

function Harmonica() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: a ten-hole harmonica lying on a wooden bar beside a cigarette burning in an ashtray" className="ref__drawing">
      <rect width="400" height="300" fill="#4a2f22" />
      <path d="M0 60 Q180 52 400 64 M0 128 Q220 140 400 126 M0 226 Q160 216 400 232 M0 274 Q240 282 400 270" fill="none" stroke="#5d3d2d" strokeWidth="3" />
      <g transform="rotate(-8 190 165)">
        <rect x="62" y="124" width="262" height="86" rx="12" fill="#2a1912" opacity=".55" />
        <rect x="58" y="116" width="262" height="84" rx="12" fill="#c9c6bb" />
        <rect x="58" y="116" width="262" height="32" rx="12" fill="#e8e5da" />
        <rect x="70" y="150" width="238" height="26" fill="#8c5a34" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={76 + i * 23.2} y="153" width="17" height="20" rx="1.5" fill="#1e120c" />)}
        <path d="M112 132 h150 M132 188 h110" stroke="#8f8c80" strokeWidth="2" />
        <circle cx="76" cy="132" r="3.5" fill="#8f8c80" /><circle cx="302" cy="132" r="3.5" fill="#8f8c80" />
      </g>
      <ellipse cx="338" cy="66" rx="40" ry="24" fill="#22303a" /><ellipse cx="338" cy="62" rx="31" ry="16" fill="#111a20" />
      <path d="M322 58 L372 44" stroke="#efe6d2" strokeWidth="7" /><path d="M320 58.5 L326 57" stroke="#e8743a" strokeWidth="7" />
      <path d="M320 54 q-12 -12 0 -24 t-4 -34" fill="none" stroke="#cfc4b0" strokeWidth="2" opacity=".5" />
    </svg>
  );
}

function WhiteLines() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: a highway at night seen through a windscreen, white lines running into the headlights" className="ref__drawing">
      <defs>
        <radialGradient id="beam" cx=".5" cy="1" r=".95">
          <stop offset="0" stopColor="#7d7461" /><stop offset=".55" stopColor="#38383a" /><stop offset="1" stopColor="#14181f" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill="#10151d" />
      <path d="M0 128 Q90 116 180 126 T400 120 V160 H0 Z" fill="#1a222c" />
      <path d="M190 128 H210 L470 300 H-70 Z" fill="url(#beam)" />
      <path d="M191 128 L-46 300 M209 128 L446 300" stroke="#d8d2c2" strokeWidth="2.4" opacity=".75" />
      {[[132, 1.2, 5], [142, 2, 8], [157, 3.4, 13], [182, 6, 23], [224, 10, 44]].map(([y, w, h]) => (
        <path key={y} d={`M${200 - w / 2} ${y} H${200 + w / 2} L${200 + w * 0.7} ${y + h} H${200 - w * 0.7} Z`} fill="#f6f0df" />
      ))}
      <path d="M0 300 Q200 262 400 300 Z" fill="#07090d" />
      <circle cx="318" cy="52" r="13" fill="#efe5c8" opacity=".9" />
    </svg>
  );
}

const DRAWINGS = {
  trails: Trails,
  fretless: Fretless,
  hexagram: Hexagram,
  motel: Motel,
  harmonica: Harmonica,
  "white-lines": WhiteLines,
};

export type DrawingName = keyof typeof DRAWINGS;

export default function ReferenceDrawing({ name }: { name: DrawingName }) {
  const Drawing = DRAWINGS[name];
  return <Drawing />;
}
