"use client";

import { useState, useEffect, useRef, useCallback, type KeyboardEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Song } from "@/lib/songs-data";
import { SONGS } from "@/lib/songs-data";
import type { SongContent } from "@/lib/song-content";
import { GALLERIES, JONI_PHOTOS } from "@/lib/gallery";
import { SYMBOL_MAP } from "@/components/shared/SymbolSVG";
import SpotifyPlayer, { type Playback, type PlayerHandle } from "./SpotifyPlayer";
import { LYRIC_TIMINGS } from "@/lib/lyric-timings";
import NowPlaying, { clock, type NowPlayingHandle } from "./NowPlaying";
import LyricNote from "./LyricNote";
import Marked from "./Marked";
import Prose from "@/components/shared/Prose";
import ReferencePlate from "./ReferencePlate";
import Gallery from "./Gallery";

interface Props {
  song: Song;
  content: SongContent;
  /** The person behind the song, rendered on the server */
  encounter?: {
    navLabel: string;
    name: string;
    lead: string;
    portrait: { src: string; width: number; height: number; alt: string };
    node: ReactNode;
  };
}

const JOURNEY_LABELS: Record<string, string> = {
  thunder: "Rolling Thunder Revue",
  guerin: "Guerin Tour",
  solo: "Cross-country Solo",
};

/* Journey colors now come from CSS custom properties via data-journey attribute */

/** Enter and Space, like a real button */
function onActivate(e: KeyboardEvent, action: () => void) {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  action();
}

export default function SongPageLayout({ song, content, encounter }: Props) {
  const [openAnnotation, setOpenAnnotation] = useState<string | null>(null);
  // The line being sung; it stays marked while the song is paused
  const [live, setLive] = useState<{ line: number; playing: boolean } | null>(null);
  const timings = LYRIC_TIMINGS[content.slug];
  const nowPlaying = useRef<NowPlayingHandle>(null);
  const followPlayback = useCallback((playback: Playback | null) => {
    const line = playback && !playback.preview
      ? (timings?.findIndex(([start, end]) => playback.position >= start && playback.position < end) ?? -1)
      : -1;
    const words = line < 0 ? undefined : content.lyrics.flatMap((section) => section.lines)[line]?.text;
    nowPlaying.current?.update(playback, words);
    const next = line < 0 ? null : { line, playing: playback!.playing };
    setLive((prev) => (prev?.line === next?.line && prev?.playing === next?.playing ? prev : next));
  }, [timings, content.lyrics]);
  const player = useRef<PlayerHandle>(null);
  // With only the short clip there is no minute to jump to
  const [previewOnly, setPreviewOnly] = useState(false);
  const storyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgPhoto = JONI_PHOTOS.find((photo) => photo.background?.song === song.slug);

  const songIndex = SONGS.findIndex((s) => s.slug === song.slug);
  const prevSong = songIndex > 0 ? SONGS[songIndex - 1] : null;
  const nextSong = songIndex < SONGS.length - 1 ? SONGS[songIndex + 1] : null;

  const SymbolIcon = SYMBOL_MAP[song.slug];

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
          ← Map
        </Link>
        <div className="song-page__nav-center">
          <a href="#lyrics" className="song-page__jump-link">The Song</a>
          <a href="#story" className="song-page__jump-link">The Story</a>
          {encounter && (
            <a href="#encounter" className="song-page__jump-link">{encounter.navLabel}</a>
          )}
          {content.references.length > 0 && (
            <a href="#references" className="song-page__jump-link">References</a>
          )}
          <a href="#gallery" className="song-page__jump-link">Photos</a>
          <span className="song-page__track-num">
            {song.trackNumber} / 9
          </span>
        </div>
        <div className="song-page__nav-arrows">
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
        {content.spotifyId && (
          <NowPlaying
            title={song.title}
            playerId="listen"
            onToggle={() => player.current?.toggle()}
            onSeek={(seconds) => player.current?.seek(seconds)}
            ref={nowPlaying}
          />
        )}
      </nav>

      {/* Hero Section */}
      <header className="song-page__hero" style={{
        background: `linear-gradient(180deg, ${content.heroGradient[0]} 0%, ${content.heroGradient[1]} 50%, ${content.heroGradient[2]} 100%)`,
      }}>
        {/* Album art background — always present, low opacity */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/photos/Hejira_good_definition_albumart.jpg"
          alt=""
          className="song-page__hero-bg"
          aria-hidden="true"
        />
        <div className="song-page__hero-overlay" />
        <div className="song-page__hero-content">
          {SymbolIcon && (
            <div className="song-page__hero-icon">
              <SymbolIcon size={80} />
            </div>
          )}
          {/* A paper label, so the words can be read over any part of the photo */}
          <div className="song-page__hero-label">
            <div className="song-page__hero-meta">
              <span className="song-page__journey-badge">{JOURNEY_LABELS[song.journey]}</span>
            </div>
            <h1 className="song-page__title">{song.title}</h1>
            <p className="song-page__location">{song.city}</p>
            <div className="song-page__hero-details">
              <span>{song.duration}</span>
              <span className="song-page__dot">·</span>
              <span>{song.personnel[0]?.instrument}</span>
            </div>
          </div>
          <div className="song-page__hero-links">
            <a href="#story" className="song-page__skip">The story ↓</a>
            {encounter && (
              <a href="#encounter" className="song-page__skip">Meet {encounter.name} ↓</a>
            )}
          </div>
        </div>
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
              "attributed, source unconfirmed"
            )}
          </cite>
        </section>
      )}

      {content.spotifyId && <SpotifyPlayer id="listen" trackId={content.spotifyId} title={song.title} onPlayback={followPlayback} onPreview={setPreviewOnly} ref={player} />}

      {/* Main Content */}
      <div className={`song-page__content${bgPhoto ? " song-page__section-bg-wrap" : ""}`}>
        {bgPhoto && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/photos/${encodeURIComponent(bgPhoto.file)}`} alt="" className="song-page__section-bg-img" style={{ objectPosition: bgPhoto.background?.position }} aria-hidden="true" />
            <div className="song-page__section-bg-tint" aria-hidden="true" />
          </>
        )}
        {/* Lyrics Column */}
        <section id="lyrics" className="song-page__lyrics">
          <h2 className="song-page__section-title">The Song</h2>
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
                          const isLive = live?.line === n;
                          return (
                            <div
                              key={bIdx}
                              className={`song-page__lyric-line${time ? " song-page__lyric-line--timed" : ""}${isLive ? " song-page__lyric-line--live" : ""}`}
                              aria-current={isLive ? "true" : undefined}
                            >
                              {time && (previewOnly || !content.spotifyId ? (
                                <span className="song-page__lyric-time">{clock(time[0])}</span>
                              ) : (
                                <button
                                  type="button"
                                  className="song-page__lyric-time song-page__lyric-time--play"
                                  aria-label={`Play from ${clock(time[0])}`}
                                  title={`Play from ${clock(time[0])}`}
                                  // The block around it opens its note on the same click and keys
                                  onClick={(e) => { e.stopPropagation(); nowPlaying.current?.wait(); player.current?.playFrom(time[0]); }}
                                  onKeyDown={(e) => e.stopPropagation()}
                                >
                                  {clock(time[0])}
                                </button>
                              ))}
                              {isLive && (
                                <span className={`song-page__lyric-playing${live.playing ? "" : " song-page__lyric-playing--paused"}`} aria-hidden="true">
                                  <i /><i /><i />
                                </span>
                              )}
                              <Marked text={bLine.text} marks={bLine.marks} />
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
          <a href="#story" className="song-page__skip song-page__skip--phone">Skip to the story ↓</a>
        </section>

        {/* Story Column */}
        <section id="story" className="song-page__story">
          <h2 className="song-page__section-title">The Story</h2>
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
              <h3 className="song-page__subsection-title">The Photoshoot</h3>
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
              <span className="song-page__skip">{encounter ? `Meet ${encounter.name}` : "Skip the lyrics"} ↓</span>
            </span>
          </a>
        </section>
      </div>

      {encounter?.node}

      {/* References */}
      {content.references.length > 0 && (
        <section id="references" className="song-page__references">
          <h2 className="song-page__section-title">References</h2>
          <div className="song-page__references-grid">
            {content.references.map((ref) => (
              <ReferencePlate key={ref.id} reference={ref} />
            ))}
          </div>
        </section>
      )}

      {/* Personnel */}
      <section className="song-page__personnel">
        <h2 className="song-page__section-title">Musicians</h2>
        <div className="song-page__personnel-grid">
          {song.personnel.map((m, i) => (
            <div key={i} className={`song-page__musician ${m.isGuest ? "song-page__musician--guest" : ""}`}>
              <span className="song-page__musician-name">{m.name}</span>
              <span className="song-page__musician-instrument">{m.instrument}</span>
              {m.isGuest && <span className="song-page__musician-guest">guest</span>}
            </div>
          ))}
        </div>
        {song.emotionalNote && (
          <p className="song-page__emotional-note">{song.emotionalNote}</p>
        )}
      </section>

      {/* Thread Connections */}
      {song.threads.length > 0 && (
        <section className="song-page__threads">
          <h2 className="song-page__section-title">Threads</h2>
          <div className="song-page__threads-grid">
            {song.threads.map((thread) => {
              const targetSong = SONGS.find((s) => s.slug === thread.slug);
              if (!targetSong) return null;
              return (
                <Link
                  key={thread.slug}
                  href={`/song/${thread.slug}`}
                  className="song-page__thread-card"
                >
                  <div className="song-page__thread-arrow">→</div>
                  <div className="song-page__thread-title">{targetSong.title}</div>
                  <div className="song-page__thread-reason">{thread.reason}</div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Photo Gallery */}
      <section id="gallery" className="song-page__gallery">
        <h2 className="song-page__section-title">Gallery</h2>
        <Gallery photos={GALLERIES[song.slug]} />
      </section>

      {/* Navigation Footer */}
      <footer className="song-page__footer">
        <div className="song-page__footer-nav">
          {prevSong ? (
            <Link href={`/song/${prevSong.slug}`} className="song-page__footer-link song-page__footer-link--prev">
              <span className="song-page__footer-label">Previous</span>
              <span className="song-page__footer-song">{prevSong.title}</span>
            </Link>
          ) : <div />}
          {nextSong ? (
            <Link href={`/song/${nextSong.slug}`} className="song-page__footer-link song-page__footer-link--next">
              <span className="song-page__footer-label">Next</span>
              <span className="song-page__footer-song">{nextSong.title}</span>
            </Link>
          ) : (
            <Link href="/refuge-of-the-roads" className="song-page__footer-link song-page__footer-link--next">
              <span className="song-page__footer-label">After the last song</span>
              <span className="song-page__footer-song">What happened next</span>
            </Link>
          )}
        </div>
        <div className="song-page__footer-divider" />
        <Link href="/the-map" className="song-page__footer-back">
          ← Back to the Map
        </Link>
        <Link href={`/credits#${song.slug}`} className="song-page__footer-credits">
          Credits and sources
        </Link>
      </footer>
    </div>
  );
}
