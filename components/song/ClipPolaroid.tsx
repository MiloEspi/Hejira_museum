"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { Clip } from "@/lib/guitar";

export interface ClipPlayer {
  play: (from?: number, until?: number, speed?: number) => void;
  pause: () => void;
  /** Where the video is, while it plays what was asked */
  now: () => number | undefined;
}

const YOUTUBE = "https://www.youtube-nocookie.com";

const send = (frame: HTMLIFrameElement | null, message: object) => frame?.contentWindow?.postMessage(JSON.stringify(message), YOUTUBE);
/** Asks the player to tell where it is */
const listen = (frame: HTMLIFrameElement | null) => send(frame, { event: "listening", id: "clip" });
const tell = (frame: HTMLIFrameElement | null, func: string, args: unknown[] = []) => send(frame, { event: "command", func, args });

/**
 * A bit of somebody’s video, stuck in like a photo. It is YouTube’s own player, which has to stay in sight and
 * at least 200 pixels high. It loads with the section, so that it is ready when it is asked to play.
 */
const ClipPolaroid = forwardRef<ClipPlayer, { clip: Clip; onTime: (seconds: number) => void }>(function ClipPolaroid({ clip, onTime }, ref) {
  const frame = useRef<HTMLIFrameElement>(null);
  /** The stretch that was asked for. Once it starts to sound, a timer stops it. */
  const asked = useRef<{ from: number; until: number; timer?: ReturnType<typeof setTimeout> } | null>(null);
  const started = useRef(false);
  /** The last time the player told where it was, and when that was */
  const heard = useRef<{ at: number; when: number; playing: boolean }>(undefined);
  const speed = useRef(1);
  const latest = useRef(onTime);
  useEffect(() => { latest.current = onTime; });
  const { video, from, until, who, what } = clip;

  const forget = () => {
    clearTimeout(asked.current?.timer);
    asked.current = null;
  };

  useImperativeHandle(ref, () => ({
    play: (start = from, end = until, rate = 1) => {
      forget();
      speed.current = rate;
      heard.current = undefined;
      tell(frame.current, "setPlaybackRate", [rate]);
      asked.current = { from: start, until: end };
      listen(frame.current);
      // The first time it has to load from there. After that it only jumps, which is at once.
      if (started.current) {
        tell(frame.current, "seekTo", [start, true]);
        tell(frame.current, "playVideo");
      } else tell(frame.current, "loadVideoById", [{ videoId: video, startSeconds: start }]);
    },
    pause: () => {
      forget();
      tell(frame.current, "pauseVideo");
    },
    // It only tells now and then, so the time since is added
    now: () => {
      const last = heard.current;
      return last && last.at + (last.playing ? ((performance.now() - last.when) / 1000) * speed.current : 0);
    },
  }));

  useEffect(() => {
    let playing = false;
    const hear = (event: MessageEvent) => {
      if (event.origin !== YOUTUBE || event.source !== frame.current?.contentWindow) return;
      const { info } = JSON.parse(event.data);
      if (typeof info?.playerState === "number") {
        playing = info.playerState === 1;
        if (playing) started.current = true;
      }
      const wanted = asked.current;
      const at = info?.currentTime;
      if (!wanted || !playing || typeof at !== "number") return;
      heard.current = { at, when: performance.now(), playing };
      latest.current(at);
      // It may still be telling where it was before the jump
      if (!wanted.timer && at >= wanted.from - 0.3 && at < wanted.until) {
        wanted.timer = setTimeout(() => {
          asked.current = null;
          tell(frame.current, "pauseVideo");
        }, ((wanted.until - at) / speed.current) * 1000);
      }
    };
    window.addEventListener("message", hear);
    // It may have loaded before the page was ready to ask
    listen(frame.current);
    return () => {
      window.removeEventListener("message", hear);
      forget();
    };
  }, []);

  return (
    <figure className="clip">
      <iframe
        ref={frame}
        src={`${YOUTUBE}/embed/${video}?enablejsapi=1&playsinline=1&rel=0&start=${Math.floor(from)}`}
        title={`${what}, played by ${who}`}
        allow="autoplay; encrypted-media; picture-in-picture"
        onLoad={() => listen(frame.current)}
      />
      <figcaption>
        {what}. Played by <a href={`https://www.youtube.com/watch?v=${video}`} target="_blank" rel="noreferrer">{who}</a>.
      </figcaption>
    </figure>
  );
});

export default ClipPolaroid;
