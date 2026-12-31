import type { Metadata } from "next";

export const SITE_URL = "https://hejira-museum.vercel.app";

/** The picture that goes with a link. They are made by scripts/compartir/build.mjs. */
export function shareWith(picture: string, alt: string): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ url: `/share/${picture}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: "website", siteName: "Hejira", locale: "en_US", url: "./", images },
    twitter: { card: "summary_large_image", images },
  };
}
