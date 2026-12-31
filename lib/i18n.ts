import type { Metadata } from "next";
import { UI } from "./es/ui";

/** English lives at the plain addresses, Spanish under /es. */
export type Locale = "en" | "es";

/**
 * The pages that exist in Spanish. A new page goes in here when all of it is translated:
 * until then its links lead to the English one, and nobody lands on half a page.
 */
const SPANISH_PAGES = /^\/((the-map|refuge-of-the-roads|credits)|(song|musician)\/[^/]+)?$/;

export const localeOf = (path: string): Locale => (/^\/es(\/|$)/.test(path) ? "es" : "en");

/** The address without its language */
export const barePath = (path: string) => (localeOf(path) === "es" ? path.slice(3) || "/" : path);

export const hasSpanish = (path: string) => SPANISH_PAGES.test(barePath(path).split(/[?#]/)[0]);

/** The same page in that language, or in English if there is no Spanish one yet */
export function pathIn(locale: Locale, path: string) {
  if (!path.startsWith("/")) return path;
  const bare = barePath(path);
  return locale === "es" && hasSpanish(bare) ? `/es${bare === "/" ? "" : bare}` : bare;
}

/** The words of the buttons and headings, in English. One that is not in lib/es/ui.ts does not compile. */
export type UIText = keyof typeof UI;

export type Translate = (text: UIText, values?: Record<string, string | number>) => string;

const translate = (find: (text: UIText) => string): Translate => (text, values = {}) =>
  find(text).replace(/\{(\w+)\}/g, (_, name) => String(values[name]));

const TRANSLATE: Record<Locale, Translate> = {
  // "Close|near" is "Close" with a hint, where one English word needs two in Spanish
  en: translate((text) => text.split("|")[0]),
  // "Conoce a El cuervo" is "Conoce al cuervo"
  es: (text, values) => translate((key) => UI[key])(text, values).replace(/ a El /, " al "),
};

/** For server components. In the others, use useT() from components/i18n/hooks. */
export const translateIn = (locale: Locale) => TRANSLATE[locale];

/** Tells the search engines which page is the same one in the other language */
export function alternatesFor(locale: Locale, path: string): Metadata["alternates"] {
  const canonical = pathIn(locale, path);
  if (!hasSpanish(path)) return { canonical };
  return { canonical, languages: { en: path, es: pathIn("es", path), "x-default": path } };
}
