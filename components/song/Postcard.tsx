import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import type { Drawing } from "@/lib/map-stops";
import type { Song } from "@/lib/songs-data";
import Listen from "./Listen";

const JOURNEYS: Record<Song["journey"], UIText> = {
  thunder: "Rolling Thunder Revue",
  guerin: "Tour with Guerin",
  solo: "Cross-country solo",
};

interface Props {
  song: Song;
  /** The same one as on the map */
  drawing: Drawing;
  /** Where it happens, in the same words as on the map */
  place: string;
  /** Who the song is about */
  person?: string;
}

/** The title of the song, on a print left on top of Joni's photo */
export default function Postcard({ song, drawing, place, person }: Props) {
  const t = useT();
  return (
    <div className="postcard">
      <Image
        className="postcard__picture"
        src={drawing.src}
        width={800}
        height={460}
        alt={drawing.alt}
        sizes="(max-width: 768px) 92vw, 500px"
        priority
      />
      <p className="postcard__track">{t("Track {n}", { n: song.trackNumber })} · {song.duration} · {t(JOURNEYS[song.journey])}</p>
      <div className="postcard__head">
        <h1 className="postcard__title">{song.title}</h1>
        <Listen slug={song.slug} title={song.title} />
      </div>
      <p className="postcard__place">
        <svg viewBox="0 0 24 30" width="24" height="30" aria-hidden="true">
          <path d="M12 29C9 22 2 18 2 11.5 2 5.6 6.4 2 12 2s10 3.6 10 9.5C22 18 15 22 12 29Zm0-13.4a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" fill="currentColor" fillRule="evenodd" />
        </svg>
        <span>{place}</span>
      </p>
      <div className="postcard__links">
        <a href="#story" className="song-page__skip">{t("The story")} ↓</a>
        {person && <a href="#encounter" className="song-page__skip">{t("Meet {name}", { name: person.replace(/^The /, "the ") })} ↓</a>}
      </div>
    </div>
  );
}
