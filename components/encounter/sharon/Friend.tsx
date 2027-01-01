import type { ReactNode } from "react";
import Image from "next/image";
import type { EncounterData } from "@/lib/encounters";
import { translateIn, type Locale } from "@/lib/i18n";
import Prose from "@/components/shared/Prose";
import SharonSings from "./SharonSings";
import TwoLives from "./TwoLives";
import "@/styles/encounter.css";
import "@/styles/sharon.css";

/** Sharon Bell. There is no photograph of her that could be used, so her story is told with drawings, and always from behind. */
export default function Friend({ data, locale, children }: { data: EncounterData; locale: Locale; children?: ReactNode }) {
  const t = translateIn(locale);
  const [girls, record] = data.chapters;

  return (
    <section id="encounter" className="encounter friend" aria-labelledby="encounter-name">
      <header className="encounter__header">
        <p className="friend__kicker">{data.role} · {data.years}</p>
        <h2 id="encounter-name" className="encounter__name">{data.name}</h2>
        <p className="encounter__lead">{data.lead}</p>
      </header>

      <article className="friend__girls">
        <Image src="/illustrations/sharon/two-girls.svg" width={1200} height={620} unoptimized
          alt={t("Two little girls, from behind and holding hands, wave at the steam train that comes into their town at sunset. The grain elevators are pink")} />
        <div>
          <p className="friend__kicker">{girls.date}</p>
          <h3 className="friend__title">{girls.title}</h3>
        </div>
        {girls.paragraphs.map((text) => <p key={text}><Prose text={text} /></p>)}
      </article>

      <TwoLives />

      <article className="friend__record">
        <Image src="/illustrations/sharon/her-record.svg" width={800} height={600} unoptimized
          alt={t("A record goes round on a player in the kitchen of a farm, at sunset. Beside it there is a letter that came by plane")} />
        <div>
          <p className="friend__kicker">{record.date}</p>
          <h3 className="friend__title">{record.title}</h3>
          {record.paragraphs.map((text) => <p key={text}><Prose text={text} /></p>)}
          <SharonSings />
          <p className="friend__note">{t("On the record her name is Sharon Veer. It was shared on YouTube by Prairie to Pine, a project that looks after the old records of Saskatchewan.")}</p>
        </div>
      </article>

      <div className="friend__end">
        <h3 className="friend__title">{data.closing.title}</h3>
        {data.closing.paragraphs.map((text) => <p key={text}><Prose text={text} /></p>)}
        <p className="encounter__sources">
          {data.translationNote && <>{data.translationNote} </>}
          {t("Sources:")}{" "}
          {data.sources.map((source, i) => (
            <span key={source.url}>
              {i > 0 && " · "}
              <a href={source.url} target="_blank" rel="noreferrer">{source.name}</a>
            </span>
          ))}
        </p>
      </div>

      {children}
    </section>
  );
}
