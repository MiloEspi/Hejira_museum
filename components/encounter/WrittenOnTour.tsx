"use client";

import { useEffect, useRef, type RefObject } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { lyrics } from "@/lib/lyrics";
import { LYRIC_TIMINGS } from "@/lib/lyric-timings";
import { AUGUSTA, MONTREAL, TORONTO, playSong, toggle, useRadio, type Radio } from "@/lib/radio";
import "@/styles/written-on-tour.css";

/** A verse in one recording */
interface Take {
  slug: string;
  label: UIText;
  /** When she begins each line, in seconds */
  lines: number[];
  /** Where the guitar goes on by itself */
  until: number;
}

/** One drawing, with its lines: scripts/ilustracion/ref_a.py and ref_d.py to ref_g.py */
interface Moment { art: string; lines: number; alt: UIText }

interface Verse {
  title: UIText;
  gist: UIText;
  /** The night it was new, and how it came. From Les Irvin, “The evolution of Coyote”, jonimitchell.com */
  night: UIText;
  story: UIText;
  /** Which lines of lib/lyrics.ts: the first, and the one after the last */
  lines: [number, number];
  takes: Take[];
  moments: Moment[];
  /** Something she sang differently that night */
  change: { then: string; now: string; note: UIText };
}

const LINES = lyrics.coyote.flat();

/** When the lines of a verse begin on the album */
const album = (first: number, last: number) => LYRIC_TIMINGS.coyote.slice(first, last).map(([start]) => start);
const record = (first: number, last: number, until: number): Take => ({ slug: "coyote", label: "On the record", lines: album(first, last), until });
/** Some nights go at the pace of the album, only later: measured on the transcripts of the videos */
const later = (first: number, last: number, seconds: number) => album(first, last).map((start) => start + seconds);

const VERSES: Verse[] = [
  {
    title: "The ranch", gist: "He gets up when she goes to bed.",
    night: "New in Augusta, Maine, on November 26, 1975",
    story: "Joni joined this tour to play one night. That was thirteen days ago, and tonight she has a new song. She tells the crowd that it was written yesterday.",
    lines: [0, 17],
    takes: [
      { slug: AUGUSTA, label: "That night", until: 414.5, lines: [358.6, 361.4, 364.9, 367.1, 369.9, 373.2, 375.1, 379.5, 382.1, 385.5, 387.8, 389.8, 393.2, 396.3, 399.1, 402.1, 404.9] },
      { slug: MONTREAL, label: "Eight days later", until: 104, lines: [49.8, 52.1, 54.9, 56.8, 59.7, 63, 64.9, 69.7, 72.7, 76.4, 78.7, 80.8, 84.3, 87.5, 90.4, 93.3, 96.1] },
      record(0, 17, 64),
    ],
    moments: [
      { art: "two-hats", lines: 2, alt: "His hat hangs by a window with a ranch in the morning, and her beret by a window with a city at night" },
      { art: "studio", lines: 1, alt: "A microphone and a tape machine, after four in the morning" },
      { art: "brood-mare", lines: 3, alt: "He brushes the tail of a mare while the sun comes up" },
      { art: "reel-home", lines: 1, alt: "She gets home at dawn, with the tape machine in her hand" },
      { art: "so-close", lines: 4, alt: "Two faces with their eyes closed, almost touching, and a thin line between them" },
      { art: "relay-towers", lines: 2, alt: "Three radio towers on three hills, sending signals to each other" },
      { art: "tail-lights", lines: 2, alt: "A car goes away fast, with its red lights on" },
      { art: "hitcher", lines: 2, alt: "She stands by the freeway with her guitar and her thumb out" },
    ],
    change: {
      then: "two sets of different circumstances",
      now: "such different sets of circumstance",
      note: "The same words, nearly. She was still moving them around until they ran.",
    },
  },
  {
    title: "The fire", gist: "A farmhouse burning, then a bar and a dance.",
    night: "New in Toronto, on December 1, 1975",
    story: "Five days later there is a new verse, about a farmhouse they drove past while it burned. She doesn’t add it at the end. She puts it in the middle.",
    lines: [17, 36],
    takes: [
      { slug: TORONTO, label: "That night", lines: later(17, 36, 331.8), until: 462 },
      { slug: MONTREAL, label: "Three days later", lines: later(17, 36, 35.6), until: 164 },
      record(17, 36, 126),
    ],
    moments: [
      { art: "farmhouse", lines: 4, alt: "A bus drives past a farmhouse on fire, at night" },
      { art: "roadhouse", lines: 3, alt: "A band plays on a small stage, and people dance and kick" },
      { art: "at-my-door", lines: 2, alt: "The coyote, in a hat and a denim jacket, leans on the door of her room" },
      { art: "close-slow", lines: 3, alt: "She and the coyote dance very close" },
      { art: "down-the-hall", lines: 3, alt: "Three doors: a woman in the first, another in the second, and his hat on the third" },
      { art: "so-drunk", lines: 2, alt: "The coyote rests his head on a bar, among empty glasses" },
      { art: "prisoner", lines: 2, alt: "The white lines of the road stand up like the bars of a prison, with her behind them" },
    ],
    change: {
      then: "You pin me in a corner and you won’t take no",
      now: "He pins me in a corner and he won’t take no",
      note: "That night she was singing it to him. Three days later, in Montreal, “you” had already turned into “he.”",
    },
  },
  {
    title: "The coyote", gist: "A real one, with the same eyes as the man.",
    night: "New in Augusta, Maine, on November 26, 1975",
    story: "This one was there from the first night. It came right after the ranch, and the song ended here.",
    lines: [36, 53],
    takes: [
      { slug: AUGUSTA, label: "That night", until: 485, lines: [423, 425.8, 429.3, 432.1, 436, 438.7, 441.8, 444.7, 447.2, 449.9, 452.6, 454.8, 457.9, 467.5, 469.4, 471.9, 474] },
      { slug: MONTREAL, label: "Eight days later", until: 224, lines: [167.9, 170.8, 174.3, 176.7, 180.3, 183.3, 185.9, 188.5, 190.8, 193.4, 196.5, 198.6, 201.6, 205.7, 207.4, 209.6, 211.8] },
      record(36, 53, 184.5),
    ],
    moments: [
      { art: "coyote", lines: 2, alt: "A coyote looks straight at you from the wheat" },
      { art: "coyote-run", lines: 2, alt: "The coyote runs through the wheat after a hare" },
      { art: "coyote-hawk", lines: 2, alt: "The coyote jumps straight up at a hawk" },
      { art: "same-eyes", lines: 2, alt: "A man in a hat, with the eyes of the coyote behind his dark glasses" },
      { art: "keyholes", lines: 2, alt: "The coyote, in a denim jacket, looks through the keyhole of a hotel room" },
      { art: "players-room", lines: 3, alt: "The coyote looks into a room with a guitar on the bed and pills by the lamp" },
      { art: "white-lines", lines: 4, alt: "The white lines of a road at night, from behind the wheel" },
    ],
    change: {
      then: "a victim of the fine white lines",
      now: "a prisoner of the white lines",
      note: "That night the first verse already ended with a prisoner, and this one with a victim. On the record she is a prisoner both times.",
    },
  },
  {
    title: "The coffee shop", gist: "Morning. He’s watching the waitresses.",
    night: "New in Montreal, on December 4, 1975",
    story: "The last verse arrived the night before. She thinks the song is finished, she says, but there may be a couple more chapters.",
    lines: [53, 72],
    takes: [
      { slug: MONTREAL, label: "That night", lines: later(53, 72, 37), until: 296 },
      record(53, 72, 260),
    ],
    moments: [
      { art: "breakfast", lines: 2, alt: "A plate of scrambled eggs with a hole in them, and a cup of coffee" },
      { art: "waitress", lines: 2, alt: "The coyote sits at a table with his fingers near his nose, while a waitress goes by" },
      { art: "fundy", lines: 2, alt: "A spotted horse on the beach, the tide coming in, and an eagle" },
      { art: "cubicles", lines: 3, alt: "A typewriter with its ribbon loose, in an office full of cubicles" },
      { art: "fight-or-run", lines: 2, alt: "The coyote stops where the road divides, and looks at you" },
      { art: "flame", lines: 4, alt: "A woman in a fur hood, in the snow, holds a small flame in her hands" },
      { art: "freeway", lines: 4, alt: "She walks away along the freeway with her guitar, and the coyote watches from the wheat" },
    ],
    change: {
      then: "Or take off out of here / From Louie on the balcony",
      now: "Or take off out of here / I tried to run away myself",
      note: "That night the end was only about the people he was leaving. On the record she says that she has tried to run away too.",
    },
  },
];

const BUTTON: Record<Exclude<Radio["status"], "off">, UIText> = {
  loading: "Loading…",
  stuck: "Press play",
  tap: "Tap the video",
  playing: "Pause",
  paused: "Keep listening",
  failed: "Didn’t load",
};

/** Plays one piece of a recording, and says how it is going */
function Listen({ slug, from, until, label }: { slug: string; from: number; until: number; label: UIText }) {
  const t = useT();
  // Only while this is the piece that was asked for, and it has not ended
  const status = useRadio((r) => (r.slug === slug && r.until === until && r.position >= from && r.position < until ? r.status : "off"));
  const listen = () => {
    if (status === "off") playSong(slug, from, until);
    else if (status !== "loading") toggle();
  };
  return (
    <button type="button" className="tour__listen" onClick={listen}>
      <span aria-hidden="true">{status === "playing" ? "❚❚" : "▶"}</span> {t(status === "off" ? label : BUTTON[status])}
    </button>
  );
}

/** The bars of the song and of the player cover this much of the top of the window, in px. On a phone, a button covers the bottom. */
const COVERED = 150;
const BELOW = 90;

/**
 * Goes down the page with the song. It only moves when what she sings next is out of sight,
 * and only for someone who was looking at what she sang before, in this verse or in the last one:
 * whoever has scrolled away is left in peace.
 */
function useFollow<T extends HTMLElement>(now: number, lastRef: RefObject<HTMLElement | null>) {
  const places = useRef<(T | null)[]>([]);
  const begun = useRef(false);
  const playing = useRadio((r) => r.status === "playing");
  useEffect(() => {
    if (now < 0 || !playing) return;
    const place = places.current[now];
    if (!place) return;
    const next = place.getBoundingClientRect();
    const last = lastRef.current?.getBoundingClientRect();
    const first = !begun.current;
    begun.current = true;
    lastRef.current = place;
    const inSight = (box: DOMRect, screens = 1) => box.bottom > 0 && box.top < window.innerHeight * screens;
    // The first drawing of a verse can also be just below the button that was pressed
    if (!(last && inSight(last)) && !(first && inSight(next, 1.6))) return;
    const bottom = window.innerHeight - BELOW;
    if (next.top >= COVERED && next.bottom <= bottom) return;
    const gap = COVERED + Math.max(12, (bottom - COVERED - next.height) / 2);
    window.scrollBy({ top: next.top - gap, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [now, playing, lastRef]);
  // When the verse stops, the next time begins anew
  useEffect(() => { if (now < 0) begun.current = false; }, [now]);
  return places;
}

/** A verse told in drawings. The one she is singing lights up, in any of the recordings. */
function VerseStrip({ verse: { title, gist, night, story, lines: [first], takes, moments, change }, lastRef }: { verse: Verse; lastRef: RefObject<HTMLElement | null> }) {
  const t = useT();
  const strip = moments.map((moment, i) => ({ ...moment, before: moments.slice(0, i).reduce((n, m) => n + m.lines, 0) }));

  // The line she is singing now; -1 when she isn't in this verse
  const sung = useRadio(({ slug, status, position }) => {
    const take = status !== "off" ? takes.find((one) => one.slug === slug) : undefined;
    return take && position < take.until ? take.lines.findLastIndex((start) => position >= start) : -1;
  });
  const now = strip.findLastIndex((moment) => sung >= moment.before);
  const places = useFollow<HTMLLIElement>(now, lastRef);

  // A drawing goes on in the recording you were listening to
  const slug = useRadio((r) => r.slug);
  const take = takes.find((one) => one.slug === slug) ?? takes[takes.length - 1];

  return (
    <article className="verse">
      <header className="verse__head">
        <p className="verse__night">{t(night)}</p>
        <h4 className="verse__title">{t(title)}</h4>
        <p className="verse__gist">{t(gist)}</p>
        <p>{t(story)}</p>
      </header>
      <div className="verse__takes">
        {takes.map(({ slug: recording, label, lines, until }) => (
          <Listen key={recording} slug={recording} from={lines[0]} until={until} label={label} />
        ))}
      </div>
      <ol className={`strip${now >= 0 ? " strip--on" : ""}`}>
        {strip.map((moment, i) => (
          <li key={moment.art} ref={(el) => { places.current[i] = el; }} className={`strip__moment${now === i ? " strip__moment--now" : ""}`}>
            <button
              type="button"
              className="strip__picture"
              onClick={() => playSong(take.slug, take.lines[moment.before], take.until)}
              title={t("Hear it from here")}
            >
              <Image src={`/illustrations/ref/${moment.art}.svg`} width={800} height={600} alt={t(moment.alt)} unoptimized />
            </button>
            <p className="strip__lines" lang="en">
              {LINES.slice(first + moment.before, first + moment.before + moment.lines).map((line, l) => (
                <span key={line} className={`strip__line${sung === moment.before + l ? " strip__line--sung" : ""}`}>{line}</span>
              ))}
            </p>
          </li>
        ))}
      </ol>
      <div className="verse__change">
        <p><span>{t("That night")}</span> <em lang="en">{change.then}</em></p>
        <p><span>{t("On the record")}</span> <em lang="en">{change.now}</em></p>
        <p className="verse__note">{t(change.note)}</p>
      </div>
    </article>
  );
}

/** "Coyote" as it was written: one verse at a time, in front of the audience. */
export default function WrittenOnTour() {
  const t = useT();
  // The last drawing that lit up, in any verse
  const lastRef = useRef<HTMLElement>(null);
  return (
    <div className="tour">
      <div className="tour__intro">
        <h3 className="tour__heading">{t("She wrote this song on tour, one verse at a time")}</h3>
        <p>{t("“Coyote” wasn’t finished when she first sang it in public. Here are its four verses, drawn line by line. You can hear each one on the record, and also on the first night she sang it.")}</p>
        <p>{t("Tap a drawing to hear it from there.")}</p>
        <div className="tour__buttons">
          <Listen slug="coyote" from={0} until={296} label="Hear the whole song" />
          <Listen slug={MONTREAL} from={0} until={48} label="Hear her tell how it grew" />
        </div>
      </div>
      {VERSES.map((verse) => <VerseStrip key={verse.title} verse={verse} lastRef={lastRef} />)}
      <p className="tour__footnote">
        {t("The words on the page are from the album, recorded in 1976. Augusta was recorded by someone in the audience, so it sounds rough: James Milliken shared it on YouTube. MrBroaderSensibilities shared Toronto there. Montreal comes from her “Archives, Vol. 4,” published in 2024. The dates, and the words that changed, come from “The evolution of Coyote,” by Les Irvin.")}
      </p>
    </div>
  );
}
