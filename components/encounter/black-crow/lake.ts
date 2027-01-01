import * as THREE from "three";
import { Pile } from "./paper";
import { fitting, type Frame, type Kit, type Part } from "./kit";
import { capeAt, flyerAt, lakeAt, ramp, skaterAt } from "./path";
import { GROUND_VERTEX, ICE_FRAGMENT } from "./shaders";

/** Half of her cape is this wide. Her shoulder is at this point of its drawing, counted from the middle. */
const CAPE = 3.7;
const SHOULDER = [(-246 / 520) * CAPE, (90 / 520) * CAPE];
/** One push with each foot takes this long */
const PUSH = 1.15;

/** The frozen lake, from above. The black dot of the sky is now her, and when she opens her arms there are two of them. */
export function createLake(kit: Kit, ice: THREE.Texture): Part {
  const { shared, paper, latePaper, shader, eye, ahead, right, up, seen } = kit;
  const stage = new THREE.Scene();
  stage.background = new THREE.Color("#b3ccd3");
  const { add } = kit.on(stage);
  ice.wrapS = ice.wrapT = THREE.MirroredRepeatWrapping;
  const plane = new THREE.BufferGeometry();
  plane.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-400, 500, 0, 400, 500, 0, 400, -300, 0, -400, -300, 0]), 3));
  plane.setIndex([0, 1, 2, 0, 2, 3]);
  add(plane, shader(GROUND_VERTEX, ICE_FRAGMENT, { uMap: { value: ice } }), 0);

  const trail = new Pile(140, true);
  add(trail.done(), paper({ uAir: { value: 0 } }), 1);
  const shade = new Pile(5, true);
  add(shade.done(), latePaper({ uFlat: { value: 1 }, uSolid: { value: 0.3 } }, {
    stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 2, stencilZPass: THREE.ReplaceStencilOp,
  }), 2);
  const figure = new Pile(8, true);
  add(figure.done(), latePaper({ uAir: { value: 0 } }), 3);
  const { body, pose, fall, before } = kit.bird(stage, 6, 2.5);
  const [point, basis, tilt] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Matrix4()];

  return {
    stage,
    before,
    draw({ second, lean, time, idle, aspect, calm }: Frame) {
      const view = lakeAt(second);
      const her = skaterAt(second);
      const tall = view.tall * Math.max(1, 1.24 / aspect);
      shared.uTall.value = tall;
      shared.uTime.value = time;
      shared.uNight.value = 0;
      shared.uTint.value.set(1, 1, 1);
      const away = kit.look(her.x - view.across * tall * 0.5 * Math.min(aspect, 1.5) * 0.8 + lean * tall * 0.1, her.y - view.up * tall * 0.5, 0, lean * 0.05, view.steep, lean * 0.13, tall, aspect);

      // Each push leaves a line on the ice, now with one foot and now with the other
      trail.empty();
      for (let i = Math.max(0, Math.floor((second - 60) / PUSH)); i * PUSH < second; i++) {
        const from = i * PUSH;
        const long = Math.min(1, (second - from) / (PUSH * 1.3));
        const foot = i % 2 ? 1 : -1;
        const at = skaterAt(from + PUSH * 0.65 * long);
        const turn = at.turn - foot * 0.2;
        const [x, y] = [at.x + Math.cos(at.turn) * foot * 0.5, at.y + Math.sin(at.turn) * foot * 0.5];
        for (const [cut, dx, wide] of [["stroke_dark", 0.05, 0.3], ["stroke_warm", 0, 0.36]] as const) trail.flat({ cut, x: x + dx, y: y - dx, z: 0.01, wide: 3.5 * long, long: wide, turn: turn + Math.PI / 2, solid: 0.85 });
      }
      trail.done();

      // Her: the skirt, the two halves of the cape and the head. The cape opens from the shoulders, as a wing does.
      const open = capeAt(second);
      const sway = Math.sin((second / PUSH) * Math.PI) * 0.16 * (1 - open * 0.6);
      const turn = her.turn + sway;
      const wind = Math.sin(time * 1.7) * 0.05 * open;
      const draw = (pile: Pile, dx: number, dy: number) => {
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        const at = (u: number, v: number) => ({ x: her.x + dx + u * c - v * s, y: her.y + dy + u * s + v * c });
        pile.empty();
        pile.flat({ cut: "skirt", ...at(0, -1.15), z: 0.5, wide: 2.5, turn: turn - sway * 0.8 });
        for (const side of [1, -1]) {
          // Shut, each half hangs along her back
          const bend = side * (-1.28 * (1 - open) + 0.06 * open + wind);
          const [cb, sb] = [Math.cos(bend), Math.sin(bend)];
          const [u, v] = [-SHOULDER[0] * side, -SHOULDER[1]];
          const narrow = 0.72 + 0.28 * open;
          pile.flat({ cut: "cape_side", ...at(side * 0.12 + (u * cb - v * sb) * narrow, 0.1 + (u * sb + v * cb) * narrow), z: 1.4, wide: CAPE * narrow, turn: turn + bend, flip: side < 0 });
        }
        pile.flat({ cut: "her_head", ...at(0, 0.02), z: 2, wide: 1.45, turn: turn - sway * 0.5 });
        pile.done();
      };
      draw(figure, 0, 0);
      draw(shade, 1.1, -0.9);

      const here = second > 221.5;
      body.visible = here || second < 205;
      const { across, up: over, size, fold, beat, depth, nose, side, high } = flyerAt(second, idle, calm);
      const near = away * 0.24;
      const half = near * kit.half;
      const wings = size * 2 * half * fitting(aspect);
      const [px, py] = [across * Math.min(1, aspect * 0.7) * half + lean * half * 0.22, over * half];
      point.copy(eye).addScaledVector(ahead, near).addScaledVector(right, px).addScaledVector(up, py);
      const at = point.clone();
      pose({ fold, beat, depth, brake: 0, look: ramp(229, 231, second) * ramp(246, 244, second) * 0.6 + side * 0.2, steer: side * 0.6 });
      const way = her.turn * 0.7 - lean * 0.18 - side * 0.24;
      basis.makeRotationZ(way).multiply(tilt.makeRotationX(nose)).multiply(tilt.makeRotationY(lean * 0.5 + side * 0.42));
      body.matrix.copy(basis).scale(point.setScalar(wings)).setPosition(at);
      body.matrixWorldNeedsUpdate = true;
      const reach = at.clone().sub(eye).normalize();
      const deep = -eye.z / reach.z;
      fall({
        x: eye.x + reach.x * deep + tall * 0.26 * high, y: eye.y + reach.y * deep - tall * 0.2 * high,
        wide: size * tall * fitting(aspect) * (1 - 0.3 * high), turn: way, soft: 0.012 + 0.05 * high, solid: here ? 0.34 : 0,
      });
      return {
        skater: second > 206 ? seen(her.x, her.y, 1, Math.max(4 + open * 3, tall * 0.08)) : null,
        crow: here ? [50 + (px / (half * aspect)) * 50, 50 - (py / half) * 50, (size * fitting(aspect) * 62) / aspect] : null,
      };
    },
  };
}
