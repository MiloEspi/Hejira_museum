import Image from "next/image";
import Link from "@/components/i18n/LocaleLink";
import { useSay, useT } from "@/components/i18n/hooks";
import { getMusicianByName, songsOf } from "@/lib/musicians";
import type { Musician } from "@/lib/songs-data";
import "@/styles/musicians.css";

/** A player on one song: the face, and what they do in it */
export default function MusicianCard({ player, songSlug }: { player: Musician; songSlug: string }) {
  const t = useT();
  const say = useSay();
  const profile = getMusicianByName(player.name);
  if (!profile) return null;
  const { slug, noPortrait, parts } = profile;
  const photo = say(profile.photo);
  const count = songsOf(player.name).length;

  return (
    <Link href={`/musician/${slug}`} className="player">
      <Image
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        sizes="(max-width: 600px) 92vw, 360px"
        className="player__photo"
        style={{ objectPosition: photo.position }}
      />
      {noPortrait && <span className="player__note">{t("No free photo found. This is the instrument.")}</span>}
      <span className="player__name">{player.name}</span>
      <span className="player__instrument">
        {player.instrument}
        {player.isGuest && ` · ${t("guest")}`}
      </span>
      <span className="player__part">{say(parts[songSlug])}</span>
      <span className="player__more">
        {count === 1 ? t("Only on this song") : t("On {count} songs", { count })} · {t("Read more")} →
      </span>
    </Link>
  );
}
