"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "@/components/i18n/LocaleLink";
import LanguageSwitch from "@/components/i18n/LanguageSwitch";
import { useT } from "@/components/i18n/hooks";
import { useRadio } from "@/lib/radio";
import { SONGS, type Song } from "@/lib/songs-data";
import Listen from "./Listen";
import NowPlaying from "./NowPlaying";
import "@/styles/song-nav.css";

export interface Section {
  id: string;
  label: string;
  /** Something to do, and not only to read */
  activity?: boolean;
}

/** The sections that cross a line at a third of the screen: two, where the lyrics and the story go side by side */
function useCurrent(sections: Section[]) {
  const ids = sections.map((s) => s.id).join(" ");
  const [current, setCurrent] = useState<string[]>([]);
  useEffect(() => {
    const cover = document.querySelector(".song-page__hero")!;
    const crossing = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) crossing.add(target);
        else crossing.delete(target);
      }
      // Between two sections, the last one stays marked
      if (!crossing.size) return;
      const found = [...crossing];
      setCurrent(found
        // An activity is inside the story of the person: only the inner one counts
        .filter((el) => el !== cover && !found.some((other) => other !== el && el.contains(other)))
        .map((el) => el.id));
    }, { rootMargin: "-33% 0px -67% 0px" });
    observer.observe(cover);
    for (const id of ids.split(" ")) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);
  return sections.filter((s) => current.includes(s.id));
}

/** Whether the play button of the cover has gone up, out of sight */
function useCoverGone() {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setGone(!entry.isIntersecting && entry.boundingClientRect.top < innerHeight / 2),
      { rootMargin: "-64px 0px 0px 0px" },
    );
    observer.observe(document.querySelector(".postcard .listen")!);
    return () => observer.disconnect();
  }, []);
  return gone;
}

function Links({ sections, current, onPick }: { sections: Section[]; current: Section[]; onPick?: () => void }) {
  const t = useT();
  return sections.map((section) => (
    <a
      key={section.id}
      href={`#${section.id}`}
      className="song-nav__link"
      aria-current={current.includes(section) ? "true" : undefined}
      onClick={onPick}
    >
      {section.activity && (
        <svg viewBox="0 0 20 20" className="song-nav__spark" role="img" aria-label={t("Activity")}>
          <path d="M10 1c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9Z" />
        </svg>
      )}
      {section.label}
    </a>
  ));
}

/** The bar of a song, with the way to every section. Where they don't fit, a button at the bottom opens the list. */
export default function SongNav({ song, sections, words }: { song: Song; sections: Section[]; words?: string }) {
  const t = useT();
  const nav = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const current = useCurrent(sections);
  const gone = useCoverGone();
  // While it sounds, the bar of the music has its own button
  const sounding = useRadio((r) => r.slug === song.slug);

  const index = SONGS.findIndex((s) => s.slug === song.slug);
  const prev = SONGS[index - 1];
  const next = SONGS[index + 1];

  // The button travels between the cover and the bar
  const wasGone = useRef(false);
  useLayoutEffect(() => {
    if (gone === wasGone.current) return;
    wasGone.current = gone;
    const cover = document.querySelector<HTMLElement>(".postcard .listen");
    const docked = nav.current?.querySelector<HTMLElement>(sounding ? ".now-playing__toggle" : ".listen--docked");
    if (!cover || !docked) return;
    // For whoever asked for less movement, it only fades in where it lands
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      (gone ? docked : cover).animate([{ opacity: 0 }, { opacity: 1 }], 400);
      return;
    }
    const [from, to] = (gone ? [cover, docked] : [docked, cover]).map((el) => el.getBoundingClientRect());
    // After a jump the cover is far away: it still comes from just above the screen
    const y = Math.max(from.top + from.height / 2, -80) - (to.top + to.height / 2);
    const x = from.left + from.width / 2 - (to.left + to.width / 2);
    (gone ? docked : cover).animate(
      [{ transform: `translate(${x}px, ${y}px) scale(${from.height / to.height})` }, { transform: "none" }],
      { duration: 600, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" },
    );
  }, [gone, sounding]);

  return (
    <>
      <nav ref={nav} className="song-page__nav" aria-label={t("Sections of the page")}>
        <div className="song-nav__side">
          <Link href="/the-map" className="song-page__back">← {t("Map")}</Link>
          <div className="song-nav__play" data-shown={(gone && !sounding) || undefined}>
            <Listen slug={song.slug} title={song.title} docked />
          </div>
        </div>
        <div className="song-nav__links">
          <Links sections={sections} current={current} />
        </div>
        <div className="song-nav__side">
          <LanguageSwitch />
          <div className="song-page__nav-arrows">
            {prev ? (
              <Link href={`/song/${prev.slug}`} className="song-page__arrow" title={prev.title}>←</Link>
            ) : <span className="song-page__arrow song-page__arrow--disabled">←</span>}
            <span className="song-page__track-num">{song.trackNumber}/9</span>
            {next ? (
              <Link href={`/song/${next.slug}`} className="song-page__arrow" title={next.title}>→</Link>
            ) : <span className="song-page__arrow song-page__arrow--disabled">→</span>}
          </div>
        </div>
        <NowPlaying slug={song.slug} words={words} />
      </nav>

      <button type="button" className="song-index" popoverTarget="song-index" data-shown={gone || undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
        <span>{current.map((s) => s.label).join(" · ") || t("Sections")}</span>
      </button>
      <div ref={list} id="song-index" popover="auto" className="song-index__list" data-lenis-prevent>
        <Links sections={sections} current={current} onPick={() => list.current?.hidePopover()} />
      </div>
    </>
  );
}
