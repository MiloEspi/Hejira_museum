import type { Metadata } from "next";
import MusicianRoute, { musicianMetadata } from "@/components/musician/MusicianRoute";
import { MUSICIANS } from "@/lib/musicians";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return MUSICIANS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return musicianMetadata({ locale: "en", slug: (await params).slug });
}

export default async function MusicianPage({ params }: Props) {
  return <MusicianRoute locale="en" slug={(await params).slug} />;
}
