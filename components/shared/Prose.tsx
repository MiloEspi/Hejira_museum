"use client";

import { useSay } from "@/components/i18n/hooks";
import { KEYWORDS } from "@/lib/keywords";
import Keyword from "./Keyword";

/**
 * Story text with its keywords marked: {phrase} is only highlighted,
 * {phrase|id} also shows the picture or explanation of that id in lib/keywords.ts.
 */
export default function Prose({ text }: { text: string }) {
  const say = useSay();
  return text.split(/(\{[^}]+\})/).map((part, i) => {
    if (!part.startsWith("{")) return part;
    const [phrase, id] = part.slice(1, -1).split("|");
    if (!id) return <mark key={i} className="keyword">{phrase}</mark>;
    const entry = KEYWORDS[id];
    if (!entry) throw new Error(`Keyword "${id}" is not in lib/keywords.ts`);
    return <Keyword key={i} phrase={phrase} entry={say(entry)} />;
  });
}
