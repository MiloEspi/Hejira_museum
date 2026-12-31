"use client";

import { useRef } from "react";
import Image from "next/image";
import type { Note } from "@/lib/song-content";
import { useT } from "@/components/i18n/hooks";
import ReferenceDrawing from "./ReferenceDrawings";
import Marked from "./Marked";

/**
 * The explanation under a few lines of the song. Its picture is small:
 * point at it to see it large beside the lyrics, click to open it.
 */
export default function LyricNote({ note }: { note: Note }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const { photo, drawing } = note;

  const caption = photo && (
    <figcaption className="ref__caption">
      {photo.caption}{" "}
      <a href={photo.creditUrl} target="_blank" rel="noreferrer">{photo.credit}</a>
    </figcaption>
  );
  const large = photo ? (
    <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(max-width: 768px) 92vw, 640px" className="note__large" />
  ) : (
    drawing && <ReferenceDrawing name={drawing} still={drawing !== "trails" && drawing !== "cellar-piano"} />
  );

  return (
    <div className="note">
      {large && (
        <>
          <button
            type="button"
            className="note__thumb"
            onClick={() => dialog.current?.showModal()}
            aria-label={t("See the picture larger: {what}", { what: photo?.caption ?? t("drawing") })}
          >
            {photo ? (
              <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="180px" className="note__small" style={{ objectPosition: photo.position }} />
            ) : drawing && <ReferenceDrawing name={drawing} still />}
          </button>
          <figure className="note__peek" aria-hidden="true">
            {large}
            {caption}
          </figure>
          {/* A click anywhere but the picture closes it */}
          <dialog ref={dialog} className="note__dialog" onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
            <figure>
              {large}
              {caption}
            </figure>
            <button type="button" onClick={() => dialog.current?.close()} className="note__close">{t("Close")}</button>
          </dialog>
        </>
      )}
      <p><Marked text={note.text} marks={note.marks} /></p>
    </div>
  );
}
