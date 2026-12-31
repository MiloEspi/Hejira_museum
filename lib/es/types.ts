/** The texts of a song. The same order and the same {marks} as in lib/song-content.ts. */
export interface SpanishSong {
  storyTitles: string[];
  storyParagraphs: string[];
  joniQuote?: string;
  photoshootNote?: string;
  /**
   * "stanza-line" -> note. {palabras en español|English words of the lyric}.
   * First what the words say, then what they mean.
   */
  notes: Record<string, string>;
  references: Record<string, { term: string; summary: string; details: string; date?: string; location?: string }>;
}

/** The texts of a person. The photos have theirs in texts.ts. */
export interface SpanishEncounter {
  navLabel: string;
  /** Only when it isn't the name of a real person */
  name?: string;
  /** Only when it has words in it */
  years?: string;
  role: string;
  lead: string;
  chapters: Record<string, { date: string; title: string; paragraphs: string[] }>;
  closing: { title: string; paragraphs: string[] };
  translationNote: string;
}
