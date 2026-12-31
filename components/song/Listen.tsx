"use client";

import { useT } from "@/components/i18n/hooks";
import { playSong, toggle, useRadio } from "@/lib/radio";

/**
 * The play button of the song: beside the title on the cover, and smaller in the bar
 * once the cover is out of sight. Nothing loads from YouTube until it is pressed.
 */
export default function Listen({ slug, title, docked }: { slug: string; title: string; docked?: boolean }) {
  const t = useT();
  const playing = useRadio((r) => r.slug === slug && r.status === "playing");
  return (
    <button
      type="button"
      className={`listen${docked ? " listen--docked" : ""}`}
      onClick={() => (playing ? toggle() : playSong(slug))}
      aria-label={t(playing ? "Pause “{title}”" : "Listen to “{title}”", { title })}
      title={t("The whole song, from YouTube, with the lyrics following along.")}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5l11 7-11 7z" />}
      </svg>
      {docked && <span>{t("Listen")}</span>}
    </button>
  );
}
