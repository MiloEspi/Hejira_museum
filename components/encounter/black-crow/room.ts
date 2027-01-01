import * as THREE from "three";
import type { Frame, Kit, Part } from "./kit";
import { herAt, roomAt, soulAt } from "./path";

/** One unit is 65 points of the drawing of the wall. Its mirror and its window are holes. */
const MIRROR = { x: -5.55, z: 1.7 };
const WINDOW = { x: 7.83, z: 3.1 };

/** The bathroom, early in the morning. For the first time nothing is seen from above: these are sheets of paper that stand one behind another. */
export function createRoom(kit: Kit): Part {
  const { latePaper, shared, seen } = kit;
  const stage = new THREE.Scene();
  stage.background = new THREE.Color("#e9bd92");
  const { standing } = kit.on(stage);
  const flat = { uAir: { value: 0 }, uHour: { value: 0 } };
  const plain = latePaper(flat);
  standing([{ cut: "dawn", x: 9, y: 16, z: 6, wide: 42 }], 0, plain);
  // Behind the glass there is the same room: its tiles, and her, as far back as she is in front
  standing([{ cut: "wall", x: MIRROR.x, y: 0.2, z: MIRROR.z, wide: 10.6, long: 12.8, part: [1020, 930, 1000, 450], light: 0.72 }], 1, plain);
  const [left, mist] = [{ value: 1 }, { value: 0.9 }];
  const shape = standing([{ cut: "fogged", x: -4, y: 5.5, z: -0.9, wide: 10.4 }], 2, latePaper({ ...flat, uSolid: left }));
  standing([{ cut: "steam", x: MIRROR.x, y: 0.05, z: MIRROR.z, wide: 10.5, long: 12.7 }], 4, latePaper({ ...flat, uSolid: mist }));
  standing([{ cut: "wall", x: 0, y: 0, z: 0, wide: 31.4 }], 5, plain);
  standing([{ cut: "sink", x: -0.2, y: -2.6, z: -6.1, wide: 31 }], 7, plain);
  const her = standing([{ cut: "her_back", x: 0, y: -6.4, z: -3.7, wide: 8 }], 8, plain);

  const { body, pose, solid } = kit.bird(stage, 6);
  const [way, back, side, toward] = [0, 1, 2, 3].map(() => new THREE.Vector3());
  return {
    stage,
    draw({ second, lean, time, aspect }: Frame) {
      const { x, z, tall: wanted } = roomAt(second);
      // The wall ends somewhere: the picture never gets wider than it
      const tall = Math.min(wanted * Math.max(1, 1.24 / aspect), 30 / aspect);
      const room = Math.max(0, 15.6 - (tall * aspect) / 2 - 0.2);
      shared.uTall.value = tall;
      shared.uTime.value = time;
      shared.uNight.value = 0;
      shared.uTint.value.set(1, 1, 1);
      kit.look(Math.max(-room, Math.min(room, x + lean * tall * 0.05)), 0, z, 0, 0, 0, tall, aspect);

      const { left: stays, aside } = herAt(second);
      left.value = stays;
      mist.value = 0.9 - 0.35 * (1 - stays) + 0.05 * Math.sin(time * 0.6);
      her.matrix.makeTranslation(-7.4 + aside, 0, Math.sin(time * 0.9) * 0.05);
      shape.matrix.makeTranslation(0, 0, Math.sin(time * 0.9) * 0.04);
      her.matrixWorldNeedsUpdate = shape.matrixWorldNeedsUpdate = true;

      // What was her, in the mirror, opens its wings: it comes out of the glass, and leaves by the window
      const soul = soulAt(second);
      body.visible = soul.seen > 0.01;
      if (body.visible) {
        pose({ fold: soul.fold, beat: soul.beat, depth: 0.9, brake: 0.2, look: 0 });
        solid.value = soul.seen;
        way.fromArray(soul.way).normalize();
        toward.set(0, -0.86, 0.5);
        back.copy(toward).addScaledVector(way, -toward.dot(way)).normalize();
        side.crossVectors(way, back);
        body.matrix.makeBasis(side, way, back).scale(toward.setScalar(soul.size)).setPosition(soul.at[0], soul.at[1], soul.at[2]);
        body.matrixWorldNeedsUpdate = true;
        body.renderOrder = soul.at[1] > 0 ? (soul.at[0] < 0 ? 3 : 0.5) : 9;
      }
      return {
        mirror: second > 131 && second < 144 ? seen(MIRROR.x, 0, MIRROR.z, 9) : null,
        window: second > 131 && second < 150 ? seen(WINDOW.x, 0, WINDOW.z, 7) : null,
      };
    },
  };
}
