"use client";

import "@/styles/song-piece.css";

interface Props {
  /** What it is, for whoever can't see the drawing, and on hover. Already translated. */
  name: string;
  /** Left, top, width and height, in percent of the drawing */
  box: [number, number, number, number];
  open: boolean;
  /** She is naming it now */
  lit?: boolean;
  onOpen: () => void;
}

/**
 * A part of a drawing that can be tapped. It draws nothing: the drawing already shows it.
 * It goes inside an element with position: relative that is exactly as big as the drawing.
 */
export default function Spot({ name, box: [left, top, width, height], open, lit, onOpen }: Props) {
  return (
    <button
      type="button"
      className={`spot${lit ? " spot--lit" : ""}`}
      style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
      onClick={onOpen}
      aria-pressed={open}
      aria-label={name}
      title={name}
    />
  );
}
