"use client";

import Image from "next/image";
import { useState } from "react";
import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";

const TIMES = [
  {
    label: "What they wanted",
    sharon: { scene: "stage", text: "To be a singer. She had the voice for it." },
    joni: { scene: "farm", text: "To marry a farmer. She went to every wedding in town, to practise." },
  },
  {
    label: "What happened",
    sharon: { scene: "farm", text: "A husband, a family and a farm." },
    joni: { scene: "stage", text: "Gold records, a snake made of diamonds, and a hotel window in New York." },
  },
  {
    label: "What they kept",
    sharon: { scene: "farm-song", text: "She sings, for her friends and her family." },
    joni: { scene: "stage-land", text: "She looks at the land and the sky, and drives straight into them." },
  },
] as const;

type SceneName = (typeof TIMES)[number]["sharon" | "joni"]["scene"];

const SCENES: Record<SceneName, UIText> = {
  farm: "Drawing: a red barn at sunset, and a wedding veil caught on the wire fence",
  stage: "Drawing: an empty stage with a microphone in the light, and an audience waiting",
  "farm-song": "Drawing: the same barn at night, under strings of lights, with somebody singing in the doorway for the neighbours",
  "stage-land": "Drawing: the same stage, but the back wall is open to the fields, the sky and a road",
};

/** How the letter ends: the two girls of the song, and how their plans changed places. */
export default function TwoLives() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const time = TIMES[index];

  return (
    <section className="lives">
      <h5 className="lives__title">{t("Two girls, two plans")}</h5>
      <p>{t("They grew up in the same small town, and each of them got what the other one had asked for.")}</p>
      <div className="facts__names" role="group" aria-label={t("Moments in their lives")}>
        {TIMES.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{t(label)}</button>
        ))}
      </div>
      <div className="lives__both" aria-live="polite">
        {([["Sharon", time.sharon], ["Joni", time.joni]] as const).map(([name, life]) => (
          <div key={name}>
            <Image src={`/illustrations/${life.scene}.svg`} alt={t(SCENES[life.scene])} width={800} height={460} unoptimized />
            <h6>{name}</h6>
            <p>{t(life.text)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
