import type { ReactNode } from "react";
import Image from "next/image";
import type { EncounterData, EncounterPhoto } from "@/lib/encounters";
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
  /** Anything that belongs between the last chapter and the closing text */
  children?: ReactNode;
}

/** A person on the song, told in full: chapters with photographs, like a scrapbook. */
export default function Encounter({ data, children }: Props) {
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
        <article key={chapter.id} className="encounter__chapter">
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
              <p key={text} className="encounter__paragraph">{text}</p>
            ))}
          </div>
        </article>
      ))}

      {children}

      <div className="encounter__closing">
        <h3 className="encounter__title">{data.closing.title}</h3>
        {data.closing.paragraphs.map((text) => (
          <p key={text} className="encounter__paragraph">{text}</p>
        ))}
        <p className="encounter__sources">
          Sources:{" "}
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
