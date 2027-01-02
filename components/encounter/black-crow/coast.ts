import * as THREE from "three";
import { Pile } from "./paper";
import { LIGHT, TOPS, fitting, upwards, type Cut, type Flat, type Frame, type Kit, type Part } from "./kit";
import { DROPPED, HER, HOME, PERCHES, SHINY, TAKEN, WATER, YARDS, carAt, feetAt, ferryAt, hourAt, planeAt, ramp, stays, taxiAt, trainAt, viewAt } from "./path";
import scene from "./scene.json";
import { GROUND_FRAGMENT, GROUND_VERTEX, ROAD_FRAGMENT, ROAD_VERTEX } from "./shaders";

/** The painted ground: x, y, width and height. The three sheets go from far to near. */
const WHOLE = [-240, -120, 480, 1536];
const [SHADE_X, SHADE_Y] = LIGHT;
const SPOTS = Object.entries(YARDS) as [keyof typeof YARDS, readonly [number, number]][];
/** Where no house can stand: there is a yard, or the house with the light */
const taken = (x: number, y: number) => SPOTS.some(([, [a, b]]) => Math.abs(x - a) < 13.4 && Math.abs(y - b) < 15) || Math.hypot(x - HOME.x, y - HOME.y) < 10.5;

/** From the coast to the city, and its night. Everything lies flat, at different heights, and is seen from above. */
export function createCoast(kit: Kit, ground: THREE.Texture[], coast: THREE.Texture): Part {
  const { shared, camera, shader, paper, latePaper, lamps, put, faded, seen, eye, ahead, right, up } = kit;
  const stage = new THREE.Scene();
  const sea = new THREE.Color("#58858f");
  stage.background = sea.clone();
  const { add, still: place } = kit.on(stage);
  const plain = paper();
  const still = (list: Flat[], order: number, material: THREE.Material = plain) => place(list, order, material);

  /* ───────── The ground ───────── */
  for (let n = 0; n < 3; n++) {
    const y = WHOLE[1] + 512 * (2 - n);
    const shape = new THREE.BufferGeometry();
    const [l, r, b, t] = [WHOLE[0], WHOLE[0] + WHOLE[2], y, y + 512];
    shape.setAttribute("position", new THREE.BufferAttribute(new Float32Array([l, t, 0, r, t, 0, r, b, 0, l, b, 0]), 3));
    shape.setIndex([0, 1, 2, 0, 2, 3]);
    add(shape, shader(GROUND_VERTEX, GROUND_FRAGMENT, {
      uMap: { value: ground[n] }, uCoast: { value: coast },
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

  for (const [name, x, y, size, turn] of [...scene.things, ["house0", HOME.x, HOME.y, 9, 0]] as [Cut, number, number, number, number][]) {
    if (name.startsWith("house") && x !== HOME.x && taken(x, y)) continue;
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
    if (taken(x, y) || PERCHES.some((one) => one.x === x && one.y === y)) continue;
    const cut = kind === 3 ? "alder" : FIRS[kind];
    const [tall, when, turn] = [size * (kind === 3 ? 0.8 : 1.7), i, kind === 3 ? i : ((i * 0.37) % 0.9) - 0.45];
    low.push({ cut, x: x + tall * SHADE_X * 0.42, y: y + tall * SHADE_Y * 0.42, z: 0.1, wide: size * 1.05, turn, solid: 0.4, light: 0 });
    if (kind === 3) high.push({ cut, x, y, z: tall * 0.45, wide: size, turn, light: 0.72 }, { cut, x, y, z: tall * 0.85, wide: size * 0.72, turn: turn + 1, sway: 0.08, when });
    else high.push({ cut, x, y, z: tall * 0.2, wide: size, turn, light: 0.7 }, { cut, x, y, z: tall * 0.5, wide: size * 0.7, turn: turn + 0.5, light: 0.9, sway: 0.05, when }, { cut, x, y, z: tall * 0.85, wide: size * 0.4, turn: turn + 1.1, light: 1.08, sway: 0.12, when });
  }
  still(low.sort(upwards), 2);
  // What stands up leaves a mark, and the shadow of the crow climbs on it
  const marked = () => ({ stencilWrite: true, stencilRef: TOPS, stencilZPass: THREE.ReplaceStencilOp });
  still(high.sort(upwards), 8, paper({}, marked()));
  // The two trees where he stops. They bend when he comes, and when he goes.
  const swaying = new Pile(6, true);
  add(swaying.done(), paper({}, marked()), 8.1);
  const own = faded();
  still([{ cut: "her_shadow", x: HER.x + 2.4, y: HER.y - 1.9, z: 1, wide: 2.2, turn: -2.24, solid: 0.55 }], 2.1, own.material);

  /* ───────── What moves ───────── */
  const foam = faded();
  const wake = still([{ cut: "wake", x: 0, y: -39, wide: 24, long: 82 }], 3, foam.material);
  const ferry = still([
    { cut: "ferry_hull", x: 1.6, y: -1.6, wide: 17, solid: 0.5, light: 0 }, { cut: "ferry_hull", x: 0, y: 0, z: 2, wide: 17 },
    { cut: "ferry_house", x: 0.8, y: -0.8, z: 2.1, wide: 17, solid: 0.45, light: 0 }, { cut: "ferry_house", x: 0, y: 0, z: 4, wide: 17, light: 0.6 }, { cut: "ferry_house", x: 0, y: 0, z: 6, wide: 17 },
    { cut: "ferry_top", x: 0.7, y: -0.7, z: 6.1, wide: 11.6, solid: 0.42, light: 0 }, { cut: "ferry_top", x: 0, y: 0, z: 7.6, wide: 11.6, light: 0.66 }, { cut: "ferry_top", x: 0, y: 0, z: 9, wide: 11.6 },
    { cut: "ferry_funnel", x: 1.4, y: -1.2, z: 9.1, wide: 4.6, solid: 0.45, light: 0 }, ...[10, 11, 12, 13].map((z) => ({ cut: "ferry_funnel" as const, x: 0, y: 0, z, wide: 4.6, light: z < 13 ? 0.55 : 1 })),
  ], 4);
  const smoke = new Pile(9, true);
  add(smoke.done(), paper(), 9);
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
  add(gulls.done(), plain, 10);
  // The bright thing. From high up only its star can be seen.
  const foil = still([{ cut: "foil", x: 0, y: 0, wide: 1.15 }], 12.2);
  // One of his feathers, that comes off: he is ragged
  const plume = new Pile(1, true);
  const loose = add(plume.done(), paper({ uAir: { value: 0 } }), 11.5);
  // What is left on the water of what he dropped
  const ring = faded();
  const splash = still([{ cut: "foam", x: 0, y: 0, wide: 1, long: 0.8 }, { cut: "foam", x: 0, y: 0, wide: 0.8, long: 1, turn: 1.57 }], 3.1, ring.material);
  const star = faded();
  const glint = still([{ cut: "glint", x: 0, y: 0, wide: 1 }], 12.3, star.material);
  // Clouds between him and the ground
  const heaps: Flat[] = [];
  for (let i = 0; i < 46; i++) {
    const late = i % 2 === 0;
    const side = i % 4 < 2 ? 1 : -1;
    const [x, y] = [side * spread(26, 150), late ? spread(1100, 1230) : spread(372, 600)];
    if (y > 1120 && x < 14 && x > -84) continue;
    heaps.push({ cut: i % 3 ? "cloud0" : "cloud1", x, y, z: spread(48, 88), wide: spread(44, 88), turn: spread(-0.4, 0.4), solid: 0.9, sway: 1.2, when: i });
  }
  still(heaps.sort(upwards), 11, paper({ uNear: { value: 60 } }));


  /* ───────── The night ───────── */
  // They keep their colors, because they have light of their own
  const yards = latePaper({ uHour: { value: 0.5 } });
  const floors: Flat[] = [];
  const shine: Flat[] = [];
  const bulb = (x: number, y: number, z: number, wide: number, cut: Cut = "glow", solid = 0.8, when = 0) => shine.push({ cut, x, y, z, wide, solid, when });
  for (const [name, [x, y]] of SPOTS) floors.push({ cut: `yard_${name}`, x, y, z: 0.1, wide: 18 });
  const [song, man, prize, drug] = SPOTS.map(([, at]) => at);
  const lying = (cut: Cut, x: number, y: number, wide: number, turn: number, z = 0.7) => floors.push({ cut, x: x + 0.3, y: y - 0.3, z: 0.15, wide, turn, solid: 0.45, light: 0 }, { cut, x, y, z, wide, turn });
  lying("guitar", song[0] - 0.4, song[1], 4.1, -0.2);
  lying("record", song[0] + 4.3, song[1] - 2.6, 2.7, 0.3);
  lying("man", man[0] - 1.3, man[1] - 0.4, 5.7, 0.06, 0.4);
  lying("prize", prize[0] + 5.2, prize[1] + 0.6, 3.7, 0.14);
  lying("table", drug[0], drug[1], 7.6, 0, 1.6);
  for (const [from, to, sag] of [[6.3, 7.4, -2.2], [-5.8, -4.6, -1.6]]) for (let i = 0; i <= 9; i++) { const u = i / 9; bulb(song[0] - 8.4 + u * 16.8, song[1] + from + (to - from) * u + sag * 4 * u * (1 - u), 3.2, 2.5); bulb(song[0] - 8.4 + u * 16.8, song[1] + from + (to - from) * u + sag * 4 * u * (1 - u), 3.2, 0.8, "glow", 1.6); }
  bulb(prize[0] - 3, prize[1], 0.3, 19, "glow_blue", 0.6);
  bulb(drug[0] + 4, drug[1] + 4.6, 2, 9, "glow_red", 0.7);
  bulb(drug[0], drug[1], 2, 15, "glow", 0.42);
  bulb(man[0], man[1] + 2, 1, 18, "glow", 0.34);
  bulb(HOME.x, HOME.y, 3.6, 16, "glow", 0.8);
  // The windows light the grass, and there is a lamp at each corner. They come on one by one.
  for (const [name, x, y, size, turn] of scene.things as [string, number, number, number, number][]) {
    if (y < 860 || taken(x, y)) continue;
    const house = name.startsWith("house");
    if (!house && !name.startsWith("flat")) continue;
    const when = 0.02 + random() * 0.96;
    if (random() < (house ? 0.62 : 0.8)) { const side = random() < 0.5 ? 1 : -1; shine.push({ cut: "spill", x: x + side * size * 0.66, y: y + spread(-1, 1), z: 0.2, wide: size * 0.5, turn: turn + (side * Math.PI) / 2, solid: spread(0.5, 1), when }); }
    if (!house) bulb(x + spread(-4, 4), y + spread(-5, 5), 12, spread(5, 9), random() < 0.25 ? "glow_red" : "glow", 0.8, when);
  }
  for (let row = 0; row < 20; row++) for (let x = -226 + (row % 2) * 9; x < 230; x += 23) { const y = 931.4 + row * 24.6; const when = 0.02 + random() * 0.9; bulb(x, y + 2, 3, 15, "glow", 0.62, when); bulb(x, y + 2, 4, 2.6, "glow", 1.4, when); }
  const level = { value: 0 };
  const strong = { value: 1 };
  const lamp = lamps({ uLit: level, uSolid: strong });
  // What falls on the grass covers it, so that it stays warm and not white
  const spilled = latePaper({ uLit: level, uSolid: strong, uHour: { value: 0 }, uAir: { value: 0 } });
  const night = [
    still(floors, 2.2, yards),
    still(shine.filter(({ z = 0 }) => z < 1).sort(upwards), 2.6, spilled),
    still(shine.filter(({ z = 0 }) => z >= 1).sort(upwards), 8.4, lamp),
    still([{ cut: "skylight", x: HOME.x - 2, y: HOME.y, z: 3.5, wide: 2.7 }], 8.5, latePaper({ uHour: { value: 0 }, uAir: { value: 0 } })),
  ];
  // Somebody is still driving home
  const beams: Flat[] = [];
  for (let i = 0; i < 16; i++) beams.push({ cut: "beam", x: 0, y: 0, wide: 1 });
  const driving = new Pile(beams.length, true);
  night.push(add(driving.done(), lamps({ uSolid: strong }), 2.7));
  const stars = new Pile(4, true);
  const lights = add(stars.done(), paper({ uHour: { value: 0 }, uAir: { value: 0 } }), 9);

  const { body, solid, pose, fall, before } = kit.bird(stage, 12, 7.5, 8.2);
  const [point, basis, tilt, beak] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Vector3()];

  /** “In search of love and music”: the light of each one grows when she names it */
  const sung = (name: string, t: number) => { const from = { man: 91.9, song: 92.8 }[name]; return from ? ramp(from, from + 0.3, t) * ramp(from + 1, from + 0.3, t) : 0; };
  /** When he has gone down to one, it stops shining */
  const left = { song: 104.3, man: 107.1, prize: 109.8, drug: 113 };

  return {
    stage,
    before,
    draw({ second, lean, time, idle, aspect, calm }: Frame) {
      const view = viewAt(second, calm, idle);
      // On a narrow picture it goes a little higher, so that things fit across
      // In a very wide picture he can’t go so high: at the sides, the painted ground ends
      const tall = view.tall * Math.max(1, 1.24 / aspect) * (1 + (Math.min(1, 1.85 / aspect) - 1) * ramp(60, 130, view.tall));
      const roll = view.heading * (calm && second > 97 ? 0.18 : 0.35) + lean * 0.13;
      shared.uTall.value = tall;
      shared.uTime.value = time;
      const { blue, dark, lit, warm } = hourAt(second);
      shared.uNight.value = dark;
      shared.uTint.value.set(1, 1, 1).lerp(point.set(0.66, 0.79, 1.02), blue).lerp(point.set(0.4, 0.5, 0.74), dark);
      (stage.background as THREE.Color).setRGB(sea.r * shared.uTint.value.x, sea.g * shared.uTint.value.y, sea.b * shared.uTint.value.z);
      for (const one of night) one.visible = second > 74;
      level.value = lit;
      strong.value = warm;
      const away = kit.look(view.x + lean * tall * 0.1, view.y, 0, view.heading * 0.25 + lean * 0.05, view.steep, roll, tall, aspect);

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

      if (second > 74) {
        driving.empty();
        for (let i = 0; i < beams.length; i++) {
          const way = i % 2 ? 1 : -1;
          const x = ((((time * (5 + (i % 3)) * way + i * 61) % 440) + 440) % 440) - 220;
          driving.flat({ cut: "beam", x, y: 931.4 + (4 + i) * 24.6 - way * 1.1, z: 0.3, wide: 4, long: 10, turn: (-way * Math.PI) / 2, solid: ramp(0.1, 0.3, lit) * 0.9 });
        }
        driving.done();
      }
      // From high up, the four bright things are four stars
      lights.visible = second > 86 && second < 116;
      if (lights.visible) {
        stars.empty();
        SPOTS.forEach(([name, [x, y]], i) => {
          const wide = Math.max(2.2, tall * 0.105) * (0.93 + 0.07 * Math.sin(time * 2 + i * 1.7));
          const [dx, dy] = { song: [-0.4, 3.4], man: [1, 1.7], prize: [4.9, 2.2], drug: [0.4, 1.2] }[name];
          stars.flat({ cut: "glint", x: x + dx * ramp(60, 20, tall), y: y + dy * ramp(60, 20, tall), z: 2, wide: wide * (1 + 0.9 * sung(name, second)), turn: Math.sin(time * 0.6 + i) * 0.1, solid: ramp(88 + i * 1.2, 90 + i * 1.2, second) * ramp(left[name], left[name] - 0.5, second) * (0.45 + 0.55 * ramp(14, 50, tall)) });
        });
        stars.done();
      }

      // He goes ahead of the eye, always at the same distance from it, and what changes is the world
      const { across, up: over, size: big, fold, beat, depth, nose, high: rise, side } = view.crow;
      const near = away * 0.24;
      const half = near * kit.half;
      const wings = big * 2 * half * fitting(aspect);
      let [px, py] = [across * Math.min(1, aspect * 0.7) * half + lean * half * 0.22, over * half];
      // When he is on something, he goes where it goes
      const feet = feetAt(second);
      const spanned = big * tall * fitting(aspect);
      if (feet.weight > 0) {
        const reach = feet.beak ? spanned * 0.265 : 0;
        point.set(feet.x + Math.sin(feet.turn) * reach, feet.y - Math.cos(feet.turn) * reach, feet.z + feet.hop * 0.9).applyMatrix4(camera.matrixWorldInverse);
        const deep = near / -point.z;
        px += (point.x * deep - px) * feet.weight;
        py += (point.y * deep - py) * feet.weight;
      }
      point.copy(eye).addScaledVector(ahead, near).addScaledVector(right, px).addScaledVector(up, py);
      const at = point.clone();
      const standing = ramp(0.8, 1.2, fold);
      // On his feet he looks to one side and to the other, as they do: quickly, and then he waits
      const now = second * 0.9 + idle * 0.55;
      const glance = (Math.sin(Math.floor(now) * 12.9) * (1 - ramp(0, 0.16, now % 1)) + Math.sin(Math.floor(now + 1) * 12.9) * ramp(0, 0.16, now % 1)) * 0.5;
      const seeks = 0.55 * (ramp(66.4, 67.2, second) * ramp(69, 68.4, second) * Math.sin(second * 4.2) + ramp(69.8, 70.6, second) * ramp(72.4, 71.8, second) * Math.sin(second * 4.2));
      const look = lean * 0.35 + side * 0.25 * (1 - standing) + seeks + standing * glance * (second > 28.6 && second < 31 ? 0.15 : 1) + ramp(33, 34.4, second) * ramp(36.8, 35.9, second) * 0.7;
      // He picks it up at the second try
      const peck = Math.max(0, 1 - Math.abs(second - 28.95) / 0.16) + Math.max(0, 1 - Math.abs(second - TAKEN) / 0.16);
      pose({ fold, beat, depth, brake: ramp(0.15, 0.45, nose) * (1 - standing), look, steer: side * 0.6 + view.heading * 0.3 });
      const bank = (view.heading * 0.5 + lean * 0.5 + side * 0.42) * (1 - standing);
      const way = (-view.heading * 0.45 - lean * 0.18 - side * 0.26) * (1 - feet.weight) + feet.turn * feet.weight;
      basis.makeRotationZ(way).multiply(tilt.makeRotationX(nose * (1 - standing) - peck * 0.34)).multiply(tilt.makeRotationY(bank));
      body.matrix.copy(basis).scale(point.setScalar(wings)).setPosition(at);
      body.matrixWorldNeedsUpdate = true;

      // His shadow is far away and soft when he is high, and comes to meet him when he goes down
      const ground = feet.z * feet.weight;
      const reach = at.clone().sub(eye).normalize();
      const down = (ground - eye.z) / reach.z;
      const hers = stays(second);
      const lifted = feet.hop * 0.9 * feet.weight;
      const shade = { x: eye.x + reach.x * down + tall * (0.008 + 0.3 * rise ** 0.6) + lifted * SHADE_X, y: eye.y + reach.y * down - tall * (0.008 + 0.22 * rise ** 0.6) + lifted * SHADE_Y - ground * 0.02 };
      fall({
        x: shade.x + (HER.x + 1.5 - shade.x) * hers, y: shade.y + (HER.y - 1.3 - shade.y) * hers,
        wide: spanned * (1 - 0.36 * rise) * (1 - hers) + 6.4 * hers, turn: way * (1 - hers) - 2.24 * hers,
        soft: 0.008 + 0.042 * rise * (1 - hers), solid: (0.58 - 0.1 * rise) * (1 - 0.45 * dark), z: ground, top: Math.max(5, ground),
      });
      own.solid.value = 1 - hers;

      // The bright thing: on the beach, in his beak, and then in the water
      beak.set(Math.sin(look) * 0.175, 0.095 + Math.cos(look) * 0.175, 0.03).applyMatrix4(body.matrix);
      const has = second > TAKEN && second < DROPPED;
      const falls = ramp(DROPPED, DROPPED + 0.9, second);
      const spark = ramp(17.5, 21.5, second) * (1 - 0.5 * ramp(33, 35, second)) * (1 - falls);
      const shines = { x: SHINY.x, y: SHINY.y, z: 0.5, turn: 0 };
      let size = 1;
      if (second > TAKEN) {
        size = wings / spanned;
        shines.turn = way - 0.4;
        if (has) { shines.x = beak.x; shines.y = beak.y; shines.z = beak.z; }
        else { shines.x = beak.x + (WATER.x - beak.x) * falls; shines.y = beak.y + (WATER.y - beak.y) * falls; shines.z = beak.z * (1 - falls) + 0.3 * falls; size += (0.8 - size) * falls; }
      }
      foil.visible = glint.visible = second > 15 && second < DROPPED + 1;
      put(foil, shines, size);
      put(glint, { ...shines, turn: Math.sin(time * 0.7) * 0.1 }, size * Math.max(2.3, tall * 0.13) * (0.93 + 0.07 * Math.sin(time * 2.3)) * (has ? 0.8 : 1));
      star.solid.value = spark;
      const since = second - DROPPED - 0.85;
      splash.visible = since > 0 && since < 2.4;
      put(splash, { ...WATER, z: 0.1, turn: 0.3 }, 0.6 + since * 1.5);
      ring.solid.value = ramp(2.4, 0.6, since);

      // He loses a feather, and it goes down from side to side
      const fallen = (second - 11.5) / 2.7;
      loose.visible = fallen > 0 && fallen < 1;
      if (loose.visible) {
        plume.empty();
        const rock = Math.sin(fallen * 15) * (1 - fallen * 0.4);
        const high = eye.z * 0.72 * (1 - fallen) ** 1.3;
        const from = viewAt(11.5).crow.across;
        plume.flat({ cut: "feather1", x: view.x + tall * (0.5 * from * (1 - fallen) + 0.24 + rock * 0.05) * (1 - high / eye.z), y: view.y - tall * (0.12 + 0.34 * fallen) * (1 - (high / eye.z) * 0.9), z: high, wide: tall * 0.036 * (1 - high / eye.z * 0.6), turn: 0.7 + rock * 0.7 + fallen * 1.5, solid: ramp(1, 0.9, fallen) * ramp(0, 0.05, fallen) });
        plume.done();
      }

      // The branches where he stops go down with him, and up again
      swaying.empty();
      for (const [i, tree] of PERCHES.entries()) {
        const spring = (from: number, strong: number) => (second > from ? Math.exp(-(second - from) * 2.6) * Math.sin((second - from) * 12) * strong : 0);
        const shake = spring(tree.lands, 0.5) + spring(tree.leaves, -0.8);
        const cut = (["fir1", "fir0"] as const)[i];
        for (const [high, wide, turn, light] of [[0.2, 1, 0.2, 0.7], [0.5, 0.7, 0.7, 0.9], [0.85, 0.4, 1.3, 1.08]])
          swaying.flat({ cut, x: tree.x + shake * high, y: tree.y - shake * high * 1.3, z: tree.size * 1.7 * high, wide: tree.size * wide * (1 + Math.abs(shake) * 0.05), turn: turn + shake * 0.08, light });
      }
      swaying.done();
      solid.value = 1;

      return {
        crow: [50 + (px / (half * aspect)) * 50, 50 - (py / half) * 50, (big * fitting(aspect) * 62) / aspect],
        shiny: second > 19 && second < 34 ? seen(SHINY.x, SHINY.y, 0, Math.max(3.4, tall * 0.12)) : null,
        her: second > 31.5 && second < 41 ? seen(HER.x, HER.y, 1, 6) : null,
        ferry: second > 47 && second < 55 ? seen(boat.x, boat.y, 5, 18) : null,
        car: second > 53 && second < 57 ? seen(carAt(second).x, carAt(second).y, 1, 9) : null,
        plane: second > 54 && second < 60 ? seen(flight.x, flight.y, flight.z, 20) : null,
        taxi: second > 57 && second < 63 ? seen(taxiAt(second).x, taxiAt(second).y, 1, 9) : null,
        train: second > 60 && second < 74 ? seen(15, trainAt(second).y - 15, 2, 14) : null,
        song: second > 90 && second < 105 ? seen(song[0], song[1], 0, Math.max(8, tall * 0.1)) : null,
        man: second > 90 && second < 108 ? seen(man[0], man[1], 0, Math.max(9, tall * 0.1)) : null,
        prize: second > 90 && second < 110.5 ? seen(prize[0] + 5, prize[1], 0, Math.max(6, tall * 0.1)) : null,
        drug: second > 90 && second < 114 ? seen(drug[0], drug[1], 0, Math.max(7.6, tall * 0.1)) : null,
      };
    },
  };
}
