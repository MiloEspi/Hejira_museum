"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

export interface Playback {
  /** Seconds into the song */
  position: number;
  duration: number;
  playing: boolean;
  /** Only a short clip, which starts somewhere inside the song: its seconds are not the song's */
  preview: boolean;
}

export interface PlayerHandle {
  /** Opens the player if need be and plays from that second */
  playFrom(seconds: number): void;
  /** Pauses, or goes on */
  toggle(): void;
  /** Moves within what is already playing */
  seek(seconds: number): void;
}

interface PlaybackData {
  position: number;
  duration: number;
  isPaused: boolean;
}

interface Controller {
  addListener(event: "playback_update", listener: (e: { data: PlaybackData }) => void): void;
  play(): void;
  resume(): void;
  togglePlay(): void;
  seek(seconds: number): void;
  destroy(): void;
}

interface IframeApi {
  createController(
    element: HTMLElement,
    options: { uri: string; width: string; height: number },
    ready: (controller: Controller) => void,
  ): void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IframeApi) => void;
  }
}

/* The script announces itself only once, so it is asked for only once */
let iframeApi: Promise<IframeApi> | null = null;

function loadIframeApi() {
  iframeApi ??= new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.onerror = () => {
      script.remove();
      iframeApi = null;
      reject(new Error("Spotify iframe API did not load"));
    };
    document.body.appendChild(script);
  });
  return iframeApi;
}

/** A signed-out visitor hears a clip this long at most */
const PREVIEW_MS = 45_000;

/** Nothing loads from Spotify until the visitor asks for the song. */
export default function SpotifyPlayer({
  id,
  trackId,
  title,
  onPlayback,
  onPreview,
  ref,
}: {
  id: string;
  trackId: string;
  title: string;
  /** Null when nothing has been played, or it is over */
  onPlayback?: (playback: Playback | null) => void;
  /** Called when it turns out only the short clip can be played */
  onPreview?: (preview: boolean) => void;
  ref?: Ref<PlayerHandle>;
}) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<Controller | null>(null);
  // Spotify ignores a jump until the song has started, so it waits here
  const pending = useRef<number | null>(null);
  const started = useRef(false);

  useImperativeHandle(ref, () => ({
    playFrom(start) {
      // Halfway: a whole second earlier catches the line before, one later clips the first words
      const seconds = Math.floor(start) + 0.5;
      const controller = player.current;
      if (controller && started.current) {
        controller.seek(seconds);
        controller.resume();
        return;
      }
      pending.current = seconds;
      if (controller) controller.play();
      else setOpen(true);
    },
    toggle: () => player.current?.togglePlay(),
    seek: (seconds) => player.current?.seek(seconds),
  }), []);

  useEffect(() => {
    const container = host.current;
    if (!open || !container) return;
    let controller: Controller | null = null;
    let gone = false;

    loadIframeApi().then((api) => {
      if (gone) return;
      // Spotify swaps this element for its iframe, so React must not own it
      const slot = container.appendChild(document.createElement("div"));
      api.createController(slot, { uri: `spotify:track:${trackId}`, width: "100%", height: 152 }, (created) => {
        if (gone) return created.destroy();
        controller = created;
        player.current = created;
        if (pending.current !== null) created.play();
        created.addListener("playback_update", ({ data }) => {
          const isPreview = data.duration > 0 && data.duration <= PREVIEW_MS;
          setPreview(isPreview);
          onPreview?.(isPreview);
          if (!data.isPaused) {
            started.current = true;
            if (pending.current !== null) {
              if (!isPreview) created.seek(pending.current);
              pending.current = null;
            }
          }
          const stopped = data.isPaused && data.position === 0;
          onPlayback?.(stopped ? null : {
            position: data.position / 1000,
            duration: data.duration / 1000,
            playing: !data.isPaused,
            preview: isPreview,
          });
        });
      });
    }, () => {
      if (gone) return;
      setFailed(true);
      onPlayback?.(null);
    });

    return () => {
      gone = true;
      controller?.destroy();
      player.current = null;
      started.current = false;
      container.replaceChildren();
      onPlayback?.(null);
    };
  }, [open, trackId, onPlayback, onPreview]);

  return (
    <section id={id} className="song-page__player" aria-label={`Listen to ${title}`}>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="song-page__player-button">
          <span aria-hidden="true">▶</span> Listen to “{title}”
        </button>
      ) : failed ? (
        <iframe
          src={`https://open.spotify.com/embed/track/${trackId}`}
          title={`${title}, by Joni Mitchell, on Spotify`}
          width="100%"
          height="152"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="song-page__player-frame"
        />
      ) : (
        <div ref={host} className="song-page__player-frame" />
      )}
      <p className="song-page__player-note">
        {preview
          ? "This is Spotify’s short preview. Sign in to Spotify to hear the whole song and follow the lyrics line by line."
          : "Plays from Spotify: the whole song, with the lyrics following along, if you’re signed in; a short preview if you’re not."}
      </p>
    </section>
  );
}
