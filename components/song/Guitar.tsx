"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { GUITARS, GUITAR_SOURCES, WHICH_GUITAR } from "@/lib/guitar";
import TuningNeck, { letter } from "./TuningNeck";
import "@/styles/guitar.css";

/** {Title|slug} becomes a link to the guitar of that song */
function Linked({ text }: { text: string }) {
  return text.split(/(\{[^}]+\})/).map((part, i) => {
    if (!part.startsWith("{")) return part;
    const [title, slug] = part.slice(1, -1).split("|");
    return <Link key={i} href={`/song/${slug}#guitar`}>{title}</Link>;
  });
}

/** How she tuned the guitar for this song. Closed, it is one line; everything else is inside. */
export default function Guitar({ slug }: { slug: string }) {
  const box = useRef<HTMLDetailsElement>(null);
  const { tuning, notation, adds, near, doubt, guitar, band, sources } = GUITARS[slug];

  // Whoever comes for the guitar finds it open
  useEffect(() => {
    if (window.location.hash === "#guitar" && box.current) box.current.open = true;
  }, []);

  return (
    <details id="guitar" ref={box} className="guitar">
      <summary className="guitar__summary">
        <span className="guitar__title">The guitar</span>
        <span className="guitar__notes" aria-label={`Tuned ${tuning.map(letter).join(" ")}`}>
          {tuning.map((note, i) => <i key={i} aria-hidden="true">{letter(note)}</i>)}
        </span>
        <span className="guitar__hint">Hear how she tuned it</span>
      </summary>

      <div className="guitar__inside">
        <TuningNeck tuning={tuning} />

        <h3>What it adds</h3>
        <p>{adds}</p>
        <p className="guitar__near"><Linked text={near} /></p>
        {doubt && <p className="guitar__doubt">{doubt}</p>}

        <details className="guitar__more">
          <summary>Which guitar was it?</summary>
          <p>{guitar}</p>
          {WHICH_GUITAR.map((text) => <p key={text}>{text}</p>)}
        </details>
        <details className="guitar__more">
          <summary>Who else is playing</summary>
          <dl>
            {band.map(({ name, text }) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
          </dl>
        </details>
        <details className="guitar__more">
          <summary>How we know</summary>
          <p>
            Joni writes this tuning as <b className="guitar__notation">{notation}</b>: the lowest note, and then the fret where each string gives you the
            next one. The tunings come from people who worked them out by ear and shared them on her site.
          </p>
          <ul>
            {[...sources, ...GUITAR_SOURCES].map(({ name, url }) => (
              <li key={name}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>
            ))}
          </ul>
        </details>
      </div>
    </details>
  );
}
