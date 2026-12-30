import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import RadioSlot from "@/components/radio/RadioSlot";
import { MUSICIANS, getMusician, songsOf } from "@/lib/musicians";
import "@/styles/musicians.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return MUSICIANS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const musician = getMusician((await params).slug);
  if (!musician) return {};
  return {
    title: musician.name,
    description: `${musician.name} on Joni Mitchell's Hejira (1976): ${musician.plays}.`,
  };
}

export default async function MusicianPage({ params }: Props) {
  const musician = getMusician((await params).slug);
  if (!musician) notFound();

  const { name, plays, intro, photo, facts, bio, parts } = musician;
  const songs = songsOf(name);
  const others = MUSICIANS.filter((m) => m !== musician);

  return (
    <main className="musician">
      <nav className="musician__nav">
        <Link href="/the-map">← Map</Link>
        <Link href={`/song/${songs[0].slug}`}>{songs[0].title} →</Link>
      </nav>

      <header className="musician__header">
        <figure className="musician__portrait">
          <Image
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            sizes="(max-width: 860px) 92vw, 480px"
            priority
          />
          <figcaption>
            {photo.caption}{" "}
            <a href={photo.creditUrl} target="_blank" rel="noreferrer">{photo.credit}</a>
          </figcaption>
          <RadioSlot />
        </figure>
        <div>
          <p className="musician__plays">{plays} on Hejira</p>
          <h1 className="musician__name">{name}</h1>
          <p className="musician__intro">{intro}</p>
          <dl className="musician__facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          {bio.map((paragraph) => (
            <p key={paragraph} className="musician__bio">{paragraph}</p>
          ))}
        </div>
      </header>

      <section className="musician__section">
        <h2 className="musician__title">
          On the album · {songs.length === 1 ? "one song" : `${songs.length} songs`} of 9
        </h2>
        <ol className="musician__songs">
          {songs.map((song) => (
            <li key={song.slug}>
              <Link href={`/song/${song.slug}`} className="musician__song">
                <span className="musician__track">{song.trackNumber}</span>
                <span>
                  <span className="musician__song-title">{song.title}</span>
                  <span className="musician__instrument">
                    {song.personnel.find((m) => m.name === name)?.instrument}
                  </span>
                  <span className="musician__part">{parts[song.slug]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="musician__section">
        <h2 className="musician__title">The other musicians</h2>
        <ul className="musician__others">
          {others.map((other) => (
            <li key={other.slug}>
              <Link href={`/musician/${other.slug}`}>
                <Image
                  src={other.photo.src}
                  width={other.photo.width}
                  height={other.photo.height}
                  alt=""
                  sizes="120px"
                  style={{ objectPosition: other.photo.position }}
                />
                <span>{other.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
