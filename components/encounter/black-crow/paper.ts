import * as THREE from "three";
import early from "./cuts.json";
import late from "./cuts-late.json";
import type { Piece } from "./crow";

const cuts = { ...early, ...late };
export type Cut = keyof typeof cuts;
/** One cut-out, lying flat at some height. `turn` goes to the left, in radians. */
export interface Flat { cut: Cut; x: number; y: number; z?: number; wide: number; long?: number; turn?: number; solid?: number; light?: number; sway?: number; when?: number; /** Only this piece of it: x, y, width and height */ part?: number[]; /** As in a mirror */ flip?: boolean }

const SHEET = 2048;
/** The sheets from here on are loaded later. A pile has cut-outs of the first ones, or of these, and never of both. */
const LATE = 3;

/** In red, dots; in green and blue, soft spots of two sizes */
export function grainTexture() {
  const size = 256;
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const soft = (reach: number) => {
    let map = new Float32Array(size * size).map(random);
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) {
      const next = new Float32Array(map.length);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        let sum = 0;
        for (let k = -reach; k <= reach; k++) sum += map[((y + k * dy + size) % size) * size + ((x + k * dx + size) % size)];
        next[y * size + x] = sum / (2 * reach + 1);
      }
      map = next;
    }
    const [low, high] = map.reduce(([a, b], v) => [Math.min(a, v), Math.max(b, v)], [1, 0]);
    return map.map((v) => (v - low) / (high - low));
  };
  const [small, big] = [soft(3), soft(9)];
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) data.set([random() * 255, small[i] * 255, big[i] * 255, 255], i * 4);
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

/** Room for some cut-outs, that can be written again at every frame */
export class Pile {
  readonly shape = new THREE.BufferGeometry();
  private readonly at: Float32Array;
  private readonly spot: Float32Array;
  private readonly sheet: Float32Array;
  private readonly look: Float32Array;
  private count = 0;
  constructor(room: number, moving = false) {
    this.at = new Float32Array(room * 12);
    this.spot = new Float32Array(room * 8);
    this.sheet = new Float32Array(room * 4);
    this.look = new Float32Array(room * 16);
    const index = new Uint32Array(room * 6);
    for (let i = 0; i < room; i++) index.set([0, 1, 2, 0, 2, 3].map((k) => k + i * 4), i * 6);
    const set = (name: string, list: Float32Array, size: number) => {
      const one = new THREE.BufferAttribute(list, size);
      if (moving) one.setUsage(THREE.DynamicDrawUsage);
      this.shape.setAttribute(name, one);
    };
    set("position", this.at, 3);
    set("spot", this.spot, 2);
    set("sheet", this.sheet, 1);
    set("look", this.look, 4);
    this.shape.setIndex(new THREE.BufferAttribute(index, 1));
  }
  /** The corners go round: upper left, upper right, lower right, lower left */
  corners(cut: Cut, points: number[], solid = 1, light = 1, sway = 0, when = 0, part?: number[], flip = false) {
    const n = this.count++;
    const [sheet, x0, y0, w0, h0] = cuts[cut];
    const [x, y, w, h] = part ? [x0 + part[0], y0 + part[1], part[2], part[3]] : [x0, y0, w0, h0];
    this.at.set(points, n * 12);
    const [l, r, t, b] = [x / SHEET, (x + w) / SHEET, 1 - y / SHEET, 1 - (y + h) / SHEET];
    this.spot.set(flip ? [r, t, l, t, l, b, r, b] : [l, t, r, t, r, b, l, b], n * 8);
    this.sheet.fill(sheet < LATE ? sheet : sheet - LATE, n * 4, n * 4 + 4);
    for (let k = 0; k < 4; k++) this.look.set([solid, light, sway, when], n * 16 + k * 4);
  }
  flat({ cut, x, y, z = 0, wide, long, turn = 0, solid, light, sway, when, part, flip }: Flat) {
    const [w, h] = part ? part.slice(2) : cuts[cut].slice(3);
    const [c, s, a, b] = [Math.cos(turn), Math.sin(turn), wide / 2, (long ?? (wide * h) / w) / 2];
    this.corners(cut, [[-a, b], [a, b], [a, -b], [-a, -b]].flatMap(([u, v]) => [x + u * c - v * s, y + u * s + v * c, z]), solid, light, sway, when, part, flip);
  }
  /** The same, but standing up, as the scenery of a theatre: z is where its middle is */
  stand({ cut, x, y, z = 0, wide, long, turn = 0, solid, light, part }: Flat) {
    const [w, h] = part ? part.slice(2) : cuts[cut].slice(3);
    const [c, s, a, b] = [Math.cos(turn), Math.sin(turn), wide / 2, (long ?? (wide * h) / w) / 2];
    this.corners(cut, [[-a, b], [a, b], [a, -b], [-a, -b]].flatMap(([u, v]) => [x + u * c, y + u * s, z + v]), solid, light, 0, 0, part);
  }
  piece({ cut, from, to, across }: Piece) {
    const side = (end: number[], k: number) => end.map((n, i) => n + (across[i] / 2) * k);
    this.corners(cut as Cut, [...side(from, -1), ...side(from, 1), ...side(to, 1), ...side(to, -1)]);
  }
  /** Begins again */
  empty() { this.count = 0; }
  done() {
    this.shape.setDrawRange(0, this.count * 6);
    for (const one of Object.values(this.shape.attributes)) (one as THREE.BufferAttribute).needsUpdate = true;
    return this.shape;
  }
}

