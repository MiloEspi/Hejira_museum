"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { lyrics } from "@/lib/lyrics";
import { LYRIC_TIMINGS } from "@/lib/lyric-timings";
import { playSong, toggle, useRadio, type Radio } from "@/lib/radio";
import "@/styles/augusta-night.css";

interface Verse {
  title: UIText;
  gist: UIText;
  art: string;
  /** Which stanzas of lib/lyrics.ts: the first, and the one after the last */
  stanzas: [number, number];
  /** Where her voice ends and the guitar goes on by itself, in seconds */
  until: number;
  /** Something she sang differently. From Les Irvin, “The evolution of Coyote”, jonimitchell.com */
  change: { then: string; now: string; note: UIText };
}

const VERSES: [Verse, Verse] = [
  {
    title: "The ranch", gist: "He gets up when she goes to bed.", art: "ranch",
    stanzas: [0, 3], until: 64,
    change: {
      then: "two sets of different circumstances",
      now: "such different sets of circumstance",
      note: "The same words, nearly. She was still moving them around until they ran.",
    },
  },
  {
    title: "The coyote", gist: "A real one, with the same eyes as the man.", art: "coyote",
    stanzas: [5, 7], until: 184.5,
    change: {
      then: "a victim of the fine white lines",
      now: "a prisoner of the white lines",
      note: "In Augusta the road was something that had been done to her. Five days later, in Toronto, she was a prisoner.",
    },
  },
];

const BUTTON: Record<Radio["status"], UIText> = {
  off: "Hear this verse",
  loading: "Loading…",
  stuck: "Press play",
  tap: "Tap the video",
  playing: "Pause",
  paused: "Keep listening",
  failed: "Didn’t load",
};

function VerseSheet({ verse: { title, gist, art, stanzas, until, change } }: { verse: Verse }) {
  const t = useT();
  const count = (list: string[][]) => list.reduce((n, stanza) => n + stanza.length, 0);
  const first = count(lyrics.coyote.slice(0, stanzas[0]));
  const verse = lyrics.coyote.slice(...stanzas);
  const timings = LYRIC_TIMINGS.coyote;
  const from = timings[first][0];

  // Only while the song is somewhere in this verse
  const status = useRadio((r) => (r.slug === "coyote" && r.position >= from && r.position < until ? r.status : "off"));
  const sung = useRadio(({ slug, position }) => (slug === "coyote" && position < until
    ? timings.findIndex(([start, end]) => position >= start && position < end)
    : -1));
  const listen = () => {
    if (status === "off") playSong("coyote", from, until);
    else if (status !== "loading") toggle();
  };

  return (
    <article className="sheet">
      <div className="sheet__side">
        <Image className="sheet__art" src={`/illustrations/ref/${art}.svg`} width={800} height={600} alt="" unoptimized />
        <button type="button" className="sheet__listen" onClick={listen}>
          <span aria-hidden="true">{status === "playing" ? "❚❚" : "▶"}</span> {t(BUTTON[status])}
        </button>
        <div className="sheet__change">
          <p><span>{t("That night")}</span> <em lang="en">{change.then}</em></p>
          <p><span>{t("On the record")}</span> <em lang="en">{change.now}</em></p>
          <p className="sheet__note">{t(change.note)}</p>
        </div>
      </div>
      <div className="sheet__words">
        <h4 className="sheet__title">{t(title)}</h4>
        <p className="sheet__gist">{t(gist)}</p>
        <div lang="en">
          {verse.map((stanza, s) => {
            const before = first + count(verse.slice(0, s));
            return (
              <p key={before} className="sheet__stanza">
                {stanza.map((line, i) => (
                  <span key={line} className={`sheet__line${sung === before + i ? " sheet__line--sung" : ""}`}>{line}</span>
                ))}
              </p>
            );
          })}
        </div>
      </div>
    </article>
  );
}

/** November 26, 1975: "Coyote" is sung in public for the first time, with two of its four verses. */
export default function AugustaNight({ map }: { map: ReactNode }) {
  const t = useT();
  return (
    <div className="augusta">
      <div className="augusta__opening">
        <div>
          <p className="augusta__where">{t("Augusta Civic Center, Maine")}</p>
          <h4 className="augusta__title">{t("The first time anyone hears it")}</h4>
          <p>{t("Joni joined this tour to play one night. That was thirteen days ago, and tonight she has a new song. She tells the crowd that it was written yesterday.")}</p>
          <p>{t("She plays the chords of a whole verse on her guitar before she sings a word of it. They aren’t the chords of the record yet, and neither is the tune. There are only two verses: this is how they came.")}</p>
        </div>
        {map}
      </div>

      <VerseSheet verse={VERSES[0]} />
      <p className="augusta__gap">{t("There is nothing here yet. In five days, a farmhouse will burn in this space.")}</p>
      <VerseSheet verse={VERSES[1]} />

      <p className="augusta__footnote">
        {t("You’re reading and hearing the album, recorded in 1976. The words that changed come from “The evolution of Coyote,” by Les Irvin.")}
      </p>
    </div>
  );
}
