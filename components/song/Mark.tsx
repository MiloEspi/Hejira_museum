"use client";

import { useState, type RefObject } from "react";
import type { Clip } from "@/lib/guitar";
import ChordBox from "./ChordBox";
import type { ClipPlayer } from "./ClipPolaroid";
import { save } from "./marks";

/** The finger is a little late: what is heard has already started */
const REACTION = 0.25;

interface Props {
  move: string;
  clip: Clip;
  shapes: { frets: string; says: string }[];
  marked?: [number, number][];
  player: RefObject<Map<number, ClipPlayer>>;
  index: number;
  /** How the chord should sound, strummed here */
  likeThis: (step: number) => void;
  quiet: () => void;
}

/**
 * For whoever keeps the site, not for visitors, so it is in Spanish only. There is nothing to recognise:
 * one button, pressed every time the sound changes. The chords come in the order of the drawings.
 */
export default function Mark({ move, clip, shapes, marked, player, index, likeThis, quiet }: Props) {
  const [times, setTimes] = useState<number[] | null>(null);
  const [slow, setSlow] = useState(true);
  const [copied, setCopied] = useState("");
  const clips = () => player.current.get(index);

  const begin = () => {
    quiet();
    setTimes([]);
    const from = Math.max(0, (clip.chords?.[0]?.[0] ?? clip.from) - 4);
    clips()?.play(from, from + 180, slow ? 0.75 : 1);
  };

  const press = () => {
    const now = clips()?.now();
    if (!times || now === undefined) return;
    const next = [...times, Math.round(Math.max(0, now - REACTION * (slow ? 0.75 : 1)) * 10) / 10];
    if (next.length <= shapes.length) return setTimes(next);
    clips()?.pause();
    setTimes(null);
    save(move, shapes.map((_, step) => [next[step], next[step + 1]]));
  };

  const stopHere = () => {
    clips()?.pause();
    setTimes(null);
  };

  const copy = async () => {
    const text = localStorage.getItem("hejira-chord-marks") ?? "{}";
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Copiado. Pegalo en el chat.");
    } catch {
      setCopied(text);
    }
  };

  const expected = times ? shapes[Math.min(times.length, shapes.length - 1)] : null;

  return (
    <div className="mark">
      {!times ? (
        <>
          <p>{marked ? "Ya lo marcaste. Compará cada acorde:" : "Poné el video y apretá el botón grande cada vez que cambie el sonido. No hace falta saber qué acorde es."}</p>
          <button type="button" className="mark__big" onClick={begin}>{marked ? "Marcar de nuevo" : "Empezar"}</button>
          <label><input type="checkbox" checked={slow} onChange={(event) => setSlow(event.target.checked)} /> Más lento</label>
          {marked && (
            <>
              <ol>
                {marked.map(([from, until], step) => (
                  <li key={step}>
                    <b>{step + 1}</b>
                    <button type="button" onClick={() => { quiet(); clips()?.play(from, until); }}>▶ Lo que marcaste</button>
                    <button type="button" onClick={() => likeThis(step)}>♪ Cómo debería sonar</button>
                  </li>
                ))}
              </ol>
              <button type="button" onClick={copy}>Copiar mis marcas</button>
              <p role="status">{copied}</p>
            </>
          )}
        </>
      ) : (
        <>
          <div className="mark__next">
            {times.length < shapes.length && expected && <ChordBox frets={expected.frets} />}
            <p>{times.length < shapes.length ? "Mirá la mano: se tiene que parecer a este dibujo." : "Falta uno: apretá cuando ese acorde termine."}</p>
          </div>
          <button type="button" className="mark__big" onClick={press}>
            {times.length === 0 ? "Empieza el 1" : times.length < shapes.length ? `Cambió: empieza el ${times.length + 1}` : "Terminó"}
          </button>
          <button type="button" onClick={stopHere}>Cancelar</button>
        </>
      )}
    </div>
  );
}
