import Link from "next/link";
import type { ReactNode } from "react";
import { SYMBOL_MAP } from "@/components/shared/SymbolSVG";
import type { Song } from "@/lib/songs-data";

/** The way on, as a ticket: a picture on the stub, where it takes you, and an arrow */
export function TicketFace({ picture, small, big }: { picture: ReactNode; small: string; big: string }) {
  return (
    <>
      <span className="map-ticket__stub" aria-hidden="true">{picture}</span>
      <Way small={small} big={big} />
    </>
  );
}

/** What comes next, in two lines, and the arrow */
export function Way({ small, big }: { small: string; big: string }) {
  return (
    <>
      <span className="map-way">
        <small>{small}</small>{" "}
        <strong>{big}</strong>
      </span>
      <span className="map-arrow" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="24" height="24">
          <path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </>
  );
}

/** It carries the same symbol as the marker on the map */
export default function SongTicket({ song }: { song: Song }) {
  const Symbol = SYMBOL_MAP[song.slug];
  return (
    <Link href={`/song/${song.slug}`} className="map-ticket" data-journey={song.journey}>
      <TicketFace
        picture={<span className="map-ticket__symbol"><Symbol size={60} /></span>}
        small="Enter the song"
        big={song.title}
      />
    </Link>
  );
}
