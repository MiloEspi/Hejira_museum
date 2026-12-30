"use client";

import { useState } from "react";
import Image from "next/image";
import { lyrics } from "@/lib/lyrics";

/** The four verses in album order: what happens in each, and two of its lines */
const VERSES = [
  { title: "The ranch", gist: "He gets up when she goes to bed.", lines: lyrics.coyote[0].slice(2, 4), art: "ranch" },
  { title: "The fire", gist: "A farmhouse burning, then a bar and a dance.", lines: lyrics.coyote[3].slice(0, 2), art: "farmhouse" },
  { title: "The coyote", gist: "A real one, with the same eyes as the man.", lines: lyrics.coyote[5].slice(0, 2), art: "coyote" },
  { title: "The coffee shop", gist: "Morning. He’s watching the waitresses.", lines: lyrics.coyote[7].slice(0, 2), art: "breakfast" },
];

/** Dates and changes: Les Irvin, “The evolution of Coyote”, jonimitchell.com */
const NIGHTS = [
  {
    date: "Nov 13", place: "New Haven", verses: [],
    text: "Joni joins the tour, to play one night. She doesn’t go home. There is no song yet.",
  },
  {
    date: "Nov 26", place: "Augusta, Maine", verses: [0, 2], added: [0, 2],
    text: "The first time anyone hears it. She tells the crowd it was written yesterday. There are two verses, and she is still looking for the tune.",
  },
  {
    date: "Dec 1", place: "Toronto", verses: [0, 1, 2], added: [1],
    text: "Five days later there is a new verse, about a farmhouse they drove past while it burned. She doesn’t add it at the end. She puts it in the middle.",
  },
  {
    date: "Dec 2", place: "Toronto", verses: [0, 1, 2], added: [],
    text: "She warns them that it isn’t finished: there’s another verse coming. About now she also plays it at Gordon Lightfoot’s house, with Dylan and Roger McGuinn playing along, and somebody films it.",
  },
  {
    date: "Dec 4", place: "Montreal", verses: [0, 1, 2, 3], added: [3],
    text: "The fourth verse arrived the night before. In the second, “you” has turned into “he.” She thinks it’s finished, she says, but she doesn’t know. There may be a couple more chapters.",
  },
  {
    date: "1976", place: "On Hejira", verses: [0, 1, 2, 3], added: [],
    text: "The four verses, a few words different, and one new voice: Jaco Pastorius, on a bass without frets. She puts it first on the record.",
  },
];

/** "Coyote" being written, night by night, in front of the audience. */
export default function WrittenOnTour() {
  const [index, setIndex] = useState(1);
  const night = NIGHTS[index];

  return (
    <div className="tour">
      <div className="tour__intro">
        <h3 className="tour__heading">She wrote this song on tour, one verse at a time</h3>
        <p>“Coyote” wasn’t finished when she first sang it in public. Go night by night and watch the verses arrive.</p>
      </div>

      <div className="tour__nights" role="group" aria-label="Nights of the tour">
        {NIGHTS.map((n, i) => (
          <button
            key={n.date}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="tour__night"
          >
            <span className="tour__date">{n.date}</span>
            <span>{n.place}</span>
          </button>
        ))}
      </div>

      <p className="tour__text" aria-live="polite">{night.text}</p>

      <button type="button" className="tour__next" onClick={() => setIndex((index + 1) % NIGHTS.length)}>
        {index === NIGHTS.length - 1 ? "Start again" : "Next night →"}
      </button>

      <ol className="tour__verses">
        {VERSES.map((verse, i) => {
          const written = (night.verses as number[]).includes(i);
          const isNew = night.added?.some((added) => added === i);
          return (
            <li key={verse.title} className={`tour__verse${written ? " tour__verse--written" : ""}`}>
              {written ? (
                <>
                  {isNew && <span className="tour__new">New tonight</span>}
                  <Image className="tour__art" src={`/illustrations/ref/${verse.art}.svg`} width={800} height={600} alt="" unoptimized />
                  <span className="tour__verse-title">{verse.title}</span>
                  <span className="tour__gist">{verse.gist}</span>
                  <span className="tour__lines">
                    {verse.lines.map((line) => <span key={line}>{line}</span>)}
                  </span>
                </>
              ) : (
                <span className="tour__blank">{verse.title}<br />not written yet</span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="tour__footnote">The lines on the cards are as she sang them on the album.</p>
    </div>
  );
}
