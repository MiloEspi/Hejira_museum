import * as THREE from "three";
import { CROWD_SHEETS, createCrowd } from "./crowd";
import { createHim, slide, stroke } from "./him";
import { DOORS, ramp, type View } from "./path";
import { BOXES, type ThingId } from "./things";

export interface World {
  /** Draws what is seen from there. `bob` is the little rise of each step, in metres. */
  draw(view: View, bob: number, moment: Moment): void;
  /** There is somebody to be seen who doesn’t stay still */
  alive(view: View): boolean;
  /** What his hands are doing: the one along the neck, and the one that falls on the strings */
  hands(playing: boolean): { neck: number; strings: number };
  /** What there is at that point of the picture, from -1 to 1 */
  pick(x: number, y: number): ThingId | null;
  resize(width: number, height: number, density: number): void;
  dispose(): void;
  ready: Promise<void>;
}

export interface Moment {
  /** Where the walk is, in seconds of the song, and if the song can be heard */
  second: number;
  playing: boolean;
  /** Since the last picture, in seconds */
  passed: number;
  /** She has come from another part of the street */
  jump: boolean;
}

/** Where the houses begin, on both sides */
const WALL = 8;
/** The colour of the air at the far end, with the sun behind */
const HAZE = "#ecd3b0";
/** His room, in metres down the street, and how deep it is */
const ROOM = { from: 46, to: 52, deep: 4.4, high: 2.9 };
const DOOR = { wide: 1.14, high: 2.26 };
/** What the night does to the colours of the street, of the sky and of the air */
const DARK = { street: "#4b5284", sky: "#333a68", air: "#4a4670" };
/** The picture that the camera was thought for: 1.8 times as wide as it is high */
const SHAPE = 1.8;

/* Drawn by scripts/ilustracion/furry.py, furry_b.py and furry_c.py. From where to where, how high the drawing is, and the house behind it: its height and its colour */
type Front = [name: string, from: number, to: number, high: number, body: number, colour: string];
const LEFT: Front[] = [
  ["tailor", -2, 10, 8.6, 8.5, "#5d4a57"], ["shine", 10, 18, 5.2, 5, "#76707c"],
  ["arches", 30, 42, 9.2, 9.1, "#5f4b58"], ["store", 42, 52, 7.2, 7.1, "#5b505f"], ["pawn-left", 52, 63, 8, 7.9, "#544b59"], ["store", 63.4, 75.4, 8.4, 8.3, "#5b505f"],
  ["daisy", 76, 88, 9.6, 7.6, "#7b7179"], ["arches", 106, 119, 9.6, 9.5, "#5f4b58"], ["studio", 119, 128, 9.2, 9.1, "#6b5059"], ["store", 128, 138, 7.2, 7.1, "#5b505f"],
];
const RIGHT: Front[] = [
  ["clinic", -2, 6, 8.2, 8.1, "#8f6256"], ["sweeties", 6, 15, 8.2, 8.1, "#a5785c"], ["studio", 15, 24, 9.2, 9.1, "#9a6a58"],
  ["house", 44, 54, 8.4, 0, "#9a6a58"], ["pawn-right", 54, 66, 8, 7.9, "#7f6e6b"], ["house-b", 66, 76, 8.4, 0, "#8f8a7e"], ["new-daisy", 76, 88, 9, 8.9, "#c2a67c"],
  ["studio", 88, 97, 9.2, 9.1, "#9a6a58"], ["house-c", 97, 107, 8.4, 0, "#b58a5c"], ["arches", 107, 118, 8.4, 8.3, "#95665a"], ["store", 118, 128, 7.2, 7.1, "#87736c"],
  ["studio", 128, 137, 9.2, 9.1, "#9a6a58"], ["house-d", 137, 147, 8.4, 0, "#8a5f60"], ["arches", 147, 160, 9.4, 9.3, "#95665a"],
];
/** What is switched on over some of them on the Saturday night */
const LIT: [name: string, side: number, from: number, to: number, high: number][] = [
  ["arches-lit", -1, 106, 119, 9.6], ["studio-lit", -1, 119, 128, 9.2], ["store-lit", -1, 128, 138, 7.2],
  ["arches-lit", 1, 107, 118, 8.4], ["store-lit", 1, 118, 128, 7.2], ["studio-lit", 1, 128, 137, 9.2],
];
const POLES = [4, 26, 48, 70, 92, 114, 136, 158];
/** Drawings of the second half of the street. They are fetched once the first half can be seen. */
const LATER = new Set<string>([
  "house-b", "house-c", "house-d", "arches-lit", "studio-lit", "store-lit", "parking", "billboard", "music-shop", "shack-a", "shack-b", "limousine",
  "gifts", "laugh", ...CROWD_SHEETS,
]);

/** `small` is for telephones: pictures of half the size. `onMore` is called when more of the street has arrived. It throws if the browser has no 3D. */
export function createWorld(canvas: HTMLCanvasElement, small: boolean, onMore: () => void): World {
  // The colours are those of the drawings, as they are
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor("#96a0ae");
  const scene = new THREE.Scene();
  const air = new THREE.Fog(HAZE, 26, 190);
  scene.fog = air;
  const camera = new THREE.PerspectiveCamera(50, SHAPE, 0.05, 900);
  camera.rotation.order = "YXZ";

  const waiting: Promise<void>[] = [];
  const loader = new THREE.ImageLoader();
  const sharp = Math.min(small ? 4 : 8, renderer.capabilities.getMaxAnisotropy());
  const pictures = new Map<string, THREE.Texture>();
  const materials: THREE.Material[] = [];
  const shapes: THREE.BufferGeometry[] = [];
  /** On a telephone, a smaller copy */
  const sized = (image: HTMLImageElement) => {
    if (!small || image.width <= 500) return image;
    const paper = document.createElement("canvas");
    [paper.width, paper.height] = [Math.round(image.width * 0.6), Math.round(image.height * 0.6)];
    paper.getContext("2d")!.drawImage(image, 0, 0, paper.width, paper.height);
    return paper;
  };
  const fetched = (name: string, map: THREE.Texture<unknown>) => loader.loadAsync(`/illustrations/furry/${name}.webp`).then(async (image) => {
    await image.decode().catch(() => {});
    map.image = sized(image);
  });
  const picture = (name: string) => {
    const known = pictures.get(name);
    if (known) return known;
    const map = new THREE.Texture();
    if (!LATER.has(name)) waiting.push(fetched(name, map));
    map.anisotropy = sharp;
    pictures.set(name, map);
    return map;
  };
  /** What is not drawn until its picture is here */
  const pending = new Map<string, THREE.Object3D[]>();

  type Look = THREE.MeshBasicMaterialParameters;
  /** With a hard edge, like the fronts of the houses */
  const cut: Look = { alphaTest: 0.5, alphaToCoverage: true };
  /** With branches, wires or smoke, that need a soft one */
  const soft: Look = { transparent: true, depthWrite: false, alphaTest: 0.01 };
  /** What gets dark at night, with its colour by day */
  const outdoors: { material: THREE.MeshBasicMaterial | THREE.LineBasicMaterial; day: THREE.Color }[] = [];
  const make = (shape: THREE.BufferGeometry, look: Look, into: THREE.Object3D = scene) => {
    const material = new THREE.MeshBasicMaterial(look);
    if (into === scene) outdoors.push({ material, day: material.color.clone() });
    const one = new THREE.Mesh(shape, material);
    materials.push(material);
    shapes.push(shape);
    into.add(one);
    return one;
  };
  const sheet = (name: string, wide: number, high: number, look: Look = {}, into?: THREE.Object3D) => {
    const one = make(new THREE.PlaneGeometry(wide, high), { map: picture(name), ...look }, into);
    if (LATER.has(name)) {
      one.layers.disable(0);
      pending.set(name, [...(pending.get(name) ?? []), one]);
    }
    return one;
  };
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
  // The second half is the same drawing, turned round so that both ends meet
  flat(sheet("ground", 118, 16), 0, 171, 0, Math.PI / 2).scale.x = -1;
  flat(sheet("grass", 20, 14), 15, 34, -0.02, FROM_RIGHT);
  flat(make(new THREE.PlaneGeometry(26, 12), { color: "#8b7d78" }), -21, 24, -0.02, 0);
  flat(make(new THREE.PlaneGeometry(30, 18), { color: "#86797f" }), -23, 97, -0.02, 0);

  const above = picture("sky");
  above.wrapS = THREE.MirroredRepeatWrapping;
  const dome = make(new THREE.CylinderGeometry(300, 300, 370, 48, 1, true), { map: above, side: THREE.BackSide, fog: false, depthWrite: false });
  // Its light is a little to the left of its middle, and it goes at the end of the street
  above.repeat.set(-1.8, 1);
  above.offset.set(0.469 + 0.9, 0);
  dome.position.y = 168;
  dome.renderOrder = -2;
  const end = put(sheet("end", 54, 20.25, { ...soft, fog: false }), 0, 150, 20.25, -2.4);
  end.renderOrder = -1;
  put(sheet("park", 90, 31, soft), 46, 38, 31, -2, FROM_RIGHT);
  put(sheet("park", 84, 29, soft), -52, 36, 29, -2, FROM_LEFT);
  const crane = put(sheet("crane", 21, 21, { ...soft, fog: false }), -34, 44, 21, -0.5, 0.7);
  crane.renderOrder = 1;
  put(sheet("park", 90, 31, soft), -54, 98, 31, -2, FROM_LEFT);
  put(sheet("park", 90, 31, soft), -46, 152, 31, -2, FROM_LEFT);
  put(sheet("crane", 24, 24, { ...soft, fog: false }), -18, 95.4, 24, -0.5, 1).renderOrder = 1;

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

  // ─── Where the houses were, there are cars. Then the songs of Handy, the little houses, and what is shining. ───
  put(sheet("parking", 18, 2.6, cut), -11, 97, 2.6, 0, FROM_LEFT);
  put(sheet("parking", 18, 2.6, cut), -17, 99, 2.6, 0, FROM_LEFT);
  put(sheet("billboard", 7, 8, cut), -13.6, 101.6, 8, 0, FROM_LEFT - 0.5);
  put(sheet("music-shop", 4.4, 2.5, cut), -WALL + 0.07, 111.9, 2.5, 0.55, FROM_LEFT);
  for (const [name, s] of [["shack-a", 141.4], ["shack-b", 148], ["shack-a", 154.8]] as const) {
    slab(-12.1, s, 1.7, 6, 3.4, 5.1, "#6f6670");
    put(sheet(name, 6, 5.4, cut), -9, s, 5.4, 0, FROM_LEFT);
  }
  put(sheet("limousine", 7.6, 1.8, cut), -4.4, 145, 1.8, -0.03, FROM_LEFT);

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
  sign("sign-hotel", -1, 119.2, 1.34, 4.9, 3.1);

  // The trunk of the drawing is not in its middle: it turns round the trunk
  const posts = POLES.map((s) => {
    const post = new THREE.Group();
    post.position.set(-5.44, 0, -s);
    scene.add(post);
    const wood = sheet("pole", 4.2, 11, soft, post);
    wood.position.set(0.9, 5.5, 0);
    outdoors.push({ material: wood.material, day: wood.material.color.clone() });
    return post;
  });
  const thread = new THREE.LineBasicMaterial({ color: "#5b4c57", transparent: true, opacity: 0.75 });
  materials.push(thread);
  outdoors.push({ material: thread, day: thread.color.clone() });
  for (const [dx, height] of [[-0.9, 10.42], [0.92, 10.42], [-0.9, 9.94], [0.92, 9.94]]) {
    const points = POLES.slice(1).flatMap((s, i) => Array.from({ length: 13 }, (_, k) => {
      const t = k / 12;
      return new THREE.Vector3(-5.44 + dx, height - Math.sin(Math.PI * t) * 0.7, -(POLES[i] + (s - POLES[i]) * t));
    }));
    const line = new THREE.BufferGeometry().setFromPoints(points);
    shapes.push(line);
    scene.add(new THREE.Line(line, thread));
  }

  // ─── The Saturday night ───
  const lights = new THREE.Group();
  scene.add(lights);
  /** Not darkened, and as visible as the night is deep */
  const shining = LIT.map(([name, side, from, to, high]) => {
    const one = sheet(name, to - from, high, { ...soft }, lights);
    put(one, side * (WALL - 0.03), (from + to) / 2, high, 0, side < 0 ? FROM_LEFT : FROM_RIGHT);
    return one.material;
  });
  // The light of the shops on the pavement
  const pool = document.createElement("canvas");
  pool.width = pool.height = 128;
  const ink = pool.getContext("2d")!;
  const spread = ink.createRadialGradient(64, 64, 4, 64, 64, 64);
  spread.addColorStop(0, "rgba(255,196,110,.75)");
  spread.addColorStop(1, "rgba(255,196,110,0)");
  ink.fillStyle = spread;
  ink.fillRect(0, 0, 128, 128);
  const lightOnGround = new THREE.CanvasTexture(pool);
  pictures.set("light", lightOnGround);
  for (const [, side, from, to] of LIT) {
    const one = make(new THREE.PlaneGeometry(to - from + 5, 9), { map: lightOnGround, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }, lights);
    flat(one, side * 5.6, (from + to) / 2, 0.02, Math.PI / 2);
    // Under the feet of everybody
    one.renderOrder = -0.6;
    shining.push(one.material);
  }
  const crowd = createCrowd(
    (name, wide, high, into) => sheet(name, wide, high, { ...soft }, into),
    (wide, into) => {
      const one = make(new THREE.PlaneGeometry(wide * 1.1, 0.9), { map: lightOnGround, color: "#140c1c", transparent: true, depthWrite: false }, into);
      one.rotation.x = -Math.PI / 2;
      one.renderOrder = -0.5;
      return one;
    },
  );
  scene.add(crowd.all);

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
    ["leg", 3.95, 46.42, 0.44, 0.93, 0.9], ["lamp", 3.6, 47.12, 0.62, 1.5, 0.6], ["laugh", 3.6, 50.62, 1.7, 1.79, 0.5], ["gifts", 2.9, 49.44, 0.52, 0.44, 0.5],
    ["ginny", 2.55, 50.72, 1.13, 1.4, 0.85], ["crate", 2.25, 47.9, 1, 0.826, 0.7],
  ];
  const furniture = new Map<string, THREE.Object3D>();
  things.forEach(([name, deep, s, wide, high, much], i) => {
    const one = put(sheet(name, wide, high, inside, room), WALL + deep, s, high, name === "gifts" ? 0.57 : 0.01, FROM_RIGHT);
    // He is between those who laugh and what they brought
    one.renderOrder = (name === "gifts" || i > 2 ? 14 : 10) + i;
    furniture.set(name, one);
    if (much) facing.push({ one, much });
  });
  const him = createHim((name, wide, high, into) => sheet(name, wide, high, { ...inside }, into), 13);
  room.add(put(him.bed, WALL + 3.15, 48.98, 1.91, 0.01, FROM_RIGHT));
  const ofHim = new Set<THREE.Object3D>(him.meshes);
  /** All of the room gets darker around him in his song, but not he, nor the lamp */
  const around: THREE.MeshBasicMaterial[] = [];
  room.traverse((one) => {
    if (one instanceof THREE.Mesh && !ofHim.has(one) && one !== furniture.get("lamp") && one !== ceiling) around.push(one.material);
  });
  const lowered = new THREE.Color("#7d6a78");
  // The doors turn on their left side, inwards
  const hinges = DOORS.map((at) => {
    const hinge = new THREE.Group();
    hinge.position.set(WALL + 0.02, 0, -(at.s + DOOR.wide / 2));
    scene.add(hinge);
    const leaf = sheet("door", DOOR.wide, DOOR.high, {}, hinge);
    leaf.position.set(0, DOOR.high / 2, DOOR.wide / 2);
    leaf.rotation.y = FROM_RIGHT;
    const lining = sheet("room-door", DOOR.wide, DOOR.high, indoors, hinge);
    lining.position.set(0.03, DOOR.high / 2, DOOR.wide / 2);
    lining.rotation.y = FROM_LEFT;
    return hinge;
  });

  // ─── What can be touched ───
  const boxes = BOXES.map(({ thing, from, to, indoors: hidden, visits, night }) => ({
    thing, hidden, visits, night, box: new THREE.Box3().setFromPoints([new THREE.Vector3(from[0], from[1], -from[2]), new THREE.Vector3(to[0], to[1], -to[2])]),
  }));
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector3();
  const shifted = new THREE.Box3();
  let [open, within, visit, dark, clock] = [0, false, 0, -1, 0];
  const white = new THREE.Color("#ffffff");
  const [haze, ofNight, tint] = [new THREE.Color(HAZE), { street: new THREE.Color(DARK.street), sky: new THREE.Color(DARK.sky), air: new THREE.Color(DARK.air) }, new THREE.Color()];
  /** The street by day, by night, or between the two */
  const darken = (night: number) => {
    if (night === dark) return;
    dark = night;
    for (const { material, day } of outdoors) material.color.copy(day).multiply(tint.copy(white).lerp(material === dome.material ? ofNight.sky : ofNight.street, night));
    air.color.copy(haze).lerp(ofNight.air, night);
    for (const material of shining) material.opacity = ramp(0.35, 1, night);
    lights.visible = night > 0;
  };

  let gone = false;
  const ready = Promise.all(waiting).then(() => {
    if (gone) return;
    for (const [name, map] of pictures) if (!LATER.has(name)) { map.needsUpdate = true; renderer.initTexture(map); }
  });
  // Two at a time, so that the walk doesn’t stumble
  const names = [...pending.keys()];
  const next = async () => {
    for (let name = names.shift(); name && !gone; name = names.shift()) {
      const map = pictures.get(name)!;
      try { await fetched(name, map); } catch { continue; }
      if (gone) return;
      map.needsUpdate = true;
      renderer.initTexture(map);
      pending.get(name)!.forEach((one) => one.layers.enable(0));
      onMore();
    }
  };
  /** What is not in sight is drawn once too, and covered at once by the next picture. If not, the walk would stop the first time that night falls or a door opens. */
  const warm = () => {
    if (gone) return;
    const before: [THREE.Object3D, boolean, boolean][] = [];
    scene.traverse((one) => {
      before.push([one, one.visible, one.frustumCulled]);
      one.visible = true;
      one.frustumCulled = false;
    });
    renderer.render(scene, camera);
    for (const [one, visible, culled] of before) Object.assign(one, { visible, frustumCulled: culled });
    renderer.render(scene, camera);
    onMore();
  };
  void ready.then(async () => {
    if (gone) return;
    await renderer.compileAsync(scene, camera);
    await Promise.all([next(), next()]);
    warm();
  }).catch(() => {});

  return {
    ready,
    alive: (view) => view.door > 0 || view.night > 0 || view.glimpse > 0 || crowd.busy,
    hands: (playing) => ({ neck: slide(clock) * (playing ? 1 : 0.5), strings: stroke(clock) * (playing ? 1 : 0.5) }),
    draw(view, bob, { second, playing, passed, jump }) {
      camera.position.set(view.x, view.y + bob, -view.s);
      camera.rotation.set(view.up, -view.turn, 0);
      // On a narrow window the picture grows upwards, so that what she looks at still fits across
      const half = Math.tan((view.field * Math.PI) / 360);
      camera.fov = Math.min(84, (Math.atan(Math.max(half, (half * SHAPE * 0.74) / camera.aspect)) * 360) / Math.PI);
      camera.updateProjectionMatrix();
      open = view.door;
      visit = view.visit;
      within = view.x > WALL - 0.6;
      const moved = DOORS[0].s - DOORS[visit].s;
      room.visible = open > 0;
      room.position.z = moved;
      hinges.forEach((hinge, i) => { hinge.rotation.y = i === visit ? open * 1.95 : 0; });
      const laugh = furniture.get("laugh")!;
      laugh.visible = visit === 2;
      furniture.get("gifts")!.visible = visit > 0;
      clock += passed;
      if (room.visible) {
        him.move({ time: clock, second, playing });
        // They shake when they laugh. Afterwards they only breathe, and so does Ginny.
        const fun = ramp(192.6, 193.4, second) * (1 - ramp(196.8, 198.6, second));
        laugh.position.y = 0.01 + 1.79 / 2 + Math.abs(Math.sin(clock * 8.4)) * 0.014 * fun;
        laugh.rotation.z = Math.sin(clock * 4.2) * 0.012 * fun + Math.sin(clock * 1.2) * 0.003;
        furniture.get("ginny")!.rotation.z = Math.sin(clock * 0.9) * 0.008;
      }
      tint.copy(white).lerp(lowered, view.hush);
      for (const material of around) if (material.map) material.color.copy(tint);
      darken(view.night);
      crowd.move(view.night, view.glimpse, second, passed, jump, camera);
      end.position.z = -Math.max(150, view.s + 88);
      for (const one of turning) one.rotation.y = Math.atan2(camera.position.x - one.position.x, camera.position.z - one.position.z);
      for (const one of posts) one.rotation.y = Math.atan2(camera.position.x - one.position.x, camera.position.z - one.position.z) * 0.5;
      for (const { one, much } of facing) one.rotation.y = FROM_RIGHT + Math.atan2(camera.position.z - one.position.z - moved, one.position.x - camera.position.x) * much;
      renderer.render(scene, camera);
    },
    pick(x, y) {
      ray.setFromCamera(new THREE.Vector2(x, y), camera);
      let nearest: { thing: ThingId; far: number } | null = null;
      for (const { thing, hidden, visits, night, box } of boxes) {
        // The things of the room are only there with the door open, and those of the street, from the street
        if (hidden ? open < 0.6 : within) continue;
        if ((visits && !visits.includes(visit)) || (night && dark < 0.6)) continue;
        shifted.copy(box);
        if (hidden) shifted.translate(room.position);
        if (!ray.ray.intersectBox(shifted, point)) continue;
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
