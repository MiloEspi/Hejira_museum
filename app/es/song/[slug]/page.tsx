import type { Metadata } from "next";
import SongRoute, { songMetadata } from "@/components/song/SongRoute";
import { SONGS } from "@/lib/songs-data";

type Props = { params: Promise<{ slug: string }> };

// No dynamicParams = false here: its 404 would be the English one. SongRoute gives the Spanish one.
export function generateStaticParams() {
  return SONGS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return songMetadata({ locale: "es", slug: (await params).slug });
}

export default async function SongPage({ params }: Props) {
  return <SongRoute locale="es" slug={(await params).slug} />;
}
