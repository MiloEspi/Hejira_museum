"use client";

import Link from "next/link";
import { SYMBOL_MAP } from "@/components/shared/SymbolSVG";
import { JOURNEYS } from "@/lib/journey-data";
import { SONG_PLACES } from "@/lib/map-stops";
import { SONGS } from "@/lib/songs-data";

/** The nine songs as plain links, in the order of the record */
export default function SongList() {
  return (
    <>
    <nav className="map-songs" aria-labelledby="map-songs-title">
      <h2 id="map-songs-title">The nine songs</h2>
      <ol>
        {SONGS.map((song) => {
          const Symbol = SYMBOL_MAP[song.slug];
          return (
            <li key={song.slug} data-journey={song.journey}>
              <Link href={`/song/${song.slug}`}>
                <span className="map-songs__symbol" aria-hidden="true"><Symbol size={56} /></span>
                <span>
                  <strong>{song.title}</strong>
                  <span className="map-songs__where">{SONG_PLACES[song.slug].where}</span>
                  <span className="map-songs__journey">{JOURNEYS.find((j) => j.slug === song.journey)!.name}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
    <p className="map-sources">
      After the last song: <Link href="/refuge-of-the-roads">What happened next</Link>
    </p>
    <p className="map-sources">
      <Link href="/credits">Credits and sources</Link>
    </p>
    </>
  );
}
