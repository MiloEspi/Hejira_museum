import { Earcut } from "three/src/extras/Earcut.js";
import type { Move } from "./play";
import { bigWave, cam, groundAt, hold, swell, type Panorama, type Shape, type Thing } from "./panorama";

/**
 * Paints the panorama. Every shape is a cut-out with a flat colour, and over it go the shades, that dissolve in grain:
 * the style of docs/estilo-ilustracion.md, but painted again at every frame, so that a shape can turn into another one.
 */

const VERTEX = `#version 300 es
layout(location=0) in vec2 at; layout(location=1) in vec2 grain; layout(location=2) in vec2 along; layout(location=3) in vec4 color; layout(location=4) in vec4 way;
uniform vec4 view; uniform vec2 roll; uniform float grains;
out vec2 g; out vec2 a; out vec3 c; flat out vec4 w;
void main() {
  vec2 p = at - vec2(0., 600.);
  p = vec2(p.x * roll.x - p.y * roll.y, p.x * roll.y + p.y * roll.x) + vec2(0., 600.);
  gl_Position = vec4((p.x + view.z) * view.x - 1., 1. - p.y * view.y, 0., 1.);
  g = grain * grains; a = along; c = color.rgb; w = way;
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 g; in vec2 a; in vec3 c; flat in vec4 w; uniform sampler2D noise; out vec4 o;
void main() {
  float t = clamp(w.z > .75 ? length(a) : a.x, 0., 1.);
  float s = mix(w.x, w.y, t);
  if (w.z > .25) s = clamp((s + texture(noise, g).r - 1.) * 3.2 + .5, 0., 1.) * step(.004, s);
  o = vec4(c, s);
}`;

/** What is drawn at one moment */
export interface Look {
  seconds: number;
  /** The whole picture rocks, in radians */
  roll: number;
  /** He leans this much more than in his drawing, in radians */
  lean: number;
  /** How far he is from his line, across and towards us */
  across: number;
  near: number;
  /** How high he is over the ground */
  high: number;
  /** What he does because somebody plays with him */
  moves: Move[];
  /** How much longer his tie is than it was drawn, how fast the air goes past it, and the seconds since the last picture */
  tie: { more: number; air: number; passed: number };
}
export interface Stage {
  /** How many units of the drawing go in a pixel of the page */
  unit: () => number;
  resize: (width: number, height: number, density: number) => void;
  draw: (look: Look) => void;
  dispose: () => void;
}

const HEIGHT = 760;
const STRIDE = 32;
/** What is on the right is ahead of him, and it turns before: seconds for each unit */
const AHEAD = 0.0035;

/** Where he is in the picture, from the left */
export const anchorOf = (width: number) => width * (width < 900 ? 0.44 : 0.42);

interface Cut { points: Float32Array[]; colors: Uint8Array[]; ways: [number, number][]; lines: number[][] | null; cuts: number[]; cutAt: number; moves: boolean }
interface Piece extends Omit<Thing, "s" | "c"> { cuts: Cut[]; bands: { colors: Uint8Array[]; y: [number, number]; ways: [number, number][]; shade: boolean }[] }

const hex = (c: string) => new Uint8Array([1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
function unpack(shape: Shape): Cut {
  const points = shape.p.map((flat) => {
    const out = new Float32Array(flat.length);
    let [x, y] = [0, 0];
    for (let i = 0; i < flat.length; i += 2) { x += flat[i]; y += flat[i + 1]; out[i] = x / 4; out[i + 1] = y / 4; }
    return out;
  });
  return { points, colors: shape.c.map(hex), ways: shape.a, lines: shape.g ?? null, cuts: [], cutAt: NaN, moves: points.length > 1 };
}

/** A grey noise in which every tone appears the same number of times */
function noiseOf(size: number) {
  let seed = 7;
  const dice = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const raw = Float32Array.from({ length: size * size }, dice);
  const at = (x: number, y: number) => raw[((y + size) % size) * size + ((x + size) % size)];
  const soft = raw.map((v, i) => { const [x, y] = [i % size, Math.floor(i / size)]; return v + 0.3 * (at(x + 1, y) + at(x, y + 1)); });
  const order = Array.from(soft.keys()).sort((a, b) => soft[a] - soft[b]);
  const out = new Uint8Array(size * size);
  order.forEach((i, rank) => { out[i] = (rank / order.length) * 256; });
  return out;
}

export function createStage(canvas: HTMLCanvasElement, panorama: Panorama): Stage {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power" });
  if (!gl) throw new Error("no WebGL 2");
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [view, roll, grains] = [uniform("view"), uniform("roll"), uniform("grains")];
  const [vertices, indices] = [gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  [[2, gl.FLOAT, 0], [2, gl.FLOAT, 8], [2, gl.FLOAT, 16]].forEach(([n, type, offset], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, false, STRIDE, offset); });
  [24, 28].forEach((offset, i) => { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.UNSIGNED_BYTE, true, STRIDE, offset); });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, noiseOf(256));
  for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, key, value);

  const pieces: Piece[] = panorama.things.map(({ s, c, sh, y, ...rest }) => ({
    ...rest, y,
    cuts: s?.map(unpack) ?? [],
    bands: y ? [{ colors: c!.map(hex), y, ways: [[1, 1]] as [number, number][], shade: false }, ...(sh ?? []).map((band) => ({ colors: band.c.map(hex), y: band.y, ways: band.a, shade: true }))] : [],
  }));

  const him = pieces.find((piece) => piece.me)!;
  const dropped = pieces.filter((piece) => piece.drop);
  /** The tie is two of his shapes: the cloth and its shade */
  const TIE = panorama.things.find((thing) => thing.me)!.s!.findIndex(({ c }) => c[0] === "#a93c2c");

  let room = 60000;
  let bytes = new ArrayBuffer(room * STRIDE);
  let [floats, tones] = [new Float32Array(bytes), new Uint8Array(bytes)];
  let corners = new Uint32Array(room * 3);
  let [count, used] = [0, 0];
  const grow = (points: number) => {
    if (count + points <= room && used + points * 3 <= corners.length) return;
    room = (count + points) * 2;
    const [oldTones, oldCorners] = [tones, corners];
    bytes = new ArrayBuffer(room * STRIDE);
    [floats, tones] = [new Float32Array(bytes), new Uint8Array(bytes)];
    tones.set(oldTones);
    corners = new Uint32Array(room * 4);
    corners.set(oldCorners);
  };
  const vertex = (x: number, y: number, gx: number, gy: number, u: number, v: number, a: Uint8Array, b: Uint8Array, k: number, top: number, end: number, kind: number) => {
    const f = count * 8;
    const t = count * STRIDE + 24;
    floats[f] = x; floats[f + 1] = y; floats[f + 2] = gx; floats[f + 3] = gy; floats[f + 4] = u; floats[f + 5] = v;
    tones[t] = a[0] + (b[0] - a[0]) * k; tones[t + 1] = a[1] + (b[1] - a[1]) * k; tones[t + 2] = a[2] + (b[2] - a[2]) * k; tones[t + 3] = 255;
    tones[t + 4] = top * 255; tones[t + 5] = end * 255; tones[t + 6] = kind; tones[t + 7] = 0;
    count++;
  };

  let [width, unit, middle] = [1000, 1, 400];

  /** Between which two keys that second is, and how far: 2.25 is a quarter of the way from the third to the fourth */
  const between = (keys: number[], seconds: number, ease?: number) => {
    const last = keys.length - 1;
    if (seconds <= keys[0]) return 0;
    if (seconds >= keys[last]) return last;
    let i = 0;
    while (keys[i + 1] <= seconds) i++;
    const t = (seconds - keys[i]) / (keys[i + 1] - keys[i]);
    return i + (ease ? t * t * (3 - 2 * t) : t);
  };
  const pick = <T,>(list: T[], i: number) => list[Math.min(i, list.length - 1)];

  /**
   * How much the water lifts each place, for every distance: thousands of points ask for it at each frame, so it is measured
   * every GAP units and read from there. The last list is the big wave, that is only under his feet.
   */
  const GAP = 10;
  const LEFT = 2600;
  const lifts = new Map<number, Float32Array>();
  const measured = new Set<number>();
  const crest = -1;
  const liftOf = (f: number, seconds: number, stream: number) => {
    let list = lifts.get(f);
    const size = Math.ceil((width + LEFT * 2) / GAP) + 2;
    if (list?.length !== size) { list = new Float32Array(size); lifts.set(f, list); measured.delete(f); }
    if (!measured.has(f)) {
      measured.add(f);
      for (let i = 0; i < size; i++) list[i] = f === crest ? bigWave(i * GAP - LEFT, seconds) : swell(f, i * GAP - LEFT, seconds, stream);
    }
    return list;
  };
  const read = (list: Float32Array, d: number) => {
    const at = Math.min(list.length - 1.001, Math.max(0, (d + LEFT) / GAP));
    const i = at | 0;
    return list[i] + (list[i + 1] - list[i]) * (at - i);
  };

  function band(piece: Piece, look: Look) {
    const keys = piece.k;
    const lag = piece.f ? AHEAD : 0;
    const step = piece.f ? 24 : 200;
    const left = -middle - 120;
    const columns = Math.ceil((width + 240) / step) + 1;
    const run = cam(panorama, look.seconds) * piece.f;
    for (const { colors, y: [from, to], ways, shade } of piece.bands) {
      grow(columns * 6);
      for (let i = 0; i < columns; i++) {
        const d = left + i * step;
        const at = between(keys, look.seconds + lag * d);
        const [k, t] = [Math.floor(at), at % 1];
        const [a, b] = [pick(colors, k), pick(colors, k + 1)];
        const [w0, w1] = [pick(ways, k), pick(ways, k + 1)];
        const [top, end] = [w0[0] + (w1[0] - w0[0]) * t, w0[1] + (w1[1] - w0[1]) * t];
        const [y0, y1] = piece.y!;
        // Three rows: the edge, what goes with it, and the bottom
        for (const y of [y0, (y0 + y1) / 2, y1]) {
          const lift = piece.f ? swell(piece.f, d, look.seconds, run) - (piece.f === 1 ? bigWave(d, look.seconds) * hold(y) : 0) : 0;
          vertex(d, y + lift, d + run, y, shade ? (y - from) / (to - from) : 0, 0, a, b, t, top, end, shade ? 128 : 0);
        }
        if (!i) continue;
        for (const row of [0, 1]) {
          const [p, q] = [count - 6 + row, count - 3 + row];
          corners.set([p, q, p + 1, p + 1, q, q + 1], used);
          used += 6;
        }
      }
    }
  }

  function cutOut(piece: Piece, look: Look) {
    const run = piece.follow ? piece.x : piece.x - cam(panorama, look.seconds) * piece.f;
    if (run + piece.r[1] < -middle - 60 || run + piece.r[0] > width - middle + 60) return;
    const lag = piece.w ? AHEAD : 0;
    const world = piece.x + (piece.follow ? 0 : 1);
    const stream = cam(panorama, look.seconds) * piece.f;
    const whole = piece.rigid ? swell(piece.f, run, look.seconds, stream) - (piece.f >= 1 ? bigWave(run, look.seconds) : 0) : 0;
    const here = between(piece.k, look.seconds + lag * run, piece.ease);
    // Most things are between the same two keys from their left to their right
    const { k: keys } = piece;
    const from = Math.floor(between(keys, look.seconds + lag * (run + piece.r[0])));
    const together = !lag || (!piece.ease && from === Math.floor(between(keys, look.seconds + lag * (run + piece.r[1]))));
    const early = look.seconds + lag * (run + piece.r[0]) <= keys[0];
    const pace = !lag || from >= keys.length - 1 || (early && look.seconds + lag * (run + piece.r[1]) <= keys[0]) ? 0 : 1 / (keys[from + 1] - keys[from]);
    const water = piece.still || piece.rigid ? null : liftOf(piece.f, look.seconds, stream);
    const wave = water && piece.f === 1 ? liftOf(crest, look.seconds, 0) : null;
    for (const cut of piece.cuts) {
      const [k, t] = [Math.floor(here), here % 1];
      const [w0, w1] = [pick(cut.ways, k), pick(cut.ways, k + 1)];
      const [top, end] = [w0[0] + (w1[0] - w0[0]) * t, w0[1] + (w1[1] - w0[1]) * t];
      if (top < 0.004 && end < 0.004) continue;
      const size = cut.points[0].length / 2;
      grow(size);
      const first = count;
      let line = null as number[] | null;
      if (cut.lines) { const [p, q] = [pick(cut.lines, k), pick(cut.lines, k + 1)]; line = p.map((v, i) => v + (q[i] - v) * t); }
      const radial = line?.length === 5;
      const [ax, ay] = line ? [line[2] - line[0], line[3] - line[1]] : [0, 0];
      const long = ax * ax + ay * ay || 1;
      const near = pick(cut.points, k);
      let kk = together && lag ? from : k;
      let tt = lag ? 0 : t;
      let [p, q] = [pick(cut.points, kk), pick(cut.points, kk + 1)];
      let [c0, c1] = [pick(cut.colors, kk), pick(cut.colors, kk + 1)];
      for (let i = 0; i < size; i++) {
        if (lag) {
          const when = look.seconds + lag * (run + near[i * 2]);
          if (together) tt = pace && Math.min(1, Math.max(0, (when - keys[from]) * pace));
          else {
            const at = between(keys, when, piece.ease);
            kk = Math.floor(at); tt = at - kk;
            p = pick(cut.points, kk); q = pick(cut.points, kk + 1);
            c0 = pick(cut.colors, kk); c1 = pick(cut.colors, kk + 1);
          }
        }
        const x = p[i * 2] + (q[i * 2] - p[i * 2]) * tt;
        const y = p[i * 2 + 1] + (q[i * 2 + 1] - p[i * 2 + 1]) * tt;
        let u = 0, v = 0;
        if (line) {
          if (radial) { u = (x - line[0]) / line[2]; v = (y - line[1]) / line[3]; }
          else u = ((x - line[0]) * ax + (y - line[1]) * ay) / long;
        }
        const px = run + x;
        let py = y;
        if (piece.rigid) py += whole;
        else if (water) py += read(water, px) - (wave ? read(wave, px) * hold(y) : 0);
        vertex(px, py, world + x, y, u, v, c0, c1, tt, top, end, line ? (radial ? 255 : 128) : 0);
      }
      if (!cut.cuts.length || (cut.moves && Math.abs(here - cut.cutAt) > 0.06)) {
        const flat = new Array<number>(size * 2);
        for (let i = 0; i < size; i++) { flat[i * 2] = floats[(first + i) * 8]; flat[i * 2 + 1] = floats[(first + i) * 8 + 1]; }
        cut.cuts = Earcut.triangulate(flat);
        cut.cutAt = here;
      }
      for (const corner of cut.cuts) corners[used++] = first + corner;
    }
  }

  /* ─── His tie, when it has grown: a ribbon of small pieces that the air takes, and each follows the one before ─── */
  const LINK = 13;
  const [CLOTH, DARK, SHINE] = ["#c4412d", "#6b2430", "#f0956a"].map(hex);
  interface Ribbon { at: number[][]; age: number }
  const tie: Ribbon = { at: [], age: 0 };
  let scraps: Ribbon[] = [];
  let breeze = 0;
  function blow(ribbon: Ribbon, air: number, look: Look, loose: boolean) {
    const stream = cam(panorama, look.seconds);
    ribbon.at.forEach((p, i) => {
      if (!i && !loose) return;
      const [vx, vy] = [(p[0] - p[2]) * 0.95, (p[1] - p[3]) * 0.95];
      p[2] = p[0]; p[3] = p[1];
      const wave = Math.sin(i * 0.5 - breeze * 8) * 0.55 + Math.sin(i * 0.21 - breeze * 4.7) * 0.4;
      p[0] += vx - (air * 12 + 90) / 3600;
      p[1] += vy + ((loose ? 160 : 520) + wave * (air * 3.6 + 40)) / 3600;
      p[1] = Math.min(p[1], groundAt(p[0], look.near, look.seconds, stream) - 3);
      if (!i) return;
      const before = ribbon.at[i - 1];
      const [dx, dy] = [p[0] - before[0], p[1] - before[1]];
      const long = Math.hypot(dx, dy) || 1;
      if (long > LINK) { p[0] = before[0] + dx / long * LINK; p[1] = before[1] + dy / long * LINK; }
    });
  }
  function paint({ at }: Ribbon, size: number, strength: number, whole: boolean) {
    const n = at.length;
    if (n < 3) return;
    const side = at.map((p, i) => {
      const [a, b] = [at[Math.max(0, i - 1)], at[Math.min(n - 1, i + 1)]];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const u = i / (n - 1);
      // Narrow at the neck, wide at the end, and then a point
      const wide = (whole ? 9 + 11 * Math.min(1, u * 1.2) : 18) * size * (i === n - 1 ? 0.12 : i === n - 2 ? 0.75 : 1) / 2;
      return [-(b[1] - a[1]) / long * wide, (b[0] - a[0]) / long * wide];
    });
    // The cloth, the shade of its lower edge and the light of the upper one
    for (const [color, from, to, top, kind] of [[CLOTH, -1, 1, 1, 0], [DARK, 1, -0.3, 0.85, 128], [SHINE, -1, 0, 0.6, 128]] as const) {
      grow(n * 2);
      at.forEach((p, i) => {
        // It goes from right to left, so its side points up
        const [sx, sy] = side[i];
        for (const [k, u] of [[-from, 0], [-to, 1]]) vertex(p[0] + sx * k, p[1] + sy * k, i * LINK, k * 9, u, 0, color, color, 0, top * strength, kind ? 0 : strength, kind);
        if (!i) return;
        corners.set([count - 4, count - 3, count - 2, count - 2, count - 3, count - 1], used);
        used += 6;
      });
    }
  }
  /** False when it is as short as in the drawing, and the drawing serves */
  function longTie(x: number, y: number, size: number, look: Look) {
    const { more, air, passed } = look.tie;
    const links = more > 3 ? Math.round((117 + more) * size / LINK) : 0;
    const { at } = tie;
    // He has jumped to another part of the street
    if (!links || (at.length && Math.hypot(at[0][0] - x, at[0][1] - y) > 260)) at.length = 0;
    if (links && at.length - links > 2) scraps.push({ at: at.splice(links).map((p) => [...p]), age: 0 });
    at.length = Math.min(at.length, links);
    while (at.length < links) {
      const [a, b] = [at.at(-1) ?? [x, y], at.at(-2)];
      const [nx, ny] = b ? [a[0] * 2 - b[0], a[1] * 2 - b[1]] : [a[0] - (at.length ? LINK : 0), a[1]];
      at.push([nx, ny, nx, ny]);
    }
    if (at.length) at[0] = [x, y, x, y];
    for (let i = Math.min(6, Math.max(1, Math.round(passed * 60))); passed && i > 0; i--) {
      breeze += 1 / 60;
      if (at.length) blow(tie, air, look, false);
      for (const cut of scraps) { blow(cut, air, look, true); cut.age += 1 / 60; }
    }
    scraps = scraps.filter(({ age }) => age < 2);
    for (const cut of scraps) paint(cut, size, Math.min(1, 2 - cut.age), false);
    paint(tie, size, 1, true);
    return !!links;
  }

  /** Him: what he does at that second of the song, and over it what the visitor asks him to do */
  let mixed = new Float32Array(2);
  const tone = new Uint8Array(3);
  function rider(piece: Piece, look: Look) {
    const keys = piece.k;
    const layers = [{ at: between(keys, look.seconds, piece.ease), weight: 1 }, ...look.moves.map(({ at, weight }) => ({ at: between(keys, at), weight }))];
    const floor = 690 + look.near;
    const size = (floor - 386) / 304;
    const stream = cam(panorama, look.seconds);
    const ground = groundAt(look.across, look.near, look.seconds, stream);
    const [cos, sin] = [Math.cos(look.lean), Math.sin(look.lean)];
    let grown = false;
    piece.cuts.forEach((cut, part) => {
      const length = cut.points[0].length;
      if (mixed.length < length) mixed = new Float32Array(length * 2);
      let [red, green, blue, top, end] = [0, 0, 0, 0, 0];
      const line = cut.lines ? cut.lines[0].map(() => 0) : null;
      for (const { at, weight } of layers) {
        const k = Math.floor(at);
        const t = at - k;
        const [p, q] = [pick(cut.points, k), pick(cut.points, k + 1)];
        for (let i = 0; i < length; i++) mixed[i] += (p[i] + (q[i] - p[i]) * t - mixed[i]) * weight;
        const [a, b] = [pick(cut.colors, k), pick(cut.colors, k + 1)];
        red += (a[0] + (b[0] - a[0]) * t - red) * weight;
        green += (a[1] + (b[1] - a[1]) * t - green) * weight;
        blue += (a[2] + (b[2] - a[2]) * t - blue) * weight;
        const [w, z] = [pick(cut.ways, k), pick(cut.ways, k + 1)];
        top += (w[0] + (z[0] - w[0]) * t - top) * weight;
        end += (w[1] + (z[1] - w[1]) * t - end) * weight;
        if (line) { const [g, h] = [pick(cut.lines!, k), pick(cut.lines!, k + 1)]; for (let i = 0; i < line.length; i++) line[i] += (g[i] + (h[i] - g[i]) * t - line[i]) * weight; }
      }
      // His shadow is the first thing that was drawn. It stays on the ground, and it is paler the higher he is.
      if (part === TIE || part === TIE + 1) {
        if (part === TIE) {
          const last = length - 2;
          const [x, y] = [(mixed[0] + mixed[last]) / 2, (mixed[1] + mixed[last + 1]) / 2];
          grown = longTie(look.across + (x * cos - (y - 690) * sin) * size, ground + (x * sin + (y - 690) * cos) * size - look.high, size, look);
        }
        if (grown) return;
      }
      const shadow = part === 0;
      if (shadow) { const pale = Math.max(0.12, 1 - look.high / 130); top *= pale; end *= pale; }
      if (top < 0.004 && end < 0.004) return;
      tone[0] = red; tone[1] = green; tone[2] = blue;
      const points = length / 2;
      grow(points);
      const first = count;
      const lift = shadow ? 0 : look.high;
      const narrow = shadow ? 1 - Math.min(0.35, look.high / 400) : 1;
      const [ax, ay] = line ? [line[2] - line[0], line[3] - line[1]] : [0, 0];
      const long = ax * ax + ay * ay || 1;
      const flat = new Array<number>(length);
      for (let i = 0; i < points; i++) {
        const x = mixed[i * 2];
        const y = mixed[i * 2 + 1];
        const px = look.across + (x * narrow * cos - (y - 690) * sin) * size;
        const py = ground + (x * narrow * sin + (y - 690) * cos) * size - lift;
        flat[i * 2] = px; flat[i * 2 + 1] = py;
        vertex(px, py, piece.x + x, y, line ? ((x - line[0]) * ax + (y - line[1]) * ay) / long : 0, 0, tone, tone, 0, top, end, line ? 128 : 0);
      }
      for (const corner of Earcut.triangulate(flat)) corners[used++] = first + corner;
    });
  }

  return {
    unit: () => 1 / unit,
    resize(w, h, density) {
      canvas.width = Math.round(w * density);
      canvas.height = Math.round(h * density);
      unit = h / HEIGHT;
      width = w / unit;
      middle = anchorOf(width);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4f(view, 2 / width, 2 / HEIGHT, middle, 0);
      gl.uniform1f(grains, unit / 1.3 / 256);
    },
    draw(look) {
      count = 0; used = 0;
      measured.clear();
      for (const piece of pieces) {
        // When he goes near the road he passes behind her
        const behind = look.near < -6;
        if (piece.her && behind) rider(him, look);
        if (piece.drop) continue;
        if (piece.me) {
          // What is on the pavement is drawn at his own line: nearer to us than that, he covers it
          if (look.near > 8) for (const thing of dropped) cutOut(thing, look);
          if (!behind) rider(piece, look);
          if (look.near <= 8) for (const thing of dropped) cutOut(thing, look);
        } else if (piece.y) band(piece, look); else cutOut(piece, look);
      }
      gl.uniform2f(roll, Math.cos(look.roll), Math.sin(look.roll));
      gl.bufferData(gl.ARRAY_BUFFER, tones.subarray(0, count * STRIDE), gl.STREAM_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners.subarray(0, used), gl.STREAM_DRAW);
      gl.drawElements(gl.TRIANGLES, used, gl.UNSIGNED_INT, 0);
    },
    dispose() { gl.deleteBuffer(vertices); gl.deleteBuffer(indices); gl.deleteTexture(texture); gl.deleteProgram(program); },
  };
}
