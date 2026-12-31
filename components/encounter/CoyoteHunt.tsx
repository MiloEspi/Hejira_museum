"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/i18n/hooks";
import { lyrics } from "@/lib/lyrics";

/** Places in the wheat where he can hide, in viewBox units */
const SPOTS = [
  { x: 120, y: 330 },
  { x: 285, y: 385 },
  { x: 420, y: 315 },
  { x: 560, y: 390 },
  { x: 690, y: 325 },
];

/** One piece of the road to Baljennie for every time you find him */
const ROAD = lyrics.coyote[5];
const FINDS = [ROAD.slice(2, 4), ROAD.slice(4, 5), ROAD.slice(5, 6), ROAD.slice(7, 9)];

/** How close (viewBox units) and how fast (units per ms) a mouse has to come to scare him */
const SCARE_DISTANCE = 120;
const SCARE_SPEED = 0.7;

type Phase = "hiding" | "found" | "choice" | "fight" | "gone";

/** Any spot but the one he is in */
const nextSpot = (from: number) => (from + 1 + Math.floor(Math.random() * (SPOTS.length - 1))) % SPOTS.length;

function Clump({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke="#c99a3d" strokeWidth="5" strokeLinecap="round">
      {Array.from({ length: 17 }, (_, i) => {
        const left = (i - 8) * 8;
        const top = -44 - ((i * 7) % 5) * 6;
        const lean = ((i % 3) - 1) * 9;
        return (
          <g key={i}>
            <path d={`M${left} 70 Q${left} 10 ${left + lean} ${top}`} />
            <path d={`M${left + lean} ${top} l${lean / 4} -13`} stroke="#e6bd62" strokeWidth="8" />
          </g>
        );
      })}
    </g>
  );
}

/** Coyote, facing front, with the ground at 0,0 */
function Coyote() {
  return (
    <g>
      <path d="M34 10 Q92 6 86 -42 Q70 -14 30 -18 Z" fill="#8a6a48" />
      <path d="M-34 40 Q-44 -30 0 -40 Q44 -30 34 40 Z" fill="#a27d55" />
      <path d="M-15 40 Q-22 -8 0 -22 Q22 -8 15 40 Z" fill="#e8d5b0" />
      <path d="M-34 -68 L-46 -128 L-10 -96 H10 L46 -128 L34 -68 L14 -36 L0 -24 L-14 -36 Z" fill="#a27d55" />
      <path d="M-37 -114 L-32 -86 L-19 -94 Z M37 -114 L32 -86 L19 -94 Z" fill="#5d3b2a" />
      <path d="M-30 -62 L-9 -52 L0 -26 L9 -52 L30 -62 L14 -36 L0 -24 L-14 -36 Z" fill="#e8d5b0" />
      <path d="M-7 -37 H7 L0 -28 Z" fill="#1c130c" />
      <g className="hunt__eyes">
        <path d="M-26 -74 Q-17 -84 -7 -68 Q-18 -64 -26 -74 Z M26 -74 Q17 -84 7 -68 Q18 -64 26 -74 Z" fill="#ffcf4a" />
        <circle cx="-16" cy="-73" r="3.4" fill="#1c130c" />
        <circle cx="16" cy="-73" r="3.4" fill="#1c130c" />
      </g>
    </g>
  );
}

/** Find the coyote in the wheat. He moves, hides and runs; at the end he has to choose. */
export default function CoyoteHunt() {
  const t = useT();
  const [phase, setPhase] = useState<Phase>("hiding");
  const [spot, setSpot] = useState(2);
  const [running, setRunning] = useState(false);
  const [found, setFound] = useState(0);
  const last = useRef<{ x: number; y: number; t: number } | null>(null);
  const settle = useRef<number | undefined>(undefined);

  /** He shows himself while he runs, then ducks into the next clump */
  function run() {
    setRunning(true);
    setSpot(nextSpot);
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => setRunning(false), 850);
  }

  useEffect(() => () => window.clearTimeout(settle.current), []);

  // Left alone, he changes places now and then
  useEffect(() => {
    if (phase !== "hiding" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(run, 4500);
    return () => window.clearInterval(timer);
  }, [phase, spot]);

  function scare(event: React.PointerEvent<SVGSVGElement>) {
    if (event.pointerType !== "mouse" || phase !== "hiding" || running) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 800;
    const y = ((event.clientY - box.top) / box.height) * 450;
    const before = last.current;
    last.current = { x, y, t: event.timeStamp };
    if (!before) return;
    const speed = Math.hypot(x - before.x, y - before.y) / Math.max(event.timeStamp - before.t, 1);
    const distance = Math.hypot(x - SPOTS[spot].x, y - (SPOTS[spot].y - 50));
    if (distance < SCARE_DISTANCE && speed > SCARE_SPEED) run();
  }

  function catchHim() {
    if (phase !== "hiding") return;
    window.clearTimeout(settle.current);
    setRunning(false);
    setFound((count) => count + 1);
    setPhase("found");
  }

  function letGo() {
    if (found === FINDS.length) {
      setPhase("choice");
      return;
    }
    setPhase("hiding");
    run();
  }

  function restart() {
    setFound(0);
    setPhase("hiding");
    run();
  }

  const open = phase === "choice" || phase === "fight";
  const place = phase === "gone" ? { x: 980, y: 380 } : open ? { x: 400, y: 400 } : SPOTS[spot];
  const up = phase !== "hiding" || running;
  const scale = phase === "fight" ? 1.7 : open ? 1.3 : 1;

  return (
    <div className="tour hunt">
      <div className="tour__intro">
        <h3 className="tour__heading">{t("Try to catch him")}</h3>
        <p>
          {t("He’s hiding in the wheat, on the road to Baljennie. Look for his eyes and tap them. With a mouse, come slowly: if you rush, he runs.")}
        </p>
      </div>

      <div className="hunt__field">
        <svg viewBox="0 0 800 450" onPointerMove={scare} onPointerLeave={() => { last.current = null; }}>
          <rect width="800" height="450" fill="#1b2440" />
          <circle cx="668" cy="82" r="38" fill="#f4e7c0" />
          <path d="M0 250 Q190 180 400 240 T800 220 V450 H0 Z" fill="#2c3150" />
          <path d="M0 280 Q260 240 520 285 T800 270 V450 H0 Z" fill="#6d5226" />
          <path className="hunt__hawk" d="M0 0 q16 -16 30 0 q14 -16 30 0 q-18 -6 -30 11 q-12 -17 -30 -11 Z" fill="#0d1122" />

          <g
            className="hunt__coyote"
            style={{ transform: `translate(${place.x}px, ${place.y}px)` }}
          >
            <g className="hunt__body" style={{ transform: `translateY(${up ? -18 : 46}px) scale(${scale})` }}>
              <Coyote />
            </g>
          </g>

          {!open && phase !== "gone" && SPOTS.map((s) => <Clump key={s.x} x={s.x} y={s.y} />)}
          <path d="M0 420 Q200 396 420 424 T800 410 V450 H0 Z" fill="#8a6527" />

          {phase === "hiding" && !running && (
            <g
              className="hunt__target"
              role="button"
              tabIndex={0}
              aria-label={t("Catch the coyote")}
              onClick={catchHim}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                catchHim();
              }}
            >
              <rect
                className="hunt__ring"
                x={place.x - 56} y={place.y - 90} width="112" height="120"
                fill="transparent" stroke="transparent" strokeWidth="3"
              />
            </g>
          )}
        </svg>
      </div>

      <div className="hunt__panel" aria-live="polite">
        {phase === "hiding" && <p>{t("Found {n} of {total}.", { n: found, total: FINDS.length })}</p>}

        {phase === "found" && (
          <>
            <p>{t("There he is. Found {n} of {total}.", { n: found, total: FINDS.length })}</p>
            <blockquote lang="en">{FINDS[found - 1].map((line) => <span key={line}>{line}<br /></span>)}</blockquote>
            <div className="hunt__choices">
              <button type="button" className="tour__next" onClick={letGo}>{t("You can’t keep him")} →</button>
            </div>
          </>
        )}

        {phase === "choice" && (
          <>
            <p>{t("No more wheat to hide in. In the song he has only two choices. You pick.")}</p>
            <div className="hunt__choices">
              <button type="button" className="tour__next" onClick={() => setPhase("fight")}>{t("Stand and fight")}</button>
              <button type="button" className="tour__next" onClick={() => setPhase("gone")}>{t("Take off")}</button>
            </div>
          </>
        )}

        {(phase === "fight" || phase === "gone") && (
          <>
            <p>
              {phase === "fight"
                ? t("He stands there and looks right at you. It can’t last: in the song, nobody stays.")
                : t("He’s gone. But then she admits it: she has been running away too.")}
            </p>
            {phase === "gone" && <blockquote lang="en">{lyrics.coyote[7][11]}</blockquote>}
            <div className="hunt__choices">
              <button type="button" className="tour__next" onClick={restart}>{t("Play again")}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
