/**
 * Everything the credits page lists, read from the same files that draw the museum.
 * A picture added to a song, a note, a story or a gallery appears here by itself.
 */
import { ENCOUNTERS } from "@/lib/encounters";
import { EPILOGUE_PHOTOS } from "@/lib/epilogue";
import { GUITARS, GUITAR_SOURCES } from "@/lib/guitar";
import { EXTRA_SOURCES, GALLERIES, GHOST_STREET_PHOTOS, JONI_PHOTOS } from "@/lib/gallery";
import { KEYWORDS } from "@/lib/keywords";
import { buildLastFlight } from "@/lib/last-flight";
import { RIDE_PHOTOS } from "@/lib/map-rides";
import { MAP_PHOTOS, STOPS } from "@/lib/map-stops";
import { VENUE_PHOTOS } from "@/lib/map-venues";
import { MUSICIANS as PROFILES } from "@/lib/musicians";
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
  return [...new Map(all.map((photo) => [photo.creditUrl, photo])).values()]
    .filter((photo) => !JONI_SRCS.has(photo.src));
}

/** The copyrighted photographs of Joni have a list of their own */
const JONI_SRCS = new Set(JONI_PHOTOS.map(({ file }) => `/photos/${encodeURIComponent(file)}`));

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
  const all = [...(ENCOUNTERS[slug]?.sources ?? []), ...(quote ? [quote] : []), ...(EXTRA_SOURCES[slug] ?? []), ...GUITARS[slug].sources, ...GUITAR_SOURCES];
  return [...new Map(all.map((source) => [source.url, source])).values()];
}

const uses = new Map(SONGS.map(({ slug }) => [slug, photosOfSong(slug)]));
/** The same original can be kept in two files: the page it came from tells them apart */
const songsShowing = (url: string) => SONGS.filter(({ slug }) => uses.get(slug)!.some((photo) => photo.creditUrl === url));

/** Each picture is listed once, under the first song that shows it */
export const SONG_CREDITS = SONGS.map((song) => ({
  slug: song.slug,
  title: song.title,
  trackNumber: song.trackNumber,
  sources: sourcesOfSong(song.slug),
  /** The words at the top of the page, when nobody has found where she said them */
  looseQuote: !!getSongContent(song.slug)?.joniQuote && !getSongContent(song.slug)?.joniQuote?.source,
  pictures: uses.get(song.slug)!.flatMap((photo) => {
    const [first, ...rest] = songsShowing(photo.creditUrl);
    return first.slug === song.slug ? toPicture(photo, rest.map(({ title }) => title)) : [];
  }),
}));

const listed = new Set([...uses.values()].flat().map((photo) => photo.creditUrl));

/** The pictures of a room that no list above it has named */
function notListedYet(photos: (Photo | undefined)[]): Picture[] {
  return photos.flatMap((photo) => {
    if (!photo || listed.has(photo.creditUrl)) return [];
    listed.add(photo.creditUrl);
    return toPicture(photo, []);
  });
}

/** What isn't on a song page, room by room. The order matters: the last one takes what is left. */
export const ROOMS = [
  {
    id: "on-the-map",
    title: "On the map",
    pictures: notListedYet([
      PHOTOS.motelPostcard,
      // Our own drawings are on the map too, and have nobody to credit but us
      ...Object.values(STOPS).flat().map(({ photo }) => (photo && "credit" in photo ? photo : undefined)),
      ...Object.values(MAP_PHOTOS),
      ...Object.values(VENUE_PHOTOS),
      ...Object.values(RIDE_PHOTOS),
    ]),
  },
  { id: "the-players", title: "The players", pictures: notListedYet(PROFILES.map(({ photo }) => photo)) },
  { id: "after-the-last-song", title: "After the last song", pictures: notListedYet(Object.values(EPILOGUE_PHOTOS)) },
  { id: "elsewhere", title: "In the other rooms", pictures: notListedYet(Object.values(PHOTOS)) },
].filter(({ pictures }) => pictures.length > 0);

export const PICTURE_COUNT = [...SONG_CREDITS, ...ROOMS].reduce((sum, { pictures }) => sum + pictures.length, 0);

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
