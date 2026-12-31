"use client";

import Image from "next/image";
import Link from "@/components/i18n/LocaleLink";
import { useLocale, useT } from "@/components/i18n/hooks";
import { useRadio } from "@/lib/radio";
import { Next, Progress, RadioState, Time, Toggle, useSong } from "@/components/radio/Controls";

/** Across the top: the song that is sounding, which may not be the one on the page. */
export default function NowPlaying({ slug, words }: {
  /** The song of the page, if it is about one */
  slug?: string;
  /** What is being sung, when it is known */
  words?: string;
}) {
  const t = useT();
  const locale = useLocale();
  const song = useSong();
  const paused = useRadio((r) => r.status !== "playing");
  if (!song) return null;

  const here = song.slug === slug;
  return (
    <section className={`now-playing${paused ? " now-playing--paused" : ""}`} aria-label={t("Now playing")}>
      <Link href={here ? "#lyrics" : `/song/${song.slug}`} className="now-playing__song" title={t(here ? "To the lyrics" : "Enter the song")}>
        <Image src="/photos/Hejira_good_definition_albumart.jpg" width={48} height={48} alt={t("The cover of Hejira")} className="now-playing__cover" />
        <span className="now-playing__names">
          <RadioState />
          <span className="now-playing__title">{song.title}{!here && <span aria-hidden="true"> →</span>}</span>
        </span>
      </Link>
      {words && <a href="#lyrics" className="now-playing__words" lang={locale === "en" ? undefined : "en"}>{words}</a>}
      <Time />
      <Toggle />
      <Next />
      <Progress />
    </section>
  );
}
