"use client";

import { useState } from "react";

/** The four verses in album order, with what each one is about */
const VERSES = [
  { title: "The ranch and the studio", gist: "He gets up when she goes to bed.", lines: [82, 94, 70, 88, 60] },
  { title: "The farmhouse", gist: "A fire they don’t stop for, a bar band, a dance.", lines: [90, 64, 84, 96, 72] },
  { title: "The road to Baljennie", gist: "A real coyote, and the same eyes.", lines: [76, 92, 86, 58, 80] },
  { title: "The coffee shop", gist: "Morning. He’s watching the waitresses.", lines: [88, 72, 94, 66, 84] },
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
    text: "Five days later there is a farmhouse on fire. She doesn’t add it at the end. She opens the song up and puts it in the middle.",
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
        <h3 className="tour__heading">Written in front of everyone</h3>
        <p>There are tapes of those concerts, so you can hear the song grow. Pick a night.</p>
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

      <ol className="tour__verses">
        {VERSES.map((verse, i) => {
          const written = (night.verses as number[]).includes(i);
          const isNew = night.added?.some((added) => added === i);
          return (
            <li key={verse.title} className={`tour__verse${written ? " tour__verse--written" : ""}`}>
              {written ? (
                <>
                  {isNew && <span className="tour__new">New tonight</span>}
                  <span className="tour__verse-title">{verse.title}</span>
                  <span className="tour__gist">{verse.gist}</span>
                  <span className="tour__scrawl" aria-hidden="true">
                    {verse.lines.map((width, line) => <i key={line} style={{ width: `${width}%` }} />)}
                  </span>
                </>
              ) : (
                <span className="tour__blank">Not written yet</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
