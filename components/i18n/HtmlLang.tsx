"use client";

import { useEffect } from "react";
import { useLocale } from "./hooks";

/**
 * One layout serves both languages: with two, changing language would load the page
 * from zero and cut the music. So the language of <html> is set here, and by the
 * small script in app/layout.tsx on the first load.
 */
export default function HtmlLang() {
  const locale = useLocale();
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  return null;
}
