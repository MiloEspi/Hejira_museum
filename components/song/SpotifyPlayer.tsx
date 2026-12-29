"use client";

import { useState } from "react";

/** Nothing loads from Spotify until the visitor asks for the song. */
export default function SpotifyPlayer({ trackId, title }: { trackId: string; title: string }) {
  const [open, setOpen] = useState(false);

  return (
    <section className="song-page__player" aria-label={`Listen to ${title}`}>
      {open ? (
        <iframe
          src={`https://open.spotify.com/embed/track/${trackId}`}
          title={`${title}, by Joni Mitchell, on Spotify`}
          width="100%"
          height="152"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="song-page__player-frame"
        />
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="song-page__player-button">
          <span aria-hidden="true">▶</span> Listen to “{title}”
        </button>
      )}
      <p className="song-page__player-note">
        Plays from Spotify: the whole song if you’re signed in, a short preview if you’re not.
      </p>
    </section>
  );
}
