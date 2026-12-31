"use client";

import { useT } from "@/components/i18n/hooks";
import type { UIText } from "@/lib/i18n";
import { playSong, toggle, useRadio, type Radio } from "@/lib/radio";
import "@/styles/song-piece.css";

const BUTTON: Record<Exclude<Radio["status"], "off">, UIText> = {
  loading: "Loading…",
  stuck: "Press play",
  tap: "Tap the video",
  playing: "Pause",
  paused: "Keep listening",
  failed: "Didn’t load",
};

interface Props {
  /** The recording: a slug of lib/radio.ts */
  slug: string;
  from: number;
  until: number;
  label: UIText;
  onStart?: () => void;
}

/** Plays one piece of a recording, and says how it is going */
export default function Listen({ slug, from, until, label, onStart }: Props) {
  const t = useT();
  // Only while this is the piece that was asked for, and it has not ended
  const status = useRadio((r) => (r.slug === slug && r.until === until && r.position >= from && r.position < until ? r.status : "off"));
  const listen = () => {
    if (status === "off") {
      playSong(slug, from, until);
      onStart?.();
    } else if (status !== "loading") toggle();
  };
  return (
    <button type="button" className="hear" onClick={listen}>
      <span aria-hidden="true">{status === "playing" ? "❚❚" : "▶"}</span> {t(status === "off" ? label : BUTTON[status])}
    </button>
  );
}
