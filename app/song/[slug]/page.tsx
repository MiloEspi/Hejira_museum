import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SongPageLayout from "@/components/song/SongPageLayout";
import { SONGS, getSongBySlug } from "@/lib/songs-data";
import { getSongContent } from "@/lib/song-content";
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
  };
}

export default async function SongPage({ params }: Props) {
  const { slug } = await params;
  const song = getSongBySlug(slug);
  const content = getSongContent(slug);
  if (!song || !content) notFound();

  // Keyed by song so open annotations and reveals reset between songs.
  return <SongPageLayout key={slug} song={song} content={content} />;
}
