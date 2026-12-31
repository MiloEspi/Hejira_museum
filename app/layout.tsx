import type { Metadata } from "next";
import {
  Italiana,
  IM_Fell_English,
  Cormorant_Garamond,
  Courier_Prime,
  Reenie_Beanie,
  Homemade_Apple,
} from "next/font/google";
import HtmlLang from "@/components/i18n/HtmlLang";
import RadioDock from "@/components/radio/RadioDock";
import LenisProvider from "@/components/shared/LenisProvider";
import { SITE_URL, shareWith } from "@/lib/share";
import "@/styles/globals.css";

const italiana = Italiana({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-italiana",
  display: "swap",
});

const imFellEnglish = IM_Fell_English({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-im-fell-english",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-cormorant-garamond",
  display: "swap",
  // Not on every page: whoever needs it asks for it
  preload: false,
});

const courierPrime = Courier_Prime({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-courier-prime",
  display: "swap",
});

const reenieBeanie = Reenie_Beanie({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-reenie-beanie",
  display: "swap",
  preload: false,
});

const homemadeApple = Homemade_Apple({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-homemade-apple",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" },
  ...shareWith("hejira-museum", "A painted map of North America with a small figure for each of the nine songs of Hejira"),
  title: {
    default: "Hejira — Running Away With Honor",
    template: "%s — Hejira",
  },
  description:
    "An interactive museum dedicated to Joni Mitchell's Hejira (1976). Nine songs, three journeys, one map — trace the emotional geography of a woman in motion.",
};

/** Before anything is read aloud. See HtmlLang for why there is one layout for the two languages. */
const SPANISH_ADDRESS = `if (/^\\/es(\\/|$)/.test(location.pathname)) document.documentElement.lang = "es"`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      // The script below may have changed it already
      suppressHydrationWarning
      className={`${italiana.variable} ${imFellEnglish.variable} ${cormorantGaramond.variable} ${courierPrime.variable} ${reenieBeanie.variable} ${homemadeApple.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: SPANISH_ADDRESS }} />
        <HtmlLang />
        <LenisProvider>{children}</LenisProvider>
        <RadioDock />
      </body>
    </html>
  );
}
