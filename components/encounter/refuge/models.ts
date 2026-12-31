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

/** The houses of the town, the pier and the boats: only what can be told apart from a hundred metres up */
export function townModel() {
  const m = new Model();
  const walls = ["#efe4cd", "#dcd2c0", "#cfd8cf", "#e8cfae", "#d9b9a0"];
  things.houses.forEach(([x, y, w, d, turn, roof], i) => {
    const move = new THREE.Matrix4().makeRotationZ(turn).setPosition(x, y, 0);
    const box = (at: P, size: P, color: string) => m.add(new THREE.BoxGeometry(...size).translate(at[0], at[1], at[2] + size[2] / 2).applyMatrix4(move), color);
    const tall = 3 + (i % 3) * 0.3;
    box([0, 0, 0], [w - 0.7, d - 0.7, tall], walls[i % 5]);
    const long = d > w;
    const [a, b] = long ? [w / 2, d / 2] : [d / 2, w / 2];
    const shape = new THREE.Shape([[-a, 0], [a, 0], [0, 1.1 + a * 0.36]].map(([u, v]) => new THREE.Vector2(u, v)));
    const top = new THREE.ExtrudeGeometry(shape, { depth: b * 2, bevelEnabled: false }).translate(0, 0, -b).rotateX(Math.PI / 2);
    if (!long) top.rotateZ(Math.PI / 2);
    m.add(top.translate(0, 0, tall - 0.1).applyMatrix4(move), things.roofs[roof]);
    // Doors, windows with a lamp, and a chimney
    const south = -(d - 0.7) / 2 - 0.02;
    for (let u = -w / 2 + 1.6; u < w / 2 - 1; u += 2.5) box([u, south, 1.0], [1.05, 0.06, 1.15], (Math.round(u) + i) % 3 ? "#41505c" : "#f6c877");
    box([w * 0.08, south, 0], [0.95, 0.08, 2.05], TEAL);
    if (i % 2) box([w * 0.22, d * 0.12, tall], [0.7, 0.7, 2 + a * 0.3], "#8f5a48");
  });
  // The pier
  m.box([-62, -116, 1.4], [3.6, 160, 0.22], "#b2946f").box([-63, -196, 1.4], [38, 3.6, 0.22], "#b2946f").box([-62, -30 - 6, 0.4], [3.6, 4, 1.1], "#8d7360");
  for (let y = -44; y > -198; y -= 9) for (const s of [-1, 1]) m.rod([-62 + s * 1.7, y, -0.5], [-62 + s * 1.7, y, 2.5], 0.16, "#6f5143");
  for (let x = -80; x < -44; x += 8) m.rod([x, -197.6, -0.5], [x, -197.6, 2.6], 0.16, "#6f5143");
  m.box([-63, -194, 1.6], [5, 4, 2.6], "#d9cdb4").box([-63, -194, 4.2], [5.8, 4.8, 0.24], RED);
  for (const [x, y, turn, size] of things.boats) boat(m, x, y, turn, size);
  return m.done();
}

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
