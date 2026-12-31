import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SongPageLayout from "@/components/song/SongPageLayout";
import Encounter from "@/components/encounter/Encounter";
import CapeWings from "@/components/encounter/CapeWings";
import CoyoteHunt from "@/components/encounter/CoyoteHunt";
import FretlessNeck from "@/components/encounter/FretlessNeck";
import GhostStreet from "@/components/encounter/GhostStreet";
import LastFlight from "@/components/encounter/LastFlight";
import Perspective from "@/components/encounter/Perspective";
import TwoLives from "@/components/encounter/TwoLives";
import WhereHePlays from "@/components/encounter/WhereHePlays";
import WrittenOnTour from "@/components/encounter/WrittenOnTour";
import { SONGS, getSongBySlug } from "@/lib/songs-data";
import { shareWith } from "@/lib/share";
import { getSongContent } from "@/lib/song-content";
import { ENCOUNTERS } from "@/lib/encounters";
import { SONG_PLACES } from "@/lib/map-stops";
import { buildLastFlight, MAP_HEIGHT, MAP_WIDTH, RADIO_LOG } from "@/lib/last-flight";
import "@/styles/song-page.css";

type Props = { params: Promise<{ slug: string }> };

// Only the nine songs exist; anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return SONGS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  if (!song) return {};

  return {
    // Avoid "Hejira — Hejira" on the title track
    title: song.slug === "hejira" ? "The title track" : song.title,
    description: `Track ${song.trackNumber} of Joni Mitchell's Hejira (1976): the story, the people and the places behind "${song.title}". ${song.city}.`,
    ...shareWith(slug, SONG_PLACES[slug].drawing.alt),
  };
}

export default async function SongPage({ params }: Props) {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  const content = getSongContent(slug);
  if (!song || !content) notFound();

  const person = ENCOUNTERS[slug];
  const encounter = person && {
    navLabel: person.navLabel,
    name: person.name,
    lead: person.lead,
    portrait: person.portrait,
    node: (
      <Encounter data={person}>
        {slug === "amelia" && (
          <LastFlight {...buildLastFlight()} radioLog={RADIO_LOG} width={MAP_WIDTH} height={MAP_HEIGHT} />
        )}
        {slug === "furry" && <GhostStreet />}
        {slug === "coyote" && (
          <>
            <WrittenOnTour />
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
  return <SongPageLayout key={slug} song={song} content={content} drawing={drawing} place={where} encounter={encounter} />;
}
