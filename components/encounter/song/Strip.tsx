"use client";

import type { ReactNode, RefObject } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { playSong } from "@/lib/radio";
import { useFollow } from "./clock";
import "@/styles/song-piece.css";

/** One drawing, with the lines it tells */
export interface Moment {
  /** In public/illustrations, without .svg: "ref/ranch" */
  art: string;
  /** How many lines */
  lines: number;
  alt: UIText;
}

interface Props {
  moments: Moment[];
  /** What she sings: one for each line of the moments */
  lines: string[];
  /** The recording that a drawing plays, when each of the lines begins in it, and where this part ends */
  slug: string;
  starts: number[];
  until: number;
  /** The line she is singing, counted from the first of the strip; -1 when she isn't here */
  sung: number;
  /** What holds the strip: the page follows the song only for someone who was looking at it */
  sheet: RefObject<HTMLElement | null>;
  /** A line written in another way, such as the words of another night */
  write?: (line: string, index: number) => ReactNode;
}

/** A part of a song told in drawings. The one she is singing lights up, and tapping one plays it from there. */
export default function Strip({ moments, lines, slug, starts, until, sung, sheet, write }: Props) {
  const t = useT();
  const strip = moments.map((moment, i) => ({ ...moment, before: moments.slice(0, i).reduce((n, m) => n + m.lines, 0) }));
  const now = strip.findLastIndex((moment) => sung >= moment.before);
  const places = useFollow<HTMLLIElement>(now, sheet);

  return (
    <ol className={`strip${now >= 0 ? " strip--on" : ""}`}>
      {strip.map((moment, i) => (
        <li key={moment.art} ref={(el) => { places.current[i] = el; }} className={`strip__moment${now === i ? " strip__moment--now" : ""}`}>
          <button type="button" className="strip__picture" onClick={() => playSong(slug, starts[moment.before], until)} title={t("Hear it from here")}>
            <Image src={`/illustrations/${moment.art}.svg`} width={800} height={600} alt={t(moment.alt)} unoptimized />
          </button>
          <p className="strip__lines" lang="en">
            {lines.slice(moment.before, moment.before + moment.lines).map((line, l) => {
              const index = moment.before + l;
              return (
                <span key={index} className={`strip__line${sung === index ? " strip__line--sung" : ""}`}>
                  {write ? write(line, index) : line}
                </span>
              );
            })}
          </p>
        </li>
      ))}
    </ol>
  );
}
