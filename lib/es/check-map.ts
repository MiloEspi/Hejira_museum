import { JOURNEYS } from "../journey-data";
import { RIDES } from "../map-rides";
import { JOURNEY_SONGS, PASSES, SONG_PLACES, STOPS } from "../map-stops";
import { ROUTES } from "../routes-coords";
import { sayMap } from "./map";

/** The build only draws the nine songs, not the journeys: this looks for their texts, so that a missing one stops it too */
export function checkMap() {
  sayMap([STOPS, RIDES, JOURNEYS, JOURNEY_SONGS, SONG_PLACES, PASSES] as unknown[]);
  const names = [
    ...JOURNEYS.map((j) => j.name),
    ...Object.values(STOPS).flat().flatMap((s) => s.venue?.name ?? []),
    ...Object.values(PASSES).map((p) => p.venue),
    ...Object.values(ROUTES).flat().map((w) => w.city),
  ];
  names.forEach((name) => sayMap(name));
}
