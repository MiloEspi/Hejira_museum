"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/i18n/hooks";
import Rich from "@/components/shared/Rich";
import { audioContext } from "@/components/song/pluck";

const OPEN_STRING = 110;
const NECK = { left: 24, width: 932 };
const NOTES = ["A", "A sharp", "B", "C", "C sharp", "D", "D sharp", "E", "F", "F sharp", "G", "G sharp", "A"] as const;

/** Where a semitone falls between the end of the neck (0) and the octave (1), and back */
const toPosition = (semitone: number) => 2 * (1 - 2 ** (-semitone / 12));
const toSemitone = (position: number) => -12 * Math.log2(1 - position / 2);
/** Rounded, because server and browser don't agree on the last decimals */
const x = (position: number) => Math.round((NECK.left + position * NECK.width) * 10) / 10;

type Voice = { osc: OscillatorNode; gain: GainNode };

/** One bass string to slide along: with the frets on it goes in steps, without them it sings. */
export default function FretlessNeck() {
  const t = useT();
  const [frets, setFrets] = useState(true);
  const [position, setPosition] = useState(toPosition(3.5));
  const voice = useRef<Voice | null>(null);
  const silence = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => {
    clearTimeout(silence.current);
    voice.current?.osc.stop();
  }, []);

  const semitone = toSemitone(position);
  const note = t(NOTES[Math.min(12, frets ? Math.ceil(semitone - 0.02) : Math.round(semitone))]);
  const inTune = Math.abs(semitone - Math.round(semitone)) < 0.12;

  const sound = (at: number, hold = 380) => {
    const ctx = audioContext();
    if (!voice.current) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      filter.frequency.value = 620;
      gain.gain.value = 0;
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start();
      voice.current = { osc, gain };
    }
    const { osc, gain } = voice.current;
    const pitch = frets ? Math.ceil(toSemitone(at) - 0.02) : toSemitone(at);
    osc.frequency.setTargetAtTime(OPEN_STRING * 2 ** (pitch / 12), ctx.currentTime, frets ? 0.001 : 0.025);
    gain.gain.setTargetAtTime(0.3, ctx.currentTime, 0.02);
    clearTimeout(silence.current);
    silence.current = setTimeout(() => gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12), hold);
  };

  const move = (at: number) => {
    setPosition(at);
    sound(at);
  };

  return (
    <div className="piece piece--jaco">
      <div className="piece__intro">
        <h3 className="piece__heading">{t("Take the frets out")}</h3>
        <p>
          {t("This is one string of a bass. Drag your finger along it, first with the frets in, and then the way Jaco had it.")}
        </p>
      </div>

      <div className="piece__choices" role="group" aria-label={t("The neck of the bass")}>
        <button type="button" aria-pressed={frets} onClick={() => setFrets(true)}>{t("With frets")}</button>
        <button type="button" aria-pressed={!frets} onClick={() => setFrets(false)}>{t("Without frets")}</button>
      </div>

      <div className="neck">
        <svg viewBox="0 0 980 170" aria-hidden="true">
          <rect x="0" y="22" width="980" height="126" fill={frets ? "#5a3a25" : "#3a2417"} />
          <path d="M0 52 C240 44 420 62 980 50 M0 96 C300 106 640 84 980 100 M0 130 C260 122 600 138 980 128" stroke="#000" strokeOpacity=".18" strokeWidth="3" fill="none" />
          <rect x="6" y="22" width="14" height="126" fill="#efe4c8" />
          {Array.from({ length: 12 }, (_, i) => x(toPosition(i + 1))).map((at) => (
            <rect key={at} x={at - 3} y="22" width={frets ? 6 : 2} height="126" fill={frets ? "#d9d5c7" : "#8a6a4c"} />
          ))}
          {[3, 5, 7, 9].map((fret) => (
            <circle key={fret} cx={(x(toPosition(fret)) + x(toPosition(fret - 1))) / 2} cy="122" r="6" fill="#efe4c8" />
          ))}
          <rect x="0" y="82" width="980" height="6" fill="#c9c4b4" />
          <circle cx={x(position)} cy="85" r="24" fill="#e2744a" stroke="#f7ecd4" strokeWidth="4" />
        </svg>
        <input
          type="range"
          min={0}
          max={1}
          step={0.002}
          value={position}
          onChange={(e) => move(Number(e.target.value))}
          onPointerDown={() => sound(position)}
          aria-label={t("Your finger on the string")}
          aria-valuetext={note}
        />
      </div>

      <p className="piece__text" aria-live="polite">
        <Rich text={frets
          ? t("You hear **{note}**. Between one bar and the next, the note doesn’t change. The frets are doing the listening for you.", { note })
          : inTune
            ? t("That’s **{note}**. Nothing told you except your ear.", { note })
            : t("You’re **near {note}**, and not on it. This is the place that a bass with frets can’t reach.", { note })} />
      </p>
    </div>
  );
}
