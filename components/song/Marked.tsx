import type { ReactNode } from "react";
import type { LyricMark } from "@/lib/song-content";

/** Text with some of its words underlined, each in the colour it shares with the note. */
export default function Marked({ text, marks }: { text: string; marks: LyricMark[] }) {
  const parts: ReactNode[] = [];
  let rest = 0;
  for (const { start, end, color } of [...marks].sort((a, b) => a.start - b.start)) {
    parts.push(
      text.slice(rest, start),
      <mark key={start} className="note-mark" data-color={color}>{text.slice(start, end)}</mark>,
    );
    rest = end;
  }
  return <>{parts}{text.slice(rest)}</>;
}
