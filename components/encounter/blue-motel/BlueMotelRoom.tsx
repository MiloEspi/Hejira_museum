"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import Link from "@/components/i18n/LocaleLink";
import { lyrics } from "@/lib/lyrics";
import { playSong, useRadio } from "@/lib/radio";
import { isStill, useMoveSong, useSungLine } from "../song/clock";
import Listen from "../song/Listen";
import Spot from "../song/Spot";
import SungLine from "../song/SungLine";
import { END, LAID, MOMENTS, PANES, STARTS, type Box, type Choice } from "./moments";
import "@/styles/blue-motel.css";

const SONG = "blue-motel";
const LINES = lyrics["blue-motel-room"].flat();
/** Nothing in particular: the whole room */
const ALL = -1;
/** Each light comes on a moment before its line, as she takes breath */
const LIT = MOMENTS.map(({ from }) => from - 0.25);
const TABLE = MOMENTS.findIndex(({ id }) => id === "table");

const place = ([left, top, width, height]: Box): CSSProperties => ({ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` });

/** Moves the room so that this point is in the middle, without showing what there is beyond its walls */
function camera([x, y, zoom]: [number, number, number]) {
  const shift = (at: number) => Math.min(0, Math.max(100 - 100 * zoom, 50 - at * zoom));
  return { "--shift-x": `${shift(x)}%`, "--shift-y": `${shift(y)}%`, "--zoom": zoom } as CSSProperties;
}

/** When a moment gives way to the next one, in seconds. A little before, or the next one would light up at the end. */
const untilOf = (moment: number) => (moment + 1 < MOMENTS.length ? MOMENTS[moment + 1].from - 0.7 : END);

/** A motel room at night. Each thing lights up when she names it, or when it is touched. */
export default function BlueMotelRoom() {
  const t = useT();
  const sung = useSungLine(SONG, STARTS);
  const singing = useSungLine(SONG, LIT);
  // Whoever comes in while the song is on finds the light where she is
  const [open, setOpen] = useState(singing);
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set(singing === ALL ? [] : [singing]));
  /** What has been pressed in the text: on the table, both things can be there */
  const [chosen, setChosen] = useState<Choice["id"][]>([]);
  /** The lights are heavy: they come when the dark room is here, so only for whoever gets this far down */
  const [dark, setDark] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const things = useRef<HTMLOListElement>(null);
  /** On a phone, whoever moves the room by hand is left in peace until they touch something */
  const byHand = useRef(false);

  const playing = useRadio((r) => r.slug === SONG && r.status === "playing");
  const moveSong = useMoveSong(SONG);

  const show = (moment: number) => {
    setOpen(moment);
    if (moment !== open) setChosen([]);
    if (moment !== ALL && !seen.has(moment)) setSeen(new Set([...seen, moment]));
  };

  // The song turns the lights on
  const [heard, setHeard] = useState(singing);
  if (singing !== heard) {
    setHeard(singing);
    if (singing !== ALL) show(singing);
  }
  // And it lays things down on the table, when somebody is looking at it
  const [heardLine, setHeardLine] = useState(sung);
  if (sung !== heardLine) {
    setHeardLine(sung);
    if (singing === TABLE && open === TABLE) setChosen(LAID.filter(({ id, line }) => sung >= line || chosen.includes(id)).map(({ id }) => id));
  }

  const moment = open === ALL ? undefined : MOMENTS[open];

  const choose = (moment: number) => {
    byHand.current = false;
    show(moment);
    if (moment === ALL) return;
    const { from } = MOMENTS[moment];
    if (playing) playSong(SONG, from, END);
    else moveSong(from);
  };

  // On a phone the room is wider than the screen, and it goes to what is lit
  useEffect(() => {
    const el = frame.current;
    if (!el || byHand.current) return;
    const at = open === ALL ? 50 : MOMENTS[open].look[0];
    el.scrollTo({ left: (el.scrollWidth * at) / 100 - el.clientWidth / 2, behavior: open === ALL || isStill() ? "instant" : "smooth" });
  }, [open]);

  // Its button too: there, they are all in one row that is wider than the screen
  useEffect(() => {
    const row = things.current;
    const button = row?.children[open] as HTMLElement | undefined;
    if (!row || !button) return;
    row.scrollTo({ left: button.offsetLeft - row.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: isStill() ? "instant" : "smooth" });
  }, [open]);

  const press = (id: Choice["id"]) => {
    if (chosen.includes(id)) setChosen(chosen.filter((other) => other !== id));
    else setChosen(moment?.both ? [...chosen, id] : [id]);
  };

  const withKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(MOMENTS.length - 1, Math.max(0, open + step));
    choose(next);
    // The frame around what has the keyboard goes along with the light
    event.currentTarget.querySelectorAll<HTMLElement>(".motel__thing")[next].focus({ preventScroll: true });
  };

  const from = moment ? moment.from : 0;
  // Before the song is on, the first line of what is lit. While she sings without words, none.
  const line = open === singing || !moment ? (moment && moment.line === undefined ? undefined : LINES[sung]) : moment.line === undefined ? undefined : LINES[moment.line];
  const said = moment && (moment.both && chosen.length === 2 ? moment.both : moment.choices?.find(({ id }) => id === chosen[0])?.text ?? moment.text);

  return (
    <div className="motel" onKeyDown={withKeys}>
      <div className="motel__intro">
        <h3 className="motel__heading">{t("The room lights up as she sings")}</h3>
        <p>{t("It’s night, and it’s raining in Georgia. She’s alone in a motel, writing to the man she has left. Press play, and each thing lights up when she names it. Or touch what you like, in any order.")}</p>
      </div>

      <div className="motel__table">
        <div
          ref={frame}
          className="motel__frame"
          onTouchMove={() => { byHand.current = true; }}
          onWheel={(event) => { if (event.deltaX) byHand.current = true; }}
        >
          <div className="motel__room" style={camera(moment?.look ?? [50, 50, 1])}>
            <Image
              src="/illustrations/blue-motel/room.webp" width={2400} height={1440} sizes="(max-width: 860px) 200vw, 1500px" className="motel__dark" onLoad={() => setDark(true)}
              alt={t("A motel room at night, almost dark. She sits on the bed with her back to us, and looks at the rain in the window.")}
            />
            {dark && MOMENTS.map(({ id, picture, light }, i) => (
              <Image
                key={id} src={`/illustrations/blue-motel/${picture ?? id}.webp`} alt="" width={Math.round(light[2] * 24)} height={Math.round(light[3] * 14.4)}
                sizes={`(max-width: 860px) ${Math.round(light[2] * 2)}vw, ${Math.round(light[2] * 15)}px`}
                loading="eager" style={place(light)}
                className={`motel__light motel__light--${id}${open === i ? " motel__light--on" : seen.has(i) ? ` motel__light--seen${open === ALL ? " motel__light--all" : ""}` : ""}${id === "blue" && open === ALL && !seen.size ? " motel__light--first" : ""}`}
              />
            ))}
            {dark && LAID.map(({ id, box }) => (
              <Image
                key={id} src={`/illustrations/blue-motel/${id}.webp`} alt="" width={Math.round(box[2] * 24)} height={Math.round(box[3] * 14.4)}
                sizes={`(max-width: 860px) ${Math.round(box[2] * 2)}vw, ${Math.round(box[2] * 15)}px`}
                loading="eager" style={place(box)} className={`motel__light${open === TABLE && chosen.includes(id) ? " motel__light--on" : ""}`}
              />
            ))}
            <div className={`motel__rain${moment?.id === "window" || moment?.id === "sign" ? " motel__rain--on" : ""}`} aria-hidden="true">
              {PANES.map((pane) => <span key={pane.join()} style={place(pane)} />)}
            </div>
            {MOMENTS.flatMap(({ id, name, spots }, i) => spots.map((box) => (
              <Spot key={`${id}-${box[0]}`} name={t(name)} box={box} open={open === i} lit={singing === i} onOpen={() => choose(i)} />
            )))}
          </div>
        </div>

        <div className="motel__side">
          <Listen slug={SONG} from={from} until={END} label={moment ? "Play from here" : "Play the song"} onStart={() => { byHand.current = false; }} />
          {(line || moment || playing) && <SungLine line={line} />}
          <div className="motel__card" aria-live="polite">
            {moment ? (
              <>
                <h4>{t(moment.title)}</h4>
                {moment.choices && (
                  <div className="motel__choices">
                    {moment.choices.map(({ id, label }) => (
                      <button key={id} type="button" aria-pressed={chosen.includes(id)} onClick={() => press(id)}>{t(label)}</button>
                    ))}
                  </div>
                )}
                <p>{t(said ?? moment.text)}</p>
              </>
            ) : (
              <p>{t(seen.size === MOMENTS.length ? "You’ve lit everything in the room. The phone still hasn’t rung." : "The room is waiting. Everything she sings about is already in it.")}</p>
            )}
          </div>
          {moment && <Listen slug={SONG} from={from} until={untilOf(open)} label="Hear only this part" />}
        </div>

        <ol ref={things} className="motel__things">
          {MOMENTS.map(({ id, name }, i) => (
            <li key={id}>
              <button type="button" aria-pressed={open === i} className={seen.has(i) ? "motel__thing motel__thing--seen" : "motel__thing"} onClick={() => choose(i)}>{t(name)}</button>
            </li>
          ))}
          <li><button type="button" aria-pressed={open === ALL} className="motel__thing" onClick={() => choose(ALL)}>{t("The whole room")}</button></li>
        </ol>
      </div>

      <p className="motel__footnote">
        {t("This room is imagined. All we know about the real one is what she says in the song, and that it was at the DeSoto Beach Motel.")}
        <br />
        {t("John Guerin plays the drums on this song, and on three more of the record.")}{" "}
        <Link href="/musician/john-guerin">{t("Who he was")}</Link>
      </p>
    </div>
  );
}
