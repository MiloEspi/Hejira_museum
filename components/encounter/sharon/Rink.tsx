"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useT } from "@/components/i18n/hooks";
import { lyrics } from "@/lib/lyrics";
import { playSong, useRadio } from "@/lib/radio";
import type { Moment } from "../song/Strip";
import { SKATERS, SONG, STARTS } from "./places";

const LINES = lyrics["song-for-sharon"].flat();
/** One skater every so many milliseconds, without the song */
const PACE = 320;

interface Props {
  rink: Moment;
  /** The first line it tells */
  first: number;
  sung: number;
  until: number;
}

/** The twenty-nine skaters. They are counted one by one while she sings them, or when somebody asks. */
export default function Rink({ rink, first, sung, until }: Props) {
  const t = useT();
  const begin = STARTS[first];
  const end = STARTS[first + rink.lines];
  // How many she has had time to count: -1 when she is somewhere else in the song
  const heard = useRadio((r) => (r.slug === SONG && r.status !== "off" && r.position >= begin && r.position < end
    ? Math.min(SKATERS.length, Math.floor(((r.position - begin) / (end - begin)) * (SKATERS.length + 3)))
    : -1));
  const [asked, setAsked] = useState(0);
  const [counting, setCounting] = useState(false);

  useEffect(() => {
    if (!counting) return;
    const timer = setInterval(() => setAsked((n) => Math.min(n + 1, SKATERS.length)), PACE);
    return () => clearInterval(timer);
  }, [counting]);
  const full = asked === SKATERS.length;
  if (counting && full) setCounting(false);

  const n = heard >= 0 ? heard : asked;
  const here = sung >= first && sung < first + rink.lines;

  return (
    <div className={`rink${here ? " rink--now" : ""}`}>
      <button type="button" className="strip__picture rink__picture" onClick={() => playSong(SONG, begin, until)} title={t("Hear it from here")}>
        <Image src={`/illustrations/${rink.art}.svg`} width={800} height={600} alt={t(rink.alt)} unoptimized />
        <svg viewBox="0 0 800 600" aria-hidden="true" className="rink__marks">
          {SKATERS.slice(0, n).map(([x, y], i) => (
            <ellipse key={i} cx={x * 8} cy={y * 6 + 2} rx={16} ry={7} className={i === n - 1 && n < SKATERS.length ? "rink__last" : undefined} />
          ))}
        </svg>
      </button>
      <div className="rink__under">
        <p lang="en">
          {LINES.slice(first, first + rink.lines).map((line, i) => (
            <span key={line} className={`strip__line${sung === first + i ? " strip__line--sung" : ""}`}>{line}</span>
          ))}
        </p>
        <div className="rink__count">
          <button type="button" className="hear" onClick={() => { setAsked(0); setCounting(true); }}>{t(asked ? "Count them again" : "Count them one by one")}</button>
          <p className="rink__number" aria-hidden="true">{n || ""}</p>
        </div>
        <p className="rink__end" role="status">{full && !counting ? t("Twenty-nine. The only one missing is her.") : ""}</p>
      </div>
    </div>
  );
}
