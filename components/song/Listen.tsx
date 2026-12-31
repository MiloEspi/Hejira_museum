"use client";

import Image from "next/image";
import { useT } from "@/components/i18n/hooks";
import RadioSlot from "@/components/radio/RadioSlot";
import { playSong, toggle, useRadio } from "@/lib/radio";
import "@/styles/radio.css";

/** Nothing loads from YouTube until the visitor asks for a song. The video lands on the photo. */
export default function Listen({ slug, title }: { slug: string; title: string }) {
  const t = useT();
  const status = useRadio((r) => (r.slug === slug ? r.status : "off"));
  const playing = status === "playing";
  return (
    <section id="listen" className="listen" aria-label={t("Listen to {title}", { title })}>
      <RadioSlot>
        <Image src="/photos/Hejira_good_definition_albumart.jpg" width={200} height={200} alt="" />
        <span>Hejira, 1976</span>
      </RadioSlot>
      <div className="listen__words">
        <button
          type="button"
          className="listen__button"
          onClick={() => (playing ? toggle() : playSong(slug))}
        >
          <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span> {t(playing ? "Pause “{title}”" : "Listen to “{title}”", { title })}
        </button>
        <p className="listen__note">{t("The whole song, from YouTube, with the lyrics following along.")}</p>
      </div>
    </section>
  );
}
