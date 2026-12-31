import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SongPageLayout from "./SongPageLayout";
import Encounter from "@/components/encounter/Encounter";
import CapeWings from "@/components/encounter/CapeWings";
import CoyoteHunt from "@/components/encounter/CoyoteHunt";
import FretlessNeck from "@/components/encounter/FretlessNeck";
import GhostStreet from "@/components/encounter/GhostStreet";
import LastFlight from "@/components/encounter/LastFlight";
import Perspective from "@/components/encounter/Perspective";
import TwoLives from "@/components/encounter/TwoLives";
import TourMap from "@/components/encounter/TourMap";
import WhereHePlays from "@/components/encounter/WhereHePlays";
import WrittenOnTour from "@/components/encounter/WrittenOnTour";
import { getSongBySlug } from "@/lib/songs-data";
import { shareWith } from "@/lib/share";
import { getEncounterIn, getFlightIn, getSongContentIn, sayIn } from "@/lib/es";
import { alternatesFor, translateIn, type Locale } from "@/lib/i18n";
import { SONG_PLACES } from "@/lib/map-stops";
import { MAP_HEIGHT, MAP_WIDTH } from "@/lib/last-flight";
import "@/styles/song-page.css";

interface Props {
  locale: Locale;
  slug: string;
}

export function songMetadata({ locale, slug }: Props): Metadata {
  const song = getSongBySlug(slug);
  if (!song) return {};
  const t = translateIn(locale);
  const say = sayIn(locale);

  return {
    // Avoid "Hejira — Hejira" on the title track
    title: song.slug === "hejira" ? t("The title track") : song.title,
    description: t("Track {n} of Joni Mitchell's Hejira (1976): the story, the people and the places behind \"{title}\". {city}.", {
      n: song.trackNumber, title: song.title, city: say(song.city),
    }),
    alternates: alternatesFor(locale, `/song/${slug}`),
    ...shareWith(slug, say(SONG_PLACES[slug].drawing.alt), locale),
  };
}

/** A song, in either language */
export default function SongRoute({ locale, slug }: Props) {
  const say = sayIn(locale);
  const song = getSongBySlug(slug);
  const content = getSongContentIn(locale, slug);
  if (!song || !content) notFound();

  const person = getEncounterIn(locale, slug);
  const encounter = person && {
    navLabel: person.navLabel,
    name: person.name,
    lead: person.lead,
    portrait: person.portrait,
    node: (
      <Encounter data={person} locale={locale}>
        {slug === "amelia" && (
          <LastFlight {...getFlightIn(locale)} width={MAP_WIDTH} height={MAP_HEIGHT} />
        )}
        {slug === "furry" && <GhostStreet />}
        {slug === "coyote" && (
          <>
            <WrittenOnTour map={<TourMap stop="augusta" />} />
            <CoyoteHunt />
          </>
        )}
        {slug === "hejira" && <FretlessNeck />}
        {slug === "sharon" && <TwoLives />}
        {slug === "black-crow" && <CapeWings />}
        {slug === "blue-motel" && <WhereHePlays />}
        {slug === "refuge" && <Perspective />}
      </Encounter>
    ),
  };

  const { drawing, where } = SONG_PLACES[slug];

  // Keyed by song so open annotations and reveals reset between songs.
  return <SongPageLayout key={slug} song={say(song)} content={content} drawing={say(drawing)} place={say(where)} encounter={encounter} />;
}
