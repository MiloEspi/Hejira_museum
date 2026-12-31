"use client";

import { useRef, useState } from "react";
import { useT } from "@/components/i18n/hooks";
import { lyrics } from "@/lib/lyrics";
import { useRadio } from "@/lib/radio";
import Listen from "../song/Listen";
import Strip from "../song/Strip";
import { BEGINS, ENDS, PLACES, SONG, STARTS, STOPS, WHOLE, type Fact } from "./places";

const LINES = lyrics["song-for-sharon"].flat();
/** The death of a woman she knew. Nothing here is drawn as a game, moves, or can be tapped. */
const HARD = [33, 37];

/** What there is to know about the drawings, one thing at a time */
function Facts({ facts }: { facts: Fact[] }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  const fact = open === null ? null : facts[open];
  return (
    <section className="facts">
      <h5 className="facts__title">{t("In the drawings")}</h5>
      <div className="facts__names">
        {facts.map(({ name }, i) => (
          <button key={name} type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{t(name)}</button>
        ))}
      </div>
      <div aria-live="polite">
        {fact && (
          <div className="facts__text">
            <p>{t(fact.text)}</p>
            <Listen key={fact.name} slug={SONG} from={STARTS[fact.line]} until={ENDS[fact.line] + 0.3} label="Hear this line" />
          </div>
        )}
      </div>
    </section>
  );
}

/** The words of a part that has no drawings yet */
function Words({ first, last, sung }: { first: number; last: number; sung: number }) {
  const t = useT();
  const line = (index: number) => (
    <span key={index} className={`strip__line${sung === index ? " strip__line--sung" : ""}`}>{LINES[index]}</span>
  );
  const between = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => line(from + i));
  const hard = first === HARD[0];
  return (
    <div className="scene__words">
      {hard && (
        <div className="scene__hard">
          <p lang="en">{LINES.slice(HARD[0], HARD[1]).map((words) => <span key={words} className="strip__line">{words}</span>)}</p>
          <p className="scene__help">{t("If you are going through something like this, talk to somebody today. You don’t have to carry it by yourself.")}</p>
        </div>
      )}
      <p lang="en">{between(hard ? HARD[1] : first, last)}</p>
      <p className="scene__soon">{t("The drawings of this part are still to come.")}</p>
    </div>
  );
}

/** One part of the letter. The drawing of what she is singing lights up. */
export default function Scene({ place, sung }: { place: number; sung: number }) {
  const t = useT();
  const sheet = useRef<HTMLElement>(null);
  const { title, gist, lines: [first, last], moments, facts } = PLACES[place];
  const here = sung >= first && sung < last;
  // Whoever is listening to all of it goes on listening to all of it
  const whole = useRadio((r) => r.slug === SONG && r.status !== "off" && r.until === WHOLE);

  return (
    <article ref={sheet} className="scene">
      <header className="scene__head">
        <h4 className="scene__title"><span>{place + 1}</span> {t(title)}</h4>
        <p className="scene__gist">{t(gist)}</p>
      </header>
      <div className="scene__play">
        <Listen slug={SONG} from={place ? BEGINS[place] : 0} until={WHOLE} label={place ? "Hear the song from here" : "Hear the whole song|letter"} />
        <Listen slug={SONG} from={BEGINS[place]} until={STOPS[place]} label="Only this part" />
      </div>
      {moments ? (
        <Strip moments={moments} lines={LINES.slice(first, last)} slug={SONG} starts={STARTS.slice(first, last)}
          until={whole ? WHOLE : STOPS[place]} sung={here ? sung - first : -1} sheet={sheet} />
      ) : <Words first={first} last={last} sung={sung} />}
      {facts && <Facts facts={facts} />}
    </article>
  );
}
