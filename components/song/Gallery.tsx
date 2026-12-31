"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import type { Photo } from "@/lib/photos";

/**
 * The pictures at the end of a song, like prints on a page of a scrapbook.
 * Each one keeps its own shape. Click it, or press Enter, to see it large.
 */
export default function Gallery({ photos }: { photos: Photo[] }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const opener = useRef(0);
  const [index, setIndex] = useState<number | null>(null);
  const photo = index === null ? null : photos[index];

  const open = (i: number) => {
    opener.current = i;
    // The picture and its buttons have to be there first, so that the focus has somewhere to go
    flushSync(() => setIndex(i));
    if (!dialog.current?.open) dialog.current?.showModal();
    closeButton.current?.focus();
  };
  const close = () => dialog.current?.close();
  const step = (by: number) => setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length));

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else return;
    e.preventDefault();
  };

  return (
    <>
      <ul className="gallery">
        {photos.map((item, i) => (
          <li key={item.src} className="gallery__item" style={{ "--ratio": item.width / item.height } as CSSProperties}>
            <figure>
              <button
                type="button"
                ref={(el) => { thumbs.current[i] = el; }}
                className="gallery__open"
                onClick={() => open(i)}
                aria-label={t("See the picture larger: {what}", { what: item.alt })}
              >
                <Image src={item.src} width={item.width} height={item.height} alt="" sizes="(max-width: 700px) 92vw, 560px" className="gallery__photo" />
              </button>
              <Caption photo={item} />
            </figure>
          </li>
        ))}
      </ul>

      {/* A click anywhere but the picture closes it */}
      <dialog
        ref={dialog}
        className="gallery-view"
        aria-label={t("Picture, larger")}
        data-lenis-prevent
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onKeyDown={onKeyDown}
        onClose={() => {
          // The browser reports a close late: another picture may be open by now
          if (dialog.current?.open) return;
          setIndex(null);
          thumbs.current[opener.current]?.focus();
        }}
      >
        {photo && (
          <>
            <figure key={photo.src} aria-live="polite">
              <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(max-width: 1200px) 92vw, 1100px" className="gallery-view__photo" />
              <Caption photo={photo} />
            </figure>
            <div className="gallery-view__bar">
              <button type="button" onClick={() => step(-1)} aria-label={t("Previous picture")}>←</button>
              <button type="button" ref={closeButton} onClick={close} className="gallery-view__close">{t("Close")}</button>
              <button type="button" onClick={() => step(1)} aria-label={t("Next picture")}>→</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}

function Caption({ photo }: { photo: Photo }) {
  return (
    <figcaption className="gallery__caption">
      {photo.caption}
      <a href={photo.creditUrl} target="_blank" rel="noreferrer" className="gallery__credit">{photo.credit}</a>
    </figcaption>
  );
}
