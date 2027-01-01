"use client";

import type { ComponentType } from "react";
import Image from "next/image";
import { useSay, useT } from "@/components/i18n/hooks";
import { GUITAR_SOUNDS } from "@/lib/guitar-sound";
import PlayablePiano from "./PlayablePiano";
import PlayableStrings, { type PlayableString } from "./PlayableStrings";

interface DrawingProps {
  /** Only the picture, nothing to play */
  still?: boolean;
}

/** Open C, the tuning she uses for "Amelia": C G C E G C */
const AMELIA_TUNING = [65.41, 98, 130.81, 164.81, 196, 261.63];
const TRAILS: PlayableString[] = AMELIA_TUNING.map((hz, i) => ({
  hz,
  from: [-10, 172 - i * 15],
  to: [250 + i * 17, 112 - i * 17],
}));

/** Standard bass: E A D G */
const BASS: PlayableString[] = [41.2, 55, 73.42, 98].map((hz, i) => ({
  hz,
  from: [-10, 176 - i * 18],
  to: [410, 180 - i * 20],
}));

function Trails({ still }: DrawingProps) {
  const t = useT();
  return (
    <PlayableStrings
      strings={TRAILS}
      instrument="guitar"
      sound={GUITAR_SOUNDS.amelia}
      still={still}
      strum={t("Strum the sky")}
      label={t("Drawing: six jets leave six white trails, side by side, over a desert road with one small car on it")}
      front={TRAILS.map(({ to: [x, y] }, i) => (
        <path key={i} d="M9 0 L2 -1.4 L-3 -6 L-5 -6 L-2 -1.4 L-6 -1.2 L-8 -3 L-9 -3 L-8 0 L-9 3 L-8 3 L-6 1.2 L-2 1.4 L-5 6 L-3 6 L2 1.4 Z"
          fill="#f8f1e2" transform={`translate(${x} ${y}) rotate(-15)`} pointerEvents="none" />
      ))}
    >
      <image href="/illustrations/ref/trails.svg" width="400" height="300" />
    </PlayableStrings>
  );
}

function Fretless({ still }: DrawingProps) {
  const t = useT();
  return (
    <PlayableStrings
      strings={BASS}
      instrument="bass"
      still={still}
      strum={t("Play the open strings")}
      label={t("Drawing: the neck of a fretless bass, four strings over bare dark wood with only side dots to show the way")}
    >
      <image href="/illustrations/ref/fretless.svg" width="400" height="300" />
    </PlayableStrings>
  );
}

/** Drawn by scripts/ilustracion, one file each in public/illustrations/ref */
const PICTURES = {
  hexagram: "the first hexagram of the I Ching, six unbroken lines painted in ink",
  motel: "a neon sign reading Cactus Tree Motel, vacancy, alone at night by the road",
  harmonica: "a ten-hole harmonica lying on a wooden bar beside a cigarette burning in an ashtray",
  "white-lines": "a highway at night seen through a windscreen, white lines running into the headlights",
  "pawn-window": "a pawnshop window at night with a drum kit, two guitars, a ring and a revolver, under the sign of three gold balls",
  "relay-towers": "three radio towers, each alone on its hill, passing a signal from one to the next at dusk",
  farmhouse: "a farmhouse burning in the night, far off in flat fields, seen from the road by a bus that isn’t stopping",
  breakfast: "scrambled eggs, a fork and a cup of coffee on the red counter of a coffee shop",
  limousine: "a long shining black limousine parked in front of small worn-out wooden houses",
  skateboard: "a yellow skateboard cuts between the legs of the people on a city sidewalk",
  tide: "the full moon over a beach: the wave comes in, and the dry sand keeps the ribs it left before",
  "snow-rock": "a man and a woman sit on a rock in the snow, not touching, among pine trees",
  "bank-mirror": "a modern bank covered in mirrors, and in the mirrors the old chimneys, their white smoke and the moon",
  "dress-window": "a shop window with one white lace wedding dress on a mannequin, and the reflection of a woman passing by",
  "fortune-teller": "a fortune teller’s window at night: a neon hand, a curtain and one lit candle",
  maidstone: "two little girls, from behind, wave at the steam train that comes into their prairie town at sunset",
  "prairie-tracks": "a girl on a swing beside the railroad tracks of a small prairie town, with grain elevators far away",
  "snake-bracelet": "a woman’s arm with a diamond snake wound around it, reaching for a red apple",
  "crow-dive": "a black crow with torn feathers dives toward something shiny on the shore",
  commute: "five ways to leave, one under the other: a ferry, a car, a plane with floats, a yellow taxi and a train",
  "bathroom-mirror": "a tired face in a bathroom mirror, and in the window beside it a crow taking off at dawn",
  "blue-room": "a small blue motel room at night: a bed with a blue cover, a telephone, a lamp and road maps",
  "palm-rain": "palm trees shining black in the rain, under the porch light of a motel by the sea",
  "peace-talk": "a small round café table with two coffees, an American flag and a Soviet flag, a road map on one side and drumsticks on the other",
  "station-calendar": "the wall of a gas station: a calendar for the month of June with a photograph of the Earth, above a small sink",
  "sand-road": "a road of white sand through a pine forest, a woman running, and the white tail of a deer ahead of her",
  "house-rules": "the framed rules of an old New England inn, quiet from ten o’clock, above a guest book, a lamp and the key to room 7",
};

/** The ones you can play */
const PLAYABLE = {
  trails: Trails,
  fretless: Fretless,
  "cellar-piano": PlayablePiano,
};

export type DrawingName = keyof typeof PICTURES | keyof typeof PLAYABLE;

export default function ReferenceDrawing({ name, still }: { name: DrawingName } & DrawingProps) {
  const t = useT();
  const say = useSay();
  if (name in PLAYABLE) {
    const Drawing: ComponentType<DrawingProps> = PLAYABLE[name as keyof typeof PLAYABLE];
    return <Drawing still={still} />;
  }
  return (
    <Image
      src={`/illustrations/ref/${name}.svg`}
      width={800}
      height={600}
      alt={t("Drawing: {what}", { what: say(PICTURES[name as keyof typeof PICTURES]) })}
      unoptimized
      className="ref__drawing"
    />
  );
}
