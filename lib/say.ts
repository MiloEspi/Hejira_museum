/**
 * Translates the data of the site: captions, keyword cards, names of instruments…
 * It takes any piece of data and gives it back with its texts in Spanish.
 * A text that is missing stops the build, so that no page comes out half in English.
 */

/** The fields that a visitor reads. The rest (addresses, sizes, names) stays as it is. */
const TEXT_FIELDS = new Set(["alt", "caption", "text", "where", "city", "place", "note", "instrument", "emotionalNote", "reason"]);

/** What repeats in the credits. The names of people, archives and licences don't change. */
const CREDIT_WORDS: [RegExp, string][] = [
  [/No known copyright restrictions/g, "Sin restricciones de derechos conocidas"],
  [/No known restrictions/g, "Sin restricciones conocidas"],
  [/Public domain/g, "Dominio público"],
  [/All rights reserved/g, "Todos los derechos reservados"],
  [/With attribution/g, "Con atribución"],
  [/Free to use with his name/g, "Uso libre con su nombre"],
  [/for the U\.S\. government/g, "para el gobierno de Estados Unidos"],
  [/Unknown French painter/g, "Pintor francés desconocido"],
  [/^From the (\w+) yearbook/, "Del anuario $1"],
  [/, after /, ", según "],
  [/^The cover of Hejira, by (.+), with photographs by (.+) and (.+)$/, "La portada de Hejira, de $1, con fotografías de $2 y $3"],
];

const MONTHS: Record<string, string> = {
  January: "enero", February: "febrero", March: "marzo", April: "abril", May: "mayo", June: "junio",
  July: "julio", August: "agosto", September: "septiembre", October: "octubre", November: "noviembre", December: "diciembre",
};

const SEASONS: Record<string, string> = { Spring: "Primavera", Summer: "Verano", Autumn: "Otoño", Winter: "Invierno" };

/** "July 2" -> "2 de julio", "November 20–22, 1975" -> "20 al 22 de noviembre de 1975", "Summer 1976" -> "Verano de 1976" */
function spanishDate(date: string) {
  const [, word, from, to, year] = date.match(/^([A-Z][a-z]+)(?: (\d{1,2})(?:–(\d{1,2}))?)?(?:,? (\d{4}))?$/) ?? [];
  const month = MONTHS[word];
  const when = from
    ? month && `${from}${to ? ` ${Number(to) - Number(from) === 1 ? "y" : "al"} ${to}` : ""} de ${month}`
    : SEASONS[word] ?? (month && month[0].toUpperCase() + month.slice(1));
  return when && (year ? `${when} de ${year}` : when);
}

/** The {marked} words of a story: their ids have to be the same in the two languages */
const marks = (text: string) => [...text.matchAll(/\{[^|}]+(?:\|([^}]+))?\}/g)].map(([, id]) => id ?? "").sort().join();

export type Say = <T>(data: T) => T;

export const sayInEnglish: Say = (data) => data;

/** moreFields: what else is read in that room of the museum, such as the titles of the stops */
export function makeSay(texts: Record<string, string>, moreFields: string[] = []): Say {
  const fields = new Set([...TEXT_FIELDS, ...moreFields]);
  const find = (text: string) => {
    if (!text) return text;
    if (!Object.hasOwn(texts, text)) throw new Error(`Falta en español (lib/es): "${text}"`);
    if (text.includes("{") && marks(text) !== marks(texts[text])) {
      throw new Error(`Las {palabras marcadas} no son las mismas (lib/es): "${text}"`);
    }
    return texts[text];
  };
  const walk = (value: unknown, field?: string): unknown => {
    if (typeof value === "string") {
      if (field === "credit") return CREDIT_WORDS.reduce((credit, [from, to]) => credit.replace(from, to), value);
      if (field === "date") return spanishDate(value) ?? find(value);
      return field === undefined || fields.has(field) ? find(value) : value;
    }
    if (Array.isArray(value)) return value.map((item) => walk(item, field ?? ""));
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, walk(item, key)]));
    }
    return value;
  };
  return <T,>(data: T) => walk(data) as T;
}
