import * as THREE from "three";
import { createCoast } from "./coast";
import { createKit, type Part, type Spots } from "./kit";
import { createLake } from "./lake";
import { grainTexture } from "./paper";
import { sceneAt, type Scene } from "./path";
import { createRoom } from "./room";
import { FADE_FRAGMENT, SKY_VERTEX } from "./shaders";
import { createSky } from "./sky";

export type { Spots, Thing } from "./kit";

export interface World {
  /** Draws that second of the song. `lean` is where the visitor pulls, from -1 to 1. `time` moves the water and the trees, and `idle` the crow when the song doesn’t go on. */
  draw(second: number, lean: number, time: number, idle: number): Spots;
  resize(width: number, height: number, density: number): void;
  dispose(): void;
  /** The coast can be drawn */
  ready: Promise<void>;
  /** The night, and what comes after it, can be drawn too. Until then the flight waits before the night. */
  whole: Promise<void>;
  /** That second can’t be drawn yet, because its drawings are on their way */
  waits(second: number): boolean;
}
/** As far as it can go with the first drawings only */
const BEFORE_NIGHT = 73.5;

/**
 * `small` is for telephones: drawings at half their size. `calm` is for who has asked for less movement.
 * It throws if the browser has no 3D.
 */
export function createWorld(canvas: HTMLCanvasElement, small: boolean, calm: boolean): World {
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClearStencil = true;

  const loader = new THREE.TextureLoader();
  const textures: THREE.Texture[] = [];
  const sharp = Math.min(small ? 2 : 4, renderer.capabilities.getMaxAnisotropy());
  /** Some pictures, that are asked for when `begin` is called */
  const pictures = (names: string[]) => {
    const maps = names.map(() => { const map = new THREE.Texture(); map.anisotropy = sharp; textures.push(map); return map; });
    const begin = () => Promise.all(maps.map(async (map, i) => {
      map.image = (await loader.loadAsync(`/illustrations/black-crow/${names[i]}.webp`)).image;
      map.needsUpdate = true;
    }));
    return { maps, begin };
  };
  const half = small ? "-small" : "";
  const first = pictures(["cuts-0", "cuts-1", "cuts-2", "coast", ...[0, 1, 2].map((n) => `ground-${n}${half}`)]);
  const second = pictures([...[3, 4, 5, 6].map((n) => `cuts-${n}${half}`), `ice${half}`]);
  const grain = grainTexture();
  textures.push(grain);

  const kit = createKit(grain, first.maps.slice(0, 3), second.maps.slice(0, 4));
  const parts: Record<Scene, Part> = { coast: createCoast(kit, first.maps.slice(4), first.maps[3]), room: createRoom(kit), sky: createSky(kit), lake: createLake(kit, second.maps[4]) };

  // While a scene gives way to another, both are drawn apart and mixed
  const sides = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { samples: 4, stencilBuffer: true }));
  const gone = { value: 0 };
  const passing = new THREE.Scene();
  const sheet = new THREE.BufferGeometry();
  sheet.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, 1, 0, 1, 1, 0, 1, -1, 0, -1, -1, 0]), 3));
  sheet.setIndex([0, 1, 2, 0, 2, 3]);
  kit.on(passing).add(sheet, kit.shader(SKY_VERTEX, FADE_FRAGMENT, { uBefore: { value: sides[0].texture }, uAfter: { value: sides[1].texture }, uGone: gone }), 0);

  let over = false;
  let opened = 0;
  let failed = false;
  const begun = first.begin();
  const ready = begun.then(() => {
    if (over) return;
    for (const map of [grain, ...first.maps]) renderer.initTexture(map);
    opened = 1;
  });
  const whole = ready.then(async () => {
    if (over) return;
    await second.begin();
    // One at a time, so that the flight doesn't stop to take them in
    for (const map of second.maps) {
      if (over) return;
      renderer.initTexture(map);
      await new Promise((done) => setTimeout(done, 60));
    }
    opened = 2;
  }).catch((error) => {
    failed = true;
    throw error;
  });

  const size = { wide: 1, high: 1 };
  return {
    ready,
    whole,
    // If they never come, it’s better to stay over the city than in the dark
    waits: (at) => opened < 2 && !failed && at > BEFORE_NIGHT + 12,
    draw(at, lean, time, idle) {
      const when = opened < 2 ? Math.min(at, BEFORE_NIGHT) : at;
      const frame = { second: when, lean, time, idle, aspect: size.wide / size.high, calm };
      const scene = sceneAt(when);
      // Before the night, the open sky waits for its drawings too: until they come he goes on over the coast
      const { now, next, gone: far } = opened < 2 && when < BEFORE_NIGHT + 1 ? { now: "coast" as const, next: undefined, gone: 0 } : scene;
      const paint = (name: Scene, where: THREE.WebGLRenderTarget | null) => {
        const spots = parts[name].draw(frame);
        if (!opened) return spots;
        parts[name].before?.(renderer);
        renderer.setRenderTarget(where);
        renderer.render(parts[name].stage, kit.camera);
        return spots;
      };
      if (!next) return paint(now, null);
      const before = paint(now, sides[0]);
      const after = paint(next, sides[1]);
      gone.value = far;
      renderer.setRenderTarget(null);
      renderer.render(passing, kit.camera);
      return far < 0.5 ? before : after;
    },
    resize(width, height, density) {
      renderer.setPixelRatio(density);
      renderer.setSize(width, height, false);
      sides.forEach((side) => side.setSize(Math.round(width * density), Math.round(height * density)));
      size.wide = width;
      size.high = height;
      kit.shared.uDot.value = density;
    },
    dispose() {
      over = true;
      textures.forEach((map) => map.dispose());
      sides.forEach((side) => side.dispose());
      kit.dispose();
      renderer.dispose();
    },
  };
}
