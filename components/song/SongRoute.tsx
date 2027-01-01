import type { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SongPageLayout from "./SongPageLayout";
import Encounter from "@/components/encounter/Encounter";
import Friend from "@/components/encounter/sharon/Friend";
import Flight from "@/components/encounter/black-crow/Flight";
import BlueMotelRoom from "@/components/encounter/blue-motel/BlueMotelRoom";
import CapeWings from "@/components/encounter/CapeWings";
import FretlessNeck from "@/components/encounter/FretlessNeck";
import StreetAndRoom from "@/components/encounter/furry/StreetAndRoom";
import LastFlight from "@/components/encounter/LastFlight";
import SongWindow from "@/components/encounter/hejira/SongWindow";
import StepBack from "@/components/encounter/refuge/StepBack";
import SkateRide from "@/components/encounter/strange-boy/SkateRide";
import SongLetter from "@/components/encounter/sharon/SongLetter";
import WrittenOnTour from "@/components/encounter/WrittenOnTour";
import { getTourRoad } from "@/lib/tour-road";
import { getSongBySlug } from "@/lib/songs-data";
import { shareWith } from "@/lib/share";
import { getEncounterIn, getFlightIn, getSongContentIn, sayIn } from "@/lib/es";
import { alternatesFor, translateIn, type Locale, type UIText } from "@/lib/i18n";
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

/** What there is to do on each song, and its name in the navigation */
function activitiesOf(slug: string, locale: Locale): [UIText, ReactNode][] {
  switch (slug) {
    case "coyote": return [["The Tour", <WrittenOnTour key="tour" road={getTourRoad()} />]];
    case "amelia": return [["Last Flight", <LastFlight key="flight" {...getFlightIn(locale)} width={MAP_WIDTH} height={MAP_HEIGHT} />]];
    case "strange-boy": return [["The Ride", <SkateRide key="ride" />]];
    case "hejira": return [["The Window", <SongWindow key="window" />], ["The Frets", <FretlessNeck key="frets" />]];
    case "furry": return [["The Street", <StreetAndRoom key="street" />]];
    case "sharon": return [["The Letter", <SongLetter key="letter" />]];
    case "black-crow": return [["The Flight", <Flight key="flight" />], ["The Cape", <CapeWings key="cape" />]];
    case "blue-motel": return [["The Room", <BlueMotelRoom key="room" />]];
    case "refuge": return [["Step Back", <StepBack key="back" />]];
    default: return [];
  }
}

/** A song, in either language */
export default function SongRoute({ locale, slug }: Props) {
  const say = sayIn(locale);
  const song = getSongBySlug(slug);
  const content = getSongContentIn(locale, slug);
  if (!song || !content) notFound();

  const t = translateIn(locale);
  const activities = activitiesOf(slug, locale).map(([label, node], i) => ({
    id: i ? `activity-${i + 1}` : "activity", label: t(label), node,
  }));
  const person = getEncounterIn(locale, slug);
  const Person = slug === "sharon" ? Friend : Encounter;
  const encounter = person && {
    navLabel: person.navLabel,
    name: person.name,
    lead: person.lead,
    portrait: person.portrait,
    activities: activities.map(({ id, label }) => ({ id, label, activity: true })),
    node: (
      <Person data={person} locale={locale}>
        {activities.map(({ id, node }) => <div key={id} id={id}>{node}</div>)}
      </Person>
    ),
  };

  // A song without a person shows what there is to do by itself
  const alone = !person && activities.length > 0 ? {
    sections: activities.map(({ id, label }) => ({ id, label, activity: true })),
    node: activities.map(({ id, node }) => <div key={id} id={id}>{node}</div>),
  } : undefined;

  const { drawing, where } = SONG_PLACES[slug];

  // Keyed by song so open annotations and reveals reset between songs.
  return <SongPageLayout key={slug} song={say(song)} content={content} drawing={say(drawing)} place={say(where)} encounter={encounter} alone={alone} />;
}
