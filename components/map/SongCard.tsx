import type { Ref } from "react";
import { SONG_PLACES } from "@/lib/map-stops";
import type { Song } from "@/lib/songs-data";
import PhotoPlate from "./PhotoPlate";
import SongTicket from "./Ticket";

/** What a marker opens. On a phone it slides over the bottom of the screen. */
export default function SongCard({ song, onClose, ref }: { song: Song; onClose: () => void; ref: Ref<HTMLElement> }) {
  const place = SONG_PLACES[song.slug];
  return (
    <section
      ref={ref}
      id="song-card"
      className="map-card map-card--song"
      data-journey={song.journey}
      data-lenis-prevent
      role="dialog"
      aria-labelledby="song-card-title"
      tabIndex={-1}
    >
      <button type="button" className="map-card__close" onClick={onClose} aria-label="Close">×</button>
      <p className="map-card__when">Track {song.trackNumber}</p>
      <h2 id="song-card-title" className="map-card__title">{song.title}</h2>
      <p className="map-card__where">{place.where}</p>
      <PhotoPlate photo={place.drawing} />
      <p className="map-card__text">{place.text}</p>
      <div className="map-card__go"><SongTicket song={song} /></div>
    </section>
  );
}
