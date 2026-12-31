"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CHORDS_THAT_ASK, CHORDS_VIDEO, GUITARS, GUITAR_SOURCES, WHICH_GUITAR } from "@/lib/guitar";
import { GUITAR_SOUNDS } from "@/lib/guitar-sound";
import { prepare } from "./pluck";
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

/** How she tuned the guitar for this song, and what that does to it. Closed, it is one line; everything else is inside. */
export default function Guitar({ slug }: { slug: string }) {
  const box = useRef<HTMLDetailsElement>(null);
  const { tuning, notation, alias, chord, says, does, why, moves, asks, near, doubt, guitar, band, sources } = GUITARS[slug];
  const letters = tuning.map(letter).join(" ");

  // Whoever comes for the guitar finds it open
  useEffect(() => {
    if (window.location.hash === "#guitar" && box.current) box.current.open = true;
  }, []);

  return (
    <details id="guitar" ref={box} className="guitar" onToggle={(e) => { if (e.currentTarget.open) prepare("guitar").catch(() => {}); }}>
      <summary className="guitar__summary">
        <span className="guitar__title">The guitar</span>
        <span className="guitar__notes" aria-label={`Tuned ${letters}`}>
          {tuning.map((note, i) => <i key={i} aria-hidden="true">{letter(note)}</i>)}
        </span>
        <span className="guitar__hint">{does}</span>
      </summary>

      <div className="guitar__inside">
        <div className="plate">
          <p className="plate__label">The name of this tuning</p>
          <p className="plate__name">{letters}</p>
          {alias && <p className="plate__alias">also called {alias}</p>}
          <dl>
            <div><dt>Joni writes it</dt><dd>{notation}</dd></div>
            <div><dt>Nothing pressed, it makes</dt><dd>{chord}</dd></div>
            <div><dt>To the ear</dt><dd>{says}</dd></div>
          </dl>
        </div>

        <h3>What it does in this song</h3>
        <p className="guitar__does">{does}</p>
        <p>{why}</p>

        <TuningNeck tuning={tuning} moves={moves} sound={GUITAR_SOUNDS[slug]} linked={(text) => <Linked text={text} />} />

        <h3>The chords that ask</h3>
        {CHORDS_THAT_ASK.map((text) => <p key={text}>{text}</p>)}
        <p>{asks}</p>
        <p><a href={CHORDS_VIDEO} target="_blank" rel="noreferrer">Watch Joni explain it</a></p>

        <details className="guitar__more">
          <summary>Its neighbours</summary>
          <p><Linked text={near} /></p>
          {doubt && <p>{doubt}</p>}
        </details>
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
            next one. The tunings and the chords come from people who worked them out by ear and shared them on her site. The numbers under each chord are
            frets, from the thickest string to the thinnest, and a zero is a string left open.
          </p>
          <p>
            The guitar you hear is a real one, recorded note by note, but it isn’t hers. We measured the record to bring it closer: the pitch, the speed,
            the colour, the two guitars that never quite match and the swirl. The rhythm is simpler than what she plays.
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
