import Image from "next/image";
import type { Reference } from "@/lib/song-content";
import ReferenceDrawing from "./ReferenceDrawings";

/** One thing the song mentions: a picture of it, and what it is. */
export default function ReferencePlate({ reference }: { reference: Reference }) {
  const { term, summary, details, date, location, photo, drawing } = reference;
  const where = [location, date].filter(Boolean).join(" · ");

  return (
    <article className="ref">
      {photo && (
        <figure className="ref__plate">
          <Image
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            sizes="(max-width: 768px) 92vw, 560px"
            className="ref__photo"
            style={{ objectPosition: photo.position }}
          />
          <figcaption className="ref__caption">
            {photo.caption}{" "}
            <a href={photo.creditUrl} target="_blank" rel="noreferrer">{photo.credit}</a>
          </figcaption>
        </figure>
      )}
      {drawing && (
        <div className="ref__plate">
          <ReferenceDrawing name={drawing} />
        </div>
      )}
      <div>
      <h3 className="ref__term">{term}</h3>
      {where && <p className="ref__where">{where}</p>}
      <p className="ref__summary">{summary}</p>
      <p className="ref__details">{details}</p>
      </div>
    </article>
  );
}
