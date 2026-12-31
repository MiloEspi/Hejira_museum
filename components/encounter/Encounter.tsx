import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import type { EncounterData, EncounterPhoto } from "@/lib/encounters";
import { translateIn, type Locale } from "@/lib/i18n";
import Prose from "@/components/shared/Prose";
import "@/styles/encounter.css";

export function PhotoCredit({ photo }: { photo: EncounterPhoto }) {
  return (
    <figcaption className="encounter__caption">
      {photo.caption}{" "}
      <a href={photo.creditUrl} target="_blank" rel="noreferrer" className="encounter__credit">
        {photo.credit}
      </a>
    </figcaption>
  );
}

interface Props {
  data: EncounterData;
  locale: Locale;
  /** The interactive piece of the story, placed after data.interludeAfter */
  children?: ReactNode;
}

/** A person on the song, told in full: chapters with photographs, like a scrapbook. */
export default function Encounter({ data, locale, children }: Props) {
  const interludeAfter = data.interludeAfter ?? data.chapters.at(-1)?.id;

  return (
    <section id="encounter" className="encounter" aria-labelledby="encounter-name">
      <header className="encounter__header">
        <p className="encounter__kicker">
          {data.role} · {data.years}
        </p>
        <h2 id="encounter-name" className="encounter__name">{data.name}</h2>
        <p className="encounter__lead">{data.lead}</p>
      </header>

      {data.chapters.map((chapter) => (
        <Fragment key={chapter.id}>
        <article className="encounter__chapter">
          <div className="encounter__photos">
            {chapter.photos.map((photo) => (
              <figure key={photo.src} className="encounter__figure">
                <Image
                  src={photo.src}
                  width={photo.width}
                  height={photo.height}
                  alt={photo.alt}
                  sizes="(max-width: 768px) 88vw, 460px"
                  className="encounter__photo"
                />
                <PhotoCredit photo={photo} />
              </figure>
            ))}
          </div>
          <div className="encounter__text">
            <p className="encounter__date">{chapter.date}</p>
            <h3 className="encounter__title">{chapter.title}</h3>
            {chapter.paragraphs.map((text) => (
              <p key={text} className="encounter__paragraph"><Prose text={text} /></p>
            ))}
          </div>
        </article>
        {chapter.id === interludeAfter && children}
        </Fragment>
      ))}

      <div className="encounter__closing">
        <h3 className="encounter__title">{data.closing.title}</h3>
        {data.closing.paragraphs.map((text) => (
          <p key={text} className="encounter__paragraph"><Prose text={text} /></p>
        ))}
        <p className="encounter__sources">
          {data.translationNote && <>{data.translationNote} </>}
          {translateIn(locale)("Sources:")}{" "}
          {data.sources.map((source, i) => (
            <span key={source.url}>
              {i > 0 && " · "}
              <a href={source.url} target="_blank" rel="noreferrer">{source.name}</a>
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
