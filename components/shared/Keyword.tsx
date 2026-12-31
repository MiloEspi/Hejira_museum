"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import type { KeywordEntry } from "@/lib/keywords";
import ReferenceDrawing from "@/components/song/ReferenceDrawings";
import "@/styles/keyword.css";

const CARD_WIDTH = 320;
const GAP = 10;

/** Beside the word, on whichever side has more room, and never past the edge of the screen */
function placeCard(word: DOMRect): CSSProperties {
  const width = Math.min(CARD_WIDTH, window.innerWidth - 2 * GAP);
  const left = Math.max(GAP, Math.min(word.left + word.width / 2 - width / 2, window.innerWidth - width - GAP));
  const above = word.top > window.innerHeight - word.bottom;
  return above
    ? { left, width, bottom: window.innerHeight - word.top + GAP }
    : { left, width, top: word.bottom + GAP };
}

/** A word of the story that explains itself: point at it for a card, click a picture to see it large. */
export default function Keyword({ phrase, entry }: { phrase: string; entry: KeywordEntry }) {
  const t = useT();
  const { text, photo, drawing } = entry;
  const hasPicture = !!(photo || drawing);
  const [card, setCard] = useState<CSSProperties | null>(null);
  // The dialog is made on the first click, and stays
  const [hasDialog, setHasDialog] = useState(false);
  const word = useRef<HTMLSpanElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const id = useId();

  const show = () => word.current && setCard(placeCard(word.current.getBoundingClientRect()));
  const hide = () => setCard(null);
  const showLarge = () => {
    dialog.current?.showModal();
    closeButton.current?.focus();
  };
  const open = () => {
    if (!hasPicture) return show();
    hide();
    if (hasDialog) showLarge();
    else setHasDialog(true);
  };

  useEffect(() => {
    if (!card) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setCard(null); };
    const onPress = (e: Event) => { if (!word.current?.contains(e.target as Node)) setCard(null); };
    const onScroll = () => setCard(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPress);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPress);
      window.removeEventListener("scroll", onScroll);
    };
  }, [card]);

  useEffect(() => {
    if (!hasDialog) return;
    dialog.current?.showModal();
    closeButton.current?.focus();
  }, [hasDialog]);

  const picture = (sizes: string) =>
    photo ? (
      <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes={sizes} className="keyword-picture" style={{ objectPosition: photo.position }} />
    ) : (
      drawing && <ReferenceDrawing name={drawing} still />
    );
  const explanation = text ?? photo?.caption;

  return (
    <>
      {/* Not a <button>: those can’t break across two lines of text */}
      <span
        ref={word}
        role="button"
        tabIndex={0}
        className={`keyword keyword--more${hasPicture ? " keyword--picture" : ""}`}
        aria-describedby={card ? id : undefined}
        aria-haspopup={hasPicture ? "dialog" : undefined}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") show(); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") hide(); }}
        onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) show(); }}
        onBlur={hide}
        onClick={open}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          open();
        }}
      >
        {phrase}
      </span>
      {card && createPortal(
        <div id={id} role="tooltip" className="keyword-card" style={card}>
          {picture("320px")}
          {explanation && <p>{explanation}</p>}
        </div>,
        document.body,
      )}
      {hasDialog && createPortal(
        <dialog
          ref={dialog}
          className="keyword-dialog"
          aria-label={phrase}
          onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        >
          <figure>
            {picture("(max-width: 768px) 92vw, 860px")}
            <figcaption>
              {text && <span>{text} </span>}
              {photo && (
                <>
                  <span>{photo.caption} </span>
                  <a href={photo.creditUrl} target="_blank" rel="noreferrer">{photo.credit}</a>
                </>
              )}
            </figcaption>
          </figure>
          <button ref={closeButton} type="button" className="keyword-dialog__close" onClick={() => dialog.current?.close()}>{t("Close")}</button>
        </dialog>,
        document.body,
      )}
    </>
  );
}
