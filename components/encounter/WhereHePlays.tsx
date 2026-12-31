"use client";

import { useState } from "react";
import Link from "@/components/i18n/LocaleLink";
import { useT } from "@/components/i18n/hooks";

/** Drums from the album credits; the songs about him, from the Ottawa Citizen interview and the lyrics */
const TRACKS = [
  { slug: "coyote", title: "Coyote", plays: false, about: false, note: "About somebody else. She was engaged to him at the time." },
  { slug: "amelia", title: "Amelia", plays: false, about: true, note: "He’s the false alarm." },
  { slug: "furry", title: "Furry Sings the Blues", plays: true, about: false, note: "She met Furry on the last tour they did together." },
  { slug: "strange-boy", title: "A Strange Boy", plays: false, about: false, note: "About somebody else again." },
  { slug: "hejira", title: "Hejira", plays: false, about: true, note: "Why she left. She asked other people to play it." },
  { slug: "sharon", title: "Song for Sharon", plays: true, about: true, note: "“I left my man,” she sings, and the man goes on drumming." },
  { slug: "black-crow", title: "Black Crow", plays: false, about: false, note: "No drums, and nobody but her." },
  { slug: "blue-motel", title: "Blue Motel Room", plays: true, about: true, note: "She asks if he’ll still love her. He plays it very quietly." },
  { slug: "refuge", title: "Refuge of the Roads", plays: true, about: false, note: "He’s there when she drives away." },
] as const;

const FILTERS = [
  { label: "The whole record", test: () => true, text: "Nine songs. Choose what to look for." },
  { label: "He’s in the words", test: (t: (typeof TRACKS)[number]) => t.about, text: "Four songs to him, or about him." },
  { label: "He’s on the drums", test: (t: (typeof TRACKS)[number]) => t.plays, text: "Four songs with him in the room." },
  { label: "Both", test: (t: (typeof TRACKS)[number]) => t.about && t.plays, text: "Twice, he keeps time while she sings about leaving him." },
] as const;

/** The track list, looked at from the drummer's stool. */
export default function WhereHePlays() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const { test, text } = FILTERS[index];

  return (
    <div className="piece piece--guerin">
      <div className="piece__intro">
        <h3 className="piece__heading">{t("Where is he?")}</h3>
        <p>{t("He’s on this record twice: in what she says, and in what you hear behind it.")}</p>
      </div>

      <div className="piece__choices" role="group" aria-label={t("Which songs to show")}>
        {FILTERS.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{t(label)}</button>
        ))}
      </div>
      <p className="piece__text piece__text--short" aria-live="polite">{t(text)}</p>

      <ol className="tracks">
        {TRACKS.map((track, i) => (
          <li key={track.slug} className={test(track) ? "tracks__item" : "tracks__item tracks__item--off"}>
            <span className="tracks__number">{i + 1}</span>
            <span>
              <Link href={`/song/${track.slug}`}>{track.title}</Link>
              <span className="tracks__note">{t(track.note)}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
