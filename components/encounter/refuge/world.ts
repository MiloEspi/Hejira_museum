import * as THREE from "three";
import lamps from "./lamps.json";
import { TREES, panel, roomModel, stationModel, townModel } from "./models";
import { ramp, viewFrom } from "./path";
import { LAMP_FRAGMENT, LAMP_VERTEX, MODEL_FRAGMENT, MODEL_VERTEX, SCREEN_VERTEX, SPRITE_FRAGMENT, SPRITE_VERTEX, WORLD_FRAGMENT } from "./shaders";

/* Painted by scripts/ilustracion/refuge.py, which prints where the station is */
const LON = (-88.93402478144782 * Math.PI) / 180;
const LAT = (30.392929844899374 * Math.PI) / 180;
const RADIUS = 6371008;
/** The afternoon sun, low in the west: the same one from the yard to the Moon */
const SUN = new THREE.Vector3(-0.82, -0.2, 0.56).normalize();
/** Where the car stands */
const CAR = new THREE.Vector3(4, -9.3, 1);

/** The axes of the station, seen from the axis of the Earth */
const PLACE = new THREE.Matrix3().set(
  -Math.sin(LON), -Math.sin(LAT) * Math.cos(LON), Math.cos(LAT) * Math.cos(LON),
  Math.cos(LON), -Math.sin(LAT) * Math.sin(LON), Math.cos(LAT) * Math.sin(LON),
  0, Math.cos(LAT), Math.sin(LAT),
);
/** Turning round the axis of the Earth, as it is seen from the station */
function turned(angle: number, into: THREE.Matrix3) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const spin = new THREE.Matrix3().set(c, s, 0, -s, c, 0, 0, 0, 1);
  return into.copy(PLACE).transpose().multiply(spin).multiply(PLACE);
}

export interface World {
  /** Draws it from there. `spin` turns the Earth, and `drift` its clouds, in radians. */
  draw(away: number, spin: number, drift: number): void;
  resize(width: number, height: number, density: number): void;
  dispose(): void;
  ready: Promise<void>;
}

/** Grain like that of the drawings: in red, dots; in green, soft spots */
function grainTexture() {
  const size = 256;
  const dots = new Float32Array(size * size).map(() => Math.random());
  const soft = (reach: number) => {
    let map = new Float32Array(size * size).map(() => Math.random());
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) {
      const next = new Float32Array(map.length);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        let sum = 0;
        for (let k = -reach; k <= reach; k++) sum += map[((y + k * dy + size) % size) * size + ((x + k * dx + size) % size)];
        next[y * size + x] = sum / (2 * reach + 1);
      }
      map = next;
    }
    const [low, high] = [Math.min(...map), Math.max(...map)];
    return map.map((v) => (v - low) / (high - low));
  };
  const [big, small] = [soft(9), soft(3)];
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < dots.length; i++) data.set([dots[i] * 255, (big[i] * 0.65 + small[i] * 0.35) * 255, 0, 255], i * 4);
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

/** `small` is for telephones: paintings of half the size. It throws if the browser has no 3D. */
export function createWorld(canvas: HTMLCanvasElement, small: boolean): World {
  // The colours are those of the paintings, as they are
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;

  const waiting: Promise<unknown>[] = [];
  const loader = new THREE.TextureLoader();
  const sharp = Math.min(small ? 4 : 8, renderer.capabilities.getMaxAnisotropy());
  const textures: THREE.Texture[] = [];
  const picture = (name: string, half = small, round = false) => {
    let map!: THREE.Texture;
    waiting.push(new Promise<void>((done, fail) => { map = loader.load(`/illustrations/refuge/${name}${half ? "-small" : ""}.webp`, () => done(), undefined, fail); }));
    map.anisotropy = sharp;
    if (round) map.wrapS = map.wrapT = THREE.RepeatWrapping;
    textures.push(map);
    return map;
  };
  const grain = grainTexture();
  textures.push(grain);

  const shared = {
    uGrain: { value: grain }, uDot: { value: 1 }, uMetres: { value: 1 }, uSun: { value: SUN },
    uCam: { value: new THREE.Vector3() }, uRadius: { value: 1 }, uReady: { value: 0 },
  };
  const own = {
    uGround: { value: Array.from({ length: 7 }, (_, n) => picture(`ground-${n}`)) },
    uEarth: { value: picture("earth", small, true) }, uClouds: { value: picture("clouds", small, true) }, uMoon: { value: picture("moon", small, true) },
    uAhead: { value: new THREE.Vector3() }, uUpward: { value: new THREE.Vector3() }, uLens: { value: new THREE.Vector2() }, uShift: { value: 0 },
    uPlace: { value: PLACE }, uTurn: { value: new THREE.Matrix3() }, uCloudTurn: { value: new THREE.Matrix3() },
    uTexels: { value: 2048 }, uMoonIn: { value: 0 }, uTurned: { value: 0 }, uCloudsHere: { value: 0 },
    uHer: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2(1, 1) },
  };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  camera.matrixAutoUpdate = false;
  const shader = (vertexShader: string, fragmentShader: string, uniforms: object, more: THREE.ShaderMaterialParameters = {}) =>
    new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: { ...shared, ...uniforms }, ...more });

  const materials: THREE.Material[] = [];
  const shapes: THREE.BufferGeometry[] = [];
  const mesh = (shape: THREE.BufferGeometry, material: THREE.Material, order: number, into: THREE.Object3D) => {
    const one = new THREE.Mesh(shape, material);
    one.frustumCulled = false;
    one.renderOrder = order;
    into.add(one);
    materials.push(material);
    shapes.push(shape);
    return one;
  };

  mesh(new THREE.PlaneGeometry(2, 2), shader(SCREEN_VERTEX, WORLD_FRAGMENT, own, { depthTest: false, depthWrite: false }), 0, scene);

  // Things that have a size: they get smaller by themselves
  const near = new THREE.Group();
  scene.add(near);
  const painted = (map: THREE.Texture | null, inside = 0) =>
    shader(MODEL_VERTEX, MODEL_FRAGMENT, { uMap: { value: map ?? grain }, uMapped: { value: map ? 1 : 0 }, uInside: { value: inside } }, { side: THREE.DoubleSide });
  const room = new THREE.Group();
  near.add(room);
  mesh(roomModel(), painted(null, 1), 1, room);
  mesh(panel(5.7, [[-2.8, 2.8, 0, 3]], [-2.8, 2.8, 0, 3]), painted(picture("wall", false), 1), 1, room);
  mesh(panel(5.67, [[-0.36, 0.36, 1.045, 2.053]], [-0.36, 0.36, 1.045, 2.053]), painted(picture("calendar", false), 1), 1, room);
  mesh(panel(0, [[-5, -0.55, 0, 3.4], [0.55, 5, 0, 3.4], [-0.55, 0.55, 2.15, 3.4]], [-5, 5, 0, 3.4]), painted(picture("front", false), 0.6), 1, near);
  const plain = painted(null);
  mesh(stationModel(), plain, 1, near);
  const town = mesh(townModel(), plain, 1, near);

  // Trees and clouds
  const sprites = picture("sprites", false);
  const view = { uRight: { value: new THREE.Vector3(1, 0, 0) }, uTop: { value: new THREE.Vector3() }, uTall: { value: 1 } };
  const crowd = (list: { at: number[]; what: number[] }[], order: number, uniforms: object, more: THREE.ShaderMaterialParameters) => {
    const shape = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(1, 1);
    shape.index = plane.index;
    shape.setAttribute("position", plane.attributes.position);
    shape.setAttribute("spot", new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(({ at }) => at)), 3));
    shape.setAttribute("what", new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(({ what }) => what)), 4));
    shape.instanceCount = list.length;
    return mesh(shape, shader(SPRITE_VERTEX, SPRITE_FRAGMENT, { uMap: { value: sprites }, ...view, ...uniforms }, { side: THREE.DoubleSide, ...more }), order, scene);
  };
  const forest = crowd(
    TREES.map(([x, y, r, kind], i) => {
      const seafront = y < 20 && i % 3 === 0;
      const cell = seafront ? 3 : kind === 0 ? 0 : kind === 1 ? 2 : r > 3.5 ? 1 : 2;
      return { at: [x, y, 0], what: [cell, r * [2.5, 3.4, 2.6, 3.2][cell] * (0.9 + (i % 5) * 0.06), i % 2 ? 1 : -1, 1] };
    }),
    2, { uHard: { value: 0.45 }, uNearFade: { value: 3 }, uFade: { value: new THREE.Vector2(4, 16) } }, { alphaToCoverage: true },
  );
  // Beside the way up, and never in front of it
  const random = (() => { let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const heaps = Array.from({ length: 64 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const [far, wide] = [random(), 1100 + random() * 2300];
    return { at: [side * (1500 + wide * 0.5 + far * 15000), -9000 + random() * 26000, 1500 + random() * 1500 + far * 900], what: [4 + (i % 3), wide, random() < 0.5 ? 1 : -1, 1] };
  }).sort((a, b) => b.at[1] - a.at[1]);
  const clouds = crowd(heaps, 4, { uHard: { value: 0.004 }, uNearFade: { value: 700 }, uFade: { value: new THREE.Vector2(3, 24) } }, { transparent: true, depthWrite: false });

  const dots = new THREE.BufferGeometry();
  const count = lamps.length / 2;
  dots.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  dots.setAttribute("spot", new THREE.BufferAttribute(new Float32Array(count * 3).map((_, i) => (i % 3 === 2 ? 4 : lamps[Math.floor(i / 3) * 2 + (i % 3)])), 3));
  const glow = { value: 0 };
  const lampLight = shader(LAMP_VERTEX, LAMP_FRAGMENT, { uGlow: glow }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const lights = new THREE.Points(dots, lampLight);
  lights.frustumCulled = false;
  lights.renderOrder = 3;
  scene.add(lights);
  materials.push(lampLight);
  shapes.push(dots);

  let opened = false;
  let gone = false;
  const ready = Promise.all(waiting).then(() => {
    if (gone) return;
    for (const map of textures) renderer.initTexture(map);
    own.uTexels.value = (own.uGround.value[0].image as HTMLImageElement).width;
    opened = true;
  });
  const her = new THREE.Vector3();
  const [right, ahead, upward] = [new THREE.Vector3(1, 0, 0), own.uAhead.value, own.uUpward.value];

  return {
    ready,
    draw(away, spin, drift) {
      const { distance: d, north, up, down, field, moon } = viewFrom(away);
      const [c, s] = [Math.cos(down), Math.sin(down)];
      shared.uReady.value = opened ? 1 : 0;
      shared.uMetres.value = d;
      shared.uRadius.value = RADIUS / d;
      shared.uCam.value.set(0, north / d, up / d);
      ahead.set(0, c, -s);
      upward.set(0, s, c);
      const size = own.uSize.value;
      own.uLens.value.set((Math.tan(field / 2) * size.x) / size.y, Math.tan(field / 2));
      own.uMoonIn.value = moon;
      own.uShift.value = 0.17 * moon;
      // The Earth can only turn when it is seen whole. On the way down it has come back to the Gulf.
      const free = ramp(7, 7.5, Math.log10(d));
      const turn = Math.atan2(Math.sin(spin), Math.cos(spin)) * free;
      own.uTurned.value = turn === 0 ? 0 : 1;
      turned(turn, own.uTurn.value);
      turned(turn + drift * free, own.uCloudTurn.value);
      own.uCloudsHere.value = ramp(4.2, 5.2, Math.log10(d));

      camera.matrix.makeBasis(right, upward, ahead.clone().negate()).setPosition(shared.uCam.value);
      camera.matrixWorldNeedsUpdate = true;
      camera.fov = (field * 180) / Math.PI;
      camera.aspect = size.x / size.y;
      camera.near = 0.04;
      camera.far = 4000;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      near.scale.setScalar(1 / d);
      near.visible = d < 9000;
      room.visible = d < 60;
      town.visible = d > 3;
      forest.visible = d > 3 && d < 6000;
      view.uTop.value.copy(upward);
      view.uTall.value = size.y / Math.tan(field / 2) / 2 / shared.uDot.value;
      clouds.visible = d > 300 && d < 9e5;
      glow.value = 0.95 * ramp(1.5, 2.3, Math.log10(d)) * (1 - ramp(3.35, 4.15, Math.log10(d)));
      lights.visible = glow.value > 0;

      her.copy(CAR).divideScalar(d).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
      own.uHer.value.set(her.x, her.y, ramp(2.5, 3, Math.log10(d)) * (1 - ramp(5.35, 5.95, Math.log10(d))));
      renderer.render(scene, camera);
    },
    resize(width, height, density) {
      renderer.setPixelRatio(density);
      renderer.setSize(width, height, false);
      renderer.getDrawingBufferSize(own.uSize.value);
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
