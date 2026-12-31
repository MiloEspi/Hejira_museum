"use client";

import { useState, useEffect, useRef, useCallback, type KeyboardEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "@/components/i18n/LocaleLink";
import type { Song } from "@/lib/songs-data";
import { SONGS } from "@/lib/songs-data";
import type { SongContent } from "@/lib/song-content";
import { GALLERIES, JONI_PHOTOS } from "@/lib/gallery";
import { clock, playSong, useRadio } from "@/lib/radio";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import { useLocale, useSay, useT } from "@/components/i18n/hooks";
import Listen from "./Listen";
import { LYRIC_TIMINGS } from "@/lib/lyric-timings";
import NowPlaying from "./NowPlaying";
import Postcard from "./Postcard";
import LyricNote from "./LyricNote";
import Marked from "./Marked";
import Prose from "@/components/shared/Prose";
import ReferencePlate from "./ReferencePlate";
import Gallery from "./Gallery";
import MusicianCard from "@/components/musician/MusicianCard";
import { PHOTOS, type Photo } from "@/lib/photos";
import type { Drawing } from "@/lib/map-stops";

interface Props {
  song: Song;
  content: SongContent;
  /** For the postcard on the cover */
  drawing: Drawing;
  place: string;
  /** The person behind the song, rendered on the server */
  encounter?: {
    navLabel: string;
    name: string;
    lead: string;
    portrait: { src: string; width: number; height: number; alt: string };
    node: ReactNode;
  };
}

/* Journey colors now come from CSS custom properties via data-journey attribute */

/** The picture that stands for each song in the threads */
const THREAD_PHOTOS: Record<string, Photo> = {
  "coyote": PHOTOS.coyote,
  "amelia": PHOTOS.electra,
  "furry": PHOTOS.furry,
  "strange-boy": PHOTOS.doll,
  "hejira": PHOTOS.mendotaIce,
  "sharon": PHOTOS.statenFerry,
  "black-crow": PHOTOS.crow,
  "blue-motel": PHOTOS.motelPostcard,
  "refuge": PHOTOS.blueMarble,
};

/** Enter and Space, like a real button */
function onActivate(e: KeyboardEvent, action: () => void) {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  action();
}

export default function SongPageLayout({ song, content, drawing, place, encounter }: Props) {
  const t = useT();
  const say = useSay();
  // The lyrics are always in English, and a screen reader has to know
  const lyricLang = useLocale() === "en" ? undefined : "en";
  const [openAnnotation, setOpenAnnotation] = useState<string | null>(null);
  const timings = LYRIC_TIMINGS[content.slug];
  // The line being sung; it stays marked while the song is paused
  const liveLine = useRadio(({ slug, position }) => (slug === song.slug
    ? timings?.findIndex(([start, end]) => position >= start && position < end) ?? -1
    : -1));
  const playing = useRadio((radio) => radio.status === "playing");
  const words = liveLine < 0 ? undefined : content.lyrics.flatMap((section) => section.lines)[liveLine]?.text;
  const storyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgPhoto = JONI_PHOTOS.find((photo) => photo.background?.song === song.slug);

  const songIndex = SONGS.findIndex((s) => s.slug === song.slug);
  const prevSong = songIndex > 0 ? SONGS[songIndex - 1] : null;
  const nextSong = songIndex < SONGS.length - 1 ? SONGS[songIndex + 1] : null;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).style.opacity = "1";
            (entry.target as HTMLElement).style.transform = "translateY(0)";
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    storyRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const toggleAnnotation = useCallback((id: string) => {
    setOpenAnnotation((prev) => (prev === id ? null : id));
  }, []);

  return (
    <div className="song-page" data-journey={song.journey}>
      {/* Navigation */}
      <nav className="song-page__nav">
        <Link href="/the-map" className="song-page__back">
          ← {t("Map")}
        </Link>
        <div className="song-page__nav-center">
          <a href="#lyrics" className="song-page__jump-link">{t("The Song")}</a>
          <a href="#story" className="song-page__jump-link">{t("The Story")}</a>
          {encounter && (
            <a href="#encounter" className="song-page__jump-link">{encounter.navLabel}</a>
          )}
          {content.references.length > 0 && (
            <a href="#references" className="song-page__jump-link">{t("References")}</a>
          )}
          <a href="#gallery" className="song-page__jump-link">{t("Photos")}</a>
          <span className="song-page__track-num">
            {song.trackNumber} / 9
          </span>
        </div>
        <div className="song-page__nav-arrows">
          <LanguageSwitch />
          {prevSong ? (
            <Link href={`/song/${prevSong.slug}`} className="song-page__arrow" title={prevSong.title}>
              ←
            </Link>
          ) : <span className="song-page__arrow song-page__arrow--disabled">←</span>}
          {nextSong ? (
            <Link href={`/song/${nextSong.slug}`} className="song-page__arrow" title={nextSong.title}>
              →
            </Link>
          ) : <span className="song-page__arrow song-page__arrow--disabled">→</span>}
        </div>
        <NowPlaying slug={song.slug} words={words} />
      </nav>

      {/* Hero Section */}
      <header className="song-page__hero" style={{
        background: `linear-gradient(180deg, ${content.heroGradient[0]} 0%, ${content.heroGradient[1]} 50%, ${content.heroGradient[2]} 100%)`,
      }}>
        {/* Album art background — always present, low opacity */}
        <Image
          src="/photos/Hejira_good_definition_albumart.jpg"
          width={1024}
          height={1024}
          sizes="(max-width: 768px) 115vw, 1080px"
          alt=""
          className="song-page__hero-bg"
          aria-hidden="true"
        />
        <div className="song-page__hero-overlay" />
        <Postcard song={song} drawing={drawing} place={place} person={encounter?.name} />
      </header>

      {/* Quote */}
      {content.joniQuote && (
        <section className="song-page__quote-section">
          <blockquote className="song-page__quote">
            &ldquo;{content.joniQuote.text}&rdquo;
          </blockquote>
          <cite className="song-page__quote-cite">
            — Joni Mitchell,{" "}
            {content.joniQuote.source ? (
              <a href={content.joniQuote.source.url} target="_blank" rel="noreferrer">
                {content.joniQuote.source.name}
              </a>
            ) : (
              t("attributed, source unconfirmed")
            )}
            {content.joniQuote.translated && <> · {t("our translation")}</>}
          </cite>
        </section>
      )}

      <Listen slug={song.slug} title={song.title} />

      {/* Main Content */}
      <div className={`song-page__content${bgPhoto ? " song-page__section-bg-wrap" : ""}`}>
        {bgPhoto && (
          <>
            {/* Pale and out of focus: a small copy is enough */}
            <Image src={`/photos/${encodeURIComponent(bgPhoto.file)}`} width={640} height={960} sizes="320px" alt="" className="song-page__section-bg-img" style={{ objectPosition: bgPhoto.background?.position }} aria-hidden="true" />
            <div className="song-page__section-bg-tint" aria-hidden="true" />
          </>
        )}
        {/* Lyrics Column */}
        <section id="lyrics" className="song-page__lyrics">
          <h2 className="song-page__section-title">{t("The Song")}</h2>
          {content.lyrics.map((section, sectionIndex) => (
            <div key={section.id} className="song-page__lyric-section">
              <div className="song-page__lyric-label">{section.label}</div>
              {(() => {
                const elements = [];
                // Timings run through the whole song, not stanza by stanza
                const before = content.lyrics.slice(0, sectionIndex).reduce((n, s) => n + s.lines.length, 0);
                let i = 0;
                while (i < section.lines.length) {
                  const line = section.lines[i];
                  const lineId = `${section.id}-${i}`;
                  const hasAnnotation = !!line.note;
                  const span = line.noteSpan ?? 1;
                  const blockLines = section.lines.slice(i, i + span);
                  const isOpen = openAnnotation === lineId;

                  elements.push(
                    <div key={i} className="song-page__lyric-block-wrapper">
                      <div
                        className={`song-page__lyric-block ${hasAnnotation ? "song-page__lyric-line--annotated" : ""}${isOpen ? " song-page__lyric-block--open" : ""}`}
                        onClick={hasAnnotation ? () => toggleAnnotation(lineId) : undefined}
                        role={hasAnnotation ? "button" : undefined}
                        tabIndex={hasAnnotation ? 0 : undefined}
                        aria-expanded={hasAnnotation ? isOpen : undefined}
                        onKeyDown={hasAnnotation ? (e) => onActivate(e, () => toggleAnnotation(lineId)) : undefined}
                      >
                        {blockLines.map((bLine, bIdx) => {
                          const n = before + i + bIdx;
                          const time = timings?.[n];
                          const isLive = liveLine === n;
                          return (
                            <div
                              key={bIdx}
                              className={`song-page__lyric-line${time ? " song-page__lyric-line--timed" : ""}${isLive ? " song-page__lyric-line--live" : ""}`}
                              aria-current={isLive ? "true" : undefined}
                            >
                              {time && (
                                <button
                                  type="button"
                                  className="song-page__lyric-time song-page__lyric-time--play"
                                  aria-label={t("Play from {time}", { time: clock(time[0]) })}
                                  title={t("Play from {time}", { time: clock(time[0]) })}
                                  // The block around it opens its note on the same click and keys
                                  onClick={(e) => { e.stopPropagation(); playSong(song.slug, time[0]); }}
                                  onKeyDown={(e) => e.stopPropagation()}
                                >
                                  {clock(time[0])}
                                </button>
                              )}
                              {isLive && (
                                <span className={`song-page__lyric-playing${playing ? "" : " song-page__lyric-playing--paused"}`} aria-hidden="true">
                                  <i /><i /><i />
                                </span>
                              )}
                              <span lang={lyricLang}><Marked text={bLine.text} marks={bLine.marks} /></span>
                              {hasAnnotation && bIdx === 0 && (
                                <span className="song-page__annotation-indicator">↗</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      {line.note && (
                        <div className={`song-page__annotation ${isOpen ? "song-page__annotation--open" : ""}`}>
                          <div className="song-page__annotation-text">
                            <LyricNote note={line.note} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                  i += span;
                }
                return elements;
              })()}
            </div>
          ))}
          {/* On a phone the story comes after the lyrics, so the way there stays at hand */}
          <a href="#story" className="song-page__skip song-page__skip--phone">{t("Skip to the story")} ↓</a>
        </section>

        {/* Story Column */}
        <section id="story" className="song-page__story">
          <h2 className="song-page__section-title">{t("The Story")}</h2>
          {content.storyParagraphs.map((para, i) => (
            <div
              key={i}
              ref={(el) => { storyRefs.current[i] = el; }}
              className="song-page__story-paragraph"
              style={{
                opacity: 0,
                transform: "translateY(24px)",
                transition: `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s`,
              }}
            >
              {content.storyTitles?.[i] && (
                <h3 className="song-page__story-heading">{content.storyTitles[i]}</h3>
              )}
              <p><Prose text={para} /></p>
            </div>
          ))}

          {content.photoshootNote && (
            <div
              ref={(el) => { storyRefs.current[content.storyParagraphs.length] = el; }}
              className="song-page__photoshoot"
              style={{
                opacity: 0,
                transform: "translateY(24px)",
                transition: "opacity 0.6s ease 0.3s, transform 0.6s ease 0.3s",
              }}
            >
              <h3 className="song-page__subsection-title">{t("The Photoshoot")}</h3>
              <p>{content.photoshootNote}</p>
            </div>
          )}

          {/* The lyrics run on after the story ends: this keeps them company, and is the way past them */}
          <a href={encounter ? "#encounter" : "#references"} className="song-page__onward">
            {encounter && (
              <Image
                src={encounter.portrait.src}
                width={encounter.portrait.width}
                height={encounter.portrait.height}
                alt={encounter.portrait.alt}
                sizes="220px"
                className={`song-page__onward-photo${encounter.portrait.width > encounter.portrait.height ? " song-page__onward-photo--wide" : ""}`}
              />
            )}
            <span className="song-page__onward-text">
              {encounter && <span className="song-page__onward-lead">{encounter.lead}</span>}
              <span className="song-page__skip">{encounter ? t("Meet {name}", { name: encounter.name }) : t("Skip the lyrics")} ↓</span>
            </span>
          </a>
        </section>
      </div>

      {encounter?.node}

      {/* References */}
      {content.references.length > 0 && (
        <section id="references" className="song-page__references">
          <h2 className="song-page__section-title">{t("References")}</h2>
          <div className="song-page__references-grid">
            {content.references.map((ref) => (
              <ReferencePlate key={ref.id} reference={ref} />
            ))}
          </div>
        </section>
      )}

      {/* Personnel */}
      <section className="song-page__personnel">
        <h2 className="song-page__section-title">{t("Musicians")}</h2>
        <div className="players">
          {song.personnel.map((m) => (
            <MusicianCard key={m.name} player={m} songSlug={song.slug} />
          ))}
        </div>
        {song.emotionalNote && (
          <p className="song-page__emotional-note">{song.emotionalNote}</p>
        )}
      </section>

      {/* Thread Connections */}
      {song.threads.length > 0 && (
        <section className="song-page__threads">
          <h2 className="song-page__section-title">{t("Threads")}</h2>
          <div className="threads">
            {song.threads.map((thread) => {
              const target = SONGS.find((s) => s.slug === thread.slug);
              if (!target) return null;
              const photo = say(THREAD_PHOTOS[target.slug]);
              return (
                <Link key={thread.slug} href={`/song/${thread.slug}`} className="thread">
                  <Image
                    src={photo.src}
                    width={photo.width}
                    height={photo.height}
                    alt={photo.alt}
                    sizes="(max-width: 768px) 92vw, 500px"
                    className="thread__photo"
                    style={{ objectPosition: photo.position }}
                  />
                  <span className="thread__title">{target.title}</span>
                  <span className="thread__where">{t("Track {n}", { n: target.trackNumber })} · {say(target.city)}</span>
                  <span className="thread__reason">{thread.reason}</span>
                  <span className="thread__go">{t("Go to the song")} →</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Photo Gallery */}
      <section id="gallery" className="song-page__gallery">
        <h2 className="song-page__section-title">{t("Gallery")}</h2>
        <Gallery photos={say(GALLERIES[song.slug])} />
      </section>

      {/* Navigation Footer */}
      <footer className="song-page__footer">
        <div className="song-page__footer-nav">
          {prevSong ? (
            <Link href={`/song/${prevSong.slug}`} className="song-page__footer-link song-page__footer-link--prev">
              <span className="song-page__footer-label">{t("Previous")}</span>
              <span className="song-page__footer-song">{prevSong.title}</span>
            </Link>
          ) : <div />}
          {nextSong ? (
            <Link href={`/song/${nextSong.slug}`} className="song-page__footer-link song-page__footer-link--next">
              <span className="song-page__footer-label">{t("Next")}</span>
              <span className="song-page__footer-song">{nextSong.title}</span>
            </Link>
          ) : (
            <Link href="/refuge-of-the-roads" className="song-page__footer-link song-page__footer-link--next">
              <span className="song-page__footer-label">{t("After the last song")}</span>
              <span className="song-page__footer-song">{t("What happened next")}</span>
            </Link>
          )}
        </div>
        <div className="song-page__footer-divider" />
        <Link href="/the-map" className="song-page__footer-back">
          ← {t("Back to the Map")}
        </Link>
        <Link href={`/credits#${song.slug}`} className="song-page__footer-credits">
          {t("Credits and sources")}
        </Link>
      </footer>
    </div>
  );
}
