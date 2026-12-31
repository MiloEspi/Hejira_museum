/** Four things from the road, lying around the map. They only decorate: nothing to press or to read. */
const THINGS = {
  /** "Black Crow" */
  feather: [439, 150],
  /** "Blue Motel Room", the eighth song: room 8 */
  "motel-key": [440, 207],
  /** "Song for Sharon", a letter to a friend */
  postcard: [440, 306],
  /** The drive home alone */
  "car-keys": [339, 382],
} as const;

export default function Keepsake({ what }: { what: keyof typeof THINGS }) {
  const [w, h] = THINGS[what];
  // eslint-disable-next-line @next/next/no-img-element -- small and already the right size
  return <img className={`keepsake keepsake--${what}`} src={`/illustrations/objects/${what}.webp`} width={w} height={h} alt="" aria-hidden="true" draggable={false} />;
}
