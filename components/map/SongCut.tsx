import type { CSSProperties } from "react";

/**
 * The figure of each song, cut out of its scene (scripts/ilustracion/recortes.py).
 * Width and height on the map in pixels, and how far it steps aside when a neighbour is too close.
 * The land leaves a clearing of this size: after a change here, change SONGS in mapa.py and paint again.
 */
const CUTS: Record<string, { w: number; h: number; dx?: number; dy?: number }> = {
  coyote: { w: 71, h: 100 },
  amelia: { w: 102, h: 92 },
  furry: { w: 84, h: 101 },
  "strange-boy": { w: 92, h: 85, dx: 8, dy: -16 },
  hejira: { w: 102, h: 85 },
  sharon: { w: 94, h: 87, dx: -2, dy: 18 },
  "black-crow": { w: 102, h: 77 },
  "blue-motel": { w: 88, h: 97 },
  refuge: { w: 90, h: 90 },
};

export function cutSize(slug: string) {
  const { w, h, dx = 0, dy = 0 } = CUTS[slug];
  return { "--w": w, "--h": h, "--dx": dx, "--dy": dy } as CSSProperties;
}

export default function SongCut({ slug }: { slug: string }) {
  const { w, h } = CUTS[slug];
  // eslint-disable-next-line @next/next/no-img-element -- small, already the right size, and the map scales it
  return <img className="song-cut" src={`/illustrations/cut/${slug}.webp`} width={w} height={h} alt="" draggable={false} />;
}
