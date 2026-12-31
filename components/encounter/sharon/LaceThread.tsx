"use client";

import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import { lyrics } from "@/lib/lyrics";
import Listen from "../song/Listen";
import { ENDS, LACE, SONG, STARTS } from "./places";

const LINES = lyrics["song-for-sharon"].flat();

/** Only the lace: the dress, and the four times she names it */
export default function LaceThread({ sung }: { sung: number }) {
  const t = useT();
  return (
    <article className="scene">
      <header className="scene__head">
        <h4 className="scene__title">{t("The lace thread")}</h4>
        <p className="scene__gist">{t("It starts at the dress. After that, she names the lace four times, and each time it’s something else.")}</p>
      </header>
      <div className="lace">
        <Image src="/illustrations/ref/dress-window.svg" width={800} height={600} unoptimized className="lace__dress"
          alt={t("A long white wedding dress in a shop window, with Joni’s reflection in the glass")} />
        <ol className="lace__times">
          {LACE.map(({ line, when, means }) => (
            <li key={line} className={sung === line ? "lace__time lace__time--sung" : "lace__time"}>
              <p className="lace__when">{t(when)}</p>
              <p className="lace__line" lang="en">{LINES[line]}</p>
              <p>{t(means)}</p>
              <Listen slug={SONG} from={STARTS[line]} until={ENDS[line] + 0.3} label="Hear this line" />
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}
