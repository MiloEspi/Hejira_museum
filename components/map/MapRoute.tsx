import type { Metadata } from "next";
import Cuaderno from "./Cuaderno";
import JourneyMap from "./JourneyMap";
import SongList from "./SongList";
import { alternatesFor, translateIn, type Locale } from "@/lib/i18n";
import "@/styles/map.css";

export function mapMetadata(locale: Locale): Metadata {
  const t = translateIn(locale);
  return {
    title: t("The Map"),
    description: t("Nine songs and three journeys, 1975 to 1976, stop by stop."),
    alternates: alternatesFor(locale, "/the-map"),
  };
}

/** The map and the list of the songs, in the language of the address */
export default function MapRoute() {
  return (
    <Cuaderno>
      <JourneyMap />
      <SongList />
    </Cuaderno>
  );
}
