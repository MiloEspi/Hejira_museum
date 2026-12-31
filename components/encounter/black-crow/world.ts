import * as THREE from "three";
import cuts from "./cuts.json";
import { crowPieces, type Piece } from "./crow";
import { HER, SHINY, carAt, ferryAt, planeAt, ramp, taxiAt, trainAt, viewAt, type Place } from "./path";
import scene from "./scene.json";
import { CUT_FRAGMENT, CUT_VERTEX, GROUND_FRAGMENT, GROUND_VERTEX, ROAD_FRAGMENT, ROAD_VERTEX } from "./shaders";

type Cut = keyof typeof cuts;
/** One cut-out, lying flat at some height. `turn` goes to the left, in radians. */
interface Flat { cut: Cut; x: number; y: number; z?: number; wide: number; long?: number; turn?: number; solid?: number; light?: number; sway?: number; when?: number }

const SHEET = 2048;
/** The painted ground: x, y, width and height. The three sheets go from far to near. */
const WHOLE = [-240, -120, 480, 1536];
const FIELD = (38 * Math.PI) / 180;

/** What can be touched in the drawing */
export type Thing = "crow" | "shiny" | "her" | "ferry" | "car" | "plane" | "taxi" | "train";
/** Where it is in the picture, in percent, and how big; null when it is out of sight */
export type Spots = Record<Thing, [number, number, number] | null>;

export interface World {
  /** Draws that second of the song. `lean` is where the visitor pulls, from -1 to 1. `time` moves the water and the trees. */
  draw(second: number, lean: number, time: number): Spots;
  resize(width: number, height: number, density: number): void;
  dispose(): void;
  ready: Promise<void>;
}

/** In red, dots; in green and blue, soft spots of two sizes */
function grainTexture() {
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
class Pile {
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
  corners(cut: Cut, points: number[], solid = 1, light = 1, sway = 0, when = 0) {
    const n = this.count++;
    const [sheet, x, y, w, h] = cuts[cut];
    this.at.set(points, n * 12);
    const [l, r, t, b] = [x / SHEET, (x + w) / SHEET, 1 - y / SHEET, 1 - (y + h) / SHEET];
    this.spot.set([l, t, r, t, r, b, l, b], n * 8);
    this.sheet.fill(sheet, n * 4, n * 4 + 4);
    for (let k = 0; k < 4; k++) this.look.set([solid, light, sway, when], n * 16 + k * 4);
  }
  flat({ cut, x, y, z = 0, wide, long, turn = 0, solid, light, sway, when }: Flat) {
    const [, , , w, h] = cuts[cut];
    const [c, s, a, b] = [Math.cos(turn), Math.sin(turn), wide / 2, (long ?? (wide * h) / w) / 2];
    this.corners(cut, [[-a, b], [a, b], [a, -b], [-a, -b]].flatMap(([u, v]) => [x + u * c - v * s, y + u * s + v * c, z]), solid, light, sway, when);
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

/** The light comes from the upper left: this is where shadows go */
const [SHADE_X, SHADE_Y] = [0.62, -0.5];

/** `small` is for telephones: the ground at half its size. It throws if the browser has no 3D. */
export function createWorld(canvas: HTMLCanvasElement, small: boolean): World {
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

  const waiting: Promise<unknown>[] = [];
  const loader = new THREE.TextureLoader();
  const textures: THREE.Texture[] = [];
  const sharp = Math.min(small ? 2 : 4, renderer.capabilities.getMaxAnisotropy());
  const picture = (name: string) => {
    let map!: THREE.Texture;
    waiting.push(new Promise<void>((done, fail) => { map = loader.load(`/illustrations/black-crow/${name}.webp`, () => done(), undefined, fail); }));
    map.anisotropy = sharp;
    textures.push(map);
    return map;
  };
  const grain = grainTexture();
  textures.push(grain);
  const sheets = [0, 1, 2].map((n) => picture(`cuts-${n}`));
  const coast = picture("coast");

  const shared = { uGrain: { value: grain }, uDot: { value: 1 }, uTall: { value: 50 }, uTime: { value: 0 } };
  const stage = new THREE.Scene();
  stage.background = new THREE.Color("#58858f");
  const camera = new THREE.PerspectiveCamera((FIELD * 180) / Math.PI, 1, 0.1, 2000);
  camera.matrixAutoUpdate = false;
  const materials: THREE.Material[] = [];
  const shapes: THREE.BufferGeometry[] = [];
  const add = (shape: THREE.BufferGeometry, material: THREE.Material, order: number) => {
    const one = new THREE.Mesh(shape, material);
    one.frustumCulled = false;
    one.renderOrder = order;
    one.matrixAutoUpdate = false;
    stage.add(one);
    if (!materials.includes(material)) materials.push(material);
    if (!shapes.includes(shape)) shapes.push(shape);
    return one;
  };
  const shader = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, more: THREE.ShaderMaterialParameters = {}) =>
    new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: { ...shared, ...uniforms }, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...more });
  // Everything is painted from the ground up, one thing over another, as paper is
  const paper = (uniforms: Record<string, THREE.IUniform> = {}, more: THREE.ShaderMaterialParameters = {}) => shader(CUT_VERTEX, CUT_FRAGMENT, {
    uCuts: { value: sheets }, uSolid: { value: 1 }, uAir: { value: 1 }, uFlat: { value: 0 }, uNear: { value: 0 }, ...uniforms,
  }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, ...more });
  const plain = paper();
  const still = (list: Flat[], order: number, material = plain) => {
    const pile = new Pile(list.length);
    list.forEach((one) => pile.flat(one));
    return add(pile.done(), material, order);
  };

  /* ───────── The ground ───────── */
  for (let n = 0; n < 3; n++) {
    const y = WHOLE[1] + 512 * (2 - n);
    const shape = new THREE.BufferGeometry();
    const [l, r, b, t] = [WHOLE[0], WHOLE[0] + WHOLE[2], y, y + 512];
    shape.setAttribute("position", new THREE.BufferAttribute(new Float32Array([l, t, 0, r, t, 0, r, b, 0, l, b, 0]), 3));
    shape.setIndex([0, 1, 2, 0, 2, 3]);
    add(shape, shader(GROUND_VERTEX, GROUND_FRAGMENT, {
      uMap: { value: picture(`ground-${n}${small ? "-small" : ""}`) }, uCoast: { value: coast },
      uSheet: { value: new THREE.Vector4(l, y, WHOLE[2], 512) }, uWhole: { value: new THREE.Vector4(...WHOLE) },
    }), 0);
  }
  const ribbon = (width: number, points: number[][], kind: number) => {
    const [at, way]: [number[], number[]] = [[], []];
    let gone = 0;
    points.forEach(([x, y], i) => {
      const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nx, ny] = [((b[1] - a[1]) / length) * width * 0.5, (-(b[0] - a[0]) / length) * width * 0.5];
      if (i) gone += Math.hypot(x - points[i - 1][0], y - points[i - 1][1]);
      at.push(x - nx, y - ny, 0, x + nx, y + ny, 0);
      way.push(-1, gone, kind, 1, gone, kind);
    });
    const shape = new THREE.BufferGeometry();
    shape.setAttribute("position", new THREE.BufferAttribute(new Float32Array(at), 3));
    shape.setAttribute("way", new THREE.BufferAttribute(new Float32Array(way), 3));
    shape.setIndex(points.slice(1).flatMap((_, i) => [0, 1, 2, 1, 3, 2].map((k) => k + i * 2)));
    return shape;
  };
  const roads = shader(ROAD_VERTEX, ROAD_FRAGMENT, {});
  for (const [width, points] of Object.values(scene.roads)) add(ribbon(width as number, points as number[][], 0), roads, 1);
  add(ribbon(5.4, [[15, 850], [15, 1100], [15, 1416]], 1), roads, 1);

  /* ───────── What stands on it ───────── */
  let seed = 41;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spread = (from: number, to: number) => from + random() * (to - from);
  const low: Flat[] = [];
  const high: Flat[] = [];
  // Strokes of light on the water, that come and go
  for (let i = 0; i < 900; i++) {
    const strait = random() < 0.8;
    const [x, y] = strait ? [spread(-150, 170), spread(360, 632)] : [spread(36, 190), spread(-60, 360)];
    low.push({ cut: (["stroke_light", "stroke_warm", "stroke_dark"] as const)[i % 3], x, y, wide: spread(3, 10), turn: spread(-0.12, 0.12), solid: 0.75, sway: -0.5, when: spread(0, 40) });
  }
  for (let i = 0; i < 60; i++) low.push({ cut: i % 3 ? "stroke_light" : "stroke_warm", x: spread(-60, 70), y: spread(764, 834), wide: spread(3, 9), solid: 0.7, sway: -0.5, when: spread(0, 40) });

  const plank = (x: number, y: number, long: number, wide: number, turn: number, posts = true) => {
    const [c, s] = [-Math.sin(turn), Math.cos(turn)];
    const pieces = Math.max(1, Math.round(long / (wide * 2)));
    low.push({ cut: "shade_soft", x: x + (c * long) / 2 + 1.6, y: y + (s * long) / 2 - 1.4, wide: wide * 1.5, long: long * 1.08, turn, solid: 0.75 });
    for (let i = 0; i < pieces; i++) { const t = ((i + 0.5) / pieces) * long; low.push({ cut: "planks", x: x + c * t, y: y + s * t, z: 0.9, wide, long: long / pieces + 0.05, turn }); }
    if (posts) for (let t = 0; t <= long; t += wide * 1.4) for (const side of [-1, 1]) low.push({ cut: "post", x: x + c * t + s * side * wide * 0.52, y: y + s * t - c * side * wide * 0.52, z: 1.5, wide: 0.95 });
  };
  // Her wharf, on the coast; the landing of the ferry; the float of the seaplane; the quay of the city, and the platform
  plank(12, 321.2, 38, 5.2, -1.995);
  low.push({ cut: "her_shadow", x: HER.x + 2.4, y: HER.y - 1.9, z: 1, wide: 2.2, turn: -2.24, solid: 0.55 });
  low.push({ cut: "her", x: HER.x, y: HER.y, z: 1.7, wide: 2.3, turn: 0.1 });
  low.push({ cut: "rowboat", x: 34.5, y: 317.4, z: 0.3, wide: 2.5, turn: -2.1, sway: 0.12 }, { cut: "shade_soft", x: 47.6, y: 299, wide: 7, long: 13, turn: -2.6, solid: 0.6 }, { cut: "troller", x: 46, y: 300.4, z: 0.6, wide: 4.6, turn: -2.6, sway: 0.16, when: 2 });
  plank(0, 655.2, 8, 12, 0, false);
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) low.push({ cut: "post", x: side * (10.4 + i * 0.5), y: 657 - i * 6, z: 3, wide: 2.3 });
  plank(2.2, 743, 17, 3.6, 0);
  for (let x = -74; x < 112; x += 15.5) plank(x, 840.6, 15.4, 5.4, -Math.PI / 2, false);
  plank(-5, 838, 11, 3.4, Math.PI);
  low.push({ cut: "planks", x: 9.2, y: 884, z: 0.8, wide: 4.4, long: 34 }, { cut: "planks", x: 9.2, y: 918, z: 0.8, wide: 4.4, long: 34 });
  for (let i = 0; i < 26; i++) low.push({ cut: (["folk0", "folk1", "folk2"] as const)[i % 3], x: spread(7.8, 10.8), y: spread(870, 934), z: 1.8, wide: 1.25, turn: spread(0, 6) });
  for (let i = 0; i < 9; i++) low.push({ cut: (["folk0", "folk1", "folk2"] as const)[i % 3], x: spread(-40, 40), y: spread(839, 842), z: 1.8, wide: 1.25, turn: spread(0, 6) });
  for (const [x, y, turn] of [[-46, 575, 0.4], [-60, 566, 0.5], [54, 790, -0.7]]) low.push({ cut: "raft", x, y, z: 0.2, wide: 13, turn, sway: 0.2, when: x });
  for (const [x, y, turn] of [[52, 414, 1.2], [44, 230, 0.3], [-30, 800, 1.9], [30, 772, -1.2]]) low.push({ cut: "shade_soft", x: x + 1.4, y: y - 1.2, wide: 6, long: 12, turn, solid: 0.5 }, { cut: "troller", x, y, z: 0.6, wide: 4.4, turn, sway: 0.2, when: y });
  for (const [x, y, turn] of [[54.2, 427, 0.4], [51, 430.5, 2.2], [52.6, 425.2, 4], [-38.4, 471, 1], [-36.6, 469, 3], [66.4, 208, 0.7]]) low.push({ cut: "seal", x, y, z: 0.8, wide: 1.7, turn });
  // Cars that go about their business
  for (const [cut, x, y, turn] of [["car_wine", -34, 870.3, 1.57], ["car_cream", 34, 863, -1.57], ["car_truck", -58, 863, -1.57], ["car_cream", 62, 870.3, 1.57], ["car_wine", -11.5, 846.8, 1.57], ["taxi", -18, 846.8, 1.57], ["car_truck", 20, 847.2, 1.57], ["car_cream", 7.6, 712, 0.1], ["car_wine", 8, 724, -0.1], ["car_truck", -9, 700, 0.4]] as [Cut, number, number, number][])
    low.push({ cut, x: x + 0.5, y: y - 0.5, wide: 3.9, turn, solid: 0.45, light: 0 }, { cut, x, y, z: 0.8, wide: 3.7, turn });

  for (const [name, x, y, size, turn] of scene.things as [Cut, number, number, number, number][]) {
    const tall = name === "shed" ? 5 : name.startsWith("flat") ? 9 + ((x * 7 + y * 3) % 5) : name.startsWith("house") ? 3.4 : 0;
    if (!tall) {
      low.push({ cut: name, x: x + size * 0.1, y: y - size * 0.1, wide: size * 1.05, turn, solid: 0.42, light: 0 }, { cut: name, x, y, z: 0.4, wide: size, turn });
      continue;
    }
    low.push({ cut: name, x: x + tall * SHADE_X * 0.8, y: y + tall * SHADE_Y * 0.8, z: 0.05, wide: size, turn, solid: 0.42, light: 0 });
    // The walls are the same roof, darker, once and again on the way up
    const floors = Math.ceil(tall / 1.3);
    for (let i = 1; i < floors; i++) high.push({ cut: name, x, y, z: (i / floors) * tall, wide: size * 0.95, turn, light: 0.34 + 0.12 * (i % 2) });
    high.push({ cut: name, x, y, z: tall, wide: size, turn });
  }
  const FIRS = ["fir0", "fir1", "fir2"] as const;
  for (let i = 0; i < scene.trees.length; i += 4) {
    const [kind, x, y, size] = scene.trees.slice(i, i + 4);
    const cut = kind === 3 ? "alder" : FIRS[kind];
    const [tall, when, turn] = [size * (kind === 3 ? 0.8 : 1.7), i, kind === 3 ? i : ((i * 0.37) % 0.9) - 0.45];
    low.push({ cut, x: x + tall * SHADE_X * 0.42, y: y + tall * SHADE_Y * 0.42, z: 0.1, wide: size * 1.05, turn, solid: 0.4, light: 0 });
    if (kind === 3) high.push({ cut, x, y, z: tall * 0.45, wide: size, turn, light: 0.72 }, { cut, x, y, z: tall * 0.85, wide: size * 0.72, turn: turn + 1, sway: 0.08, when });
    else high.push({ cut, x, y, z: tall * 0.2, wide: size, turn, light: 0.7 }, { cut, x, y, z: tall * 0.5, wide: size * 0.7, turn: turn + 0.5, light: 0.9, sway: 0.05, when }, { cut, x, y, z: tall * 0.85, wide: size * 0.4, turn: turn + 1.1, light: 1.08, sway: 0.12, when });
  }
  const upwards = (a: Flat, b: Flat) => (a.z ?? 0) - (b.z ?? 0);
  still(low.sort(upwards), 2);
  still(high.sort(upwards), 8);

  /* ───────── What moves ───────── */
  const turned = new THREE.Matrix4();
  const put = (one: THREE.Object3D, { x, y, z, turn }: Place, size = 1) => {
    one.matrix.makeRotationZ(turn).setPosition(x, y, z).multiply(turned.makeScale(size, size, size));
    one.matrixWorldNeedsUpdate = true;
  };
  const faded = () => { const solid = { value: 1 }; return { solid, material: paper({ uSolid: solid }) }; };
  const foam = faded();
  const wake = still([{ cut: "wake", x: 0, y: -39, wide: 24, long: 82 }], 3, foam.material);
  const ferry = still([
    { cut: "ferry_hull", x: 1.6, y: -1.6, wide: 17, solid: 0.5, light: 0 }, { cut: "ferry_hull", x: 0, y: 0, z: 2, wide: 17 },
    { cut: "ferry_house", x: 0.8, y: -0.8, z: 2.1, wide: 17, solid: 0.45, light: 0 }, { cut: "ferry_house", x: 0, y: 0, z: 4, wide: 17, light: 0.6 }, { cut: "ferry_house", x: 0, y: 0, z: 6, wide: 17 },
    { cut: "ferry_top", x: 0.7, y: -0.7, z: 6.1, wide: 11.6, solid: 0.42, light: 0 }, { cut: "ferry_top", x: 0, y: 0, z: 7.6, wide: 11.6, light: 0.66 }, { cut: "ferry_top", x: 0, y: 0, z: 9, wide: 11.6 },
    { cut: "ferry_funnel", x: 1.4, y: -1.2, z: 9.1, wide: 4.6, solid: 0.45, light: 0 }, ...[10, 11, 12, 13].map((z) => ({ cut: "ferry_funnel" as const, x: 0, y: 0, z, wide: 4.6, light: z < 13 ? 0.55 : 1 })),
  ], 4);
  const smoke = new Pile(9, true);
  const smoking = add(smoke.done(), paper(), 9);
  const motor = (cut: Cut) => still([{ cut, x: 0.55, y: -0.55, wide: 4.3, solid: 0.5, light: 0 }, { cut, x: 0, y: 0, z: 0.6, wide: 4.1, light: 0.6 }, { cut, x: 0, y: 0, z: 1.3, wide: 4.1 }], 5);
  const [car, taxi] = [motor("car_hers"), motor("taxi")];
  // On the first highway there is always somebody
  const others = (["car_cream", "car_truck", "car_wine", "car_cream"] as const).map(motor);
  const first = scene.roads.first[1] as number[][];
  const spray = faded();
  const trail = still([{ cut: "wake", x: 0, y: -13, wide: 9, long: 30 }], 3, spray.material);
  const dim = faded();
  const planeShade = still([{ cut: "plane_wing", x: 0, y: 2.6, wide: 23, light: 0 }, { cut: "plane_body", x: 0, y: 0, wide: 9.6, light: 0 }, { cut: "plane_floats", x: 0, y: 0.8, wide: 9.8, light: 0 }], 6, dim.material);
  const plane = still([
    { cut: "plane_floats", x: 0, y: 0.8, z: 0.7, wide: 9.8 }, { cut: "plane_body", x: 0, y: 0, z: 2.4, wide: 9.6 },
    { cut: "plane_wing", x: 0.5, y: 2.1, z: 2.5, wide: 22, solid: 0.35, light: 0 }, { cut: "plane_wing", x: 0, y: 2.6, z: 3.6, wide: 23 }, { cut: "plane_prop", x: 0, y: 8.6, z: 2.4, wide: 6.4 },
  ], 9);
  const wagons: Flat[] = [];
  for (let i = 0; i < 3; i++) {
    const [cut, y] = [i ? "train_car" as const : "train_engine" as const, -13.4 - i * 27.2];
    wagons.push({ cut, x: 1.2, y: y - 1, wide: 6.3, solid: 0.5, light: 0 }, { cut, x: 0, y, z: 1.6, wide: 6.2, light: 0.5 }, { cut, x: 0, y, z: 3, wide: 6.2 });
  }
  const train = still(wagons.sort(upwards), 5);
  const gulls = new Pile(8, true);
  const flock = add(gulls.done(), plain, 10);
  // The bright thing. From high up only its star can be seen.
  still([{ cut: "foil", x: SHINY.x, y: SHINY.y, z: 0.5, wide: 1.15 }], 3);
  const star = faded();
  const glint = still([{ cut: "glint", x: 0, y: 0, wide: 1 }], 7, star.material);
  // Clouds between him and the ground
  const heaps: Flat[] = [];
  for (let i = 0; i < 46; i++) {
    const late = i % 2 === 0;
    const side = i % 4 < 2 ? 1 : -1;
    heaps.push({ cut: i % 3 ? "cloud0" : "cloud1", x: side * spread(26, 150), y: late ? spread(960, 1230) : spread(372, 600), z: spread(48, 88), wide: spread(44, 88), turn: spread(-0.4, 0.4), solid: 0.9, sway: 1.2, when: i });
  }
  still(heaps.sort(upwards), 11, paper({ uNear: { value: 60 } }));

  /* ───────── The crow and its shadow ───────── */
  const bird = new Pile(150, true);
  const shade = { value: 0.4 };
  const shadow = add(bird.done(), paper({ uFlat: { value: 1 }, uSolid: shade }, {
    // Its feathers lie one over another, but a shadow is all of one tone
    stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp,
  }), 7.5);
  const crow = add(bird.shape, paper({ uAir: { value: 0 } }), 12);

  let opened = false;
  let gone = false;
  const ready = Promise.all(waiting).then(() => {
    if (gone) return;
    for (const map of textures) renderer.initTexture(map);
    opened = true;
  });

  const size = { wide: 1, high: 1 };
  const [ahead, right, up] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const [eye, point, basis, tilt] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4(), new THREE.Matrix4()];
  const seen = (x: number, y: number, z: number, wide: number): [number, number, number] | null => {
    point.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
    const away = -point.z;
    point.applyMatrix4(camera.projectionMatrix);
    if (away < 1 || Math.abs(point.x) > 1.02 || Math.abs(point.y) > 1.02) return null;
    return [50 + point.x * 50, 50 - point.y * 50, ((wide / (2 * away * Math.tan(FIELD / 2))) * size.high * 100) / size.wide];
  };

  return {
    ready,
    draw(second, lean, time) {
      const view = viewAt(second);
      const aspect = size.wide / size.high;
      // On a narrow picture it goes a little higher, so that things fit across
      const tall = view.tall * Math.max(1, 1.24 / aspect);
      const away = tall / (2 * Math.tan(FIELD / 2));
      const roll = view.heading * 0.35 + lean * 0.13;
      shared.uTall.value = tall;
      shared.uTime.value = time;

      const [c, s] = [Math.cos(view.steep), Math.sin(view.steep)];
      const [cy, sy] = [Math.cos(view.heading * 0.25 + lean * 0.05), Math.sin(view.heading * 0.25 + lean * 0.05)];
      ahead.set(sy * c, cy * c, -s);
      right.set(cy, -sy, 0);
      up.crossVectors(right, ahead);
      const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
      const [level, top] = [right.clone(), up.clone()];
      right.copy(level).multiplyScalar(cr).addScaledVector(top, -sr);
      up.copy(top).multiplyScalar(cr).addScaledVector(level, sr);
      const x = view.x + lean * tall * 0.1;
      eye.set(x, view.y, 0).addScaledVector(ahead, -away);
      camera.matrix.makeBasis(right, up, ahead.clone().negate()).setPosition(eye);
      camera.aspect = aspect;
      camera.near = away * 0.04;
      camera.far = away * 8;
      camera.updateProjectionMatrix();
      camera.matrixWorldNeedsUpdate = true;
      camera.updateMatrixWorld(true);

      // The ferry, with its foam, its smoke and its gulls
      const boat = ferryAt(second);
      put(ferry, boat);
      put(wake, boat);
      foam.solid.value = Math.min(1, (ferryAt(second + 0.2).y - ferryAt(second - 0.2).y) / 1.2);
      smoke.empty();
      for (let i = 0; i < 9; i++) {
        const age = (time * 0.5 + i / 9 * 4) % 4;
        smoke.flat({ cut: "cloud1", x: boat.x + age * 1.7 + 0.3, y: boat.y - age * 3.4, z: 13 + age * 1.6, wide: 2.4 + age * 3.4, turn: i, solid: 0.42 * ramp(0, 0.4, age) * (1 - age / 4), light: 0.9 });
      }
      smoke.done();
      gulls.empty();
      for (let i = 0; i < 8; i++) {
        const turn = time * (0.35 + (i % 3) * 0.06) + i * 2.4;
        const [gx, gy] = i < 5 ? [boat.x + Math.cos(turn) * (9 + i * 2.2), boat.y - 20 + Math.sin(turn) * 9] : [48 + Math.cos(turn) * 12, 306 + Math.sin(turn) * 8];
        gulls.flat({ cut: "gull", x: gx, y: gy, z: 15 + (i % 3) * 3, wide: 3.4 * (0.86 + 0.14 * Math.sin(time * 6 + i)), turn: turn + (i % 2 ? 0 : 0.4) });
      }
      gulls.done();

      put(car, carAt(second));
      car.visible = second > 53;
      put(taxi, taxiAt(second));
      put(train, trainAt(second));
      others.forEach((one, i) => {
        const way = i % 2 ? 1 : -1;
        const along = (((time * 0.9 * way + i * 27 + 1e4) % 100) / 100) * (first.length - 2);
        const [n, part] = [Math.floor(along), along % 1];
        const [a, b] = [first[n], first[n + 1]];
        const turn = Math.atan2(-(b[0] - a[0]), b[1] - a[1]);
        put(one, { x: a[0] + (b[0] - a[0]) * part + Math.cos(turn) * way * 1.75, y: a[1] + (b[1] - a[1]) * part + Math.sin(turn) * way * 1.75, z: 0, turn: turn + (way < 0 ? Math.PI : 0) });
      });
      const flight = planeAt(second);
      const speed = planeAt(second + 0.1).y - planeAt(second - 0.1).y;
      put(plane, flight);
      put(trail, { ...flight, z: 0 });
      spray.solid.value = Math.min(1, speed / 1.6) * ramp(1.6, 0, flight.z);
      put(planeShade, { ...flight, x: flight.x + 0.9 + flight.z * 0.9, y: flight.y - 0.9 - flight.z * 0.8, z: 0 });
      dim.solid.value = 0.42;

      const shine = ramp(17.5, 21.5, second) * (1 - 0.6 * ramp(33, 37, second));
      put(glint, { ...SHINY, z: 0.6, turn: Math.sin(time * 0.7) * 0.1 }, Math.max(2.3, tall * 0.13) * (0.93 + 0.07 * Math.sin(time * 2.3)));
      star.solid.value = shine;

      // He goes ahead of the eye, always at the same distance from it, and what changes is the world
      const { across, up: over, size: big, fold, beat, depth, nose } = view.crow;
      const near = away * 0.24;
      const half = near * Math.tan(FIELD / 2);
      const wings = big * 2 * half * Math.min(1.12, 0.36 + aspect * 0.42);
      const [px, py] = [across * Math.min(1, aspect * 0.7) * half + lean * half * 0.22, over * half];
      point.copy(eye).addScaledVector(ahead, near).addScaledVector(right, px).addScaledVector(up, py);
      const at = point.clone();
      bird.empty();
      for (const piece of crowPieces({ fold, beat, depth, brake: ramp(0.15, 0.45, nose), look: lean * 0.35 + ramp(33, 34.4, second) * (1 - ramp(37, 38.5, second)) * 0.7 })) bird.piece(piece);
      bird.done();
      const bank = view.heading * 0.5 + lean * 0.5;
      basis.makeRotationZ(-view.heading * 0.45 - lean * 0.18).multiply(tilt.makeRotationX(nose)).multiply(tilt.makeRotationY(bank));
      crow.matrix.copy(basis).scale(point.set(wings, wings, wings)).setPosition(at);
      crow.matrixWorldNeedsUpdate = true;

      // His shadow is far away when he is high, and comes to meet him when he falls
      const low = 1 - ramp(Math.log(11), Math.log(62), Math.log(view.tall));
      const reach = at.clone().sub(eye).normalize();
      const down = -eye.z / reach.z;
      const spanned = big * tall * Math.min(1.12, 0.36 + aspect * 0.42) * (0.5 + 0.34 * low);
      shadow.matrix.makeRotationZ(-view.heading * 0.45 - lean * 0.18).scale(point.set(spanned, spanned, 0.0001))
        .setPosition(eye.x + reach.x * down + tall * (0.12 + 0.36 * (1 - low)), eye.y + reach.y * down - tall * (0.05 + 0.1 * (1 - low)) + tall * 0.04, 0.02);
      shadow.matrixWorldNeedsUpdate = true;
      shade.value = 0.3 + 0.24 * low;
      smoking.visible = flock.visible = true;

      if (opened) renderer.render(stage, camera);
      return {
        crow: [50 + (px / (half * aspect)) * 50, 50 - (py / half) * 50, (big * Math.min(1.12, 0.36 + aspect * 0.42) * 62) / aspect],
        shiny: second > 19 && second < 34 ? seen(SHINY.x, SHINY.y, 0, Math.max(3.4, tall * 0.12)) : null,
        her: second > 31.5 && second < 41 ? seen(HER.x, HER.y, 1, 6) : null,
        ferry: second > 47 && second < 55 ? seen(boat.x, boat.y, 5, 18) : null,
        car: second > 53 && second < 57 ? seen(carAt(second).x, carAt(second).y, 1, 9) : null,
        plane: second > 54 && second < 60 ? seen(flight.x, flight.y, flight.z, 20) : null,
        taxi: second > 57 && second < 63 ? seen(taxiAt(second).x, taxiAt(second).y, 1, 9) : null,
        train: second > 60 ? seen(15, trainAt(second).y - 15, 2, 14) : null,
      };
    },
    resize(width, height, density) {
      renderer.setPixelRatio(density);
      renderer.setSize(width, height, false);
      size.wide = width;
      size.high = height;
      shared.uDot.value = density;
    },
    dispose() {
      gone = true;
      textures.forEach((map) => map.dispose());
      materials.forEach((material) => material.dispose());
      shapes.forEach((shape) => shape.dispose());
      renderer.dispose();
    },
  };
}
