"use client";

import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from "react";
import { useT } from "@/components/i18n/hooks";
import { playSong, useRadio } from "@/lib/radio";
import { COVERED, isStill, useSungLine } from "../song/clock";
import FortWorth from "./FortWorth";
import LaceThread from "./LaceThread";
import LetterMap from "./LetterMap";
import { BEGINS, LACE, MAP, PLACES, SONG, STARTS, STOPS, WHOLE } from "./places";
import Scene from "./Scene";
import "@/styles/sharon.css";

/** For the same reason, a line lights up a moment before she begins it */
const SOON = STARTS.map((start) => start - 0.3);

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** "Song for Sharon" as the letter it is: eleven places on a map, and one of them open. */
export default function SongLetter() {
  const t = useT();
  // null: the lace
  const [open, setOpen] = useState<number | null>(0);
  const board = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDialogElement>(null);
  const [large, setLarge] = useState(false);
  // On a phone the big map doesn't fit: it begins at the place that is open
  const begin = useEffectEvent(() => {
    const view = frame.current?.querySelector(".letter__view");
    frame.current?.showModal();
    const [x, y] = PLACES[open ?? 0].sewn;
    view?.scrollTo((x / MAP.width) * view.scrollWidth - view.clientWidth / 2, (y / MAP.height) * view.scrollHeight - view.clientHeight / 2);
  });
  useEffect(() => { if (large) begin(); }, [large]);

  const status = useRadio((r) => (r.slug === SONG ? r.status : "off"));
  const whole = useRadio((r) => r.slug === SONG && r.until === WHOLE);
  const sung = useSungLine(SONG, SOON);

  // The song opens the next place, unless you have opened one that isn't the one she was singing, or the lace.
  // The player begins a little before the second it was asked for: that is already the place that is open, not the one before.
  const arriving = useRadio((r) => r.slug === SONG && r.status !== "off" && open !== null && r.position < BEGINS[open] && r.position > BEGINS[open] - 1.5);
  const reached = useSungLine(SONG, BEGINS);
  const singing = arriving && open !== null ? open : reached;
  const [heard, setHeard] = useState(singing);
  if (singing !== heard) {
    setHeard(singing);
    if (singing >= 0 && open !== null && (heard < 0 || heard === open)) setOpen(singing);
  }

  const goTo = (el: HTMLElement | null, always = false) => {
    if (!el) return;
    const { top } = el.getBoundingClientRect();
    if (always || top < 0 || top > window.innerHeight * 0.55) {
      window.scrollBy({ top: top - COVERED, behavior: isStill() || top < 0 ? "instant" : "smooth" });
    }
  };

  const show = (place: number | null, move = true) => {
    setOpen(place);
    if (place !== null && status === "playing") playSong(SONG, BEGINS[place], whole ? WHOLE : STOPS[place]);
    if (move) goTo(sheet.current);
  };

  // With the arrows, from any of the names
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const step = STEP[e.key];
    if (!step) return;
    e.preventDefault();
    const place = ((open ?? 0) + step + PLACES.length) % PLACES.length;
    show(place, false);
    e.currentTarget.querySelectorAll("button")[place]?.focus();
  };

  const thread = { open, led: status !== "off" && singing >= 0 && singing === open, lit: LACE.some(({ line }, i) => i > 0 && line === sung) };
  const next = ((open ?? -1) + 1) % PLACES.length;

  return (
    <div className="letter">
      <div className="letter__intro">
        <h3 className="letter__heading">{t("A letter that opens like a map")}</h3>
        <p>{t("In eight and a half minutes she goes from a shop window to a hotel, and back to the town where she was a child. Choose a place on the map to open that part of the song. Tap a drawing to hear it from there.")}</p>
      </div>

      <div className="letter__table">
        <div ref={board} className="letter__board">
          <LetterMap {...thread} onChoose={show} />
          <button type="button" className="letter__larger" onClick={() => setLarge(true)}>{t("See the map bigger")}</button>
          <ol className="letter__places" onKeyDown={onKeyDown}>
            {PLACES.map(({ title }, i) => (
              <li key={title}>
                <button type="button" aria-pressed={open === i} onClick={() => show(i)}><span>{i + 1}</span> {t(title)}</button>
              </li>
            ))}
            <li className="letter__lace">
              <button type="button" aria-pressed={open === null} onClick={() => show(null)}>{t("The lace thread")}</button>
            </li>
          </ol>
        </div>

        <div ref={sheet} className="letter__sheet">
          {open === null ? <LaceThread sung={sung} /> : <Scene key={open} place={open} sung={sung} />}
          <div className="letter__turn">
            <button type="button" className="letter__back" onClick={() => goTo(board.current, true)}>↑ {t("The map|letter")}</button>
            <button type="button" onClick={() => show(next)}>{next + 1}. {t(PLACES[next].title)} {next ? "→" : "↺"}</button>
          </div>
        </div>
      </div>

      {large && (
        <dialog ref={frame} className="letter__window" aria-label={t("The map|letter")} onClose={() => setLarge(false)}
          onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
          <button type="button" className="letter__close" onClick={() => frame.current?.close()}>{t("Close")} ×</button>
          <div className="letter__view">
            <LetterMap {...thread} large onChoose={(place) => { frame.current?.close(); show(place); }} />
          </div>
        </dialog>
      )}

      <FortWorth />

      <p className="letter__footnote">
        {t("The harbour is drawn as if from a plane, looking north, and nothing is to scale: the prairie is more than a thousand miles away. There were railways all the way when the two of them were children, but she only sings of “a North Dakota junction,” and we don’t know which. The drawings are imagined. About the ferry: Wikipedia, “Staten Island Ferry.” About the shop: New York Observer, 2008. About the ironworkers: History.com and NPR. About the bingo: Ballotpedia. About the Big Apple: Barry Popik.")}
      </p>
    </div>
  );
}
