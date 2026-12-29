"use client";

import { useState } from "react";

const TIMES = [
  {
    label: "What they wanted",
    sharon: { scene: "stage", text: "To be a singer. She had the voice for it." },
    joni: { scene: "farm", text: "To marry a farmer. She went to every wedding in town, to practise." },
  },
  {
    label: "What happened",
    sharon: { scene: "farm", text: "A husband, a family and a farm." },
    joni: { scene: "stage", text: "Gold records, a snake made of diamonds, and a hotel window in New York." },
  },
  {
    label: "What they kept",
    sharon: { scene: "farm-song", text: "She sings, for her friends and her family." },
    joni: { scene: "stage-land", text: "She looks at the land and the sky, and drives straight into them." },
  },
] as const;

type SceneName = (typeof TIMES)[number]["sharon" | "joni"]["scene"];

function Farm() {
  return (
    <>
      <rect width="400" height="230" fill="#e9c98f" />
      <circle cx="306" cy="74" r="27" fill="#f8efd8" />
      <path d="M0 146 H400 V230 H0 Z" fill="#b8893f" />
      <path d="M0 230 L170 146 M80 230 L188 146 M170 230 L204 146 M270 230 L222 146 M370 230 L242 146 M400 196 L262 146" stroke="#8f6428" strokeWidth="4" />
      <path d="M70 146 V98 L102 72 L134 98 V146 Z" fill="#a03b2a" /><path d="M64 102 L102 68 L140 102" fill="none" stroke="#5a2018" strokeWidth="6" /><path d="M92 146 V114 H112 V146 Z" fill="#f3e2c0" />
      <path d="M156 146 V90 Q167 76 178 90 V146 Z" fill="#d7cdb8" />
    </>
  );
}

function Stage() {
  return (
    <>
      <rect width="400" height="230" fill="#241d33" />
      <path d="M200 0 L96 230 H304 Z" fill="#f4d796" opacity=".28" />
      <ellipse cx="200" cy="198" rx="96" ry="15" fill="#f4d796" opacity=".5" />
      <path d="M200 104 V196 M182 200 H218" stroke="#e8e2d0" strokeWidth="5" /><rect x="192" y="82" width="16" height="28" rx="8" fill="#e8e2d0" />
      <path d="M0 0 H56 Q36 110 60 230 H0 Z M400 0 H344 Q364 110 340 230 H400 Z" fill="#8c2f35" /><path d="M20 0 Q12 110 26 230 M380 0 Q388 110 374 230" stroke="#6a2028" strokeWidth="5" fill="none" />
    </>
  );
}

function Scene({ name }: { name: SceneName }) {
  return (
    <svg viewBox="0 0 400 230" aria-hidden="true" className="lives__scene">
      {name.startsWith("farm") ? <Farm /> : <Stage />}
      {name === "farm-song" && (
        <g fill="#3a2214">
          <ellipse cx="196" cy="66" rx="9" ry="7" /><path d="M202 66 V28 L226 22 V32 L206 37 V66 Z" />
          <ellipse cx="252" cy="106" rx="9" ry="7" /><path d="M258 106 V68 h4 V106 Z" />
          <ellipse cx="158" cy="42" rx="8" ry="6" /><path d="M163 42 V10 h4 V42 Z" />
        </g>
      )}
      {name === "stage-land" && (
        <g>
          <path d="M112 34 H288 V160 H112 Z" fill="#9fc0cf" /><path d="M112 118 Q160 104 210 116 T288 110 V160 H112 Z" fill="#7f9a4e" /><path d="M192 160 L204 113 L216 160 Z" fill="#e6d9b4" />
          <circle cx="252" cy="62" r="13" fill="#f8efd8" /><path d="M112 34 H288 V160 H112 Z" fill="none" stroke="#e8e2d0" strokeWidth="6" />
        </g>
      )}
    </svg>
  );
}

/** The two girls of the song, and how their plans changed places. */
export default function TwoLives() {
  const [index, setIndex] = useState(0);
  const time = TIMES[index];

  return (
    <div className="piece piece--sharon">
      <div className="piece__intro">
        <h3 className="piece__heading">Two girls, two plans</h3>
        <p>They grew up in the same small town, and each of them got what the other one had asked for.</p>
      </div>

      <div className="piece__choices" role="group" aria-label="Moments in their lives">
        {TIMES.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{label}</button>
        ))}
      </div>

      <div className="lives" aria-live="polite">
        {([["Sharon", time.sharon], ["Joni", time.joni]] as const).map(([name, life]) => (
          <div key={name} className="lives__card">
            <Scene name={life.scene} />
            <h4>{name}</h4>
            <p>{life.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
