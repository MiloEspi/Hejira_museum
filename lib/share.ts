import type { Metadata } from "next";
import type { Locale } from "./i18n";

export const SITE_URL = "https://hejira-museum.vercel.app";

/** The picture that goes with a link. They are made by scripts/compartir/build.mjs. */
export function shareWith(picture: string, alt: string, locale: Locale = "en"): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ url: `/share/${locale === "es" ? "es/" : ""}${picture}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: "website", siteName: "Hejira", locale: locale === "es" ? "es_419" : "en_US", url: "./", images },
    twitter: { card: "summary_large_image", images },
  };
}
