import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import things from "./things.json";

/* Everything is in metres from the door of the station: x to the east, y to the north, z up. The sea is to the south. */

type P = [number, number, number];

/** Pieces of solid colour, that end up in a single mesh */
class Model {
  parts: THREE.BufferGeometry[] = [];

  add(shape: THREE.BufferGeometry, color: string) {
    const flat = shape.index ? shape.toNonIndexed() : shape;
    const { r, g, b } = new THREE.Color(color);
    const count = flat.attributes.position.count;
    const tint = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) tint.set([r, g, b], i * 3);
    flat.setAttribute("tint", new THREE.BufferAttribute(tint, 3));
    this.parts.push(flat);
    return this;
  }
  box([x, y, z]: P, [w, d, h]: P, color: string, turn = 0) {
    return this.add(new THREE.BoxGeometry(w, d, h).rotateZ(turn).translate(x, y, z + h / 2), color);
  }
  rod(a: P, b: P, r: number, color: string, end = r) {
    const [from, to] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
    const way = to.clone().sub(from);
    const shape = new THREE.CylinderGeometry(end, r, way.length(), 7).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()));
    return this.add(shape.translate(...from.add(to).multiplyScalar(0.5).toArray()), color);
  }
  ball([x, y, z]: P, [a, b, c]: P, color: string) {
    return this.add(new THREE.SphereGeometry(1, 16, 12).scale(a, b, c).translate(x, y, z), color);
  }
  /** A round thing that lies on its side: across y */
  wheel([x, y, z]: P, r: number, wide: number, color: string) {
    return this.add(new THREE.CylinderGeometry(r, r, wide, 22).translate(x, y, z), color);
  }
  /** A skin over some rings of points, all with the same number of them */
  skin(rings: P[][], color: string, move: THREE.Matrix4) {
    const n = rings[0].length;
    const shape = new THREE.BufferGeometry();
    const index: number[] = [];
    for (let r = 0; r < rings.length - 1; r++) {
      for (let i = 0; i < n; i++) {
        const [a, b, c, d] = [r * n + i, r * n + ((i + 1) % n), (r + 1) * n + i, (r + 1) * n + ((i + 1) % n)];
        index.push(a, b, c, b, d, c);
      }
    }
    for (const [r, flip] of [[0, false], [rings.length - 1, true]] as const) {
      for (let i = 1; i < n - 1; i++) index.push(...(flip ? [r * n, r * n + i, r * n + i + 1] : [r * n, r * n + i + 1, r * n + i]));
    }
    const points = rings.flat(2);
    shape.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    shape.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((points.length / 3) * 2), 2));
    shape.setIndex(index);
    shape.applyMatrix4(move);
    shape.computeVertexNormals();
    return this.add(shape, color);
  }
  done() {
    const all = mergeGeometries(this.parts);
    this.parts.forEach((part) => part.dispose());
    return all;
  }
}

/** A ring with rounded corners, in the plane of the first two numbers */
const rounded = (half: number, tall: number, n = 20, square = 0.42) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    return [Math.sign(c) * Math.abs(c) ** square * half, Math.sign(s) * Math.abs(s) ** square * tall] as const;
  });

const CREAM = "#f1e6cf";
const RED = "#b8452f";
const TEAL = "#5c8a86";
const CHROME = "#c5cbcb";
const DARK = "#2c313c";

/** The white Mercedes, looking west, with all that baggage on the roof */
function car(m: Model, x: number, y: number) {
  const at = new THREE.Matrix4().makeTranslation(x, y, 0);
  const put = ([a, b, c]: P): P => [x + a, y + b, c];
  // The body: how far along, half its width, and from what height to what height
  const body: [number, number, number, number][] = [
    [-2.36, 0.6, 0.46, 0.7], [-2.3, 0.78, 0.38, 0.79], [-2.05, 0.87, 0.31, 0.86], [-1.2, 0.905, 0.27, 0.92], [-0.6, 0.91, 0.26, 0.95],
    [1.0, 0.91, 0.26, 0.95], [1.6, 0.9, 0.28, 0.93], [2.1, 0.86, 0.34, 0.88], [2.33, 0.78, 0.4, 0.82], [2.4, 0.62, 0.46, 0.74],
  ];
  m.skin(body.map(([u, w, low, high]) => rounded(w, (high - low) / 2).map(([a, b]) => [u, a, (low + high) / 2 + b] as P)), "#f4f0e6", at);
  const cabin = (levels: [number, number, number, number][], color: string) =>
    m.skin(levels.map(([z, from, to, w]) => rounded((to - from) / 2, w, 20, 0.36).map(([a, b]) => [(from + to) / 2 + a, b, z] as P)), color, at);
  cabin([[0.9, -0.86, 1.62, 0.79], [0.98, -0.8, 1.56, 0.77], [1.34, -0.32, 1.16, 0.62]], "#34424e");
  cabin([[1.33, -0.36, 1.2, 0.63], [1.37, -0.33, 1.17, 0.625], [1.42, -0.18, 1.02, 0.54]], "#f8f5ec");
  for (const s of [-1, 1]) {
    // Pillars, a line of chrome, and door handles
    m.rod(put([-0.76, s * 0.73, 0.97]), put([-0.33, s * 0.6, 1.36]), 0.035, "#f4f0e6");
    m.rod(put([0.4, s * 0.775, 0.97]), put([0.42, s * 0.625, 1.36]), 0.035, "#f4f0e6");
    m.rod(put([1.5, s * 0.72, 0.97]), put([1.15, s * 0.6, 1.36]), 0.06, "#f4f0e6");
    m.rod(put([-2.0, s * 0.89, 0.66]), put([2.1, s * 0.89, 0.66]), 0.018, CHROME);
    for (const u of [0.28, 1.15]) m.rod(put([u - 0.1, s * 0.925, 0.8]), put([u + 0.06, s * 0.925, 0.8]), 0.018, CHROME);
    for (const u of [-1.42, 1.36]) {
      m.wheel(put([u, s * 0.8, 0.34]), 0.4, 0.235, "#3a3942");
      m.wheel(put([u, s * 0.82, 0.31]), 0.31, 0.24, "#24242c");
      m.wheel(put([u, s * 0.83, 0.31]), 0.19, 0.245, CHROME);
      m.wheel(put([u, s * 0.835, 0.31]), 0.1, 0.25, "#f4f0e6");
    }
    m.ball(put([-2.29, s * 0.64, 0.62]), [0.07, 0.11, 0.15], "#fdf0c8");
    m.ball(put([2.36, s * 0.66, 0.64]), [0.05, 0.15, 0.09], "#c23a2c");
  }
  m.box(put([-2.37, 0, 0.5]), [0.1, 0.52, 0.27], CHROME).box(put([-2.385, 0, 0.525]), [0.1, 0.44, 0.215], DARK).rod(put([-2.44, 0, 0.5]), put([-2.44, 0, 0.77]), 0.02, CHROME);
  for (const [u, z] of [[-2.45, 0.42], [2.47, 0.46]]) m.rod(put([u, -0.84, z]), put([u, 0.84, z]), 0.062, CHROME);
  m.box(put([2.45, 0, 0.55]), [0.04, 0.42, 0.13], "#e9c36a");
  // The rack and the baggage: three suitcases, a hat box, a blanket and a guitar
  for (const u of [-0.12, 0.42, 0.95]) m.rod(put([u, -0.62, 1.46]), put([u, 0.62, 1.46]), 0.02, CHROME);
  m.box(put([0.02, -0.26, 1.48]), [0.52, 0.72, 0.24], "#8a4f33").box(put([0.62, -0.2, 1.48]), [0.56, 0.8, 0.28], "#3f6a72", 0.05).box(put([0.1, -0.24, 1.72]), [0.46, 0.62, 0.2], "#c79a55", -0.08);
  for (const v of [-0.44, -0.06]) m.box(put([0.02, v, 1.475]), [0.535, 0.05, 0.255], "#4a2d26").box(put([0.62, v, 1.475]), [0.575, 0.05, 0.295], "#26434c", 0.05);
  m.add(new THREE.CylinderGeometry(0.21, 0.21, 0.24, 20).rotateX(Math.PI / 2).translate(...put([0.66, -0.2, 1.88])), "#c2553f");
  m.add(new THREE.CapsuleGeometry(0.11, 0.62, 5, 12).translate(...put([1.06, -0.12, 1.58])), "#d9b98a");
  const guitar: [number, number][] = [[-0.62, 0.05], [-0.56, 0.17], [-0.34, 0.21], [-0.14, 0.145], [0.04, 0.17], [0.16, 0.13], [0.24, 0.07], [0.78, 0.065], [0.84, 0.09], [1.0, 0.085], [1.04, 0.04]];
  m.skin(guitar.map(([u, w]) => rounded(w, 0.075, 14, 0.6).map(([a, b]) => [u + 0.28, 0.47 + a, 1.56 + b] as P)), "#33262b", at);
}

/** Her, from behind: a long dark cape, fair hair and a beret. She looks at the station that she has just left. */
function her(m: Model, x: number, y: number) {
  const at = new THREE.Matrix4().makeRotationZ(-0.22).setPosition(x, y, 0);
  const body = (rings: [number, number, number, number, number][], color: string, square = 0.8) =>
    m.skin(rings.map(([z, u, v, w, d]) => rounded(w, d, 18, square).map(([a, b]) => [u + a, v + b, z] as P)), color, at);
  for (const s of [-1, 1]) body([[0, s * 0.1, 0.03, 0.05, 0.12], [0.08, s * 0.1, 0.02, 0.055, 0.11], [0.14, s * 0.1, -0.01, 0.055, 0.07], [0.6, s * 0.09, 0, 0.07, 0.08]], "#5b3a2e");
  // The cape, wider on the side of the wind
  body([[0.36, 0.05, -0.02, 0.35, 0.24], [0.5, 0.04, -0.01, 0.335, 0.23], [0.85, 0.02, 0, 0.29, 0.2], [1.15, 0.01, 0, 0.26, 0.17], [1.34, 0, 0, 0.225, 0.14], [1.43, 0, 0.01, 0.15, 0.1], [1.48, 0, 0.01, 0.07, 0.06]], "#33304a");
  body([[1.45, 0, 0.02, 0.06, 0.06], [1.55, 0, 0.03, 0.095, 0.105], [1.64, 0, 0.03, 0.1, 0.115], [1.73, 0, 0.02, 0.07, 0.08]], "#d9a988", 1);
  body([[1.02, 0.03, -0.17, 0.05, 0.03], [1.12, 0.02, -0.17, 0.115, 0.045], [1.34, 0, -0.13, 0.135, 0.06], [1.52, 0, -0.045, 0.125, 0.1], [1.66, 0, -0.01, 0.12, 0.125], [1.74, 0, 0, 0.09, 0.1]], "#dcb469", 0.9);
  body([[1.69, 0.01, -0.01, 0.125, 0.13], [1.73, 0.035, -0.02, 0.165, 0.16], [1.77, 0.045, -0.02, 0.15, 0.145], [1.8, 0.04, -0.02, 0.07, 0.07]], "#7f3f3a", 1);
}

function pump(m: Model, x: number, y: number) {
  const at = new THREE.Matrix4().makeTranslation(x, y, 0);
  const box = (levels: [number, number, number][], color: string) =>
    m.skin(levels.map(([z, w, d]) => rounded(w, d, 20, 0.3).map(([a, b]) => [a, b, z] as P)), color, at);
  box([[0.16, 0.33, 0.25], [0.26, 0.31, 0.23], [1.02, 0.31, 0.23], [1.06, 0.33, 0.25]], RED);
  box([[1.05, 0.3, 0.22], [1.1, 0.33, 0.25], [1.56, 0.33, 0.25], [1.66, 0.25, 0.18]], CREAM);
  m.box([x, y - 0.245, 1.16], [0.48, 0.02, 0.32], "#fbf5e2").box([x, y - 0.255, 1.32], [0.38, 0.02, 0.1], DARK).box([x, y - 0.255, 1.2], [0.26, 0.02, 0.06], DARK).box([x, y - 0.235, 0.56], [0.42, 0.02, 0.26], CREAM);
  m.rod([x, y, 1.64], [x, y, 1.74], 0.07, CHROME).ball([x, y, 1.95], [0.23, 0.1, 0.23], "#fff3d2").ball([x, y, 1.95], [0.16, 0.112, 0.16], RED);
  const hose = new THREE.CatmullRomCurve3([[0.33, 0, 1.36], [0.5, -0.05, 1.1], [0.52, -0.06, 0.6], [0.44, -0.02, 0.36], [0.37, 0.02, 0.7], [0.345, 0, 1.0]].map(([a, b, c]) => new THREE.Vector3(x + a, y + b, c)));
  m.add(new THREE.TubeGeometry(hose, 24, 0.025, 6), DARK).box([x + 0.37, y, 0.98], [0.08, 0.07, 0.24], CHROME);
}

/** Half of the coast road goes up a little towards the east, as the coast does */
const alongRoad = (x: number) => x * 0.0378;

export function stationModel() {
  const m = new Model();
  const stucco = "#ead9bf";
  // The building. Its front is a painting: see world.ts
  m.box([-4.98, 3, 0], [0.06, 6, 3.4], stucco).box([4.98, 3, 0], [0.06, 6, 3.4], stucco).box([0, 5.95, 0], [10, 0.1, 3.4], stucco);
  m.box([0, 3, 3.02], [9.9, 5.9, 0.06], "#a9a199");
  for (const [x, y, w, d] of [[0, 0.09, 10, 0.16], [0, 5.92, 10, 0.16], [-4.92, 3, 0.16, 6], [4.92, 3, 0.16, 6]]) m.box([x, y, 3.0], [w, d, 0.42], RED).box([x, y, 3.42], [w + 0.06, d + 0.06, 0.05], "#f3e7cf");
  m.box([2.7, 4, 3.08], [1.3, 1.0, 0.75], "#c9c4b8").box([2.7, 4, 3.83], [1.0, 0.75, 0.05], "#77777d").rod([-2.9, 4.4, 3.08], [-2.9, 4.4, 4.1], 0.09, "#8d8a88").ball([-2.9, 4.4, 4.15], [0.17, 0.17, 0.09], "#8d8a88").box([-0.6, 2.2, 3.08], [0.9, 0.9, 0.16], "#8d857c");
  // The door is open: its frame, and the leaf against the wall inside
  for (const x of [-0.6, 0.6]) m.box([x, -0.02, 0], [0.1, 0.16, 2.2], TEAL);
  m.box([0, -0.02, 2.15], [1.3, 0.16, 0.1], TEAL).box([0, -0.25, 0], [1.6, 0.5, 0.09], "#c9bba4");
  m.box([0.62, 0.62, 0.02], [0.05, 1.05, 2.1], TEAL).box([0.59, 0.62, 1.1], [0.02, 0.75, 0.8], "#a9c0b8").ball([0.55, 1.05, 1.0], [0.05, 0.05, 0.05], "#e2b45f");
  // Outside: the island with the pumps, tyres, a bench, oil, and a sign with no name, because the song does not say it
  m.box([-3.4, -6.9, 0], [3.4, 1.0, 0.16], "#e7dcc6").box([-3.4, -6.9, 0.005], [3.5, 1.1, 0.1], "#c94f35");
  pump(m, -4.3, -6.9);
  pump(m, -2.5, -6.9);
  m.box([-3.4, -6.9, 0.16], [0.42, 0.34, 0.72], "#7f9a92"); for (let i = 0; i < 3; i++) m.add(new THREE.CylinderGeometry(0.055, 0.055, 0.17, 10).rotateX(Math.PI / 2).translate(-3.53 + i * 0.13, -6.9, 0.965), ["#c2452f", "#e0b04e", "#2f6480"][i]);
  for (let i = 0; i < 4; i++) m.add(new THREE.TorusGeometry(0.24, 0.1, 8, 18).translate(4.45, -0.45, 0.1 + i * 0.19), "#34333c");
  m.add(new THREE.TorusGeometry(0.24, 0.1, 8, 18).rotateX(1.25).translate(3.85, -0.3, 0.32), "#3d3c46");
  m.box([-1.75, -0.4, 0.4], [1.5, 0.4, 0.06], "#a86f48").box([-1.75, -0.2, 0.62], [1.5, 0.05, 0.3], "#a86f48"); for (const x of [-2.35, -1.15]) m.box([x, -0.38, 0], [0.07, 0.34, 0.4], "#4a4048");
  m.rod([-13, -11, 0], [-13, -11, 7.2], 0.09, "#e5dbc6", 0.07).rod([-13.02, -11, 0], [-13.02, -11, 1.3], 0.14, "#8d8a88");
  m.wheel([-13, -11, 8.1], 1.12, 0.2, CREAM).wheel([-13, -11, 8.1], 0.9, 0.24, RED).wheel([-13, -11, 8.1], 0.5, 0.28, "#f6d58a");
  m.box([-13, -11, 6.1], [1.5, 0.12, 0.5], CREAM).box([-13, -11, 6.18], [1.25, 0.16, 0.12], DARK).box([-13, -11, 6.4], [0.8, 0.16, 0.1], RED);
  car(m, 4, -9.3);
  her(m, 0.55, -8.7);
  // Poles with wires, along the road
  const poles = Array.from({ length: 13 }, (_, i) => (i - 6) * 46 + 20).map((x) => [x, -15.6 + alongRoad(x)]);
  poles.forEach(([x, y], i) => {
    m.rod([x, y, 0], [x, y, 9], 0.15, "#6f5143", 0.1).rod([x, y - 1.1, 8.2], [x, y + 1.1, 8.2], 0.06, "#5d443b");
    if (!i) return;
    const [bx, by] = poles[i - 1];
    for (const o of [-0.95, 0.95]) {
      const wire = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map((t) => new THREE.Vector3(bx + (x - bx) * t, by + (y - by) * t + o, 8.3 - 3.6 * t * (1 - t))));
      m.add(new THREE.TubeGeometry(wire, 12, 0.018, 4), "#4a4048");
    }
  });
  return m.done();
}

/** Flat pieces with straight edges, all in one list: there are thousands of them. Each house is drawn as if it stood at 0, with its front to the south. */
class Faces {
  private position: number[] = [];
  private normal: number[] = [];
  private tint: number[] = [];
  private at = { x: 0, y: 0, c: 1, s: 0 };
  private color = new THREE.Color();

  stand(x: number, y: number, turn: number) { this.at = { x, y, c: Math.cos(turn), s: Math.sin(turn) }; return this; }
  face(points: P[], color: string) {
    const { x, y, c, s } = this.at;
    const p = points.map(([u, v, z]) => [x + u * c - v * s, y + u * s + v * c, z]);
    const [a, b] = [1, 2].map((i) => p[i].map((k, j) => k - p[0][j]));
    const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const long = Math.hypot(...n) || 1;
    this.color.set(color);
    for (let i = 1; i < p.length - 1; i++) for (const k of [0, i, i + 1]) {
      this.position.push(p[k][0], p[k][1], p[k][2]);
      this.normal.push(n[0] / long, n[1] / long, n[2] / long);
      this.tint.push(this.color.r, this.color.g, this.color.b);
    }
    return this;
  }
  /** From one corner to the other, narrower at the top if asked. Without a floor. */
  box(u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, color: string, top = color, lean = 0) {
    const [a, b, c, d]: P[] = [[u0, v0, z0], [u1, v0, z0], [u1, v1, z0], [u0, v1, z0]];
    const [e, f, g, h]: P[] = [[u0 + lean, v0 + lean, z1], [u1 - lean, v0 + lean, z1], [u1 - lean, v1 - lean, z1], [u0 + lean, v1 - lean, z1]];
    return this.face([a, b, f, e], color).face([b, c, g, f], color).face([c, d, h, g], color).face([d, a, e, h], color).face([e, f, g, h], top);
  }
  /** A thing on a wall that looks to the front (0), to the right (1), to the back (2) or to the left (3) */
  onWall(side: number, wall: number, along: number, z: number, wide: number, tall: number, color: string) {
    const h = wide / 2;
    const spot = (o: number, up: number): P => (side === 0 ? [along + o, -wall, up] : side === 1 ? [wall, along + o, up] : side === 2 ? [along - o, wall, up] : [-wall, along - o, up]);
    return this.face([spot(-h, z), spot(h, z), spot(h, z + tall), spot(-h, z + tall)], color);
  }
  window(side: number, wall: number, along: number, z: number, wide: number, tall: number, lit: boolean, frame = "#f6efdf") {
    return this.onWall(side, wall + 0.04, along, z - 0.12, wide + 0.26, tall + 0.24, frame).onWall(side, wall + 0.08, along, z, wide, tall, lit ? "#f6c877" : "#44525e");
  }
  /** Two slopes and the walls under them. The ridge goes along the longer side, unless told otherwise. */
  gable(u0: number, u1: number, v0: number, v1: number, z: number, rise: number, roof: string, wall: string, along = u1 - u0 >= v1 - v0, over = 0.45) {
    const [mu, mv] = [(u0 + u1) / 2, (v0 + v1) / 2];
    if (along) {
      const drop = (rise * over) / (mv - v0);
      this.face([[u0, v0, z], [u0, v1, z], [u0, mv, z + rise]], wall).face([[u1, v0, z], [u1, v1, z], [u1, mv, z + rise]], wall);
      return this.face([[u0 - over, v0 - over, z - drop], [u1 + over, v0 - over, z - drop], [u1 + over, mv, z + rise], [u0 - over, mv, z + rise]], roof)
        .face([[u1 + over, v1 + over, z - drop], [u0 - over, v1 + over, z - drop], [u0 - over, mv, z + rise], [u1 + over, mv, z + rise]], roof);
    }
    const drop = (rise * over) / (mu - u0);
    this.face([[u0, v0, z], [u1, v0, z], [mu, v0, z + rise]], wall).face([[u0, v1, z], [u1, v1, z], [mu, v1, z + rise]], wall);
    return this.face([[u1 + over, v0 - over, z - drop], [u1 + over, v1 + over, z - drop], [mu, v1 + over, z + rise], [mu, v0 - over, z + rise]], roof)
      .face([[u0 - over, v1 + over, z - drop], [u0 - over, v0 - over, z - drop], [mu, v0 - over, z + rise], [mu, v1 + over, z + rise]], roof);
  }
  /** Four slopes that meet in a short ridge */
  hip(u0: number, u1: number, v0: number, v1: number, z: number, rise: number, roof: string) {
    const [w, d] = [u1 - u0, v1 - v0];
    const [mu, mv, r] = [(u0 + u1) / 2, (v0 + v1) / 2, Math.min(w, d) / 2 - 0.4];
    const [p, q]: P[] = w >= d ? [[u0 + r, mv, z + rise], [u1 - r, mv, z + rise]] : [[mu, v0 + r, z + rise], [mu, v1 - r, z + rise]];
    const [a, b, c, e]: P[] = [[u0, v0, z], [u1, v0, z], [u1, v1, z], [u0, v1, z]];
    return w >= d
      ? this.face([a, b, q, p], roof).face([c, e, p, q], roof).face([b, c, q], roof).face([e, a, p], roof)
      : this.face([a, b, p], roof).face([b, c, q, p], roof).face([c, e, q], roof).face([e, a, p, q], roof);
  }
  done() {
    const shape = new THREE.BufferGeometry();
    for (const [name, list] of [["position", this.position], ["normal", this.normal], ["tint", this.tint]] as const) shape.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    shape.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((this.position.length / 3) * 2), 2));
    return shape;
  }
}

const WALLS = ["#efe4cd", "#f5efe0", "#c3d2d0", "#cbd3b4", "#e9c9ac", "#f4eee0", "#d9ccb6", "#b9785e"];
const SHOPS = ["#b9785e", "#d8c3a0", "#a9604b", "#e6dac0", "#8fa39b", "#c98f63", "#cfb79a", "#9c6a58"];
const AWNINGS = ["#b8452f", "#3f7271", "#d9a441", "#51728a", "#8a5a3c"];
const PAINTS = ["#c9b99a", "#7f3f3a", "#4f6f86", "#e6dfcf", "#8b7a4e", "#56685a", "#b8863e", "#a9b3b6"];
const CLOTHES = ["#c2553f", "#f3ead6", "#4f7f8a", "#e6b95c", "#6d5a78", "#7d9a6a", "#d98a5a", "#38465a"];
const WHITE = "#f7f1e3";

/** Each kind of building of the painter: see `things` in scripts/ilustracion/refuge.py */
function building(f: Faces, i: number, w: number, d: number, roof: string, kind: number, tone: number) {
  const wall = WALLS[tone];
  const [a, b] = [w / 2, d / 2];
  const lit = (k: number) => (i * 7 + k * 5) % 9 < 2;
  /** Windows and a door along a front */
  const front = (wide: number, at: number, z: number, door = 0) => {
    f.onWall(0, at + 0.05, door, z, 1.0, 2.1, AWNINGS[i % 5]);
    for (let u = -wide / 2 + 1.4; u <= wide / 2 - 1.2; u += 2.3) if (Math.abs(u - door) > 1.2) f.window(0, at, u, z + 0.85, 0.95, 1.25, lit(u * 3 | 0));
  };
  const sides = (half: number, from: number, to: number, z: number, step = 3) => {
    for (let v = from + 1.6; v < to - 1; v += step) for (const side of [1, 3]) f.window(side, half, side === 1 ? v : v, z + 0.85, 0.95, 1.25, lit(v * 2 + side | 0));
  };
  const porch = (u0: number, u1: number, from: number, deep: number, z: number, high: number, color: string) => {
    f.box(u0, u1, from - deep, from, 0, z, "#b7a88f", "#a89a86").face([[u0 - 0.2, from - deep - 0.3, high - 0.55], [u1 + 0.2, from - deep - 0.3, high - 0.55], [u1 + 0.2, from, high], [u0 - 0.2, from, high]], color);
    const n = Math.max(2, Math.round((u1 - u0) / 2.6));
    for (let k = 0; k <= n; k++) { const u = u0 + 0.12 + ((u1 - u0 - 0.24) * k) / n; f.box(u - 0.08, u + 0.08, from - deep + 0.05, from - deep + 0.21, z, high - 0.5, WHITE); }
    f.box(-0.8, 0.8, from - deep - 0.7, from - deep, 0, z * 0.6, "#c9bca4");
  };
  const chimney = (u: number, v: number, top: number) => f.box(u - 0.35, u + 0.35, v - 0.3, v + 0.3, 2.5, top, "#94604c", "#4a4048");

  if (kind === 0) {
    f.box(-a, a, -b, b, 0, 3.1, wall).gable(-a, a, -b, b, 3.1, 1.2 + d * 0.16, roof, wall);
    front(w, b, 0.45); sides(a, -b, b, 0.45); porch(-w * 0.3, w * 0.3, -b, 2.1, 0.45, 2.95, i % 3 ? roof : "#d8cfbd");
    if (i % 2) chimney(w * 0.24, d * 0.1, 5.4);
  } else if (kind === 1) {
    f.box(-a, a, -b, b, 0, 3.2, wall).gable(-a, a, -b - 1.8, b, 3.2, 1.7, roof, wall, false);
    front(w, b, 0.5, -a + 1.3); sides(a, -b, b, 0.5); f.box(-a, a, -b - 1.8, -b, 0, 0.5, "#b7a88f");
    for (const u of [-a + 0.15, 0, a - 0.15]) f.box(u - 0.08, u + 0.08, -b - 1.72, -b - 1.56, 0.5, 3.15, WHITE);
  } else if (kind === 2) {
    const back = -b + d * 0.42;
    f.box(-a, a, back, b, 0, 3.1, wall).gable(-a, a, back, b, 3.1, 2.1, roof, wall, true).box(a - w * 0.44, a, -b, back, 0, 3.1, wall).gable(a - w * 0.44, a, -b, (back + b) / 2, 3.1, 2.05, roof, wall, false);
    f.window(0, b, a - w * 0.22, 1.2, 1.9, 1.4, lit(1)).window(0, -back, -a + 1.6, 1.25, 1.1, 1.3, lit(2)); f.onWall(0, -back + 0.05, -a + w * 0.36, 0.4, 1, 2.1, AWNINGS[i % 5]); sides(a, -b, b, 0.4);
    f.face([[-a - 0.2, back - 2, 2.5], [a - w * 0.44, back - 2, 2.5], [a - w * 0.44, back, 3], [-a - 0.2, back, 3]], roof); for (const u of [-a, -a + w * 0.27]) f.box(u, u + 0.16, back - 1.95, back - 1.8, 0, 2.5, WHITE);
    chimney(-w * 0.2, d * 0.25, 5.9);
  } else if (kind === 3) {
    f.box(-a, a, -b, b, 0, 1.0, "#cdbfa8", "#a89a86").box(-a + 0.4, a - 1.6, -b + 2.2, b - 0.2, 1.0, 4.1, wall).hip(-a - 0.5, a + 0.5, -b - 0.5, b + 0.5, 4.0, 2.7, roof);
    front(w - 2, b - 2.2, 1.0, -0.6); for (let k = 0; k <= 6; k++) { const u = -a + 0.1 + ((w - 0.36) * k) / 6; f.box(u, u + 0.17, -b + 0.05, -b + 0.22, 1, 4.1, WHITE); }
    f.box(-1.8, 0.6, -b - 1.6, -b, 0, 0.6, "#c9bca4").box(-a, a, -b + 0.08, -b + 0.14, 1.75, 1.85, WHITE);
    chimney(w * 0.2, 0.6, 7.2); f.box(-1.2, 1.2, -b + 2, 0, 4.4, 5.9, wall).gable(-1.2, 1.2, -b + 2, 0, 5.8, 0.8, roof, wall, false, 0.25).window(0, b - 2, 0, 4.9, 1, 0.8, true);
  } else if (kind === 4) {
    f.box(-a, a, -b, b, 0, 6, wall).gable(-a, a, -b, b, 6, 2.7, roof, wall);
    front(w, b, 0.4); for (let u = -a + 1.4; u <= a - 1.2; u += 2.3) f.window(0, b, u, 4.1, 0.95, 1.3, lit(u + 9 | 0)); sides(a, -b, b, 0.4); sides(a, -b, b, 3.2); porch(-a, a, -b, 2.2, 0.4, 3.1, roof); chimney(w * 0.3, 0.5, 9.3);
  } else if (kind === 5) {
    const brick = SHOPS[tone];
    const high = [4.6, 7.8, 5, 8.2, 4.4][i % 5];
    const [canopy, sign] = [AWNINGS[i % 5], [WHITE, "#f0d9a0", "#3b4a55", "#e9dfc8"][i % 4]];
    f.box(-a, a, -b, b, 0, high, brick, "#e4d8c2").face([[-a + 0.35, -b + 0.35, high + 0.02], [a - 0.35, -b + 0.35, high + 0.02], [a - 0.35, b - 0.35, high + 0.02], [-a + 0.35, b - 0.35, high + 0.02]], ["#a79d92", "#96908c", "#b5a998"][i % 3]);
    f.box(-a, a, -b - 0.25, -b + 0.2, high - 0.1, high + (i % 3 ? 0.55 : 1.1), i % 2 ? "#e4d8c2" : brick).box(-a * 0.62, a * 0.62, -b - 0.2, -b - 0.06, high < 6 ? 3.45 : 3.6, (high < 6 ? 3.45 : 3.6) + 0.75, sign);
    f.onWall(0, b + 0.05, 0, 0.35, w - 1.2, 2.5, "#e9dfc8").onWall(0, b + 0.09, -w * 0.2, 0.6, w * 0.42, 1.95, "#4b626b").onWall(0, b + 0.09, w * 0.27, 0.6, w * 0.22, 1.95, "#4b626b").onWall(0, b + 0.1, w * 0.07, 0.1, 1.05, 2.4, canopy);
    f.face([[-a + 0.2, -b - 2, 2.55], [a - 0.2, -b - 2, 2.55], [a - 0.2, -b, 3.3], [-a + 0.2, -b, 3.3]], canopy);
    for (let u = -a + 0.9; u < a - 0.8; u += 1.5) f.face([[u, -b - 2.02, 2.57], [u + 0.7, -b - 2.02, 2.57], [u + 0.7, -b - 0.02, 3.32], [u, -b - 0.02, 3.32]], WHITE);
    if (high > 6) for (let u = -a + 1.6; u < a - 1; u += 2.4) f.window(0, b, u, 5.0, 1.05, 1.7, lit(u + 9 | 0));
    f.box(a * 0.1, a * 0.1 + 1.6, b * 0.2, b * 0.2 + 1.3, high, high + 0.95, "#c5c0b4").box(-a * 0.5, -a * 0.5 + 0.7, b * 0.5, b * 0.5 + 0.7, high, high + 1.3, "#8f7a6c");
  } else if (kind === 6) {
    const tin = ["#aeb5ae", "#c4b69d", "#9fb0b3"][i % 3];
    f.box(-a, a, -b, b, 0, 4.6, tin).gable(-a, a, -b, b, 4.6, 1.9, roof, tin, undefined, 0.7);
    f.onWall(0, b + 0.05, 0, 0, Math.min(5, w * 0.4), 3.4, "#4b4650").onWall(0, b + 0.08, -w * 0.3, 1.4, 1.4, 1.1, "#44525e"); for (let v = -b + 3; v < b - 2; v += 5) for (const side of [1, 3]) f.onWall(side, a + 0.05, v, 0.1, 2.8, 3, (v | 0) % 2 ? "#6f5143" : "#4b4650");
    f.box(-a - 0.2, a + 0.2, -b - 3, -b, 0, 0.9, "#b2946f");
  } else if (kind === 7) {
    f.box(-a, a, -b + 1.8, b, 0, 3.0, wall).box(-a - 0.5, a + 0.5, -b, b + 0.4, 3.0, 3.35, WHITE, "#d8ccb4");
    for (let k = 0; k < 10; k++) { const u = -a + 2.4 + k * ((w - 4.8) / 9); f.onWall(0, b - 1.74, u - 0.9, 0.1, 0.95, 2.1, ["#3f7271", "#b8452f", "#d9a441"][k % 3]).window(0, b - 1.8, u + 0.75, 1.0, 1.3, 1.1, k % 4 === 1); f.box(u - 2, u - 1.88, -b + 0.1, -b + 0.22, 0, 3, WHITE); }
    f.box(a + 3, a + 14, -5, 4, 0, 0.14, "#e4d8c2").face([[a + 5, -3.4, 0.17], [a + 12, -3.4, 0.17], [a + 12, 2.2, 0.17], [a + 5, 2.2, 0.17]], "#6fb9bd"); for (const u of [4.2, 12.9]) f.box(a + u, a + u + 0.6, -2.4, -0.6, 0.14, 0.5, WHITE);
    f.box(-a - 5, -a - 4.7, -b - 4, -b - 3.7, 0, 8, WHITE).box(-a - 6.8, -a - 2.9, -b - 3.95, -b - 3.75, 5.4, 7.6, "#b8452f").box(-a - 6.2, -a - 3.5, -b - 4.05, -b - 3.65, 4.4, 5.1, "#f0d9a0");
  } else if (kind === 8) {
    f.box(-a, a, -b, b, 0, 6, WHITE).gable(-a, a, -b, b, 6, 4.6, roof, WHITE, false);
    for (let v = -b + 3; v < b - 1; v += 4) for (const side of [1, 3]) f.window(side, a, v, 1.8, 1.1, 3, false, "#d9cdb6");
    f.box(-2.1, 2.1, -b - 2.6, -b + 1.6, 0, 11.6, WHITE).box(-2.4, 2.4, -b - 2.9, -b + 1.9, 11.6, 12, "#e4d8c2"); const top: P = [0, -b - 0.5, 21];
    const [n, e, s, o]: P[] = [[-2.1, -b - 2.6, 12], [2.1, -b - 2.6, 12], [2.1, -b + 1.6, 12], [-2.1, -b + 1.6, 12]]; f.face([n, e, top], roof).face([e, s, top], roof).face([s, o, top], roof).face([o, n, top], roof);
    f.box(-0.08, 0.08, -b - 0.58, -b - 0.42, 20.6, 23, "#e2b45f").box(-0.6, 0.6, -b - 0.58, -b - 0.42, 22, 22.2, "#e2b45f").onWall(0, b + 2.66, 0, 0.3, 1.7, 3, "#8a4f33").window(0, b + 2.6, 0, 8.4, 1.2, 2, false, "#d9cdb6").window(1, 2.1, -b - 0.5, 8.4, 1.2, 2, false, "#d9cdb6").window(3, 2.1, b + 0.5, 8.4, 1.2, 2, false, "#d9cdb6");
  } else if (kind === 9) {
    f.box(-a, a, -b, b, 0, 7.6, "#b9785e", "#e4d8c2").face([[-a + 0.5, -b + 0.5, 7.63], [a - 0.5, -b + 0.5, 7.63], [a - 0.5, b - 0.5, 7.63], [-a + 0.5, b - 0.5, 7.63]], "#a79d92");
    for (const z of [1.1, 4.7]) for (let u = -a + 2; u < a - 1; u += 2.9) if (Math.abs(u) > 4) f.window(0, b, u, z, 1.9, 1.9, lit(u + z | 0));
    f.box(-3.6, 3.6, -b - 1.4, -b + 0.5, 0, 8.6, "#e6dac0").gable(-3.6, 3.6, -b - 1.4, -b + 0.5, 8.6, 1.6, "#a79d92", "#e6dac0", false, 0.3).onWall(0, b + 1.46, 0, 0.3, 2.2, 3, "#4b4650").window(0, b + 1.4, 0, 5, 2.4, 1.9, true);
    f.box(9, 9.14, -b - 9, -b - 8.86, 0, 11, "#d9d3c6").face([[9.14, -b - 8.9, 9.2], [11.7, -b - 8.6, 9.1], [11.7, -b - 8.6, 10.7], [9.14, -b - 8.9, 10.8]], "#c2553f");
  } else {
    f.box(-a, a, -b, b, 0.5, 3, "#e9e4d6", "#d6d2c6").box(-a - 0.02, a + 0.02, -b - 0.02, b + 0.02, 1.2, 1.55, AWNINGS[i % 5]); f.onWall(0, b + 0.05, 1, 0.7, 0.9, 1.9, "#8d9a98"); for (const u of [-a + 1.6, -1.6, a - 1.8]) f.window(0, b, u, 1.7, 1.3, 0.8, lit(u | 0)); f.box(0.2, 1.9, -b - 1, -b, 0, 0.5, "#b2946f");
  }

  // What each family has outside
  if (kind > 4 && kind !== 10) return;
  if (i % 6 === 1) {
    for (const u of [-3.4, 3.4]) f.box(u - 0.06, u + 0.06, b + 3.4, b + 3.52, 0, 2.1, "#8d7360");
    for (let k = 0; k < 6; k++) { const u = -3 + k * 1.02; f.face([[u, b + 3.4, 1.0 - (k % 3) * 0.12], [u + 0.82, b + 3.4, 1.0 - (k % 3) * 0.12], [u + 0.82, b + 3.46, 2.0], [u, b + 3.46, 2.0]], CLOTHES[(i + k) % 7]); }
  }
  if (i % 5 === 2) {
    const [x0, x1, y0] = [-a - 3, a + 1.4, -b - 5];
    f.face([[x0, y0, 0], [-1, y0, 0], [-1, y0, 0.95], [x0, y0, 0.95]], WHITE).face([[1, y0, 0], [x1, y0, 0], [x1, y0, 0.95], [1, y0, 0.95]], WHITE).face([[x0, y0, 0], [x0, b, 0], [x0, b, 0.95], [x0, y0, 0.95]], WHITE);
  }
  if (i % 9 === 4) f.box(a + 1.3, a + 3, -1, 3.6, 0.6, 1.3, "#f3ead6", "#5f7d86", 0.18).face([[a + 1.5, -1, 1.3], [a + 2.8, -1, 1.3], [a + 2.15, -2.3, 1.35]], "#f3ead6");
}

function parked(f: Faces, x: number, y: number, turn: number, color: string) {
  f.stand(x, y, turn);
  f.box(-2.25, 2.25, -0.88, 0.88, 0.32, 0.86, color, color, 0.07).box(-1.0, 1.35, -0.8, 0.8, 0.86, 1.4, "#3c4a56", color, 0.24);
  for (const u of [-1.4, 1.4]) for (const v of [-0.9, 0.9]) f.face([[u - 0.34, v, 0], [u + 0.34, v, 0], [u + 0.34, v, 0.62], [u - 0.34, v, 0.62]], "#2b2b33");
  f.face([[-2.27, -0.7, 0.5], [-2.27, 0.7, 0.5], [-2.27, 0.7, 0.75], [-2.27, -0.7, 0.75]], "#f3ead6");
}

/** Somebody, seen from too far for a face */
function somebody(f: Faces, x: number, y: number, i: number, z = 0) {
  f.stand(x, y, i * 1.7);
  const [skin, top, low] = [["#c98f6a", "#8a5a42", "#e0b08a"][i % 3], CLOTHES[i % 8], CLOTHES[(i * 3 + 5) % 8]];
  f.box(-0.2, 0.2, -0.13, 0.13, z, z + 0.85, low, low, i % 2 ? 0.03 : -0.04).box(-0.24, 0.24, -0.14, 0.14, z + 0.8, z + 1.42, top, top, 0.05).box(-0.12, 0.12, -0.12, 0.12, z + 1.45, z + 1.74, skin, ["#3b2c2a", "#6b4a34", "#e9d7a8"][i % 3], 0.03);
}

/** The whole town: what can be told apart from thirty metres to a few kilometres up */
export function townModel() {
  const m = new Model();
  const f = new Faces();
  things.houses.forEach(([x, y, w, d, turn, roof, kind, wall], i) => building(f.stand(x, y, turn), i, w, d, things.roofs[roof], kind, wall));
  for (const [x, y, turn, color] of things.cars) parked(f, x, y, turn, PAINTS[color]);
  things.people.forEach(([x, y], i) => somebody(f, x, y, i, y < -100 || (Math.abs(x + 62) < 2 && y < -36) ? 1.62 : 0));
  // On the beach
  things.shade.forEach(([x, y, color], i) => {
    f.stand(x, y, i);
    const cloth = ["#c2553f", "#e6c069", "#f3ead6", "#4f7f8a", "#d98a5a", "#8aa58a"][color];
    const edge = (k: number): P => [Math.cos((k * Math.PI) / 4) * 1.45, Math.sin((k * Math.PI) / 4) * 1.45, 1.75];
    for (let k = 0; k < 8; k++) f.face([edge(k), edge(k + 1), [0, 0, 2.35]], k % 2 ? cloth : WHITE);
    f.box(-0.04, 0.04, -0.04, 0.04, 0, 1.9, WHITE).face([[0.6, -1.6, 0.05], [1.5, -1.6, 0.05], [1.5, 0.3, 0.05], [0.6, 0.3, 0.05]], CLOTHES[(i * 3) % 8]);
  });
  // Behind the gas station: the washing, a table under the oak, a vegetable garden and an old truck
  f.stand(-17, 21, 0.12); for (const u of [-5, 5]) f.box(u - 0.06, u + 0.06, -0.06, 0.06, 0, 2.1, "#6f5143").box(u - 0.05, u + 0.05, -0.7, 0.7, 2, 2.1, "#6f5143");
  for (const [v, first] of [[-0.6, 0], [0.6, 4]]) for (let k = 0; k < 4; k++) { const u = -4.4 + k * 2.25; f.box(u, u + 1.75, v - 0.02, v + 0.02, 0.62 + (k % 3) * 0.22, 2.02, [WHITE, "#d98a5a", "#8fb0b4", "#e6c069", "#c2553f", WHITE, "#a9bfae", WHITE][first + k]); }
  f.stand(14, 24, -0.25).box(-1.1, 1.1, -0.45, 0.45, 0.7, 0.78, "#c79a63", "#a87a4c"); for (const v of [-0.95, 0.75]) f.box(-1.1, 1.1, v, v + 0.24, 0.42, 0.48, "#c79a63"); for (const u of [-0.8, 0.7]) f.box(u, u + 0.1, -0.9, 0.9, 0, 0.7, "#6f5143");
  f.stand(-1, 26, 0.05); for (let v = 0; v < 6; v++) for (let u = 0; u < 13; u++) { const s = 0.26 + ((u * 7 + v * 3) % 5) * 0.05; f.box(-6.4 + u - s, -6.4 + u + s, v * 1.5 - s, v * 1.5 + s, 0, v === 4 ? 1.3 : s * 1.7, v === 4 ? "#6f8a4e" : ["#7f9a56", "#5f7f4c", "#96a860"][v % 3], v === 2 ? "#c2553f" : "#58754a"); }
  for (const u of [-8, 7.4]) for (let v = -1; v < 9; v += 2.4) f.box(u, u + 0.1, v, v + 0.1, 0, 1, WHITE);
  parked(f, 24, 17, 1.2, "#5f8790"); somebody(f, -13, 19.4, 4); somebody(f, 12.6, 23.2, 2);
  // The square: a bandstand and benches
  f.stand(-57, 178, 0).box(-3.4, 3.4, -3.4, 3.4, 0, 0.7, "#d9cbb0", "#b7a88f");
  for (let k = 0; k < 8; k++) {
    const at = (r: number, z: number, o = 0): P => [Math.cos(((k + o) * Math.PI) / 4) * r, Math.sin(((k + o) * Math.PI) / 4) * r, z];
    f.face([at(4, 3.6), at(4, 3.6, 1), [0, 0, 6]], "#7f3f3a"); const [u, v] = at(3.1, 0); f.box(u - 0.09, u + 0.09, v - 0.09, v + 0.09, 0.7, 3.7, WHITE);
  }
  // The bridge of the coast road, with the creek under it
  const deck = -24 + 0.0378 * 252;
  f.stand(252, deck, 0.0378).box(-31, 31, -5.6, 5.6, 0.12, 0.5, "#cfc4ae", "#857b7a"); for (const v of [-5.5, 5.4]) { f.box(-31, 31, v, v + 0.16, 1.15, 1.35, WHITE); for (let u = -30; u < 31; u += 3) f.box(u, u + 0.2, v, v + 0.16, 0.5, 1.2, WHITE); }
  // The harbour: planks along the creek, nets hung up to dry, and boxes
  f.stand(235, 22, -0.16).box(-2.2, 2.2, -24, 26, 0.5, 0.75, "#b2946f"); for (let v = -22; v < 26; v += 6) f.box(1.9, 2.2, v, v + 0.3, -0.4, 1.7, "#6f5143");
  f.box(2, 13, -2, 0.2, 0.5, 0.75, "#b2946f").box(2, 11, 16, 18.2, 0.5, 0.75, "#b2946f");
  for (let k = 0; k < 6; k++) {
    f.stand(197 + (k % 2) * 7, 36 + k * 6, 0.2); for (const u of [-3, 0, 3]) f.box(u - 0.07, u + 0.07, -0.07, 0.07, 0, 2.6, "#6f5143");
    for (const [u, sag] of [[-3, 0.5], [0, 0.8]]) f.face([[u, -0.03, 2.5], [u + 3, -0.03, 2.5], [u + 2.8, -0.5, 0.4], [u + 1.5, -0.7, 0.4 + sag * 0.3], [u + 0.2, -0.5, 0.35]], k % 3 ? "#7f8a5e" : "#8f7a55");
  }
  for (let k = 0; k < 16; k++) f.stand(226 + (k % 4) * 1.4, 32 + Math.floor(k / 4) * 1.6, k).box(-0.5, 0.5, -0.4, 0.4, 0, 0.55 + (k % 3) * 0.4, ["#c79a55", "#a86f48", "#8f9a8a"][k % 3]);
  // The bridge of the railway
  f.stand(463, 468.5, 0.15).box(-24, 24, -2, 2, 0.5, 1.1, "#6f5143", "#7d6a5c"); for (let u = -22; u < 24; u += 5) f.box(u, u + 0.4, -2, 2, -0.5, 0.6, "#5d443b");
  m.parts.push(f.done());

  // The water tower and the small lighthouse
  const round = ([x, y]: number[], line: [number, number][], color: string) => m.add(new THREE.LatheGeometry(line.map(([r, z]) => new THREE.Vector2(r, z)), 20).rotateX(Math.PI / 2).translate(x, y, 0), color);
  const { tower, light } = things;
  for (let k = 0; k < 6; k++) { const [c, s] = [Math.cos((k * Math.PI) / 3), Math.sin((k * Math.PI) / 3)]; m.rod([tower[0] + c * 5, tower[1] + s * 5, 0], [tower[0] + c * 3.6, tower[1] + s * 3.6, 21], 0.2, "#c9cdc6").rod([tower[0] + c * 4.4, tower[1] + s * 4.4, 9], [tower[0] + Math.cos(((k + 1) * Math.PI) / 3) * 4.4, tower[1] + Math.sin(((k + 1) * Math.PI) / 3) * 4.4, 9], 0.08, "#c9cdc6"); }
  round(tower, [[0.6, 0], [0.6, 20]], "#b9c0ba"); round(tower, [[0.5, 19.4], [3, 20], [4.6, 21.6], [4.8, 23]], "#d3d8cf"); round(tower, [[4.82, 23], [4.82, 24.6]], RED); round(tower, [[4.8, 24.6], [4.8, 26.4]], "#e6e6da"); round(tower, [[5, 26.4], [2.6, 28.4], [0, 29.3]], "#c5cbc3");
  round(light, [[2.1, 0], [1.3, 12]], WHITE); round(light, [[1.95, 3.4], [1.72, 6]], RED); round(light, [[1.9, 12], [1.9, 12.25], [0, 12.25]], "#4a4048"); round(light, [[0.95, 12.2], [0.95, 14]], "#f6d58a"); round(light, [[1.35, 14], [0.7, 15], [0, 15.4]], RED);

  // The pier
  m.box([-62, -116, 1.4], [3.6, 160, 0.22], "#b2946f").box([-63, -196, 1.4], [38, 3.6, 0.22], "#b2946f").box([-62, -30 - 6, 0.4], [3.6, 4, 1.1], "#8d7360");
  for (let y = -44; y > -198; y -= 9) for (const s of [-1, 1]) m.rod([-62 + s * 1.7, y, -0.5], [-62 + s * 1.7, y, 2.5], 0.16, "#6f5143");
  for (let x = -80; x < -44; x += 8) m.rod([x, -197.6, -0.5], [x, -197.6, 2.6], 0.16, "#6f5143");
  m.box([-63, -194, 1.6], [5, 4, 2.6], "#d9cdb4").box([-63, -194, 4.2], [5.8, 4.8, 0.24], RED);
  for (const [x, y, turn, size] of things.boats) boat(m, x, y, turn, size);
  return m.done();
}

/** What moves through the town. Each one is a model of its own, looking west. */
export function carModel(color: number) { const f = new Faces(); parked(f, 0, 0, 0, PAINTS[color]); return f.done(); }
export function wagonModel(i: number) {
  const f = new Faces();
  for (const u of [-4.4, 4.4]) f.box(u - 1.2, u + 1.2, -1.1, 1.1, 0.2, 1.0, "#33313b");
  if (i === 0) f.box(-7.4, 7.4, -1.5, 1.5, 1, 1.5, "#4a4048").box(-6.6, 4.4, -1.1, 1.1, 1.5, 3.7, "#c2553f").box(4.4, 7, -1.5, 1.5, 1.5, 4.5, "#c2553f", "#8f3f33").box(-7, 4.4, -1.14, 1.14, 2.3, 2.7, "#f0d9a0").window(1, 7, 0, 3.2, 1.9, 0.7, true).window(0, 1.5, 5.7, 3.2, 1.2, 0.7, false);
  else if (i % 4 === 2) f.box(-6.6, 6.6, -1.4, 1.4, 1, 1.4, "#4a4048").box(-6.2, 6.2, -1.3, 1.3, 1.4, 2.6, "#6f7580", "#4b4650", -0.1);
  else { const c = ["#8a4f33", "#a9604b", "#6d7f6a", "#b8863e"][i % 4]; f.box(-6.6, 6.6, -1.45, 1.45, 1, 4.1, c, "#b9b0a4").onWall(0, 1.5, 0, 1.2, 2.6, 2.6, "#5f3f33"); }
  return f.done();
}
/** A gull with its wings open */
export function gullModel() {
  const f = new Faces();
  for (const s of [-1, 1]) f.face([[-0.25, 0, 0], [0.25, 0, 0], [0.2, s * 0.75, 0.3], [-0.2, s * 0.75, 0.3]], WHITE).face([[-0.2, s * 0.75, 0.3], [0.2, s * 0.75, 0.3], [0.35, s * 1.5, 0.05]], "#b9bcbc");
  return f.box(-0.5, 0.5, -0.12, 0.12, -0.12, 0.08, WHITE, WHITE, 0.05).done();
}
export const RAIL = things.rail;

/** A shrimp boat with its two arms open, and the nets hanging from them */
function boat(m: Model, x: number, y: number, turn: number, size: number) {
  const at = new THREE.Matrix4().compose(new THREE.Vector3(x, y, 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), turn), new THREE.Vector3(size, size, size));
  const put = ([a, b, c]: P) => new THREE.Vector3(a, b, c).applyMatrix4(at).toArray() as P;
  const hull: [number, number, number, number][] = [[-8, 1.9, 0.1, 1.7], [-5, 2.5, -0.2, 1.6], [0, 2.7, -0.3, 1.8], [5, 2.1, -0.1, 2.4], [8, 0.8, 0.5, 3.1], [9.2, 0.1, 1.6, 3.5]];
  const ring = (w: number, low: number, high: number, u: number): P[] => [[u, -w, high], [u, -w * 0.94, (low + high) / 2], [u, -w * 0.55, low], [u, w * 0.55, low], [u, w * 0.94, (low + high) / 2], [u, w, high]];
  m.skin(hull.map(([u, w, low, high]) => ring(w, low, high, u)), "#f3ebda", at);
  m.skin(hull.map(([u, w, , high]) => ring(w * 1.03, high - 0.35, high + 0.04, u)), "#3f6f80", at);
  const block = (c: P, s: P, color: string) => m.add(new THREE.BoxGeometry(...s).translate(c[0], c[1], c[2] + s[2] / 2).applyMatrix4(at), color);
  block([2, 0, 1.8], [3.6, 2.9, 2.3], "#f6efe0"); block([2.1, 0, 4.1], [4.1, 3.3, 0.2], RED); block([3.84, 0, 2.9], [0.08, 2.4, 0.8], DARK); block([-4.4, 0.4, 1.6], [1.8, 1.4, 0.8], "#a07a56");
  m.rod(put([-0.6, 0, 1.8]), put([-0.9, 0, 9.5]), 0.12 * size, "#7a5442");
  for (const s of [-1, 1]) {
    m.rod(put([-0.8, s * 0.8, 2]), put([-2.2, s * 10, 6.6]), 0.09 * size, "#7a5442").rod(put([-0.9, 0, 9.3]), put([-2.2, s * 10, 6.6]), 0.025 * size, "#4a4048");
    const net = new THREE.BufferGeometry();
    const corners = [[-2.1, s * 9.6, 6.3], [-1.6, s * 4.4, 3.9], [-3.4, s * 6.6, 0.3], [-4.6, s * 8.8, 0.2]].map((p) => put(p as P));
    net.setAttribute("position", new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3, 2, 1, 0, 3, 2, 0].flatMap((i) => corners[i]), 3));
    net.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(24), 2));
    net.computeVertexNormals();
    m.add(net, "#7f8a5e");
  }
}

/** The room that the camera leaves. The wall of the calendar and the calendar are paintings. */
export function roomModel() {
  const m = new Model();
  for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) m.box([-2.6 + i * 0.4, 0.1 + j * 0.42, -0.02], [0.4, 0.42, 0.04], (i + j) % 2 ? "#cbbca3" : "#8d6f62");
  for (const s of [-1, 1]) {
    m.box([s * 2.83, 2.95, 1.1], [0.06, 5.6, 1.95], s < 0 ? "#7f958c" : "#a8b7a4").box([s * 2.82, 2.95, 0], [0.06, 5.6, 1.1], s < 0 ? "#b7ada6" : "#ddd2bd").box([s * 2.8, 2.95, 1.09], [0.06, 5.6, 0.05], "#46706c");
    m.box([s * 1.72, 0.12, 0], [2.2, 0.06, 3], "#93a698");
  }
  m.box([0, 2.95, 3], [5.7, 5.6, 0.04], "#c9c4ae").box([0, 0.12, 2.2], [1.3, 0.06, 0.8], "#93a698");
  return m.done();
}

/** A flat painting, standing up and looking south: from x to x, from z to z, with the part of the picture that goes there */
export function panel(y: number, pieces: [number, number, number, number][], [x0, x1, z0, z1]: [number, number, number, number]) {
  const [position, uv]: [number[], number[]] = [[], []];
  for (const [a, b, c, d] of pieces) {
    for (const [x, z] of [[a, c], [b, c], [b, d], [a, c], [b, d], [a, d]]) {
      position.push(x, y, z);
      uv.push((x - x0) / (x1 - x0), (z - z0) / (z1 - z0));
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  shape.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  shape.setAttribute("tint", new THREE.Float32BufferAttribute(new Float32Array(position.length).fill(1), 3));
  shape.computeVertexNormals();
  return shape;
}

export const TREES = things.trees;
