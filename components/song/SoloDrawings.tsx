import type { ReactNode } from "react";
import PlayablePiano from "./PlayablePiano";

/** Drawings for the songs of the drive home, from "A Strange Boy" to "Refuge of the Roads". */

function Scene({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={`Drawing: ${label}`} className="ref__drawing">
      {children}
    </svg>
  );
}

const CROW =
  "M0 0 C10 -7 20 -9 30 -6 L42 -1 L31 2 C27 7 20 9 13 9 C6 34 -8 52 -30 62 C-26 54 -25 50 -26 46 C-32 52 -38 55 -46 56 C-40 49 -38 44 -38 39 C-45 43 -52 44 -59 43 C-46 33 -34 20 -26 8 L-62 14 L-52 6 L-66 4 L-52 -2 L-62 -8 L-28 -5 C-36 -20 -48 -34 -62 -46 C-54 -46 -47 -44 -40 -40 C-41 -46 -43 -51 -47 -57 C-39 -55 -32 -50 -27 -44 C-27 -49 -28 -53 -30 -60 C-12 -48 -2 -26 0 0 Z";

function Skateboard() {
  return (
    <Scene label="a yellow skateboard cuts between the legs of the people on a city sidewalk">
      <rect width="400" height="300" fill="#cfc6b4" />
      <path d="M0 0 H400 V92 H0 Z" fill="#8a9a96" />
      <path d="M22 0 h84 v78 h-84 z M134 0 h84 v78 h-84 z M246 0 h132 v78 h-132 z" fill="#a9c0c2" />
      <path d="M22 60 L70 0 M150 78 L206 0 M262 70 L320 0" stroke="#d9e6e4" strokeWidth="7" opacity=".6" />
      <path d="M0 92 H400" stroke="#6f7a75" strokeWidth="5" />
      <path d="M-20 300 L70 92 M118 300 L160 92 M262 300 L246 92 M420 300 L334 92 M0 170 H400 M0 244 H400" stroke="#b1a792" strokeWidth="2.5" />
      <g fill="#4c4f63"><path d="M30 0 h42 l-4 176 h-19 l-4 -120 l-12 122 h-20 z" /><path d="M326 0 h44 l12 182 h-20 l-14 -122 l-6 126 h-20 z" fill="#7b4a3d" /><path d="M224 0 h30 l-2 128 h-12 l-2 -84 l-4 84 h-12 z" fill="#5d6b4e" /></g>
      <path d="M12 178 h26 v8 h-34 z M48 176 h24 q8 2 8 9 h-32 z M320 186 h24 v9 h-32 z M362 182 h26 q8 3 8 9 h-34 z M222 128 h14 v6 h-18 z M240 128 h16 v6 h-16 z" fill="#241f1c" />
      <ellipse cx="190" cy="266" rx="112" ry="9" fill="#7f7667" opacity=".55" />
      <g transform="rotate(-9 190 236)">
        <path d="M76 214 q8 14 26 16 h172 q22 -2 32 -18 l5 5 q-8 25 -36 27 h-174 q-24 -1 -32 -25 z" fill="#f2c230" />
        <path d="M104 233 h168" stroke="#c9931a" strokeWidth="3" />
        <path d="M114 244 h26 v7 h-26 z M240 244 h26 v7 h-26 z" fill="#6c6f72" />
        {[118, 136, 244, 262].map((x) => <circle key={x} cx={x} cy="257" r="10" fill="#b83b2a" />)}
        {[118, 136, 244, 262].map((x) => <circle key={x} cx={x} cy="257" r="3.5" fill="#f3e4c4" />)}
        <path d="M116 230 q-2 -14 8 -16 h20 q16 6 24 16 z M216 230 q-2 -14 8 -16 h18 q18 6 26 16 z" fill="#2f5d7c" /><path d="M114 230 h56 M214 230 h56" stroke="#f5efe0" strokeWidth="5" />
        <path d="M122 214 L132 110 h28 l-10 104 z M224 214 L190 110 h28 l28 104 z" fill="#5a7fa1" />
      </g>
      <path d="M20 262 h46 M8 276 h70 M34 288 h40" stroke="#fff" strokeWidth="3" opacity=".7" strokeLinecap="round" />
    </Scene>
  );
}

function Tide() {
  return (
    <Scene label="the full moon over a beach: the wave comes in, and the dry sand keeps the ribs it left before">
      <defs><linearGradient id="tide-sky" x2="0" y2="1"><stop offset="0" stopColor="#182a42" /><stop offset="1" stopColor="#5c7f92" /></linearGradient></defs>
      <rect width="400" height="300" fill="url(#tide-sky)" />
      <circle cx="286" cy="56" r="46" fill="#f6ecd0" opacity=".16" /><circle cx="286" cy="56" r="30" fill="#f6ecd0" />
      <path d="M276 44 q8 -4 12 3 q-5 8 -12 5 z M292 60 q9 -3 11 5 q-7 6 -13 2 z" fill="#ddcfa6" />
      <path d="M0 122 H400 V214 H0 Z" fill="#2f5d74" />
      <path d="M252 130 h68 M262 140 h50 M246 151 h78 M268 162 h40 M256 174 h60" stroke="#f6ecd0" strokeWidth="3" opacity=".55" strokeLinecap="round" />
      <path d="M0 190 Q90 160 190 186 T400 178 V226 Q300 206 200 224 T0 222 Z" fill="#3f7c8c" />
      <path d="M0 214 Q100 202 200 220 T400 208 V300 H0 Z" fill="#d6b98c" />
      <path d="M0 212 Q26 224 50 213 T104 214 T156 220 T212 222 T266 216 T322 213 T400 206" fill="none" stroke="#f7f3e6" strokeWidth="7" strokeLinecap="round" />
      <path d="M-6 242 Q60 230 120 243 T250 243 T406 234 M-6 257 Q70 246 134 259 T270 258 T406 249 M-6 272 Q60 262 124 275 T262 273 T406 265 M-6 288 Q80 278 140 290 T280 289 T406 281" fill="none" stroke="#b08f61" strokeWidth="4.5" />
      <path d="M-6 246 Q60 234 120 247 T250 247 T406 238 M-6 261 Q70 250 134 263 T270 262 T406 253 M-6 276 Q60 266 124 279 T262 277 T406 269" fill="none" stroke="#ecd6ad" strokeWidth="2" />
    </Scene>
  );
}

function SnowRock() {
  return (
    <Scene label="a man and a woman sit on a rock in the snow, not touching, among pine trees">
      <rect width="400" height="300" fill="#b9c8d2" />
      <path d="M0 150 Q110 108 210 138 T400 120 V300 H0 Z" fill="#dbe5ea" />
      {([[28, 176, 1], [72, 160, 0.7], [122, 150, 0.55], [292, 146, 0.6], [334, 164, 0.82], [378, 182, 1.1]] as const).map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-5 0 h10 v18 h-10 z" fill="#3f322b" /><path d="M0 -128 L22 -82 H12 L32 -44 H16 L42 2 H-42 L-16 -44 H-32 L-12 -82 H-22 Z" fill="#3d5a52" />
          <path d="M0 -128 L22 -82 Q8 -92 0 -84 Q-10 -92 -22 -82 Z M-32 -44 L-12 -76 Q-8 -54 0 -56 Q12 -52 12 -76 L32 -44 Q14 -54 0 -44 Q-14 -54 -32 -44 Z" fill="#f4f8fa" />
        </g>
      ))}
      <path d="M0 214 Q200 190 400 218 V300 H0 Z" fill="#f2f6f8" />
      <path d="M96 258 Q92 214 134 206 Q196 192 262 204 Q306 212 306 256 Q200 274 96 258 Z" fill="#6a6f76" />
      <path d="M96 258 Q92 214 134 206 Q196 192 262 204 Q306 212 306 256 Q292 224 250 216 Q190 206 142 218 Q104 228 96 258 Z" fill="#f7fafb" />
      <g><path d="M136 208 q-6 -44 16 -48 q24 0 22 48 z" fill="#7a3b2f" /><circle cx="153" cy="148" r="13" fill="#e3b995" /><path d="M139 147 q-2 -18 14 -18 q17 0 15 26 q8 14 2 22 q-8 -8 -8 -24 q-10 0 -12 -8 q-6 8 -11 2 z" fill="#d8b45e" /><path d="M140 206 h34 l-2 32 h-10 l-2 -20 l-6 22 h-11 z" fill="#38434f" /></g>
      <g><path d="M228 208 q-8 -50 16 -54 q26 0 22 54 z" fill="#33414c" /><circle cx="246" cy="142" r="14" fill="#d9ab86" /><path d="M231 140 q0 -17 16 -17 q16 2 13 19 q-10 -9 -29 -2 z" fill="#3a2a20" /><path d="M230 206 h36 l4 34 h-11 l-8 -22 l-4 22 h-11 z" fill="#5a4a3b" /></g>
      {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={(i * 97) % 400} cy={(i * 61 + (i % 7) * 13) % 292} r={1.4 + (i % 3) * 0.8} fill="#fff" opacity=".9" />)}
    </Scene>
  );
}

function BankMirror() {
  return (
    <Scene label="a modern bank covered in mirrors, and in the mirrors the old chimneys, their white smoke and the moon">
      <rect width="400" height="300" fill="#232c3c" />
      <path d="M0 300 V130 h40 v-26 h34 V300 Z M334 300 V96 h30 v34 h36 V300 Z" fill="#151b27" />
      <path d="M12 150 h8 v11 h-8 z M12 184 h8 v11 h-8 z M52 126 h8 v11 h-8 z M372 152 h8 v11 h-8 z M348 214 h8 v11 h-8 z" fill="#e9b45e" />
      <rect x="74" y="0" width="260" height="300" fill="#7e97ad" />
      <circle cx="262" cy="72" r="27" fill="#f8efd3" />
      <path d="M74 210 h40 v-30 h54 v44 h30 v-58 h58 v40 h32 v-24 h46 V300 H74 Z" fill="#5d4a4c" />
      <path d="M126 180 v-28 h16 v28 z M212 166 v-34 h20 v34 z M302 182 v-24 h14 v24 z" fill="#8c4f42" /><path d="M122 150 h24 v6 h-24 z M208 130 h28 v6 h-28 z M298 156 h22 v6 h-22 z" fill="#3c2f33" />
      <path d="M134 150 q-6 -24 16 -28 q34 0 42 -26 q-32 -6 -52 14 q-22 14 -12 40 z M222 130 q-8 -26 18 -32 q34 0 48 -28 q-40 -4 -60 20 q-20 16 -14 40 z M309 156 q-4 -16 12 -20 q12 -2 13 -10 v-10 q-22 0 -28 18 q-6 10 -3 22 z" fill="#fbfbf6" />
      <path d="M100 236 h9 v13 h-9 z M130 200 h9 v13 h-9 z M180 244 h9 v13 h-9 z M222 192 h9 v13 h-9 z M238 230 h9 v13 h-9 z M306 206 h9 v13 h-9 z" fill="#f3c977" />
      <path d="M139 0 V300 M204 0 V300 M269 0 V300 M74 60 H334 M74 120 H334 M74 180 H334 M74 240 H334" stroke="#26344a" strokeWidth="4" />
      <path d="M74 60 L139 0 M204 180 L269 120 M269 300 L334 240 M139 120 L204 60" stroke="#fff" strokeWidth="9" opacity=".17" />
    </Scene>
  );
}

function DressWindow() {
  return (
    <Scene label="a shop window with one white lace wedding dress on a mannequin, and the reflection of a woman passing by">
      <rect width="400" height="300" fill="#5c3b33" />
      <rect x="36" y="14" width="328" height="34" rx="3" fill="#2d3d3a" /><text x="200" y="39" textAnchor="middle" fontSize="24" fontStyle="italic" fill="#f0dfb8" fontFamily="Georgia, serif">Bridal Gowns</text>
      <rect x="52" y="62" width="296" height="222" fill="#caa98e" stroke="#241815" strokeWidth="9" />
      <path d="M56 66 h54 q-4 110 -54 160 z M344 66 h-54 q4 110 54 160 z" fill="#a3514a" /><path d="M56 254 H344 V280 H56 Z" fill="#8a6650" />
      <path d="M197 88 h8 v14 h-8 z" fill="#e8d3ba" /><ellipse cx="201" cy="84" rx="9" ry="12" fill="#e8d3ba" />
      <path d="M184 106 q17 -12 34 0 l8 34 l-10 18 q36 60 46 104 q-62 16 -122 0 q10 -44 46 -104 l-10 -18 z" fill="#fdfbf4" />
      <path d="M186 158 h30 M176 186 q26 10 52 0 M164 214 q38 14 76 0 M150 240 q52 16 104 0" fill="none" stroke="#d8cdb8" strokeWidth="2.5" strokeDasharray="5 4" />
      <path d="M182 108 l-14 44 l9 3 l12 -28 z M220 108 l14 44 l-9 3 l-12 -28 z" fill="#f5f0e2" /><path d="M192 76 q-34 60 -40 180 q-8 -100 30 -178 q10 -20 38 0 q38 78 30 178 q-6 -120 -40 -180 z" fill="#fff" opacity=".55" />
      <path d="M96 284 V190 q0 -20 16 -22 q-12 -4 -11 -20 q2 -18 18 -17 q16 2 15 20 q-1 14 -12 17 q18 4 18 24 V284 Z" fill="#26313a" opacity=".42" /><path d="M99 152 q-2 -26 20 -24 q22 2 18 30 q3 16 -2 26 l-8 -26 q-14 2 -20 -8 z" fill="#e7cf92" opacity=".5" />
      <path d="M300 66 L344 66 L252 280 H216 Z" fill="#fff" opacity=".13" />
    </Scene>
  );
}

function FortuneTeller() {
  return (
    <Scene label="a fortune teller’s window at night: a neon hand, a curtain and one lit candle">
      <rect width="400" height="300" fill="#2a1d22" />
      <path d="M0 30 H400 M0 70 H60 M340 70 H400 M0 110 H60 M340 110 H400 M0 150 H60 M340 150 H400 M0 190 H60 M340 190 H400 M0 230 H60 M340 230 H400" stroke="#1c1317" strokeWidth="3" />
      <rect x="64" y="40" width="272" height="216" fill="#3d1f3f" stroke="#120c0f" strokeWidth="9" />
      <path d="M68 44 q42 90 0 200 z M332 44 q-42 90 0 200 z" fill="#8c2f3f" /><path d="M68 44 H332 V60 Q300 80 266 60 Q232 80 200 60 Q168 80 134 60 Q100 80 68 60 Z" fill="#a83c4b" />
      <path d="M170 206 q-22 -18 -28 -48 q-2 -9 6 -10 q6 0 9 9 l9 18 l-6 -58 q0 -9 7 -9 q7 0 8 9 l6 38 l0 -52 q0 -9 8 -9 q8 0 8 9 l1 52 l7 -44 q2 -9 9 -8 q7 1 6 10 l-6 48 l8 -28 q3 -8 9 -6 q7 2 5 11 q-4 40 -18 68 z" fill="none" stroke="#ff8fa8" strokeWidth="3.6" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 5px #ff4f74)" }} />
      <path d="M172 184 q16 -22 48 -20 M168 170 q18 -16 40 -14 M188 204 q-4 -26 12 -40" fill="none" stroke="#ffd489" strokeWidth="2.6" style={{ filter: "drop-shadow(0 0 4px #f59b2f)" }} />
      <text x="178" y="236" textAnchor="middle" fontSize="17" letterSpacing="2" fill="#8be0c8" fontFamily="Georgia, serif" style={{ filter: "drop-shadow(0 0 4px #37b793)" }}>READER · ADVISOR</text>
      <circle cx="292" cy="176" r="46" fill="#ffb24d" opacity=".18" /><rect x="284" y="190" width="16" height="50" fill="#f4e8cf" /><path d="M292 166 q10 12 0 23 q-10 -11 0 -23 z" fill="#ffd25e" />
      <path d="M0 262 H400 V300 H0 Z" fill="#17110f" /><path d="M292 160 q-9 -14 0 -28 t0 -26" fill="none" stroke="#d9c9d6" strokeWidth="2" opacity=".5" />
    </Scene>
  );
}

function PrairieTracks() {
  return (
    <Scene label="a girl on a swing beside the railroad tracks of a small prairie town, with grain elevators far away">
      <defs><linearGradient id="prairie-sky" x2="0" y2="1"><stop offset="0" stopColor="#6fa0bd" /><stop offset="1" stopColor="#f3dfb1" /></linearGradient></defs>
      <rect width="400" height="300" fill="url(#prairie-sky)" /><path d="M0 178 H400 V300 H0 Z" fill="#cfa652" />
      <path d="M40 70 q24 -18 46 -4 q22 -14 40 6 q-40 12 -86 -2 z M250 44 q26 -16 50 0 q24 -8 40 8 q-50 10 -90 -8 z" fill="#fff" opacity=".85" />
      <path d="M232 178 V126 l10 -14 h18 l10 14 V178 Z M276 178 V134 l9 -12 h16 l9 12 V178 Z M316 178 V140 l8 -10 h13 l8 10 V178 Z" fill="#a5493a" /><path d="M242 112 v-10 h18 v10 M285 122 v-8 h16 v8" fill="#7f372c" />
      <path d="M216 178 L212 178 L120 300 H330 Z" fill="#9b8768" />
      {[184, 192, 202, 214, 229, 247, 268, 292].map((y) => { const k = (y - 178) / 122; return <path key={y} d={`M${212 - 78 * k} ${y} H${218 + 92 * k}`} stroke="#5f4938" strokeWidth={1.5 + 7 * k} />; })}
      <path d="M213 178 L150 300 M216 178 L292 300" stroke="#e6e3da" strokeWidth="3.5" />
      <path d="M18 268 L52 84 L86 268 M106 84 L52 84 M72 268 L106 84 L140 268" fill="none" stroke="#54606a" strokeWidth="6" strokeLinecap="round" />
      <path d="M70 86 L36 196 M88 86 L58 206" stroke="#3d342c" strokeWidth="2" /><path d="M32 196 L62 208" stroke="#7b3b2c" strokeWidth="6" />
      <path d="M42 200 q-6 -30 12 -42 q14 4 10 48 z" fill="#f6f1e4" /><circle cx="60" cy="150" r="10" fill="#e8c09b" /><path d="M66 142 q-14 -10 -20 4 q-8 14 -22 16 q12 6 24 -2 q6 -10 18 -18 z" fill="#e6c25c" /><path d="M56 206 L82 222 L98 214 M50 204 L74 228 L90 224" fill="none" stroke="#e8c09b" strokeWidth="6" strokeLinecap="round" />
    </Scene>
  );
}

function SnakeBracelet() {
  return (
    <Scene label="a woman’s arm with a diamond snake wound around it, reaching for a red apple">
      <rect width="400" height="300" fill="#22392f" />
      <path d="M260 0 Q300 60 400 70 V0 Z" fill="#1a2c24" /><path d="M306 0 q-6 44 6 72" fill="none" stroke="#4d3a28" strokeWidth="8" />
      <path d="M322 26 q40 -14 58 14 q-36 16 -58 -14 z M300 40 q-44 -4 -54 26 q38 8 54 -26 z" fill="#4f7d4f" />
      <path d="M314 72 q36 -14 44 22 q2 38 -28 50 q-16 -6 -32 0 q-30 -14 -26 -50 q10 -34 42 -22 z" fill="#b92f28" /><path d="M286 92 q4 -14 16 -14" fill="none" stroke="#f4a48f" strokeWidth="6" strokeLinecap="round" />
      <path d="M-10 262 Q90 210 176 176 Q204 158 226 138 Q246 122 270 118 Q280 120 270 130 L250 142 Q272 140 284 148 Q288 156 276 156 Q268 170 252 178 Q222 200 190 216 Q100 262 -10 330 Z" fill="#e6b896" />
      <path d="M250 142 Q236 150 232 160 M268 156 q-14 0 -22 8" fill="none" stroke="#c48f6c" strokeWidth="3" />
      <path d="M40 232 Q56 250 62 292 M84 210 Q104 232 110 268 M128 190 Q148 212 152 246" fill="none" stroke="#dfe8ee" strokeWidth="13" strokeLinecap="round" /><path d="M62 292 Q78 240 84 210 M110 268 Q124 222 128 190" fill="none" stroke="#b9c7d1" strokeWidth="9" opacity=".45" />
      {[[42, 236], [52, 252], [59, 272], [87, 214], [98, 230], [106, 250], [131, 194], [142, 210], [149, 230]].map(([x, y]) => <path key={x} d={`M${x} ${y - 5} l5 5 l-5 5 l-5 -5 z`} fill="#fff" stroke="#7fa3b8" strokeWidth="1.2" />)}
      <path d="M152 246 q-2 -30 16 -44 q14 -4 14 8 q-10 6 -12 18 q-4 16 -18 18 z" fill="#dfe8ee" /><circle cx="172" cy="207" r="2.6" fill="#b92f28" />
      <path d="M150 214 l3 -10 l3 10 l10 3 l-10 3 l-3 10 l-3 -10 l-10 -3 z" fill="#fff" />
    </Scene>
  );
}

function CrowDive() {
  return (
    <Scene label="a black crow with torn feathers dives toward something shiny on the shore">
      <defs><linearGradient id="crow-sky" x2="0" y2="1"><stop offset="0" stopColor="#3f7fae" /><stop offset="1" stopColor="#bcd8df" /></linearGradient></defs>
      <rect width="400" height="300" fill="url(#crow-sky)" />
      <path d="M0 196 Q60 168 118 190 T260 180 T400 186 V240 H0 Z" fill="#4a6b62" /><path d="M0 214 H400 V250 H0 Z" fill="#6f9aa8" /><path d="M0 246 Q200 232 400 248 V300 H0 Z" fill="#a39783" />
      {[[36, 270, 13], [88, 284, 18], [150, 264, 11], [212, 288, 15], [352, 280, 17], [386, 262, 10]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.55} fill="#857a69" />)}
      <path d="M18 196 v-70 l-12 70 M40 194 v-90 l16 90 M372 186 v-92 l-16 92 M390 188 v-66 l12 66" stroke="#2c4a42" strokeWidth="9" strokeLinejoin="round" fill="#2c4a42" />
      <g transform="translate(206 128) rotate(52) scale(1.35)"><path d={CROW} fill="#14151a" /><path d="M-4 8 C-10 26 -22 40 -34 48 M-2 -6 C-10 -22 -24 -36 -36 -42" fill="none" stroke="#3d4252" strokeWidth="2.4" /><circle cx="20" cy="-2" r="2.4" fill="#e9b949" /></g>
      <path d="M118 22 L146 66 M96 48 L124 88" stroke="#fff" strokeWidth="3" opacity=".6" strokeLinecap="round" />
      <path d="M284 236 l6 18 l18 6 l-18 6 l-6 18 l-6 -18 l-18 -6 l18 -6 z" fill="#fff6cf" /><circle cx="284" cy="260" r="6" fill="#f4c64a" />
    </Scene>
  );
}

function Commute() {
  const strips = [["#9fc0cb", "#3f6f86"], ["#e3c48b", "#8a7a63"], ["#a9cfe0", "#5f96ad"], ["#d8a48a", "#4f4a50"], ["#c5c1cf", "#5e5a52"]];
  return (
    <Scene label="five ways to leave, one under the other: a ferry, a car, a plane with floats, a yellow taxi and a train">
      {strips.map(([sky, ground], i) => (
        <g key={sky} transform={`translate(0 ${i * 60})`}><rect width="400" height="60" fill={sky} /><rect y="42" width="400" height="18" fill={ground} /></g>
      ))}
      <g><path d="M96 44 h150 l-14 12 h-124 z" fill="#f7f4ea" /><path d="M116 28 h104 v16 h-104 z M136 14 h52 v14 h-52 z" fill="#fff" /><path d="M160 4 h14 v10 h-14 z" fill="#2f5d7c" /><path d="M122 33 h92 M142 20 h40" stroke="#2f5d7c" strokeWidth="4" strokeDasharray="7 4" /></g>
      <g transform="translate(20 60)"><path d="M190 46 q-2 -12 12 -14 l14 -13 h32 l14 13 q18 2 17 14 z" fill="#f4f1e8" /><path d="M219 31 l8 -8 h8 v8 z M239 23 h8 l9 8 h-17 z" fill="#54707e" /><circle cx="207" cy="47" r="6.5" fill="#1d1a19" /><circle cx="262" cy="47" r="6.5" fill="#1d1a19" /><path d="M10 52 h30 M66 52 h30 M122 52 h30 M300 52 h30" stroke="#f3e8cf" strokeWidth="2.5" /></g>
      <g transform="translate(-20 120)"><path d="M132 24 l-14 -16 h12 l14 13 h76 q18 2 22 10 q-4 7 -20 7 h-66 q-18 -2 -24 -14 z" fill="#e7b43c" /><path d="M162 12 h70 v5 h-70 z" fill="#a8392c" /><path d="M176 17 l8 8 M220 17 l-6 8 M172 38 v8 M214 38 v8" stroke="#40373a" strokeWidth="2.5" /><path d="M148 46 h92 q-4 7 -14 7 h-66 q-10 0 -12 -7 z" fill="#f6f2e6" /><path d="M200 24 h22 l6 6 h-28 z" fill="#54707e" /></g>
      <g transform="translate(-60 180)"><path d="M190 46 q-2 -13 14 -14 l14 -14 h36 l14 14 q20 1 18 14 z" fill="#f0b92e" /><path d="M221 31 l9 -9 h8 v9 z M243 22 h9 l9 9 h-18 z" fill="#3f4d57" /><path d="M228 11 h20 v7 h-20 z" fill="#fff" /><path d="M196 38 h88" stroke="#1d1a19" strokeWidth="4" strokeDasharray="5 5" /><circle cx="208" cy="47" r="6.5" fill="#1d1a19" /><circle cx="266" cy="47" r="6.5" fill="#1d1a19" /></g>
      <g transform="translate(0 240)"><path d="M-10 14 h98 v32 h-98 z M96 14 h98 v32 h-98 z M202 14 h96 q34 6 40 32 h-136 z" fill="#8f3a30" /><path d="M0 22 h80 M106 22 h80 M212 22 h70" stroke="#f3dfb1" strokeWidth="9" strokeDasharray="13 6" /><path d="M300 20 q18 4 24 13 h-24 z" fill="#54707e" /><path d="M0 50 H400" stroke="#ddd8cc" strokeWidth="2.5" /></g>
      <path d="M0 60 H400 M0 120 H400 M0 180 H400 M0 240 H400" stroke="#f5f0e8" strokeWidth="4" />
    </Scene>
  );
}

function BathroomMirror() {
  return (
    <Scene label="a tired face in a bathroom mirror, and in the window beside it a crow taking off at dawn">
      <rect width="400" height="300" fill="#7f9592" />
      <path d="M0 200 H400 M0 232 H400 M0 264 H400 M50 200 V300 M100 200 V300 M150 200 V300 M200 200 V300 M250 200 V300 M300 200 V300 M350 200 V300" stroke="#99aca8" strokeWidth="2" />
      <rect x="42" y="42" width="140" height="176" rx="4" fill="#c9d6d2" stroke="#e9e4d6" strokeWidth="8" /><path d="M62 26 h100" stroke="#fff8dc" strokeWidth="11" strokeLinecap="round" /><path d="M62 26 L30 200 H194 L162 26 Z" fill="#fff8dc" opacity=".13" />
      <path d="M66 214 q2 -34 34 -40 v-16 h26 v16 q32 6 34 40 z" fill="#3b3335" /><path d="M100 176 v-18 h26 v18 q-13 10 -26 0 z" fill="#d7b093" /><path d="M86 118 q0 -36 27 -36 q27 0 27 36 q0 40 -27 48 q-27 -8 -27 -48 z" fill="#e2bd9f" />
      <path d="M80 164 q-6 -92 33 -92 q39 0 33 92 q-9 -8 -8 -46 q-4 -22 -25 -22 q-22 0 -25 22 q2 38 -8 46 z" fill="#d9bd72" />
      <path d="M94 118 q7 -5 14 0 M118 118 q7 -5 14 0" fill="none" stroke="#4a3228" strokeWidth="3" /><path d="M94 125 q7 6 14 1 M118 126 q7 5 14 -1" fill="none" stroke="#a27a72" strokeWidth="3.4" /><path d="M113 120 l-3 18 h6 M104 149 q9 -4 18 0" fill="none" stroke="#a9745f" strokeWidth="2.6" />
      <path d="M52 218 h120 v14 q-60 16 -120 0 z" fill="#f4f1e6" />
      <rect x="234" y="42" width="132" height="146" fill="#7fb0d0" stroke="#e9e4d6" strokeWidth="9" /><path d="M238 150 Q300 128 362 150 V184 H238 Z" fill="#f2c79a" /><path d="M238 168 Q300 152 362 170 V184 H238 Z" fill="#4c5f58" />
      <g transform="translate(308 100) rotate(-28) scale(.8)"><path d={CROW} fill="#14151a" /></g><path d="M300 46 V184 M238 116 H362" stroke="#e9e4d6" strokeWidth="5" />
    </Scene>
  );
}

function BlueRoom() {
  return (
    <Scene label="a small blue motel room at night: a bed with a blue cover, a telephone, a lamp and road maps">
      <rect width="400" height="300" fill="#35597d" /><path d="M0 214 H400 V300 H0 Z" fill="#23364f" />
      <path d="M20 0 V214 M70 0 V214 M120 0 V214 M170 0 V214 M220 0 V214 M270 0 V214 M320 0 V214 M370 0 V214" stroke="#3f688f" strokeWidth="3" />
      <rect x="262" y="26" width="112" height="116" fill="#101a2b" stroke="#c9d3d8" strokeWidth="7" /><path d="M318 138 q-6 -40 4 -66 M322 74 q-26 -14 -40 6 M322 74 q-12 -28 -34 -24 M322 74 q8 -28 32 -22 M322 74 q28 -10 38 12" fill="none" stroke="#5a8794" strokeWidth="5" strokeLinecap="round" /><path d="M276 40 l-6 20 M300 34 l-6 20 M340 36 l-6 20 M362 60 l-6 20 M290 92 l-6 20 M350 104 l-6 20" stroke="#9cc3d6" strokeWidth="2" /><path d="M262 26 h24 q-4 60 -24 116 z M374 26 h-20 q2 60 20 116 z" fill="#5b86b0" />
      <path d="M26 138 h196 v22 h-196 z" fill="#6b4a35" /><path d="M22 176 h208 q10 2 14 14 l24 66 v18 H4 v-18 l10 -66 q2 -12 8 -14 z" fill="#4a7fb8" /><path d="M4 256 H268 V276 H4 Z" fill="#38649a" />
      <path d="M40 158 q34 -12 62 0 v24 h-66 z M132 158 q34 -12 62 0 l4 24 h-66 z" fill="#e8eef2" /><path d="M20 200 q110 14 228 0 M14 226 q120 14 244 0 M90 186 l-20 70 M172 186 l14 70" fill="none" stroke="#6b9bd0" strokeWidth="2.5" />
      <path d="M94 208 l44 -8 l10 26 l-48 8 z" fill="#f2e6c4" /><path d="M98 222 q18 -16 26 -4 t20 -4 M112 206 l10 24" fill="none" stroke="#c0483a" strokeWidth="2.2" />
      <path d="M288 214 h74 v58 h-74 z" fill="#7a553c" /><path d="M280 206 h90 v10 h-90 z" fill="#946a4c" /><path d="M334 206 v-26 h6 v26 z" fill="#c8a25a" /><path d="M318 182 l8 -30 h22 l8 30 z" fill="#ffe2a0" /><circle cx="337" cy="172" r="56" fill="#ffdf96" opacity=".14" />
      <path d="M286 206 q0 -14 12 -16 h10 q12 2 12 16 z" fill="#17181d" /><path d="M282 192 q0 -9 9 -9 h24 q9 0 9 9 l-9 2 q0 -5 -4 -5 h-16 q-4 0 -4 5 z" fill="#17181d" /><circle cx="303" cy="199" r="5" fill="#d8d5cc" />
    </Scene>
  );
}

function PalmRain() {
  return (
    <Scene label="palm trees shining black in the rain, under the porch light of a motel by the sea">
      <rect width="400" height="300" fill="#152031" /><path d="M0 214 H400 V300 H0 Z" fill="#1d2c3d" /><path d="M0 206 H400" stroke="#5d7a90" strokeWidth="3" opacity=".6" />
      <path d="M238 118 H400 V262 H238 Z" fill="#3d5f7c" /><path d="M222 118 L246 92 H400 V118 Z" fill="#22303f" /><path d="M266 150 h38 v112 h-38 z" fill="#d9e2e4" /><path d="M326 148 h54 v44 h-54 z" fill="#ffd98a" /><path d="M353 148 v44" stroke="#2a3a48" strokeWidth="4" />
      <circle cx="250" cy="136" r="66" fill="#ffd98a" opacity=".2" /><path d="M242 128 h15 l4 14 h-23 z" fill="#ffe9b0" /><path d="M238 262 H400 V270 H238 Z" fill="#6d5a48" />
      {([[78, 262, 1.15], [186, 256, 0.86]] as const).map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`} fill="none" strokeLinecap="round">
          <path d="M0 0 Q-14 -80 8 -158" stroke="#070a0f" strokeWidth="13" /><path d="M5 -8 Q-8 -80 13 -152" stroke="#a9c9da" strokeWidth="2.6" />
          <path d="M8 -160 Q-30 -196 -68 -152 M8 -160 Q-40 -166 -60 -112 M8 -160 Q-10 -140 -22 -92 M8 -160 Q40 -204 80 -164 M8 -160 Q52 -168 72 -116 M8 -160 Q24 -140 34 -94 M8 -160 Q6 -196 -20 -206" stroke="#070a0f" strokeWidth="11" />
          <path d="M8 -164 Q-30 -200 -66 -158 M8 -164 Q40 -208 78 -170 M10 -160 Q52 -170 70 -122 M4 -160 Q-38 -168 -56 -118" stroke="#cfe6f0" strokeWidth="2.4" />
        </g>
      ))}
      {Array.from({ length: 54 }, (_, i) => { const x = (i * 83) % 410, y = (i * 47 + (i % 5) * 19) % 280; return <path key={i} d={`M${x} ${y} l-6 21`} stroke="#b9d5e2" strokeWidth="1.5" opacity=".55" />; })}
      <path d="M150 284 q60 -10 120 0 M30 290 q40 -8 90 0" fill="none" stroke="#ffd98a" strokeWidth="3" opacity=".4" />
    </Scene>
  );
}

function PeaceTalk() {
  return (
    <Scene label="a small round café table with two coffees, an American flag and a Soviet flag, a road map on one side and drumsticks on the other">
      <rect width="400" height="300" fill="#6a4035" /><path d="M0 0 H400 V96 H0 Z" fill="#e6d3ab" /><path d="M0 92 H400" stroke="#4a2b22" strokeWidth="7" />
      <path d="M52 20 h72 v52 h-72 z M276 20 h72 v52 h-72 z" fill="#8fb1ba" stroke="#4a2b22" strokeWidth="5" />
      <path d="M30 300 q-4 -128 44 -132 q20 2 22 40 v92 z M370 300 q4 -128 -44 -132 q-20 2 -22 40 v92 z" fill="none" stroke="#2a1813" strokeWidth="8" />
      <ellipse cx="200" cy="206" rx="152" ry="66" fill="#3a221b" opacity=".5" /><ellipse cx="200" cy="196" rx="150" ry="64" fill="#f3ecdc" /><ellipse cx="200" cy="196" rx="138" ry="56" fill="none" stroke="#b3483a" strokeWidth="3" />
      <path d="M182 178 V72 M218 178 V72" stroke="#c9a14a" strokeWidth="4" /><ellipse cx="200" cy="179" rx="34" ry="9" fill="#c9a14a" />
      <path d="M182 74 q-24 -9 -44 0 t-34 0 v44 q14 8 34 0 t44 0 z" fill="#f7f3e8" /><path d="M182 80 q-24 -9 -44 0 t-34 0 M182 92 q-24 -9 -44 0 t-34 0 M182 104 q-24 -9 -44 0 t-34 0 M182 115 q-24 -9 -44 0 t-34 0" fill="none" stroke="#b8322c" strokeWidth="6" /><path d="M182 74 q-14 -5 -30 -3 v24 q16 -2 30 3 z" fill="#2c4a7c" /><path d="M176 80 h.1 M166 78 h.1 M158 79 h.1 M172 88 h.1 M162 87 h.1" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M218 74 q24 -9 44 0 t34 0 v44 q-14 8 -34 0 t-44 0 z" fill="#b8322c" /><path d="M240 82 q10 2 8 11 q-3 8 -12 6 M234 100 L246 88 M230 93 l6 -6 l4 4 l-6 6 z" fill="none" stroke="#f0c24b" strokeWidth="2.6" />
      <path d="M78 190 l44 -14 l26 14 l-42 18 z" fill="#dfe6cf" /><path d="M86 192 q18 -10 28 0 t24 -2 M108 182 l14 18" fill="none" stroke="#b3483a" strokeWidth="2.4" />
      <path d="M262 212 L330 174 M276 218 L336 186" stroke="#c08a4c" strokeWidth="5" strokeLinecap="round" /><circle cx="262" cy="212" r="4.5" fill="#c08a4c" /><circle cx="276" cy="218" r="4.5" fill="#c08a4c" />
      <ellipse cx="164" cy="226" rx="24" ry="11" fill="#fff" stroke="#c9bfa9" strokeWidth="2" /><ellipse cx="164" cy="221" rx="13" ry="6.5" fill="#3a2013" /><ellipse cx="236" cy="226" rx="24" ry="11" fill="#fff" stroke="#c9bfa9" strokeWidth="2" /><ellipse cx="236" cy="221" rx="13" ry="6.5" fill="#3a2013" />
    </Scene>
  );
}

function StationCalendar() {
  return (
    <Scene label="the wall of a gas station: a calendar for the month of June with a photograph of the Earth, above a small sink">
      <rect width="400" height="300" fill="#b9b5a0" /><path d="M0 180 H400 V300 H0 Z" fill="#7d9490" /><path d="M0 180 H400" stroke="#50625f" strokeWidth="6" />
      <path d="M0 218 H400 M0 256 H400 M40 180 V300 M100 180 V300 M160 180 V300 M220 180 V300 M280 180 V300 M340 180 V300" stroke="#8fa5a0" strokeWidth="2" />
      <g transform="rotate(-1.5 200 90)"><rect x="146" y="8" width="116" height="164" fill="#f8f3e2" /><rect x="152" y="14" width="104" height="92" fill="#07090f" /><circle cx="204" cy="60" r="36" fill="#2f6ea3" />
        <path d="M184 34 q22 -10 34 6 q-6 14 -20 12 q-14 2 -14 -18 z M196 58 q18 -4 22 12 q-4 18 -14 18 q-10 -12 -8 -30 z" fill="#b98a55" /><path d="M170 54 q16 -9 30 0 q14 9 34 -2 M174 80 q20 -10 32 2 q12 8 26 -4 M190 92 q14 -5 28 0 M178 38 q10 -6 20 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".92" />
        <text x="204" y="123" textAnchor="middle" fontSize="15" letterSpacing="4" fill="#a8392c" fontFamily="Georgia, serif">JUNE</text>
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={157 + ((i + 2) % 7) * 14} y={130 + Math.floor((i + 2) / 7) * 8} width="9" height="4.4" fill="#5b5548" opacity=".75" />)}
        <circle cx="204" cy="8" r="3.4" fill="#5b5548" /></g>
      <path d="M128 206 h146 q2 48 -46 54 h-54 q-48 -6 -46 -54 z" fill="#f4f1e8" stroke="#cfc9b6" strokeWidth="3" /><path d="M142 212 h118 q0 30 -38 34 h-44 q-36 -4 -36 -34 z" fill="#d5d3c6" /><path d="M200 206 v-16 q0 -8 9 -8 h12 v12" fill="none" stroke="#8d9093" strokeWidth="7" /><circle cx="180" cy="200" r="7" fill="#6b9bb5" /><path d="M221 198 q4 7 0 11 q-4 -4 0 -11 z" fill="#6fb0cf" />
      <path d="M312 214 h64 q8 0 8 8 v62 h-80 v-62 q0 -8 8 -8 z" fill="#8a4a35" /><path d="M330 214 q0 -14 14 -14 q14 0 14 14" fill="none" stroke="#5c2f21" strokeWidth="6" /><path d="M304 240 h80" stroke="#5c2f21" strokeWidth="5" /><path d="M22 28 h54 v150 h-54 z" fill="#5c6f6d" /><circle cx="68" cy="106" r="4" fill="#d9c98f" />
    </Scene>
  );
}

function SandRoad() {
  return (
    <Scene label="a road of white sand through a pine forest, a woman running, and the white tail of a deer ahead of her">
      <rect width="400" height="300" fill="#a9c79c" /><path d="M0 0 H400 V96 H0 Z" fill="#dfe7bf" />
      <path d="M0 150 Q100 112 190 130 T400 126 V300 H0 Z" fill="#4f7450" /><path d="M192 128 Q214 170 150 210 T86 300 H300 Q286 246 250 214 T214 128 Z" fill="#f6efdc" />
      {[[14, 20], [52, 13], [92, 9], [132, 6], [262, 6], [298, 9], [342, 14], [386, 21]].map(([x, w]) => <path key={x} d={`M${x - w / 2} 0 h${w} l${w / 6} ${136 + w * 5} h${-w * 1.33} z`} fill="#5b4636" />)}
      <path d="M0 0 H140 Q96 42 40 34 T0 58 Z M400 0 H250 Q300 46 352 34 T400 62 Z" fill="#35563c" />
      {[[30, 266], [68, 238], [330, 246], [372, 276], [300, 206]].map(([x, y]) => <path key={x} d={`M${x} ${y} q-6 -26 -30 -30 M${x} ${y} q-2 -32 -12 -42 M${x} ${y} q2 -32 14 -42 M${x} ${y} q8 -26 32 -28`} fill="none" stroke="#2c5236" strokeWidth="5" strokeLinecap="round" />)}
      <g transform="translate(214 150)"><path d="M-9 14 l-3 26 h5 l5 -22 z M13 14 l5 26 h-5 l-6 -22 z" fill="#6f4c30" /><path d="M-13 2 q0 -16 17 -16 q17 2 16 18 q-2 14 -16 14 q-16 -2 -17 -16 z" fill="#9a6d47" /><path d="M9 -10 q8 -10 9 -26 l9 1 q2 18 -8 32 z" fill="#9a6d47" /><path d="M15 -46 q8 -8 15 0 q3 8 -4 14 q-10 2 -11 -14 z" fill="#9a6d47" /><path d="M15 -45 l-9 -8 l11 0 z M29 -46 l8 -9 l-11 1 z" fill="#7d5636" /><path d="M-2 6 q-14 -16 -3 -33 q12 14 9 32 z" fill="#fff" /></g>
      <g transform="translate(176 236)"><circle cy="-46" r="9" fill="#e2bd9f" /><path d="M6 -52 q-14 -8 -16 8 q-10 10 -20 8 q16 8 26 -4 z" fill="#e0c063" /><path d="M-10 -36 h18 l2 30 h-20 z" fill="#b3483a" /><path d="M-6 -6 L-20 14 L-34 10 M4 -6 L14 10 L10 32" fill="none" stroke="#3f5a75" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><path d="M-8 -30 L-22 -20 L-14 -8 M8 -30 L20 -20 L28 -30" fill="none" stroke="#e2bd9f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>
    </Scene>
  );
}

function HouseRules() {
  return (
    <Scene label="a guest book, a key and the printed rules of an old New England inn, with quiet hours from ten o’clock">
      <rect width="400" height="300" fill="#5a3c2b" /><path d="M0 74 Q200 62 400 78 M0 160 Q180 172 400 158 M0 240 Q220 228 400 244" fill="none" stroke="#6b4a36" strokeWidth="4" />
      <g transform="rotate(-4 170 150)"><rect x="60" y="34" width="206" height="232" fill="#2b1a12" opacity=".45" transform="translate(6 7)" /><rect x="60" y="34" width="206" height="232" fill="#f5ecd4" /><rect x="70" y="44" width="186" height="212" fill="none" stroke="#7a5b3a" strokeWidth="2" />
        <text x="163" y="78" textAnchor="middle" fontSize="21" fill="#3a2417" fontFamily="Georgia, serif">HOUSE RULES</text><path d="M108 90 h110" stroke="#7a5b3a" strokeWidth="2" />
        <g fontSize="14.5" fill="#3a2417" fontFamily="Georgia, serif"><text x="84" y="118">Quiet after ten.</text><text x="84" y="146">No food in the rooms.</text><text x="84" y="174">No visitors upstairs.</text><text x="84" y="202">Breakfast at seven sharp.</text></g><path d="M112 228 q50 -12 100 0" fill="none" stroke="#7a5b3a" strokeWidth="2.5" /></g>
      <g transform="translate(322 78) rotate(24)"><circle r="21" fill="none" stroke="#c9a14a" strokeWidth="9" /><path d="M0 21 V104 M0 80 h17 M0 98 h22" stroke="#c9a14a" strokeWidth="9" /></g><path d="M314 44 q-20 -26 8 -36" fill="none" stroke="#a83c33" strokeWidth="4" />
      <ellipse cx="330" cy="246" rx="44" ry="30" fill="#e9dfc6" /><ellipse cx="330" cy="243" rx="32" ry="20" fill="#d8ccb0" /><path d="M322 234 h16 v-46 h-16 z" fill="#fbf6e6" /><path d="M330 158 q12 16 0 28 q-12 -12 0 -28 z" fill="#ffd25e" /><circle cx="330" cy="172" r="38" fill="#ffd25e" opacity=".16" />
    </Scene>
  );
}

export const SOLO_DRAWINGS = {
  skateboard: Skateboard,
  "cellar-piano": PlayablePiano,
  "house-rules": HouseRules,
  tide: Tide,
  "snow-rock": SnowRock,
  "bank-mirror": BankMirror,
  "dress-window": DressWindow,
  "fortune-teller": FortuneTeller,
  "prairie-tracks": PrairieTracks,
  "snake-bracelet": SnakeBracelet,
  "crow-dive": CrowDive,
  commute: Commute,
  "bathroom-mirror": BathroomMirror,
  "blue-room": BlueRoom,
  "palm-rain": PalmRain,
  "peace-talk": PeaceTalk,
  "station-calendar": StationCalendar,
  "sand-road": SandRoad,
};
