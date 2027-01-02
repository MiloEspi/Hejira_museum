import * as THREE from "three";
import { ramp } from "./path";

/**
 * The people of the Saturday night. Some cross the street, out of the bricks of one side and into those of the other; some dance, play or talk on the pavement.
 * Their poses are drawn by scripts/ilustracion/furry_c.py, six in each row.
 */
interface Kind {
  /** In metres. All of them are 2.44 high. */
  wide: number;
  poses: number;
  /** Seconds for all the poses or, for those who walk, metres: so their feet don’t slide */
  turn: number;
  /** Metres in a second */
  pace?: number;
}
const KINDS = {
  "night-strollers": { wide: 2.1, poses: 24, turn: 0.62, pace: 0.5 },
  "night-walker": { wide: 1.34, poses: 24, turn: 0.77, pace: 0.64 },
  "night-friends": { wide: 1.96, poses: 24, turn: 0.55, pace: 0.45 },
  // Two beats of the song
  "night-dancers": { wide: 3, poses: 24, turn: 1.132 },
  "night-band": { wide: 2.86, poses: 18, turn: 1.132 },
  "night-deals": { wide: 3, poses: 24, turn: 2.6 },
} satisfies Record<string, Kind>;
type KindName = keyof typeof KINDS;
/** How many poses there are in each row of a sheet */
const ROW = 6;
export const CROWD_SHEETS = Object.keys(KINDS) as KindName[];

/** Where they are, and how full the street has to be for them to come, from 0 to 1. Those who walk begin there if the street is already full. */
const PEOPLE: [kind: KindName, x: number, s: number, when: number, towards?: -1][] = [
  ["night-walker", -2.6, 124.8, 0.2], ["night-strollers", 2.4, 126.8, 0.3, -1], ["night-dancers", -3.5, 128.9, 0.42], ["night-band", 4.5, 128.4, 0.5],
  ["night-friends", -0.2, 131.2, 0.36], ["night-deals", -5.6, 125.9, 0.62], ["night-strollers", -2.2, 135.4, 0.56], ["night-dancers", 3.9, 134.6, 0.7, -1],
  ["night-walker", 1.6, 138, 0.46, -1], ["night-friends", -4.2, 141, 0.66, -1], ["night-band", -5.4, 145, 0.74, -1], ["night-deals", 5.2, 143, 0.8, -1], ["night-walker", 0.4, 148, 0.86],
];
/** The bricks */
const WALL = 7.95;

const GATHER = /* glsl */`
#include <map_fragment>
{
  // They are made of grains, like the drawing: first the colour of the bricks, and then their own
  vec2 dot_ = floor(vMapUv * uGrain);
  float grain = fract(sin(dot(dot_, vec2(12.9898, 78.233))) * 43758.5453);
  float cloud = 0.5 + 0.5 * sin(vMapUv.x * 61.0 + sin(vMapUv.y * 37.0) * 2.0) * sin(vMapUv.y * 53.0 + 1.3);
  float here = mix(grain, cloud, 0.5);
  diffuseColor.a *= smoothstep(0.0, 0.5, uOut * 1.5 - here) * smoothstep(0.0, 0.3, uOut);
  diffuseColor.rgb = mix(diffuseColor.rgb * 0.35 + vec3(0.3, 0.17, 0.17), diffuseColor.rgb, smoothstep(0.1, 0.85, uOut));
}`;

type Make = (name: string, wide: number, high: number, into: THREE.Object3D) => THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;

export function createCrowd(make: Make, shadow: (wide: number, into: THREE.Object3D) => THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>) {
  const all = new THREE.Group();
  const person = (name: KindName) => {
    const kind: Kind = KINDS[name];
    const mesh = make(name, kind.wide, 2.44, all);
    const under = shadow(kind.wide, all);
    const out = { value: 0 };
    const rows = Math.ceil(kind.poses / ROW);
    const grain = { value: new THREE.Vector2(kind.wide * ROW * 62, 2.44 * rows * 62) };
    mesh.material.color.set("#e2d6e4");
    mesh.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uOut: out, uGrain: grain });
      shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uOut;\nuniform vec2 uGrain;").replace("#include <map_fragment>", GATHER);
    };
    mesh.material.customProgramCacheKey = () => "gather";
    const corners = mesh.geometry.attributes.uv as THREE.BufferAttribute;
    let shown = -1;
    return {
      kind,
      /** At that point of its turn, as visible as that, and looking at the camera */
      place(x: number, s: number, turn: number, much: number, flip: number, camera: THREE.Camera) {
        mesh.visible = under.visible = much > 0.01;
        if (!mesh.visible) return;
        const pose = ((Math.floor(turn * kind.poses) % kind.poses) + kind.poses) % kind.poses;
        if (pose !== shown) {
          shown = pose;
          const [left, top] = [(pose % ROW) / ROW, 1 - Math.floor(pose / ROW) / rows];
          [[left, top], [left + 1 / ROW, top], [left, top - 1 / rows], [left + 1 / ROW, top - 1 / rows]].forEach(([u, v], i) => corners.setXY(i, u, v));
          corners.needsUpdate = true;
        }
        out.value = much;
        under.material.opacity = much * 0.6;
        // The ground of the drawing is a little over its lower edge
        mesh.position.set(x, 2.44 / 2 - 0.1, -s);
        under.position.set(x, 0.03, -s + 0.05);
        mesh.scale.x = flip;
        mesh.rotation.y = Math.atan2(camera.position.x - x, camera.position.z + s);
      },
      hide() { mesh.visible = under.visible = false; },
    };
  };

  const people = PEOPLE.map(([name, x, s, when, towards = 1], i) => ({ ...person(name), home: x, x, s, when, towards: towards as number, level: 0, gone: i * 0.37 }));
  const pair = person("night-strollers");
  let before = 0;

  return {
    all,
    /** `night` is how full the street is. `jump`: she wasn’t here a moment ago, so they are already where they have to be. */
    move(night: number, glimpse: number, second: number, passed: number, jump: boolean, camera: THREE.Camera) {
      // The two who are seen for a moment by day, at the door of the old Daisy
      if (glimpse > 0) {
        const x = -7.9 + (second - 166) * 0.34;
        pair.place(x, 84.6, x / KINDS["night-strollers"].turn, glimpse * 0.9, 1, camera);
      } else pair.hide();
      if (night <= 0 && before <= 0) { for (const one of people) one.hide(); return; }
      before = 0;
      for (const one of people) {
        const wanted = night >= one.when;
        const pace = one.kind.pace ?? 0;
        if (jump) { one.level = wanted ? 1 : 0; one.x = one.home; }
        if (one.level === 0 && wanted && pace && !jump) one.x = -one.towards * WALL;
        // It takes them a moment to come, and to go: it doesn’t depend on how fast the line is moved
        one.level = Math.min(1, Math.max(0, one.level + (wanted ? passed / 1.3 : -passed / 0.9)));
        if (one.level > 0 || wanted) {
          one.gone += pace ? (pace * passed) / one.kind.turn : passed / one.kind.turn;
          one.x += one.towards * pace * passed;
          if (pace && one.x * one.towards > WALL) { one.towards *= -1; one.x = -one.towards * WALL; }
        }
        before = Math.max(before, one.level);
        // Into the bricks, and into the air when she goes through them
        const wall = pace ? ramp(WALL, WALL - 1.1, Math.abs(one.x)) : 1;
        const near = ramp(1.7, 3.6, Math.hypot(camera.position.x - one.x, camera.position.z + one.s)) * (camera.position.z < -one.s ? 0 : 1);
        one.place(one.x, one.s, one.gone, one.level * wall * near, one.towards, camera);
      }
    },
    /** Somebody is still there */
    get busy() { return before > 0; },
  };
}
