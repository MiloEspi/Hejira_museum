import * as THREE from "three";
import { Pile } from "./paper";
import { fitting, type Flat, type Frame, type Kit, type Part } from "./kit";
import { flyerAt, ramp, skyAt } from "./path";
import { SKY_FRAGMENT, SKY_VERTEX } from "./shaders";

const CLOUDS = 74;
/** The clouds come round again after this much, far beyond where they can be seen */
const ROUND = 1000;
/** How far the crow is laid down into the picture, to be seen from behind and a little from above, as in the rest of the flight */
const LAID = 0.6;

/** The free flight. For the first time he has a horizon in front, and then nothing but blue. */
export function createSky(kit: Kit): Part {
  const { shared, latePaper, shader, eye, ahead, right, up } = kit;
  const stage = new THREE.Scene();
  const { add, standing } = kit.on(stage);
  const whole = new THREE.BufferGeometry();
  whole.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, 1, 0, 1, 1, 0, 1, -1, 0, -1, -1, 0]), 3));
  whole.setIndex([0, 1, 2, 0, 2, 3]);
  const [wide, hours] = [new THREE.Vector2(), { value: new THREE.Vector3() }];
  add(whole, shader(SKY_VERTEX, SKY_FRAGMENT, { uRight: { value: right }, uUp: { value: up }, uAhead: { value: ahead }, uEye: { value: eye }, uWide: { value: wide }, uHours: hours }), 0);
  const ring: Flat[] = [];
  for (const [away, high, count, light] of [[1500, 1.3, 6, 1.16], [1150, 0.66, 8, 0.92]])
    for (let i = 0; i < count; i++) {
      const at = ((i - (count - 1) / 2) * 2.5) / (count - 1) + (away > 1200 ? 0.05 : 0.2);
      const size = ((away * 2.5) / (count - 1)) * 1.16;
      ring.push({ cut: "coast_range", x: Math.sin(at) * away, y: Math.cos(at) * away, z: size * 0.093 * high - 3, wide: size, long: size * 0.186 * high, turn: -at, light });
    }
  const range = standing(ring, 1, latePaper({ uAir: { value: 1 } }));

  let seed = 91;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const heaps = Array.from({ length: CLOUDS }, (_, i) => ({ cut: i % 2 ? "heap0" as const : "heap1" as const, x: random() * ROUND, y: random() * ROUND, z: 14 + random() ** 1.6 * 84, wide: 60 + random() * 100 }));
  const pile = new Pile(CLOUDS, true);
  add(pile.done(), latePaper({ uAir: { value: 0.8 } }), 2);
  const { body, pose, solid } = kit.bird(stage, 5);
  const [point, back, tilt] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4()];

  return {
    stage,
    draw({ second, lean, time, idle, aspect, calm }: Frame) {
      const { x, y, high, heading, down, bank, dawn, dusk, night } = skyAt(second);
      const lying = (calm ? 0.35 : 0.8) * bank + lean * 0.16;
      shared.uTall.value = 60;
      shared.uTime.value = time;
      shared.uNight.value = 0;
      shared.uTint.value.set(1, 1, 1).lerp(back.set(0.60, 0.56, 0.84), dusk).lerp(back.set(0.36, 0.46, 0.76), night);
      hours.value.set(dawn, dusk, night);
      // The eye is where the crow is, and not in front of what it looks at
      const turn = heading + lean * 0.14;
      kit.look(x, y, high, turn, down, lying, 0.02, aspect);
      kit.camera.near = 1;
      kit.camera.far = 4000;
      kit.camera.updateProjectionMatrix();
      wide.set(kit.half * aspect, kit.half);
      range.matrix.makeTranslation(x, y, 0);
      range.matrixWorldNeedsUpdate = true;

      const around = (at: number, here: number) => ((((at - here) % ROUND) + ROUND * 1.5) % ROUND) - ROUND / 2;
      pile.empty();
      heaps
        .map((one) => ({ ...one, x: around(one.x, x), y: around(one.y, y) }))
        .map((one) => ({ ...one, away: one.x * Math.sin(turn) + one.y * Math.cos(turn), long: Math.hypot(one.x, one.y) }))
        .filter(({ away }) => away > 4)
        .sort((a, b) => b.long - a.long)
        .forEach(({ cut, x: dx, y: dy, z, wide: size, away, long }) => pile.stand({ cut, x: x + dx, y: y + dy, z, wide: size, turn: -turn, solid: ramp(24, 90, away) * ramp(ROUND / 2, ROUND * 0.36, long) }));
      pile.done();

      const { across, up: over, size, fold, beat, depth, nose, side } = flyerAt(second, idle, calm);
      const near = 10;
      const half = near * kit.half;
      const wings = size * 2 * half * fitting(aspect);
      const [px, py] = [across * Math.min(1, aspect * 0.7) * half + lean * half * 0.22, over * half];
      point.copy(eye).addScaledVector(ahead, near).addScaledVector(right, px).addScaledVector(up, py);
      pose({ fold, beat, depth, brake: ramp(0.15, 0.45, nose), look: lean * 0.35 + side * 0.25, steer: side * 0.6 + bank * 0.3 });
      // Held as the picture is: to its right, towards its top and a little into it
      body.matrix.makeBasis(right, up, back.copy(ahead).negate()).multiply(tilt.makeRotationX(nose * 0.5 - LAID)).multiply(tilt.makeRotationZ(-bank * 0.5 - side * 0.24 - lean * 0.18)).multiply(tilt.makeRotationY(bank * (calm ? 0.5 : 1) + side * 0.42 + lean * 0.5));
      body.matrix.scale(back.setScalar(wings)).setPosition(point);
      body.matrixWorldNeedsUpdate = true;
      solid.value = 1;
      return { crow: [50 + (px / (half * aspect)) * 50, 50 - (py / half) * 50, (size * fitting(aspect) * 62) / aspect] };
    },
  };
}
