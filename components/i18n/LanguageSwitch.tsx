"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { barePath, hasSpanish, localeOf, pathIn, type Locale } from "@/lib/i18n";
import "@/styles/language.css";

const NAMES: Record<Locale, string> = { en: "English", es: "Español" };

/** EN / ES: the same page in the other language. It hides where there is only one. */
export default function LanguageSwitch() {
  const path = usePathname();
  const here = localeOf(path);
  if (!hasSpanish(path)) return null;

  return (
    <nav className="language" aria-label="Language / Idioma">
      {(["en", "es"] as const).map((locale) => (
        <Link
          key={locale}
          href={pathIn(locale, barePath(path))}
          lang={locale}
          hrefLang={locale}
          aria-label={NAMES[locale]}
          aria-current={locale === here ? "true" : undefined}
          className="language__option"
          scroll={false}
        >
          {locale.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
