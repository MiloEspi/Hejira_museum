import type { ComponentType } from "react";
import { SOLO_DRAWINGS } from "./SoloDrawings";
import PlayableStrings, { type PlayableString } from "./PlayableStrings";

interface DrawingProps {
  /** Only the picture, nothing to play */
  still?: boolean;
}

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

function Trails({ still }: DrawingProps) {
  return (
    <PlayableStrings
      strings={TRAILS}
      still={still}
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

function Fretless({ still }: DrawingProps) {
  return (
    <PlayableStrings
      strings={BASS}
      still={still}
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

function PawnWindow() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: a pawnshop window at night with a drum kit, two guitars, a ring and a revolver, under the sign of three gold balls" className="ref__drawing">
      <rect width="400" height="300" fill="#3b2a26" />
      <path d="M0 26 H400 M0 52 H400 M40 0 V26 M130 0 V26 M220 0 V26 M310 0 V26 M85 26 V52 M175 26 V52 M265 26 V52 M355 26 V52" stroke="#2b1e1b" strokeWidth="2" />
      <rect x="112" y="12" width="176" height="36" rx="3" fill="#8f2f24" />
      <text x="200" y="38" textAnchor="middle" fontSize="25" letterSpacing="5" fill="#f6dfa6" fontFamily="Georgia, serif">PAWN</text>
      <path d="M344 0 V14 M322 22 H366 M322 22 V28 M366 22 V28 M344 14 V40" stroke="#b98f3a" strokeWidth="2.5" />
      <circle cx="322" cy="37" r="9" fill="#e6b84c" /><circle cx="366" cy="37" r="9" fill="#e6b84c" /><circle cx="344" cy="50" r="9" fill="#e6b84c" />
      <rect x="22" y="66" width="356" height="204" fill="#f1cf8a" stroke="#1f1512" strokeWidth="8" />
      <rect x="26" y="236" width="348" height="30" fill="#8c5b34" />
      <circle cx="112" cy="196" r="42" fill="#cdd9e2" stroke="#3e6c93" strokeWidth="9" /><circle cx="112" cy="196" r="26" fill="#b4c5d2" />
      <rect x="46" y="156" width="42" height="30" rx="3" fill="#3e6c93" stroke="#d5dde2" strokeWidth="3" />
      <rect x="138" y="150" width="42" height="34" rx="3" fill="#3e6c93" stroke="#d5dde2" strokeWidth="3" />
      <path d="M50 236 L58 186 M84 236 L76 186 M142 236 L150 184 M178 236 L170 184 M66 156 V112" stroke="#6d6a62" strokeWidth="3" />
      <ellipse cx="66" cy="111" rx="30" ry="5" fill="#d8a83e" />
      <g transform="translate(222 176) rotate(-6)"><path d="M-3 -78 h6 V0 h-6 Z" fill="#3a2217" /><path d="M-5 -92 h10 l-2 15 h-6 Z" fill="#241510" /><path d="M0 -6 C-22 -8 -24 14 -15 20 C-32 28 -30 60 0 60 C30 60 32 28 15 20 C24 14 22 -8 0 -6 Z" fill="#c4772f" stroke="#3a2217" strokeWidth="2" /><circle cy="23" r="7" fill="#1c100b" /><path d="M-2 -76 V44 M2 -76 V44" stroke="#efe4cc" strokeWidth=".7" /><path d="M-9 45 h18" stroke="#1c100b" strokeWidth="3" /></g>
      <g transform="translate(284 176) rotate(5)"><path d="M-3 -78 h6 V0 h-6 Z" fill="#3a2217" /><path d="M-5 -92 h10 l-2 15 h-6 Z" fill="#241510" /><path d="M0 -6 C-22 -8 -24 14 -15 20 C-32 28 -30 60 0 60 C30 60 32 28 15 20 C24 14 22 -8 0 -6 Z" fill="#8e2f22" stroke="#3a2217" strokeWidth="2" /><circle cy="23" r="7" fill="#1c100b" /><path d="M-2 -76 V44 M2 -76 V44" stroke="#efe4cc" strokeWidth=".7" /><path d="M-9 45 h18" stroke="#1c100b" strokeWidth="3" /></g>
      <path d="M326 214 h36 v8 h-20 l-3 6 h-6 l-4 18 h-13 l6 -22 z" fill="#2a2d31" /><path d="M330 211 h30 v3 h-30 z" fill="#4b5057" />
      <circle cx="198" cy="254" r="6" fill="none" stroke="#f6cf5a" strokeWidth="3" /><path d="M194 246 l4 -5 l4 5 z" fill="#fff" />
      <path d="M40 80 L98 80 L44 178 Z" fill="#fff" opacity=".22" />
    </svg>
  );
}

function RelayTowers() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: three radio towers, each alone on its hill, passing a signal from one to the next at dusk" className="ref__drawing">
      <defs><linearGradient id="relay-sky" x2="0" y2="1"><stop offset="0" stopColor="#2d3f5e" /><stop offset=".7" stopColor="#c98b74" /><stop offset="1" stopColor="#efc48c" /></linearGradient></defs>
      <rect width="400" height="300" fill="url(#relay-sky)" />
      <path d="M210 230 Q300 140 400 196 V300 H210 Z" fill="#6f5a66" />
      <path d="M90 250 Q200 158 310 252 V300 H90 Z" fill="#54465a" />
      <path d="M-20 300 Q50 190 180 300 Z" fill="#33303f" />
      <path d="M0 270 Q200 246 400 272 V300 H0 Z" fill="#272533" />
      {([[72, 233, 1], [204, 204, 0.76], [330, 171, 0.56]] as const).map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-15 0 L-3 -124 H3 L15 0 M-12 -28 L9 -58 L-7 -84 L4 -108 M12 -28 L-9 -58 L7 -84 L-4 -108 M-12 -28 H12 M-9 -58 H9 M-6 -84 H6" fill="none" stroke="#17151d" strokeWidth="3" />
          <circle cy="-128" r="5" fill="#ff6a4a" />
          <path d="M14 -140 q9 12 0 24 M23 -147 q16 19 0 38 M32 -154 q23 26 0 52" fill="none" stroke="#ffe3ad" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

function Farmhouse() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: a farmhouse burning in the night, far off in flat fields, seen from the road by a bus that isn’t stopping" className="ref__drawing">
      <defs><radialGradient id="fire-glow"><stop offset="0" stopColor="#ff9a3c" stopOpacity=".85" /><stop offset="1" stopColor="#ff9a3c" stopOpacity="0" /></radialGradient></defs>
      <rect width="400" height="300" fill="#141a28" />
      {[[40, 34], [96, 70], [150, 26], [214, 58], [300, 24], [352, 66], [380, 30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.2" fill="#dfe3ea" />)}
      <path d="M262 92 Q240 60 270 36 T262 0 H318 Q300 34 312 56 T296 96 Z" fill="#3a3540" opacity=".8" />
      <circle cx="276" cy="140" r="125" fill="url(#fire-glow)" />
      <path d="M0 172 Q200 162 400 172 V300 H0 Z" fill="#241f1d" />
      <path d="M226 172 q-6 -34 10 -50 q2 16 10 18 q-4 -36 18 -58 q0 26 14 36 q4 -14 12 -18 q-2 24 12 34 q6 -6 6 -14 q18 24 8 52 z" fill="#f0652a" />
      <path d="M240 172 q-2 -22 10 -32 q2 10 8 12 q0 -24 14 -36 q2 20 14 28 q2 -6 6 -8 q4 20 6 36 z" fill="#ffc552" />
      <path d="M232 172 V138 L268 112 L306 138 V172 Z" fill="none" stroke="#1a100c" strokeWidth="6" /><path d="M250 172 v-22 h13 v22 M278 162 v-12 h14 v12 z" fill="#ffe9a6" stroke="#1a100c" strokeWidth="4" />
      <path d="M0 226 H400 V300 H0 Z" fill="#35343a" /><path d="M10 272 h44 M94 272 h44 M178 272 h44 M262 272 h44 M346 272 h44" stroke="#e9e2cd" strokeWidth="4" />
      <path d="M34 186 q0 -9 9 -9 h128 q13 0 16 13 l5 24 v20 h-158 z" fill="#8d9aa6" /><path d="M34 206 h157" stroke="#a8392c" strokeWidth="5" />
      <path d="M44 184 h22 v15 h-22 z M74 184 h22 v15 h-22 z M104 184 h22 v15 h-22 z M134 184 h22 v15 h-22 z M164 184 h9 q6 0 8 7 l2 8 h-19 z" fill="#f7d98c" />
      <circle cx="68" cy="235" r="11" fill="#0d0d10" /><circle cx="160" cy="235" r="11" fill="#0d0d10" /><path d="M192 222 L300 212 V244 Z" fill="#ffeab0" opacity=".25" />
    </svg>
  );
}

function Breakfast() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: scrambled eggs, a fork and a cup of coffee on the red counter of a coffee shop" className="ref__drawing">
      <rect width="400" height="300" fill="#b43d2c" /><path d="M0 34 H400" stroke="#d8d5cc" strokeWidth="14" /><path d="M0 33 H400" stroke="#8d8b84" strokeWidth="2" />
      <ellipse cx="172" cy="182" rx="128" ry="88" fill="#7d271b" opacity=".6" /><ellipse cx="166" cy="172" rx="126" ry="86" fill="#f7f3e8" /><ellipse cx="166" cy="170" rx="92" ry="60" fill="#e9e3d3" />
      <path d="M96 172 q-6 -24 18 -24 q8 -20 28 -10 q16 -16 32 0 q24 -10 32 10 q24 0 20 22 q8 18 -16 24 q-10 18 -32 8 q-16 16 -32 2 q-24 10 -32 -10 q-20 -2 -18 -22 z" fill="#f4c33f" />
      <path d="M116 166 q12 -14 26 -2 M156 154 q14 -10 24 4 M190 178 q10 -14 22 -4 M140 188 q14 -10 26 2" fill="none" stroke="#d99a1f" strokeWidth="5" strokeLinecap="round" />
      <circle cx="164" cy="170" r="13" fill="#3a1d10" /><circle cx="164" cy="170" r="13" fill="none" stroke="#a96a1c" strokeWidth="3" strokeDasharray="5 4" />
      <path d="M22 96 V250 M12 96 v36 q0 10 10 10 q10 0 10 -10 v-36 M22 96 v36" fill="none" stroke="#dcd9cf" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="338" cy="126" rx="52" ry="40" fill="#f7f3e8" /><circle cx="338" cy="120" r="30" fill="#fff" /><circle cx="338" cy="120" r="24" fill="#3a2013" /><path d="M367 112 q20 6 8 22 q-6 6 -14 2" fill="none" stroke="#fff" strokeWidth="6" />
      <path d="M328 92 q-10 -14 0 -26 t0 -26 M346 90 q-10 -14 0 -26 t0 -26" fill="none" stroke="#fff" strokeWidth="3" opacity=".45" strokeLinecap="round" />
    </svg>
  );
}

function Limousine() {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Drawing: a long shining black limousine parked in front of small worn-out wooden houses" className="ref__drawing">
      <rect width="400" height="300" fill="#8fa0a6" /><path d="M0 196 H400 V300 H0 Z" fill="#6d665c" /><path d="M0 214 H400 V300 H0 Z" fill="#4b4843" />
      <path d="M0 34 Q200 52 400 30" fill="none" stroke="#2d2b2a" strokeWidth="1.5" /><path d="M196 24 V200 M182 38 H210" stroke="#3b2e26" strokeWidth="5" />
      {([[12, "#a08c74"], [136, "#8d8f7d"], [262, "#a27f6c"]] as const).map(([x, wall]) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 116 L60 76 L122 116 Z" fill="#574a42" /><path d="M8 116 H114 V200 H8 Z" fill={wall} />
          <path d="M8 130 H114 M8 144 H114 M8 158 H114 M8 172 H114 M8 186 H114" stroke="#000" strokeWidth="1" opacity=".2" />
          <path d="M22 134 h24 v28 h-24 z" fill="#39424a" /><path d="M20 134 l28 28 M48 134 l-28 28" stroke="#6f5b48" strokeWidth="4" /><path d="M68 132 h26 v68 h-26 z" fill="#453128" />
          <path d="M4 122 H118 M8 122 V200 M112 122 V200" stroke="#d3c6ae" strokeWidth="3" />
        </g>
      ))}
      <ellipse cx="200" cy="262" rx="182" ry="9" fill="#1c1b1a" opacity=".6" />
      <path d="M22 246 q-6 -26 16 -30 l52 -5 q16 -28 40 -28 h132 q20 0 34 27 l62 7 q16 3 15 29 z" fill="#121418" />
      <path d="M106 210 q12 -19 26 -19 h20 v19 z M160 191 h46 v19 h-46 z M214 191 h40 q14 0 24 19 h-64 z" fill="#5f7683" />
      <path d="M34 222 H362" stroke="#e8edf0" strokeWidth="2.5" /><path d="M42 216 Q200 206 350 217" fill="none" stroke="#fff" strokeWidth="1.5" opacity=".55" />
      <circle cx="84" cy="247" r="18" fill="#08090b" /><circle cx="84" cy="247" r="9" fill="#d9dde0" /><circle cx="318" cy="247" r="18" fill="#08090b" /><circle cx="318" cy="247" r="9" fill="#d9dde0" />
      <path d="M364 226 h10 v7 h-10 z" fill="#ffe9a8" /><path d="M300 176 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill="#fff" />
    </svg>
  );
}

const DRAWINGS = {
  "pawn-window": PawnWindow,
  "relay-towers": RelayTowers,
  farmhouse: Farmhouse,
  breakfast: Breakfast,
  limousine: Limousine,
  trails: Trails,
  fretless: Fretless,
  hexagram: Hexagram,
  motel: Motel,
  harmonica: Harmonica,
  "white-lines": WhiteLines,
  ...SOLO_DRAWINGS,
};

export type DrawingName = keyof typeof DRAWINGS;

export default function ReferenceDrawing({ name, still }: { name: DrawingName } & DrawingProps) {
  const Drawing: ComponentType<DrawingProps> = DRAWINGS[name];
  return <Drawing still={still} />;
}
