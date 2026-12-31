"use client";

import "@/styles/song-piece.css";

/** What she is singing, always in the same place and never over the drawing. It keeps its height when there is nothing to say. */
export default function SungLine({ line }: { line?: string }) {
  return <p className="sung-line" lang="en">{line}</p>;
}
