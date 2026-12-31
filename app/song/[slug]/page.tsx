import type { Metadata } from "next";
import SongRoute, { songMetadata } from "@/components/song/SongRoute";
import { SONGS } from "@/lib/songs-data";

type Props = { params: Promise<{ slug: string }> };

// Only the nine songs exist; anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return SONGS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return songMetadata({ locale: "en", slug: (await params).slug });
}

export default async function SongPage({ params }: Props) {
  return <SongRoute locale="en" slug={(await params).slug} />;
}
