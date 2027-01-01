import * as THREE from "three";
import { ramp } from "./path";

/**
 * Furry Lewis in his bed, put together from pieces, so that he breathes, plays, sings and looks up.
 * They are drawn by scripts/ilustracion/furry_c.py, with the same boxes: x, y, width and height, in a bed of 1180 × 880. 460 of them are one metre.
 */
const [WIDE, HIGH, METRE] = [1180, 880, 460];
type Box = [x: number, y: number, wide: number, high: number];
/** What each piece turns round, and its box. They are drawn in this order. */
const PIECES = {
  "bed-back": { box: [40, 280, 1130, 600], on: [605, 880] },
  "him-body": { box: [740, 310, 230, 270], on: [855, 570] },
  "him-head": { box: [772, 222, 140, 172], on: [858, 366] },
  "him-sleeve": { box: [896, 388, 90, 120], on: [922, 412] },
  "him-guitar": { box: [705, 400, 320, 190], on: [780, 520] },
  "him-slide": { box: [876, 430, 70, 72], on: [922, 478] },
  "him-arm": { box: [718, 392, 106, 122], on: [798, 408] },
  "him-hand": { box: [720, 462, 146, 70], on: [748, 488] },
  "him-point": { box: [572, 362, 262, 154], on: [796, 422] },
  "him-harp": { box: [774, 330, 210, 196], on: [940, 492] },
  "him-cup": { box: [700, 334, 136, 186], on: [742, 492] },
  "bed-front": { box: [30, 420, 1130, 460], on: [595, 880] },
} satisfies Record<string, { box: Box; on: [number, number] }>;
type PieceName = keyof typeof PIECES;

/** His faces, as they are in the drawing: four in a row */
const FACE = { rest: 0, hum: 1, sing: 2, high: 3, low: 4, mutter: 5, look: 6, say: 7 };

/** When his mouth moves, in seconds of the song: she sings his name, he mutters, he plays the one song, and he says it */
const SINGS = [[54.1, 56.6], [116.6, 119.6], [131.2, 141.8], [183.3, 186.3], [264.9, 268.6]];
const MUTTERS = [[126.6, 130.9]];
const SAYS = [[189.6, 192.4]];
/** From here to there he has the harmonica. On the record it is Neil Young who plays it. */
export const HARMONICA = { from: 271.4, to: 283.6 };
/** The tempo of the song: half a beat, in seconds */
const HALF = 60 / 106 / 2;

/** Always the same number for the same one, from 0 to 1 */
const chance = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const within = (spans: number[][], second: number) => spans.some(([from, to]) => second >= from && second < to);

export interface Life {
  /** A clock that only goes on while there is somebody to be seen, in seconds */
  time: number;
  /** Where the walk is, in seconds of the song */
  second: number;
  /** The song can be heard */
  playing: boolean;
}

/** His hand on the strings, from 0 to 1: it falls a little early or late, harder or softer, and sometimes it doesn’t fall */
export function stroke(time: number) {
  let all = 0;
  const now = Math.floor(time / HALF);
  for (let i = now - 2; i <= now; i++) {
    const gone = time - (i + (chance(i) - 0.5) * 0.24) * HALF;
    const hard = i % 2 ? (chance(i + 0.5) > 0.45 ? 0.5 : 0) : 0.6 + chance(i + 0.3) * 0.4;
    if (gone > 0) all += hard * Math.exp(-gone * 7.5) * (1 - Math.exp(-gone * 45));
  }
  return all;
}

/** Where the little steel tube is along the neck. It slides there, and then it trembles. */
export function slide(time: number) {
  const long = HALF * 5;
  const now = Math.floor(time / long);
  const at = (i: number) => chance(i + 0.17) * 40 - 12;
  const gone = time - now * long;
  return at(now - 1) + (at(now) - at(now - 1)) * ramp(0, 0.42, gone) + Math.sin(gone * 33) * 1.5 * ramp(0.4, 0.6, gone) * (1 - ramp(0.9, 1.4, gone));
}

export function createHim(make: (name: string, wide: number, high: number, into: THREE.Object3D) => THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>, order: number) {
  const bed = new THREE.Group();
  const pieces = {} as Record<PieceName, { turn: THREE.Group; mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; home: [number, number] }>;
  (Object.keys(PIECES) as PieceName[]).forEach((name, i) => {
    const { box: [x, y, wide, high], on: [u, v] } = PIECES[name];
    const turn = new THREE.Group();
    const home: [number, number] = [(u - WIDE / 2) / METRE, (HIGH / 2 - v) / METRE];
    turn.position.set(...home, 0);
    bed.add(turn);
    const mesh = make(name, wide / METRE, high / METRE, turn);
    mesh.position.set((x + wide / 2 - u) / METRE, (v - y - high / 2) / METRE, 0);
    mesh.renderOrder = order + i / 20;
    pieces[name] = { turn, mesh, home };
  });

  const corners = pieces["him-head"].mesh.geometry.attributes.uv as THREE.BufferAttribute;
  let worn = -1;
  const wear = (face: number) => {
    if (face === worn) return;
    worn = face;
    const [left, top] = [(face % 4) / 4, 1 - Math.floor(face / 4) / 2];
    [[left, top], [left + 0.25, top], [left, top - 0.5], [left + 0.25, top - 0.5]].forEach(([u, v], i) => corners.setXY(i, u, v));
    corners.needsUpdate = true;
  };
  wear(FACE.rest);
  /** Where his head is going, and when it was last there */
  let [heading, then] = [0.045, 0];

  /** Turned by so much, to the left if it is more than 0, and moved in the measures of the drawing: to the right, and down */
  const set = (name: PieceName, angle: number, right = 0, down = 0) => {
    const { turn, home } = pieces[name];
    turn.rotation.z = angle;
    turn.position.set(home[0] + right / METRE, home[1] - down / METRE, 0);
  };
  const show = (name: PieceName, much: number) => {
    const { mesh } = pieces[name];
    mesh.visible = much > 0.01;
    mesh.material.opacity = much;
  };

  return {
    bed,
    /** They keep their light when the room gets darker around him */
    meshes: Object.values(pieces).map(({ mesh }) => mesh),
    move({ time, second, playing }: Life) {
      const points = ramp(186.6, 188.1, second) * (1 - ramp(195.4, 198, second));
      const blows = ramp(HARMONICA.from, HARMONICA.from + 1.5, second) * (1 - ramp(HARMONICA.to - 1.3, HARMONICA.to, second));
      const sings = playing && within(SINGS, second);
      const mutters = playing && within(MUTTERS, second);
      const says = playing && within(SAYS, second);
      const gives = ramp(130.6, 133, second) * (1 - ramp(140, 143, second));
      // Without the song he goes on, but softly and for himself
      const plays = (playing ? 1 : 0.5) * (1 - points) * (1 - blows);

      // His face changes a few times in a second, as the syllables do
      const beat = Math.floor(time * 7.5);
      const dice = chance(beat);
      const blinks = time % 4.7 < 0.16;
      const looks = second > 187 && second < 201.5;
      // Between two songs he is somewhere else: his eyes are down, or shut
      const away = chance(Math.floor(time / 5.3) + 0.9) > 0.55;
      if (blows > 0.3) wear(FACE.rest);
      else if (says) wear(dice > 0.35 ? FACE.say : FACE.look);
      else if (looks) wear(blinks ? FACE.low : FACE.look);
      else if (mutters) wear(dice > 0.5 ? FACE.mutter : FACE.low);
      else if (sings) wear(dice < 0.2 ? FACE.hum : dice < 0.68 ? FACE.sing : FACE.high);
      else wear(away || blinks || gives > 0.5 ? FACE.rest : FACE.low);

      // Every now and then he breathes out, and his head goes down with it
      const sigh = ramp(0, 1.6, time % 12.4) * (1 - ramp(1.8, 4.6, time % 12.4));
      const breath = Math.sin(time * 1.55) * 0.5 + sigh * 1.1;
      pieces["him-body"].turn.scale.y = 1 + breath * 0.007;
      const lifted = breath * 1.5;
      const hit = stroke(time) * plays;

      const nod = Math.sin(time * Math.PI / HALF / 2) * 0.016 * plays;
      const up = (sings ? 0.05 : 0) + gives * 0.03 + points * 0.035 - (says ? Math.abs(Math.sin(time * 8)) * 0.03 : 0);
      heading += ((0.045 + Math.sin(time * 0.37) * 0.022 + sigh * 0.03 - up + Math.sin(time * 1.9) * 0.035 * blows) - heading) * (1 - Math.exp(-(time - then) * 6));
      then = time;
      set("him-head", heading + nod, 0, -lifted);

      const tube = slide(time) * plays;
      const away2 = ramp(0.2, 0.55, blows);
      const rock = Math.sin(time * Math.PI / HALF / 4) * 0.008;
      set("him-guitar", rock + hit * 0.008 + blows * 0.24, 0, blows * 18 - lifted * 0.4);
      // Along the neck, that goes up to the right
      set("him-slide", rock + tube * 0.002, tube * 0.92, -tube * 0.39 - lifted * 0.4);
      set("him-sleeve", -tube * 0.0035, tube * 0.3, -tube * 0.12 - lifted * 0.7);
      for (const name of ["him-slide", "him-sleeve"] as const) show(name, 1 - away2);
      const other = Math.max(away2, ramp(0.12, 0.4, points));
      set("him-arm", hit * 0.012, 0, -lifted * 0.7);
      set("him-hand", hit * 0.17 - 0.05 * plays, 0, -lifted * 0.4);
      for (const name of ["him-arm", "him-hand"] as const) show(name, 1 - other);

      // The finger: from the strings to her, with a little push in each word
      set("him-point", (1 - points) * 0.95 + Math.sin(time * 1.3) * 0.012 - (says ? Math.max(0, Math.sin(time * 8)) * 0.045 : 0), 0, -lifted * 0.7);
      show("him-point", ramp(0.08, 0.36, points));

      // The hand that opens and closes is what makes the harmonica cry
      const cry = ramp(0.7, 1, blows) * (0.5 + 0.5 * Math.sin(time * 6.2 + Math.sin(time * 1.1) * 2)) * ramp(-0.3, 0.5, Math.sin(time * 1.35));
      const lean = heading - 0.045;
      set("him-harp", -(1 - blows) * 0.5 + lean * 0.5, 0, (1 - blows) * 60 - lifted);
      set("him-cup", (1 - blows) * 0.5 + cry * 0.085 + lean * 0.5, 0, (1 - blows) * 60 - lifted);
      for (const name of ["him-harp", "him-cup"] as const) show(name, ramp(0.3, 0.7, blows));
    },
  };
}
