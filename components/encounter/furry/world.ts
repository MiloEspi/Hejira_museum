import * as THREE from "three";
import type { View } from "./path";
import { BOXES, type ThingId } from "./things";

export interface World {
  /** Draws what is seen from there. `bob` is the little rise of each step, in metres. */
  draw(view: View, bob: number): void;
  /** What there is at that point of the picture, from -1 to 1 */
  pick(x: number, y: number): ThingId | null;
  resize(width: number, height: number, density: number): void;
  dispose(): void;
  ready: Promise<void>;
}

/** Where the houses begin, on both sides */
const WALL = 8;
/** The colour of the air at the far end, with the sun behind */
const HAZE = "#ecd3b0";
/** His room, in metres down the street, and how deep it is */
const ROOM = { from: 46, to: 52, deep: 4.4, high: 2.9 };
const DOOR = { s: 49, wide: 1.14, high: 2.26 };
/** The picture that the camera was thought for: 1.8 times as wide as it is high */
const SHAPE = 1.8;

/* Drawn by scripts/ilustracion/furry.py. From where to where, how high the drawing is, and the house behind it: its height and its colour */
type Front = [name: string, from: number, to: number, high: number, body: number, colour: string];
const LEFT: Front[] = [
  ["tailor", -2, 10, 8.6, 8.5, "#5d4a57"], ["shine", 10, 18, 5.2, 5, "#76707c"],
  ["arches", 30, 42, 9.2, 9.1, "#5f4b58"], ["store", 42, 52, 7.2, 7.1, "#5b505f"], ["pawn-left", 52, 63, 8, 7.9, "#544b59"], ["daisy", 64, 76, 9.6, 7.6, "#7b7179"],
  ["studio", 77, 86, 9.2, 9.1, "#6b5059"], ["store", 86.4, 98, 8.4, 8.3, "#5b505f"], ["arches", 98.4, 111, 9.6, 9.5, "#5f4b58"],
];
const RIGHT: Front[] = [
  ["clinic", -2, 6, 8.2, 8.1, "#8f6256"], ["sweeties", 6, 15, 8.2, 8.1, "#a5785c"], ["studio", 15, 24, 9.2, 9.1, "#9a6a58"],
  ["house", 44, 54, 8.4, 0, "#9a6a58"], ["pawn-right", 54, 66, 8, 7.9, "#7f6e6b"], ["new-daisy", 68, 80, 9, 8.9, "#c2a67c"],
  ["arches", 81, 92, 8.4, 8.3, "#95665a"], ["studio", 92.4, 101, 9.2, 9.1, "#9a6a58"], ["store", 101.4, 111, 7.4, 7.3, "#87736c"],
];
const POLES = [4, 26, 48, 70, 92];

/** `small` is for telephones: pictures of half the size. It throws if the browser has no 3D. */
export function createWorld(canvas: HTMLCanvasElement, small: boolean): World {
  // The colours are those of the drawings, as they are
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor("#96a0ae");
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(HAZE, 26, 190);
  const camera = new THREE.PerspectiveCamera(50, SHAPE, 0.05, 900);
  camera.rotation.order = "YXZ";

  const waiting: Promise<void>[] = [];
  const loader = new THREE.TextureLoader();
  const sharp = Math.min(small ? 4 : 8, renderer.capabilities.getMaxAnisotropy());
  const pictures = new Map<string, THREE.Texture>();
  const materials: THREE.Material[] = [];
  const shapes: THREE.BufferGeometry[] = [];
  const picture = (name: string) => {
    const known = pictures.get(name);
    if (known) return known;
    let map!: THREE.Texture;
    waiting.push(new Promise((done, fail) => {
      map = loader.load(`/illustrations/furry/${name}.webp`, (loaded) => {
        const image = loaded.image as HTMLImageElement;
        if (small && image.width > 500) {
          const paper = document.createElement("canvas");
          [paper.width, paper.height] = [Math.round(image.width * 0.6), Math.round(image.height * 0.6)];
          paper.getContext("2d")!.drawImage(image, 0, 0, paper.width, paper.height);
          (loaded as THREE.Texture<unknown>).image = paper;
        }
        done();
      }, undefined, fail);
    }));
    map.anisotropy = sharp;
    pictures.set(name, map);
    return map;
  };

  type Look = THREE.MeshBasicMaterialParameters;
  /** With a hard edge, like the fronts of the houses */
  const cut: Look = { alphaTest: 0.5, alphaToCoverage: true };
  /** With branches, wires or smoke, that need a soft one */
  const soft: Look = { transparent: true, depthWrite: false, alphaTest: 0.01 };
  const make = (shape: THREE.BufferGeometry, look: Look, into: THREE.Object3D = scene) => {
    const material = new THREE.MeshBasicMaterial(look);
    const one = new THREE.Mesh(shape, material);
    materials.push(material);
    shapes.push(shape);
    into.add(one);
    return one;
  };
  const sheet = (name: string, wide: number, high: number, look: Look = {}, into?: THREE.Object3D) => make(new THREE.PlaneGeometry(wide, high), { map: picture(name), ...look }, into);
  /** Puts it with its foot at that height */
  const put = (one: THREE.Object3D, x: number, s: number, high: number, foot = 0, turn = 0) => {
    one.position.set(x, foot + high / 2, -s);
    one.rotation.y = turn;
    return one;
  };
  /** Towards the street, from the left side or from the right */
  const [FROM_LEFT, FROM_RIGHT] = [Math.PI / 2, -Math.PI / 2];

  // ─── The ground, the sky and what is far away ───
  const flat = (one: THREE.Mesh, x: number, s: number, height: number, turn: number) => {
    one.rotation.set(-Math.PI / 2, 0, turn);
    one.position.set(x, height, -s);
    return one;
  };
  flat(make(new THREE.PlaneGeometry(500, 700), { color: "#a3958c" }), 0, 180, -0.06, 0);
  // The far end of the drawing is on its right, and the left side of the street is up
  flat(sheet("ground", 118, 16), 0, 53, 0, Math.PI / 2);
  flat(sheet("grass", 20, 14), 15, 34, -0.02, FROM_RIGHT);
  flat(make(new THREE.PlaneGeometry(26, 12), { color: "#8b7d78" }), -21, 24, -0.02, 0);

  const above = picture("sky");
  above.wrapS = THREE.MirroredRepeatWrapping;
  const dome = make(new THREE.CylinderGeometry(300, 300, 370, 48, 1, true), { map: above, side: THREE.BackSide, fog: false, depthWrite: false });
  // Its light is a little to the left of its middle, and it goes at the end of the street
  above.repeat.set(-1.8, 1);
  above.offset.set(0.469 + 0.9, 0);
  dome.position.y = 168;
  dome.renderOrder = -2;
  put(sheet("end", 54, 20.25, { ...soft, fog: false }), 0, 150, 20.25, -2.4).renderOrder = -1;
  put(sheet("park", 90, 31, soft), 46, 38, 31, -2, FROM_RIGHT);
  put(sheet("park", 84, 29, soft), -52, 36, 29, -2, FROM_LEFT);
  const crane = put(sheet("crane", 21, 21, { ...soft, fog: false }), -34, 44, 21, -0.5, 0.7);
  crane.renderOrder = 1;

  // ─── The houses ───
  const slab = (x: number, s: number, y: number, wide: number, high: number, long: number, color: string) => {
    const one = make(new THREE.BoxGeometry(wide, high, long), { color });
    one.position.set(x, y, -s);
  };
  for (const [fronts, side] of [[LEFT, -1], [RIGHT, 1]] as const) {
    for (const [name, from, to, high, body, colour] of fronts) {
      put(sheet(name, to - from, high, cut), side * WALL, (from + to) / 2, high, 0, side < 0 ? FROM_LEFT : FROM_RIGHT);
      if (body) slab(side * (WALL + 6.06), (from + to) / 2, body / 2, 12, body, to - from - 0.04, colour);
      // The edge of the roof comes out a little
      if (name !== "daisy") slab(side * (WALL - 0.16), (from + to) / 2, high - 0.07, 0.36, 0.16, to - from, side < 0 ? "#8d8088" : "#e0c6a0");
    }
  }
  // The walls that nobody was meant to see: the inside of a house that is gone, and an old advertisement
  put(sheet("lost-house", 13, 9), -14.5, 29.96, 9);
  put(sheet("ghosts", 12, 8.4), 14, 43.96, 8.4);
  slab(20.03, 49, 4.2, 0.06, 8.4, 10, "#6f4b45");

  // ─── What stands in the street. These turn to whoever looks at them. ───
  const turning: THREE.Object3D[] = [];
  const stand = (name: string, x: number, s: number, wide: number, high: number, foot = 0, look = soft) => {
    const one = put(sheet(name, wide, high, look), x, s, high, foot);
    turning.push(one);
    return one;
  };
  put(sheet("rubble-a", 11.4, 2.2, cut), -10.6, 24, 2.2, -0.05, FROM_LEFT);
  put(sheet("rubble-b", 9, 2.6, cut), -14, 26.4, 2.6, -0.05, 0.5);
  put(sheet("rubble-a", 9, 1.9, cut), -18, 21, 1.9, -0.05, 0.9);
  for (const [name, x, s, high] of [["tree-a", 11.4, 27.4, 8.4], ["tree-b", 20.6, 39.4, 9.2], ["tree-a", 21, 29.6, 8.8], ["tree-b", 10.6, 41.4, 6.6]] as const) stand(name, x, s, high * 0.818, high);
  stand("handy", 14.5, 34, 2.8, 5, 0, cut);
  for (const s of [28.5, 39.5]) put(sheet("fence", 9, 1, soft), WALL + 0.1, s, 1, 0, FROM_RIGHT);
  put(sheet("shine-chair", 2.1, 2.3, cut), -6.9, 14.9, 2.3, 0, 0.85);
  const sign = (name: string, side: number, s: number, wide: number, high: number, foot: number) => put(sheet(name, wide, high, cut), side * (WALL - wide / 2), s, high, foot);
  sign("sign-snack", 1, 15.2, 1.5, 2, 3.5);
  sign("sign-hotel", -1, 42.3, 1.34, 4.9, 3.1);
  sign("sign-loans", -1, 52.3, 1.7, 2.9, 3.3);
  sign("sign-loans", 1, 66.2, 1.7, 2.9, 3.3);

  // The trunk of the drawing is not in its middle: it turns round the trunk
  const posts = POLES.map((s) => {
    const post = new THREE.Group();
    post.position.set(-5.44, 0, -s);
    scene.add(post);
    sheet("pole", 4.2, 11, soft, post).position.set(0.9, 5.5, 0);
    return post;
  });
  const thread = new THREE.LineBasicMaterial({ color: "#5b4c57", transparent: true, opacity: 0.75 });
  materials.push(thread);
  for (const [dx, height] of [[-0.9, 10.42], [0.92, 10.42], [-0.9, 9.94], [0.92, 9.94]]) {
    const points = POLES.slice(1).flatMap((s, i) => Array.from({ length: 13 }, (_, k) => {
      const t = k / 12;
      return new THREE.Vector3(-5.44 + dx, height - Math.sin(Math.PI * t) * 0.7, -(POLES[i] + (s - POLES[i]) * t));
    }));
    const line = new THREE.BufferGeometry().setFromPoints(points);
    shapes.push(line);
    scene.add(new THREE.Line(line, thread));
  }

  // ─── His room, behind the door ───
  const room = new THREE.Group();
  scene.add(room);
  const indoors: Look = { fog: false };
  const back = WALL + ROOM.deep;
  const middle = (ROOM.from + ROOM.to) / 2;
  const long = ROOM.to - ROOM.from;
  put(sheet("room-wall", long, ROOM.high, indoors, room), back, middle, ROOM.high, 0, FROM_RIGHT);
  put(sheet("room-far", ROOM.deep, ROOM.high, indoors, room), WALL + ROOM.deep / 2, ROOM.to, ROOM.high);
  put(sheet("room-near", ROOM.deep, ROOM.high, indoors, room), WALL + ROOM.deep / 2, ROOM.from, ROOM.high, 0, Math.PI);
  flat(sheet("room-floor", long, ROOM.deep, indoors, room), WALL + ROOM.deep / 2, middle, 0.01, FROM_RIGHT);
  const ceiling = make(new THREE.PlaneGeometry(ROOM.deep, long), { ...indoors, color: "#4a2f35" }, room);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(WALL + ROOM.deep / 2, ROOM.high, -middle);
  // The other side of the front, so that the bricks aren't seen from inside
  for (const [from, to, foot, high] of [[ROOM.from, 48.43, 0, ROOM.high], [49.57, ROOM.to, 0, ROOM.high], [48.43, 49.57, DOOR.high, ROOM.high - DOOR.high]]) {
    put(make(new THREE.PlaneGeometry(to - from, high), { ...indoors, color: "#3d2833" }, room), WALL + 0.03, (from + to) / 2, high, foot, Math.PI / 2);
  }
  const inside = { ...soft, ...indoors };
  /** Drawn on one side only, so they turn towards whoever looks, but not as much as somebody would notice */
  const facing: { one: THREE.Object3D; much: number }[] = [];
  const things: [name: string, deep: number, s: number, wide: number, high: number, much: number][] = [
    ["leg", 3.95, 46.42, 0.44, 0.93, 0.9], ["lamp", 3.6, 47.12, 0.62, 1.5, 0.6], ["bed", 3.15, 48.98, 2.56, 1.91, 0],
    ["ginny", 2.55, 50.72, 1.13, 1.4, 0.85], ["crate", 2.25, 47.9, 1, 0.826, 0.7],
  ];
  things.forEach(([name, deep, s, wide, high, much], i) => {
    const one = put(sheet(name, wide, high, inside, room), WALL + deep, s, high, 0.01, FROM_RIGHT);
    one.renderOrder = 10 + i;
    if (much) facing.push({ one, much });
  });
  // The door turns on its left side, inwards
  const hinge = new THREE.Group();
  hinge.position.set(WALL + 0.02, 0, -(DOOR.s + DOOR.wide / 2));
  scene.add(hinge);
  const leaf = sheet("door", DOOR.wide, DOOR.high, {}, hinge);
  leaf.position.set(0, DOOR.high / 2, DOOR.wide / 2);
  leaf.rotation.y = FROM_RIGHT;
  const lining = sheet("room-door", DOOR.wide, DOOR.high, indoors, hinge);
  lining.position.set(0.03, DOOR.high / 2, DOOR.wide / 2);
  lining.rotation.y = FROM_LEFT;

  // ─── What can be touched ───
  const boxes = BOXES.map(({ thing, from, to, indoors: hidden }) => ({
    thing, hidden, box: new THREE.Box3().setFromPoints([new THREE.Vector3(from[0], from[1], -from[2]), new THREE.Vector3(to[0], to[1], -to[2])]),
  }));
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector3();
  let [open, within] = [0, false];

  let gone = false;
  const ready = Promise.all(waiting).then(() => {
    if (gone) return;
    for (const map of pictures.values()) { map.needsUpdate = true; renderer.initTexture(map); }
  });

  return {
    ready,
    draw(view, bob) {
      camera.position.set(view.x, view.y + bob, -view.s);
      camera.rotation.set(view.up, -view.turn, 0);
      // On a narrow window the picture grows upwards, so that what she looks at still fits across
      const half = Math.tan((view.field * Math.PI) / 360);
      camera.fov = Math.min(84, (Math.atan(Math.max(half, (half * SHAPE * 0.74) / camera.aspect)) * 360) / Math.PI);
      camera.updateProjectionMatrix();
      open = view.door;
      within = view.x > WALL - 0.6;
      room.visible = open > 0;
      hinge.rotation.y = open * 1.95;
      for (const one of turning) one.rotation.y = Math.atan2(camera.position.x - one.position.x, camera.position.z - one.position.z);
      for (const one of posts) one.rotation.y = Math.atan2(camera.position.x - one.position.x, camera.position.z - one.position.z) * 0.5;
      for (const { one, much } of facing) one.rotation.y = FROM_RIGHT + Math.atan2(camera.position.z - one.position.z, one.position.x - camera.position.x) * much;
      renderer.render(scene, camera);
    },
    pick(x, y) {
      ray.setFromCamera(new THREE.Vector2(x, y), camera);
      let nearest: { thing: ThingId; far: number } | null = null;
      for (const { thing, hidden, box } of boxes) {
        // The things of the room are only there with the door open, and those of the street, from the street
        if (hidden ? open < 0.6 : within) continue;
        if (!ray.ray.intersectBox(box, point)) continue;
        const far = point.distanceTo(camera.position);
        if (far < 42 && (!nearest || far < nearest.far)) nearest = { thing, far };
      }
      return nearest?.thing ?? null;
    },
    resize(width, height, density) {
      renderer.setPixelRatio(density);
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
    },
    dispose() {
      gone = true;
      pictures.forEach((map) => map.dispose());
      materials.forEach((material) => material.dispose());
      shapes.forEach((shape) => shape.dispose());
      renderer.dispose();
    },
  };
}
