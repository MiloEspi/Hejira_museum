"use client";

import Link from "@/components/i18n/LocaleLink";
import { useSay, useT } from "@/components/i18n/hooks";
import { JOURNEYS } from "@/lib/journey-data";
import { SONG_PLACES } from "@/lib/map-stops";
import { SONGS } from "@/lib/songs-data";
import Keepsake from "./Keepsake";
import SongCut from "./SongCut";

/** The nine songs as plain links, in the order of the record */
export default function SongList() {
  const t = useT();
  const say = useSay();
  return (
    <>
    <nav className="map-songs" aria-labelledby="map-songs-title">
      <div className="map-songs__things">
        {/* On a phone the corners of the map are for the songs, so all four lie here */}
        <Keepsake what="feather" />
        <Keepsake what="motel-key" />
        <Keepsake what="postcard" />
        <Keepsake what="car-keys" />
      </div>
      <h2 id="map-songs-title">{t("The nine songs")}</h2>
      <ol>
        {SONGS.map((song) => {
          return (
            <li key={song.slug} data-journey={song.journey}>
              <Link href={`/song/${song.slug}`}>
                <span className="map-songs__symbol" aria-hidden="true"><SongCut slug={song.slug} /></span>
                <span>
                  <strong>{song.title}</strong>
                  <span className="map-songs__where">{say(SONG_PLACES[song.slug].where)}</span>
                  <span className="map-songs__journey">{say(JOURNEYS.find((j) => j.slug === song.journey)!.name)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
    <p className="map-sources">
      {t("After the last song")}: <Link href="/refuge-of-the-roads">{t("What happened next")}</Link>
    </p>
    <p className="map-sources">
      <Link href="/credits">{t("Credits and sources")}</Link>
    </p>
    </>
  );
}
