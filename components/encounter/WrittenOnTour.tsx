"use client";

import { Fragment, useEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import { useLocale, useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { SUNG_THAT_NIGHT, wordsOf } from "@/lib/coyote-nights";
import { lyrics } from "@/lib/lyrics";
import { LYRIC_TIMINGS } from "@/lib/lyric-timings";
import type { TourRoad } from "@/lib/tour-road";
import { AUGUSTA, MONTREAL, TORONTO, playSong, toggle, useRadio, type Radio } from "@/lib/radio";
import TourMap from "./TourMap";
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

/** The verses that were new each night. No verses: a night before the song, or the record. */
const NIGHTS: { date: UIText; place: UIText; town?: string; verses?: number[]; text?: UIText }[] = [
  { date: "Nov 13", place: "New Haven", text: "Joni joins the tour, to play one night. There is no song yet." },
  { date: "Nov 26", place: "Augusta, Maine", town: "augusta", verses: [0, 2] },
  { date: "Dec 1", place: "Toronto", town: "toronto", verses: [1] },
  { date: "Dec 4", place: "Montreal", town: "montreal", verses: [3] },
  { date: "1976", place: "On Hejira", text: "The four verses, in the order of their numbers. The song opens the record." },
];

/** The verse the player is in, in any recording. Between two verses it is still the first of them; -1 before the song begins. */
const useSinging = () => useRadio(({ slug, status, position }) => {
  if (status === "off") return -1;
  const starts = VERSES.map(({ takes }) => takes.find((take) => take.slug === slug)?.lines[0] ?? Infinity);
  return starts.findLastIndex((start) => position >= start);
});

/** What she tells the crowd in Montreal, before the song, and when each sentence begins. The words are Les Irvin's; the times, from the captions of the video. */
const TELLING: { from: number; says: UIText; sound?: boolean }[] = [
  { from: 0, says: "I came to this tour in New Haven, and I just hitched along for the rest of the distance." },
  { from: 8, says: "(Applause)", sound: true },
  { from: 13, says: "It’s kind of like running away from home to join the circus." },
  { from: 17.3, says: "Anyway, I’ve got this tune that has been growing." },
  { from: 22, says: "It started off with two verses," },
  { from: 25.8, says: "and a couple of nights later I added another one." },
  { from: 29, says: "Last night I got a fourth one." },
  { from: 31, says: "I think it’s finished, but I don’t know." },
  { from: 34.3, says: "Maybe there’s a couple more chapters to go." },
  { from: 38, says: "But it’s called “Coyote,” and it goes like this." },
  { from: 42.5, says: "(She plays the first chords)", sound: true },
];
/** Where the telling ends, just before she sings */
const TOLD = 48;

const BUTTON: Record<Exclude<Radio["status"], "off">, UIText> = {
  loading: "Loading…",
  stuck: "Press play",
  tap: "Tap the video",
  playing: "Pause",
  paused: "Keep listening",
  failed: "Didn’t load",
};

/** Plays one piece of a recording, and says how it is going */
function Listen({ slug, from, until, label, onStart }: { slug: string; from: number; until: number; label: UIText; onStart?: () => void }) {
  const t = useT();
  // Only while this is the piece that was asked for, and it has not ended
  const status = useRadio((r) => (r.slug === slug && r.until === until && r.position >= from && r.position < until ? r.status : "off"));
  const listen = () => {
    if (status === "off") {
      playSong(slug, from, until);
      onStart?.();
    } else if (status !== "loading") toggle();
  };
  return (
    <button type="button" className="tour__listen" onClick={listen}>
      <span aria-hidden="true">{status === "playing" ? "❚❚" : "▶"}</span> {t(status === "off" ? label : BUTTON[status])}
    </button>
  );
}

/** Subtitles for what she tells: in your language, with her own words below */
function Subtitles() {
  const t = useT();
  const locale = useLocale();
  const now = useRadio(({ slug, status, position }) =>
    slug === MONTREAL && status !== "off" && position < TOLD ? TELLING.findLastIndex(({ from }) => position >= from) : -1);
  if (now < 0) return null;
  const { says, sound } = TELLING[now];
  return (
    <div className="tour__subtitles">
      <p className={sound ? "tour__sound" : undefined}>{t(says)}</p>
      {locale !== "en" && !sound && <p className="tour__original" lang="en">{says}</p>}
    </div>
  );
}

/** The bars of the song and of the player cover this much of the top of the window, in px. On a phone, a button covers the bottom. */
const COVERED = 150;
const BELOW = 90;

/**
 * Goes down the page with the song. It only moves when what she sings next is out of sight,
 * and only for someone who was looking at what she sang before: whoever has scrolled away is left in peace.
 */
function useFollow<T extends HTMLElement>(now: number, sheet: RefObject<HTMLElement | null>) {
  const places = useRef<(T | null)[]>([]);
  const before = useRef(-1);
  const playing = useRadio((r) => r.status === "playing");
  useEffect(() => {
    if (now < 0 || !playing) return;
    const place = places.current[now];
    if (!place) return;
    const next = place.getBoundingClientRect();
    const last = places.current[before.current] ?? sheet.current;
    // When a verse begins, its sheet can be a little below the button that was pressed, or a little above if the last one was longer
    const margin = before.current < 0 ? window.innerHeight * 0.5 : 0;
    before.current = now;
    const watched = last?.getBoundingClientRect();
    if (!watched || watched.bottom < -margin || watched.top > window.innerHeight + margin) return;
    const bottom = window.innerHeight - BELOW;
    if (next.top >= COVERED && next.bottom <= bottom) return;
    const gap = COVERED + Math.max(12, (bottom - COVERED - next.height) / 2);
    window.scrollBy({ top: next.top - gap, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [now, playing, sheet]);
  // When the verse stops, the next time begins anew
  useEffect(() => { if (now < 0) before.current = -1; }, [now]);
  return places;
}

/** A line as she sings it in one recording, over the line of the record */
function Line({ line, slug, index, sung }: { line: string; slug: string; index: number; sung: boolean }) {
  const words = wordsOf(line, slug, index);
  // When nothing of the line is left, the new one goes below it
  const whole = words.every(({ only }) => only);
  return (
    <span className={`strip__line${sung ? " strip__line--sung" : ""}${whole ? " strip__line--new" : ""}`}>
      {words.map(({ text, only }, i) => {
        const gap = words[i - 1]?.only === "record" && only === "night" ? " " : "";
        if (only === "record") return <del key={i}>{text}</del>;
        return only ? <Fragment key={i}>{gap}<ins>{text}</ins></Fragment> : <Fragment key={i}>{text}</Fragment>;
      })}
    </span>
  );
}

/** A verse told in drawings. The one she is singing lights up, in any of the recordings. */
function VerseStrip({ verse: { title, gist, night, story, lines: [first, last], takes, moments, change } }: { verse: Verse }) {
  const t = useT();
  const strip = moments.map((moment, i) => ({ ...moment, before: moments.slice(0, i).reduce((n, m) => n + m.lines, 0) }));

  // The line she is singing now; -1 when she isn't in this verse
  const sung = useRadio(({ slug, status, position }) => {
    const take = status !== "off" ? takes.find((one) => one.slug === slug) : undefined;
    return take && position < take.until ? take.lines.findLastIndex((start) => position >= start) : -1;
  });
  const sheet = useRef<HTMLElement>(null);
  const now = strip.findLastIndex((moment) => sung >= moment.before);
  const places = useFollow<HTMLLIElement>(now, sheet);

  // A drawing goes on in the recording you were listening to
  const slug = useRadio((r) => r.slug);
  const take = takes.find((one) => one.slug === slug) ?? takes[takes.length - 1];

  const differs = Object.keys(SUNG_THAT_NIGHT[take.slug] ?? {}).some((line) => +line >= first && +line < last);

  return (
    <article ref={sheet} className="verse">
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
      {differs && (
        <p className="verse__key">
          <del>{t("Crossed out")}</del> {t("is how it is on the record.")} <ins>{t("In red")}</ins> {t("is what she sings in this recording.")}
        </p>
      )}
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
                <Line key={line} line={line} slug={take.slug} index={first + moment.before + l} sung={sung === moment.before + l} />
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
export default function WrittenOnTour({ road }: { road: TourRoad }) {
  const t = useT();
  const [open, setOpen] = useState(0);
  const sheet = useRef<HTMLDivElement>(null);

  // The song turns the page, unless you have opened a verse that isn't the one she was singing
  const singing = useSinging();
  const [heard, setHeard] = useState(singing);
  if (singing !== heard) {
    setHeard(singing);
    if (singing >= 0 && (heard < 0 || heard === open)) setOpen(singing);
  }

  const choose = (verse: number) => {
    setOpen(verse);
    const { top } = sheet.current!.getBoundingClientRect();
    // From the bottom of a verse, straight to the top of the other
    if (top < 0) window.scrollBy({ top: top - COVERED, behavior: "instant" });
    else if (top > window.innerHeight * 0.55) {
      window.scrollBy({ top: top - COVERED, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  };

  const night = NIGHTS.find(({ verses }) => verses?.includes(open))!;
  const next = (open + 1) % VERSES.length;

  return (
    <div className="tour">
      <div className="tour__intro">
        <h3 className="tour__heading">{t("She wrote this song on tour, one verse at a time")}</h3>
        <p>{t("“Coyote” wasn’t finished when she first sang it in public. Its verses arrived on different nights. Choose one to see it drawn line by line, and to hear it on the night when it was new.")} {t("Tap a drawing to hear it from there.")}</p>
        <div className="tour__buttons">
          <Listen slug="coyote" from={0} until={296} label="Hear the whole song" onStart={() => choose(0)} />
          <Listen slug={MONTREAL} from={0} until={TOLD} label="Hear her tell how it grew" />
        </div>
        <Subtitles />
      </div>

      <div className="tour__table">
        <div className="tour__board">
          <TourMap road={road} here={night.town!} onChoose={(town) => choose(NIGHTS.find((one) => one.town === town)!.verses![0])} />
          <ol className="tour__nights">
            {NIGHTS.map(({ date, place, verses, text }) => (
              <li key={date} className={`tour__night${date === night.date ? " tour__night--open" : ""}${verses ? "" : " tour__night--quiet"}`}>
                <p className="tour__place"><span>{t(date)}</span> {t(place)}</p>
                {text && <p className="tour__text">{t(text)}</p>}
                {verses && (
                  <div className="tour__new">
                    {verses.map((verse) => (
                      <button key={verse} type="button" className="tour__pick" aria-pressed={verse === open} onClick={() => choose(verse)}>
                        <span>{verse + 1}</span> {t(VERSES[verse].title)}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div ref={sheet} className="tour__sheet">
          <VerseStrip key={VERSES[open].title} verse={VERSES[open]} />
          <button type="button" className="tour__next" onClick={() => choose(next)}>
            {next + 1}. {t(VERSES[next].title)} {next ? "→" : "↺"}
          </button>
        </div>
      </div>

      <p className="tour__footnote">
        {t("The words are those of the album, recorded in 1976, with the changes of each night written over them. Augusta was recorded by someone in the audience, so it sounds rough: James Milliken shared it on YouTube. MrBroaderSensibilities shared Toronto there. Montreal comes from her “Archives, Vol. 4,” published in 2024. The dates, and the words that changed, come from “The evolution of Coyote,” by Les Irvin.")}
      </p>
    </div>
  );
}
