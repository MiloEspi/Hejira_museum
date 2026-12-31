import { ENCOUNTERS, type EncounterData } from "../encounters";
import type { Locale } from "../i18n";
import { buildLastFlight, RADIO_LOG, type LastFlightData } from "../last-flight";
import { sayInEnglish, type Say } from "../say";
import { getSongContent, parseNote, type LyricLine, type SongContent } from "../song-content";
import { AMELIA_ENCOUNTER } from "./encounters/amelia";
import { COYOTE_ENCOUNTER } from "./encounters/coyote";
import { FURRY_ENCOUNTER } from "./encounters/furry";
import { HEJIRA_ENCOUNTER } from "./encounters/hejira";
import { SHARON_ENCOUNTER } from "./encounters/sharon";
import { BLACK_CROW_ENCOUNTER } from "./encounters/black-crow";
import { BLUE_MOTEL_ENCOUNTER } from "./encounters/blue-motel";
import { REFUGE_ENCOUNTER } from "./encounters/refuge";
import { sayFlight, SPANISH_RADIO_LOG } from "./last-flight";
import { AMELIA } from "./songs/amelia";
import { COYOTE } from "./songs/coyote";
import { FURRY } from "./songs/furry";
import { STRANGE_BOY } from "./songs/strange-boy";
import { HEJIRA } from "./songs/hejira";
import { SHARON } from "./songs/sharon";
import { BLACK_CROW } from "./songs/black-crow";
import { BLUE_MOTEL } from "./songs/blue-motel";
import { REFUGE } from "./songs/refuge";
import { saySpanish } from "./texts";
import type { SpanishEncounter, SpanishSong } from "./types";

/**
 * The long texts in Spanish, laid over the English ones: photos, sizes, links and lyrics
 * are written only once. Whatever does not match stops the build.
 * Only for server components, so that a page carries only its own song.
 */
const SONGS: Record<string, SpanishSong> = {
  coyote: COYOTE, amelia: AMELIA, furry: FURRY, "strange-boy": STRANGE_BOY, hejira: HEJIRA,
  sharon: SHARON, "black-crow": BLACK_CROW, "blue-motel": BLUE_MOTEL, refuge: REFUGE,
};
const ENCOUNTERS_ES: Record<string, SpanishEncounter> = {
  coyote: COYOTE_ENCOUNTER, amelia: AMELIA_ENCOUNTER, furry: FURRY_ENCOUNTER, hejira: HEJIRA_ENCOUNTER, sharon: SHARON_ENCOUNTER,
  "black-crow": BLACK_CROW_ENCOUNTER, "blue-motel": BLUE_MOTEL_ENCOUNTER, refuge: REFUGE_ENCOUNTER,
};

/** Each room with texts of its own brings its own words: sayIn(locale, sayEpilogue) */
export const sayIn = (locale: Locale, spanish: Say = saySpanish): Say => (locale === "es" ? spanish : sayInEnglish);

function check(ok: boolean, what: string): asserts ok {
  if (!ok) throw new Error(`Español incompleto (lib/es): ${what}`);
}

/** One Spanish text for each English one, with the same keywords marked in it */
function pair(where: string, english: string[], spanish: string[]) {
  check(english.length === spanish.length, `${where}: ${english.length} textos en inglés, ${spanish.length} en español`);
  const marks = (text: string) => [...text.matchAll(/\{[^|}]+(?:\|([^}]+))?\}/g)].map(([, id]) => id ?? "").sort().join();
  english.forEach((text, i) => {
    check(!!spanish[i].trim(), `${where}, texto ${i + 1}: vacío`);
    check(marks(text) === marks(spanish[i]), `${where}, texto ${i + 1}: las {palabras marcadas} no son las mismas`);
  });
  return spanish;
}

function sameKeys(where: string, english: string[], spanish: object) {
  const missing = english.filter((key) => !Object.hasOwn(spanish, key));
  const extra = Object.keys(spanish).filter((key) => !english.includes(key));
  check(!missing.length, `${where}: falta ${missing.join(", ")}`);
  check(!extra.length, `${where}: sobra ${extra.join(", ")}`);
}

export function getSongContentIn(locale: Locale, slug: string): SongContent | undefined {
  const english = getSongContent(slug);
  if (locale === "en" || !english) return english;
  const spanish = SONGS[slug];
  check(!!spanish, `la canción ${slug}`);

  const noted = english.lyrics.flatMap(({ lines }, s) => lines.flatMap((line, l) => (line.note ? [`${s}-${l}`] : [])));
  sameKeys(`notas de ${slug}`, noted, spanish.notes);
  sameKeys(`referencias de ${slug}`, english.references.map((r) => r.id), spanish.references);
  check(!!english.joniQuote === !!spanish.joniQuote, `la cita de ${slug}`);
  check(!!english.photoshootNote === !!spanish.photoshootNote, `la sesión de fotos de ${slug}`);

  return {
    ...english,
    storyTitles: pair(`títulos de ${slug}`, english.storyTitles ?? [], spanish.storyTitles),
    storyParagraphs: pair(`historia de ${slug}`, english.storyParagraphs, spanish.storyParagraphs),
    joniQuote: english.joniQuote && { ...english.joniQuote, text: spanish.joniQuote!, translated: true },
    photoshootNote: spanish.photoshootNote,
    lyrics: english.lyrics.map((section, s) => {
      const lines: LyricLine[] = section.lines.map((line) => ({ ...line, marks: [] }));
      section.lines.forEach(({ note, noteSpan = 1 }, l) => {
        if (!note) return;
        const sung = section.lines.slice(l, l + noteSpan).map((line) => line.text);
        const { photo, drawing } = note;
        const parsed = parseNote(`${slug} ${s}-${l} (español)`, { text: spanish.notes[`${s}-${l}`], photo: photo && saySpanish(photo), drawing }, sung);
        lines[l].note = parsed.note;
        parsed.lineMarks.forEach((marks, i) => { lines[l + i].marks = marks; });
      });
      return { ...section, lines };
    }),
    references: english.references.map((reference) => {
      const text = spanish.references[reference.id];
      check(!!reference.date === !!text.date && !!reference.location === !!text.location, `fecha o lugar de la referencia ${reference.id}`);
      return { ...reference, ...text, photo: reference.photo && saySpanish(reference.photo) };
    }),
  };
}

export function getEncounterIn(locale: Locale, slug: string): EncounterData | undefined {
  const english = ENCOUNTERS[slug];
  if (locale === "en" || !english) return english;
  const spanish = ENCOUNTERS_ES[slug];
  check(!!spanish, `el encuentro de ${slug}`);
  sameKeys(`capítulos de ${slug}`, english.chapters.map((c) => c.id), spanish.chapters);

  return {
    ...english,
    ...spanish,
    portrait: saySpanish(english.portrait),
    chapters: english.chapters.map((chapter) => {
      const text = spanish.chapters[chapter.id];
      return {
        ...chapter,
        ...text,
        paragraphs: pair(`${slug}, ${chapter.id}`, chapter.paragraphs, text.paragraphs),
        photos: saySpanish(chapter.photos),
      };
    }),
    closing: { ...spanish.closing, paragraphs: pair(`${slug}, cierre`, english.closing.paragraphs, spanish.closing.paragraphs) },
  };
}

export function getFlightIn(locale: Locale): LastFlightData & { radioLog: typeof RADIO_LOG } {
  const flight = buildLastFlight();
  if (locale === "en") return { ...flight, radioLog: RADIO_LOG };
  check(SPANISH_RADIO_LOG.length === RADIO_LOG.length, "los mensajes de radio del último vuelo");
  return { ...flight, steps: sayFlight(flight.steps), radioLog: SPANISH_RADIO_LOG };
}
