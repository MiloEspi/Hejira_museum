/**
 * Everything the credits page lists, read from the same files that draw the museum.
 * A picture added to a song, a note, a story or a gallery appears here by itself.
 */
import { ENCOUNTERS } from "@/lib/encounters";
import { EXTRA_SOURCES, GALLERIES, GHOST_STREET_PHOTOS } from "@/lib/gallery";
import { KEYWORDS } from "@/lib/keywords";
import { buildLastFlight } from "@/lib/last-flight";
import { PHOTOS, type Photo } from "@/lib/photos";
import { getSongContent } from "@/lib/song-content";
import { SONGS } from "@/lib/songs-data";

export interface Source { name: string; url: string }

export interface Picture {
  photo: Photo;
  author: string;
  licence: string;
  licenceUrl?: string;
  /** Titles of the other songs that show it */
  also: string[];
}

/** Pictures that belong to an interactive piece and not to a text */
const PIECES: Record<string, Photo[]> = {
  amelia: buildLastFlight().steps.flatMap((step) => step.photo ?? []),
  furry: GHOST_STREET_PHOTOS,
  refuge: [PHOTOS.gasStation, PHOTOS.clouds, PHOTOS.blueMarble],
};

/** The photos behind the marked words of a text: {phrase|id} */
function keywordPhotos(texts: string[]): Photo[] {
  return texts
    .flatMap((text) => [...text.matchAll(/\{[^}|]+\|([^}]+)\}/g)])
    .flatMap(([, id]) => KEYWORDS[id]?.photo ?? []);
}

function photosOfSong(slug: string): Photo[] {
  const content = getSongContent(slug);
  const person = ENCOUNTERS[slug];
  const all = [
    ...(content?.lyrics.flatMap((section) => section.lines).flatMap((line) => line.note?.photo ?? []) ?? []),
    ...keywordPhotos(content?.storyParagraphs ?? []),
    ...(person?.chapters.flatMap((chapter) => [...chapter.photos, ...keywordPhotos(chapter.paragraphs)]) ?? []),
    ...keywordPhotos(person?.closing.paragraphs ?? []),
    ...(PIECES[slug] ?? []),
    ...(content?.references.flatMap((reference) => reference.photo ?? []) ?? []),
    ...GALLERIES[slug],
  ];
  return [...new Map(all.map((photo) => [photo.src, photo])).values()];
}

const DEEDS = "https://creativecommons.org";

/** "CC BY-SA 3.0 de" -> the page where Creative Commons explains it */
function licenceUrl(licence: string): string | undefined {
  if (licence.startsWith("CC0")) return `${DEEDS}/publicdomain/zero/1.0/`;
  const [, kind, version, country] = licence.match(/^CC ([A-Z-]+) (\d\.\d)(?: ([a-z]{2}))?$/) ?? [];
  return kind && `${DEEDS}/licenses/${kind.toLowerCase()}/${version}/${country ? `${country}/` : ""}`;
}

/** A credit is written "Author. Licence" */
function toPicture(photo: Photo, also: string[]): Picture {
  const cut = photo.credit.lastIndexOf(". ");
  const licence = cut < 0 ? photo.credit : photo.credit.slice(cut + 2);
  return {
    photo,
    author: cut < 0 ? "Author unknown" : photo.credit.slice(0, cut),
    licence,
    licenceUrl: licenceUrl(licence),
    also,
  };
}

function sourcesOfSong(slug: string): Source[] {
  const quote = getSongContent(slug)?.joniQuote?.source;
  const all = [...(ENCOUNTERS[slug]?.sources ?? []), ...(quote ? [quote] : []), ...(EXTRA_SOURCES[slug] ?? [])];
  return [...new Map(all.map((source) => [source.url, source])).values()];
}

const uses = new Map(SONGS.map(({ slug }) => [slug, photosOfSong(slug)]));
const songsShowing = (src: string) => SONGS.filter(({ slug }) => uses.get(slug)!.some((photo) => photo.src === src));

/** Each picture is listed once, under the first song that shows it */
export const SONG_CREDITS = SONGS.map((song) => ({
  slug: song.slug,
  title: song.title,
  trackNumber: song.trackNumber,
  sources: sourcesOfSong(song.slug),
  /** The words at the top of the page, when nobody has found where she said them */
  looseQuote: !!getSongContent(song.slug)?.joniQuote && !getSongContent(song.slug)?.joniQuote?.source,
  pictures: uses.get(song.slug)!.flatMap((photo) => {
    const [first, ...rest] = songsShowing(photo.src);
    return first.slug === song.slug ? toPicture(photo, rest.map(({ title }) => title)) : [];
  }),
}));

/** In the library, but on no song page: the map and the other rooms */
export const OTHER_PICTURES = Object.values(PHOTOS as Record<string, Photo>)
  .filter((photo) => songsShowing(photo.src).length === 0)
  .map((photo) => toPicture(photo, []));

export const PICTURE_COUNT = SONG_CREDITS.reduce((sum, { pictures }) => sum + pictures.length, OTHER_PICTURES.length);

/** Who plays on the record, in order of appearance, with what and where */
export const MUSICIANS = [...SONGS.reduce((players, song) => {
  for (const { name, instrument } of song.personnel) {
    const player = players.get(name) ?? { name, instruments: new Set<string>(), songs: [] as { slug: string; title: string }[] };
    instrument.split(", ").forEach((each) => player.instruments.add(each));
    player.songs.push({ slug: song.slug, title: song.title });
    players.set(name, player);
  }
  return players;
}, new Map<string, { name: string; instruments: Set<string>; songs: { slug: string; title: string }[] }>()).values()]
  .map((player) => ({ ...player, instruments: [...player.instruments].join(", ") }));
