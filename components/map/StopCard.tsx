import Link from "next/link";
import { getSongBySlug, type JourneySlug } from "@/lib/songs-data";
import type { MapStop } from "@/lib/map-stops";
import PhotoPlate from "./PhotoPlate";

export default function StopCard({ stop, journey, number, total }: {
  stop: MapStop;
  journey: JourneySlug;
  number: number;
  total: number;
}) {
  const { venue } = stop;
  return (
    <article className="map-card" data-journey={journey}>
      <p className="map-card__when">{stop.date}</p>
      <h2 className="map-card__title">{stop.title}</h2>
      <p className="map-card__where">Stop {number} of {total}</p>
      {(stop.photo ?? venue?.photo) && <PhotoPlate photo={(stop.photo ?? venue?.photo)!} />}
      {stop.text.map((paragraph) => <p key={paragraph} className="map-card__text">{paragraph}</p>)}
      {stop.songs?.map((slug) => {
        const song = getSongBySlug(slug)!;
        return (
          <Link key={slug} href={`/song/${slug}`} className="map-button map-button--song">
            <Note /> {song.title}
          </Link>
        );
      })}
      {venue && (
        <section className="map-venue">
          <p className="map-venue__label">The venue</p>
          <h3>{venue.name}</h3>
          <p className="map-card__text">{venue.note}</p>
          <p className="map-venue__source">
            Source: <a href={venue.source} target="_blank" rel="noreferrer">Wikipedia, on this place</a>
          </p>
          {stop.photo && venue.photo && <PhotoPlate photo={venue.photo} />}
        </section>
      )}
    </article>
  );
}

/** Marks the stops that have a song */
export function Note() {
  return (
    <svg className="map-note" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d="M6 12.2V3.4l7-1.4v8.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx="4.4" cy="12.3" rx="2.1" ry="1.6" fill="currentColor" />
      <ellipse cx="11.4" cy="10.7" rx="2.1" ry="1.6" fill="currentColor" />
    </svg>
  );
}
