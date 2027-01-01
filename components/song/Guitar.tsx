"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CHORDS_THAT_ASK, CHORDS_VIDEO, FAMILIES, GUITARS, GUITAR_SOURCES, WHICH_GUITAR } from "@/lib/guitar";
import { GUITAR_SOUNDS } from "@/lib/guitar-sound";
import { PASSAGES } from "@/lib/passages";
import { letter } from "./neck";
import { prepare } from "./pluck";
import TuningNeck from "./TuningNeck";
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
  const { tuning, notation, called, alias, chord, says, does, why, moves, asks, near, doubt, guitar, band, sources } = GUITARS[slug];
  const letters = tuning.map(letter).join(" ");
  const family = notation.split(" ").slice(1, 3).join("-");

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
          <p className="plate__name">{called ?? notation}</p>
          <p className="plate__alias">
            {called
              ? <>That’s what guitar players call it. Joni calls it by its number: <b className="guitar__notation">{notation}</b>.</>
              : "Joni didn’t give her tunings names. She gave them numbers, and this is its number."}
            {alias && ` ${alias}`}
          </p>
          <ol className="plate__strings" aria-label={`The six strings, from the thickest: ${letters}`}>
            {tuning.map((note, i) => <li key={i}>{letter(note)}</li>)}
          </ol>
          <dl>
            <div><dt>Her family</dt><dd>{family}</dd></div>
            <div><dt>Nothing pressed</dt><dd>{chord}</dd></div>
            <div><dt>To the ear</dt><dd>{says}</dd></div>
          </dl>
        </div>
        <details className="guitar__more guitar__more--first">
          <summary>How to read the number</summary>
          <p>
            The letter is the thickest string. Each number is the fret where one string gives you the next one, so <b className="guitar__notation">{notation}</b> means:
            {" "}{letter(tuning[0])}, then press fret {notation.split(" ")[1]} and you hear {letter(tuning[1])}, press fret {notation.split(" ")[2]} on that one and you
            hear {letter(tuning[2])}, and so on. A normal guitar is E 5 5 5 4 5.
          </p>
          <p>The first two numbers are the family, {family}. <Linked text={FAMILIES[family]} /></p>
        </details>

        <h3>What it does in this song</h3>
        <p className="guitar__does">{does}</p>
        <p>{why}</p>

        <TuningNeck tuning={tuning} moves={moves} sound={GUITAR_SOUNDS[slug]} passage={PASSAGES[slug]} linked={(text) => <Linked text={text} />} />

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
            next one. The tunings and the chords come from people who worked them out by ear and shared them on her site. The drawings under each gesture show where her
            fingers go.
          </p>
          <p>
            When you touch the neck, you hear another guitar: a real one, recorded note by note, but it isn’t hers. We measured the record to bring it closer: the pitch, the speed and
            the colour. We left out the second guitar and the swirl of the record, so that you hear each stroke. Under what her hand does, each chord plays its moment in a video by somebody who plays the song, on YouTube. It isn’t Joni. We found those moments by comparing the notes, so some may be a little early or late.
          </p>
          <p>
            The chords that go with the record were found by measuring those thirty seconds and comparing them with the written ones. Where she changes fast, or where
            the bass and the voice cover the guitar, one of them may be wrong.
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
