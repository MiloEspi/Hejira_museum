"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useT } from "@/components/i18n/hooks";
import { lyrics } from "@/lib/lyrics";
import { useRadio } from "@/lib/radio";
import { useFollow } from "../song/clock";
import Listen from "../song/Listen";
import Strip, { type Moment } from "../song/Strip";
import { BEGINS, ENDS, PLACES, SONG, STARTS, STOPS, WHOLE, type Fact } from "./places";
import Rink from "./Rink";
import TwoLives from "./TwoLives";

const LINES = lyrics["song-for-sharon"].flat();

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

/** The death of a woman she knew. This isn't drawn as a game: it doesn't move, and there's nothing to tap. */
function Still({ still, lines }: { still: Moment; lines: string[] }) {
  const t = useT();
  return (
    <div className="scene__still">
      <Image src={`/illustrations/${still.art}.svg`} width={800} height={600} alt={t(still.alt)} unoptimized />
      <p lang="en">{lines.map((line) => <span key={line} className="strip__line">{line}</span>)}</p>
      <p>{t("A woman she knew has taken her own life. She doesn’t tell us who, and we don’t need to know.")}</p>
      <p className="scene__help">{t("If you are going through something like this, talk to somebody today. You don’t have to carry it by yourself.")}</p>
    </div>
  );
}

/** One part of the letter. The drawing of what she is singing lights up. */
export default function Scene({ place, sung }: { place: number; sung: number }) {
  const t = useT();
  const sheet = useRef<HTMLElement>(null);
  const { title, gist, lines: [first, last], moments, facts, still, rink } = PLACES[place];
  // The strip begins after what is told apart
  const strip = first + (still ?? rink ?? { lines: 0 }).lines;
  const here = sung >= first && sung < last;
  // Whoever is listening to all of it goes on listening to all of it
  const whole = useRadio((r) => r.slug === SONG && r.status !== "off" && r.until === WHOLE);

  const until = whole ? WHOLE : STOPS[place];
  const leadRef = useFollow<HTMLDivElement>(here && sung < strip ? 0 : -1, sheet);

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
      {strip > first && (
        <div ref={(el) => { leadRef.current[0] = el; }}>
          {still && <Still still={still} lines={LINES.slice(first, strip)} />}
          {rink && <Rink rink={rink} first={first} sung={sung} until={until} />}
        </div>
      )}
      <Strip moments={moments} lines={LINES.slice(strip, last)} slug={SONG} starts={STARTS.slice(strip, last)}
        until={until} sung={here ? sung - strip : -1} sheet={sheet} />
      <Facts facts={facts} />
      {place === PLACES.length - 1 && <TwoLives />}
    </article>
  );
}
