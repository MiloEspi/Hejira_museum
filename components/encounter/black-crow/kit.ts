import * as THREE from "three";
import { crowPieces, type Pose } from "./crow";
import { Pile, type Cut, type Flat } from "./paper";
import { CUT_FRAGMENT, CUT_VERTEX, SHADE_FRAGMENT, SHADE_VERTEX } from "./shaders";

/** What can be touched in the drawing */
export type Thing = "crow" | "shiny" | "her" | "ferry" | "car" | "plane" | "taxi" | "train" | "song" | "man" | "prize" | "drug" | "mirror" | "window" | "skater";
/** Where it is in the picture, in percent, and how big. What is not here is out of sight. */
export type Spots = Partial<Record<Thing, [number, number, number] | null>>;
/** What a scene has to know to be drawn: the second of the song, where the visitor pulls (-1 to 1), a clock that moves water and trees, how long the crow has been flying in one place, and how wide the picture is for its height */
export interface Frame { second: number; lean: number; time: number; idle: number; aspect: number; calm: boolean }
export interface Part { stage: THREE.Scene; draw(frame: Frame): Spots; /** What has to be drawn apart before it: the shape of his shadow */ before?(renderer: THREE.WebGLRenderer): void }
/** Where the shadow falls, its size, how soft and how dark it is, how high that place is, and how high the tops are on which it can fall too */
export interface Fall { x: number; y: number; wide: number; turn: number; soft: number; solid: number; z?: number; top?: number }
/** The mark that leaves what stands up, so that his shadow climbs on it */
export const TOPS = 4;

export const FIELD = (38 * Math.PI) / 180;
const HALF = Math.tan(FIELD / 2);
/** The light comes from the upper left: for each unit of height, a shadow goes this far */
export const LIGHT = [0.62, -0.5];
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
  const targets = new Set<THREE.WebGLRenderTarget>();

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

  /** The crow of a scene, and its shadow if it has where to fall: on the ground and, a little moved, on what stands on it */
  const bird = (stage: THREE.Scene, order: number, shadeOrder?: number, topOrder?: number) => {
    const { add } = on(stage);
    const pile = new Pile(150, true);
    const solid = { value: 1 };
    const body = add(pile.shape, paper({ uAir: { value: 0 }, uSolid: solid, uHour: { value: 0.55 } }), order);

    const target = shadeOrder === undefined ? null : new THREE.WebGLRenderTarget(320, 320, { depthBuffer: false });
    if (target) targets.add(target);
    const [apart, above] = [new THREE.Scene(), new THREE.OrthographicCamera(-0.65, 0.65, 0.65, -0.65, 0, 10)];
    above.position.z = 5;
    if (target) on(apart).add(pile.shape, paper({ uFlat: { value: 2 } }), 0);
    // What stands up is darker than the ground already, and a shadow has to be seen on it too
    const [soft, dark, darker] = [{ value: 0.05 }, { value: 0.4 }, { value: 0.5 }];
    const square = new THREE.BufferGeometry();
    square.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.65, 0.65, 0, 0.65, 0.65, 0, 0.65, -0.65, 0, -0.65, -0.65, 0]), 3));
    square.setIndex([0, 1, 2, 0, 2, 3]);
    const cast = (at: number, onTop: boolean) => add(square, shader(SHADE_VERTEX, SHADE_FRAGMENT, { uShape: { value: target!.texture }, uSoft: soft, uSolid: onTop ? darker : dark }, {
      transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      stencilWrite: true, stencilRef: TOPS, stencilFunc: onTop ? THREE.EqualStencilFunc : THREE.NotEqualStencilFunc,
    }), at);
    const shadow = target ? cast(shadeOrder!, false) : null;
    const climbing = target && topOrder !== undefined ? cast(topOrder, true) : null;
    const fall = ({ x, y, wide, turn, soft: edge, solid: tone, z: here = 0, top = 0 }: Fall) => {
      soft.value = edge;
      dark.value = tone;
      darker.value = Math.min(0.8, tone * 1.15);
      for (const [one, z] of [[shadow, 0.02], [climbing, top]] as const) {
        if (!one) continue;
        one.visible = tone > 0.01;
        put(one, { x: x - (z - here) * LIGHT[0], y: y - (z - here) * LIGHT[1], z, turn }, wide);
      }
    };
    /** Draws the shape of the shadow, with the wings as they are now */
    const before = (renderer: THREE.WebGLRenderer) => {
      if (!target || !shadow!.visible) return;
      renderer.setRenderTarget(target);
      renderer.render(apart, above);
    };
    const pose = (how: Pose) => {
      pile.empty();
      for (const piece of crowPieces(how)) pile.piece(piece);
      pile.done();
    };
    return { body, solid, pose, fall, before };
  };
  const dispose = () => { materials.forEach((one) => one.dispose()); shapes.forEach((one) => one.dispose()); targets.forEach((one) => one.dispose()); };
  return { shared, camera, shader, paper, latePaper, lamps, on, look, seen, put, faded, bird, dispose, ahead, right, up, eye, half: HALF };
}
export type Kit = ReturnType<typeof createKit>;
export type { Cut, Flat };
