import * as THREE from "three";
import { crowPieces, type Pose } from "./crow";
import { Pile, type Cut, type Flat } from "./paper";
import { CUT_FRAGMENT, CUT_VERTEX } from "./shaders";

/** What can be touched in the drawing */
export type Thing = "crow" | "shiny" | "her" | "ferry" | "car" | "plane" | "taxi" | "train" | "song" | "man" | "prize" | "drug" | "mirror" | "window" | "skater";
/** Where it is in the picture, in percent, and how big. What is not here is out of sight. */
export type Spots = Partial<Record<Thing, [number, number, number] | null>>;
/** What a scene has to know to be drawn: the second of the song, where the visitor pulls (-1 to 1), a clock that moves water and trees, and how wide the picture is for its height */
export interface Frame { second: number; lean: number; time: number; aspect: number; calm: boolean }
export interface Part { stage: THREE.Scene; draw(frame: Frame): Spots }

export const FIELD = (38 * Math.PI) / 180;
const HALF = Math.tan(FIELD / 2);
export const upwards = (a: Flat, b: Flat) => (a.z ?? 0) - (b.z ?? 0);
/** How much of the picture the wings take, whatever its shape is */
export const fitting = (aspect: number) => Math.min(1.12, 0.36 + aspect * 0.42);
type Values = Record<string, THREE.IUniform>;

/** What all the scenes share: the paper, the grain, the camera and the scissors */
export function createKit(grain: THREE.Texture, early: THREE.Texture[], late: THREE.Texture[]) {
  const shared = { uGrain: { value: grain }, uDot: { value: 1 }, uTall: { value: 50 }, uTime: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uNight: { value: 0 } };
  const camera = new THREE.PerspectiveCamera((FIELD * 180) / Math.PI, 1, 0.1, 2000);
  camera.matrixAutoUpdate = false;
  const materials = new Set<THREE.Material>();
  const shapes = new Set<THREE.BufferGeometry>();

  const shader = (vertexShader: string, fragmentShader: string, uniforms: Values, more: THREE.ShaderMaterialParameters = {}) =>
    new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: { ...shared, ...uniforms }, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...more });
  // Everything is painted from the ground up, one thing over another, as paper is
  const sheets = (list: THREE.Texture[]) => (uniforms: Values = {}, more: THREE.ShaderMaterialParameters = {}) => shader(CUT_VERTEX, CUT_FRAGMENT, {
    uCuts: { value: [0, 1, 2, 3].map((n) => list[n] ?? list[0]) }, uSolid: { value: 1 }, uAir: { value: 1 }, uFlat: { value: 0 }, uNear: { value: 0 }, uHour: { value: 1 }, uLit: { value: -1 }, ...uniforms,
  }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, ...more });
  const paper = sheets(early);
  const latePaper = sheets(late);
  /** A light adds itself to what is below, and no hour makes it darker */
  const lamps = (uniforms: Values = {}) => latePaper({ uHour: { value: 0 }, uAir: { value: 0 }, ...uniforms }, { blendDst: THREE.OneFactor });

  const on = (stage: THREE.Scene) => {
    const add = (shape: THREE.BufferGeometry, material: THREE.Material, order: number) => {
      const one = new THREE.Mesh(shape, material);
      one.frustumCulled = false;
      one.renderOrder = order;
      one.matrixAutoUpdate = false;
      stage.add(one);
      materials.add(material);
      shapes.add(shape);
      return one;
    };
    const still = (list: Flat[], order: number, material: THREE.Material) => {
      const pile = new Pile(list.length);
      list.forEach((one) => pile.flat(one));
      return add(pile.done(), material, order);
    };
    const standing = (list: Flat[], order: number, material: THREE.Material) => {
      const pile = new Pile(list.length);
      list.forEach((one) => pile.stand(one));
      return add(pile.done(), material, order);
    };
    return { add, still, standing };
  };

  const [ahead, right, up, eye, point] = [0, 1, 2, 3, 4].map(() => new THREE.Vector3());
  /** Puts the eye: where it looks, which way, how far down (in radians), leaning to one side, and how much fits in the height of the picture there */
  const look = (x: number, y: number, z: number, heading: number, down: number, roll: number, tall: number, aspect: number) => {
    const away = tall / (2 * HALF);
    const [c, s, cy, sy, cr, sr] = [Math.cos(down), Math.sin(down), Math.cos(heading), Math.sin(heading), Math.cos(roll), Math.sin(roll)];
    ahead.set(sy * c, cy * c, -s);
    const level = new THREE.Vector3(cy, -sy, 0);
    const top = new THREE.Vector3().crossVectors(level, ahead);
    right.copy(level).multiplyScalar(cr).addScaledVector(top, -sr);
    up.copy(top).multiplyScalar(cr).addScaledVector(level, sr);
    eye.set(x, y, z).addScaledVector(ahead, -away);
    camera.matrix.makeBasis(right, up, ahead.clone().negate()).setPosition(eye);
    camera.aspect = aspect;
    camera.near = away * 0.04;
    camera.far = Math.max(away * 8, 60);
    camera.updateProjectionMatrix();
    camera.matrixWorldNeedsUpdate = true;
    camera.updateMatrixWorld(true);
    return away;
  };
  const seen = (x: number, y: number, z: number, wide: number): [number, number, number] | null => {
    point.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
    const away = -point.z;
    point.applyMatrix4(camera.projectionMatrix);
    if (away < 0.5 || Math.abs(point.x) > 1.02 || Math.abs(point.y) > 1.02) return null;
    return [50 + point.x * 50, 50 - point.y * 50, (wide / (2 * away * HALF)) * (100 / camera.aspect)];
  };
  const turned = new THREE.Matrix4();
  const put = (one: THREE.Object3D, { x, y, z, turn }: { x: number; y: number; z: number; turn: number }, size = 1) => {
    one.matrix.makeRotationZ(turn).setPosition(x, y, z).multiply(turned.makeScale(size, size, size));
    one.matrixWorldNeedsUpdate = true;
  };
  const faded = (material = paper, value = 1) => { const solid = { value }; return { solid, material: material({ uSolid: solid }) }; };

  /** The crow of a scene, and its shadow if it has where to fall */
  const bird = (stage: THREE.Scene, order: number, shadeOrder?: number) => {
    const { add } = on(stage);
    const pile = new Pile(150, true);
    const [solid, shade] = [{ value: 1 }, { value: 0.4 }];
    const shadow = shadeOrder === undefined ? null : add(pile.shape, paper({ uFlat: { value: 1 }, uSolid: shade }, {
      // Its feathers lie one over another, but a shadow is all of one tone
      stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp,
    }), shadeOrder);
    const body = add(pile.shape, paper({ uAir: { value: 0 }, uSolid: solid, uHour: { value: 0.55 } }), order);
    const pose = (how: Pose) => {
      pile.empty();
      for (const piece of crowPieces(how)) pile.piece(piece);
      pile.done();
    };
    return { body, shadow, solid, shade, pose };
  };
  const dispose = () => { materials.forEach((one) => one.dispose()); shapes.forEach((one) => one.dispose()); };
  return { shared, camera, shader, paper, latePaper, lamps, on, look, seen, put, faded, bird, dispose, ahead, right, up, eye, half: HALF };
}
export type Kit = ReturnType<typeof createKit>;
export type { Cut, Flat };
