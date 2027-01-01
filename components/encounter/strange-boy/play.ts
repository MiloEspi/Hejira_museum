import { cam, ramp, swell, bigWave, type Panorama } from "./panorama";

/**
 * How he moves when somebody plays with him: keys, clicks and fingers. The song still takes the street along;
 * this only moves him inside the picture. There is nothing to win, and he never falls: at most he wobbles.
 */

/** A drawing of MOVES or WATER_MOVES in scripts/ilustracion/strange-boy.py, and how much of it there is in him */
export interface Move { at: number; weight: number }
export interface Held { left: boolean; right: boolean; up: boolean; down: boolean }
export interface Around {
  seconds: number;
  /** In the quarrel he stands still, and nobody can move him */
  free: boolean;
  /** How far he can go to each side, so that he doesn't leave the picture */
  span: [number, number];
}

const GRAVITY = 1500;
const LEAP = 560;
const FLIP = 0.4;
/** The benches of the yard: where they are in their layer, until they begin to be cars */
const BENCHES = [-300, 330, 950, 1570];
const [BENCH_LAYER, BENCH_HALF, BENCH_HIGH, BENCH_DEEP, BENCH_END] = [0.74, 214, 72, -78, 85];
/** From the kerb to the edge of the picture */
const [FAR, NEAR] = [-34, 42];

const clamp = (x: number, from: number, to: number) => Math.min(to, Math.max(from, x));
/** Goes to a place softly, as fast at any number of frames */
const toward = (x: number, goal: number, speed: number, dt: number) => goal + (x - goal) * Math.exp(-speed * dt);

const DRAWN = {
  street: { crouch: 206, pop: 207, air: 208, flip: 208, spin: 212, reach: 217, land: 218, wobble: 219 },
  water: { crouch: 300, pop: 301, air: 302, flip: 302, spin: 302, reach: 307, land: 308, wobble: 309 },
};

export function createRider() {
  const s = {
    x: 0, vx: 0, near: 0, high: 0, vy: 0, jump: 0,
    /** Seconds until he leaves the ground, seconds in the air, and seconds since he came down */
    crouch: -1, air: -1, down: 9,
    /** He asked to jump a little too soon: he does it when he lands */
    again: 0,
    trick: null as { kind: "flip" | "spin"; done: number } | null,
    wants: false,
    cut: 9, wobble: 9, bench: -1, roll: 0,
    push: 0, brake: 0, slide: 0,
    /** A finger takes him to this place */
    finger: null as number | null,
    helped: false,
  };
  const keys: Held = { left: false, right: false, up: false, down: false };

  /** How far he is from the middle of that bench, if it is there */
  const benchAt = (i: number, run: number, seconds: number) => (seconds < BENCH_END ? s.x - (BENCHES[i] - run * BENCH_LAYER) : Infinity);
  const ground = (around: Around, run: number) => swell(1, s.x, around.seconds, run) - bigWave(s.x, around.seconds);

  const jump = (helped = false) => {
    s.helped = helped;
    if (s.air >= 0) s.again = 0.16;
    else if (s.crouch < 0) s.crouch = 0.08;
  };
  const trick = (water: boolean) => {
    if (s.air >= 0) {
      if (!s.trick) s.trick = { kind: keys.left || keys.right || water ? "spin" : "flip", done: 0 };
    } else if (water) s.cut = 0;
    else { s.wants = true; jump(); }
  };

  function step(dt: number, road: Panorama, around: Around) {
    const { seconds, free } = around;
    const run = cam(road, seconds);
    const water = seconds > 108;
    const drawn = DRAWN[water ? "water" : "street"];
    const sides = free ? Number(keys.right) - Number(keys.left) : 0;
    const depth = free ? Number(keys.down) - Number(keys.up) : 0;

    // From side to side. What he is not told, the street and the water do: they bring him back to his place.
    let pull = sides * 300 - s.x * (free ? 0.55 : 2.4);
    if (s.finger !== null && free) pull = clamp((s.finger - s.x) * 6, -420, 420);
    // To climb the wave is to go back to where it is high
    if (water) pull += depth * 190 * ramp(106, 112, seconds);
    if (s.cut < 0.35) pull -= 260;
    s.vx = toward(s.vx, pull, s.air >= 0 ? 2.4 : 6, dt);
    s.x = clamp(s.x + s.vx * dt, ...around.span);
    if (s.x === around.span[0] || s.x === around.span[1]) s.vx *= 0.5;

    // A bench under him
    if (s.bench >= 0 && (!free || Math.abs(benchAt(s.bench, run, seconds)) > BENCH_HALF)) { s.bench = -1; s.air = 0; s.vy = 130; }
    const wants = keys.up || s.helped;
    const next = BENCHES.findIndex((_, i) => Math.abs(benchAt(i, run, seconds)) < BENCH_HALF - 30);
    const reaching = s.air >= 0 && wants && next >= 0 && free;
    const deep = s.bench >= 0 || reaching ? BENCH_DEEP : !free ? 0 : depth ? (depth > 0 ? NEAR : FAR) : clamp(s.near, FAR, NEAR) * 0.8;
    s.near = toward(s.near, deep, s.bench >= 0 || reaching ? 11 : s.near < FAR ? 7 : depth ? 4.5 : 3, dt);

    // Up and down
    s.again -= dt;
    if (s.crouch >= 0 && !free) { s.crouch = -1; s.wants = false; }
    if (s.crouch >= 0 && (s.crouch -= dt) < 0) {
      s.crouch = -1;
      s.air = 0;
      // From high up in the wave he flies further
      s.vy = LEAP + (water ? clamp(-ground(around, run), 0, 180) * 1.3 : 0);
      s.bench = -1;
      if (s.wants) { s.trick = { kind: keys.left || keys.right ? "spin" : "flip", done: 0 }; s.wants = false; }
    }
    if (s.air >= 0) {
      s.air += dt;
      s.vy -= GRAVITY * dt;
      const before = s.high;
      s.high += s.vy * dt;
      if (s.trick && s.air > 0.1) s.trick.done = Math.min(1, s.trick.done + dt / FLIP);
      // He lands on the bench only from above: if he is late, he goes past it
      const floor = reaching && s.near < -46 && before > BENCH_HIGH - 12 ? BENCH_HIGH : 0;
      if (s.vy < 0 && s.high <= floor) {
        s.high = floor;
        s.air = -1;
        s.down = 0;
        if (floor) s.bench = next;
        // The board had not finished its turn
        if (s.trick && s.trick.done < 0.9) s.wobble = 0;
        s.trick = null;
        s.vy = 0;
        if (s.again > 0) jump(s.helped);
      }
    } else if (s.bench < 0) s.high = toward(s.high, 0, 18, dt);
    else s.high = BENCH_HIGH;

    for (const k of ["down", "cut", "wobble"] as const) s[k] += dt;
    const grounded = s.air < 0 && s.crouch < 0;
    s.push = toward(s.push, sides > 0 && grounded && !water && s.bench < 0 ? 1 : 0, 12, dt);
    s.brake = toward(s.brake, sides < 0 && grounded && !water && s.bench < 0 ? 1 : 0, 12, dt);
    s.slide = toward(s.slide, s.bench >= 0 && grounded ? 1 : 0, 14, dt);
    s.roll += dt;

    // What is seen of all that, one over the other
    const moves: Move[] = [];
    const add = (at: number, weight: number) => { if (weight > 0.01) moves.push({ at, weight: Math.min(1, weight) }); };
    add(200 + ((s.roll / 0.8) % 1) * 4, s.push);
    add(205, s.brake * 0.9);
    add(221.5 + Math.sin(s.roll * 5) * 0.5, s.slide);
    if (water && s.cut < 0.95) add(311 + ramp(0.3, 0.6, s.cut), ramp(0, 0.14, s.cut) * (1 - ramp(0.62, 0.95, s.cut)));
    if (s.crouch >= 0) add(drawn.crouch, ramp(0.08, 0.02, s.crouch));
    if (s.air >= 0) {
      const up = s.air / 0.09;
      const turn = s.trick && s.trick.done > 0 ? drawn[s.trick.kind] + s.trick.done * 4 : drawn.crouch + Math.min(2, up);
      add(turn, 1);
      const left = (s.vy + Math.sqrt(s.vy * s.vy + 2 * GRAVITY * Math.max(0, s.high))) / GRAVITY;
      if (s.vy < 0 && (!s.trick || s.trick.done >= 1)) add(drawn.reach, 1 - ramp(0.05, 0.24, left));
    }
    if (s.down < 0.34) add(drawn.land, 1 - ramp(0.07, 0.34, s.down));
    if (s.wobble < 1) add(drawn.wobble + 0.5 + 0.5 * Math.sin(s.wobble * 15 - 1.57), (1 - ramp(0.45, 1, s.wobble)) * ramp(0, 0.08, s.wobble));

    const moving = Math.abs(s.vx) > 2 || Math.abs(s.x) > 1 || Math.abs(s.near) > 0.6 || s.high > 0.5;
    const busy = moving || !grounded || s.down < 0.4 || s.cut < 1 || s.wobble < 1 || s.push > 0.01 || s.brake > 0.01 || s.slide > 0.01
      || sides !== 0 || depth !== 0 || s.bench >= 0;
    return { x: s.x, near: s.near, high: s.high, tilt: clamp(s.vx / 300, -1, 1) * 0.09 + (s.air >= 0 ? clamp(s.vy / 900, -1, 1) * -0.05 : 0), moves, busy };
  }

  const drop = () => { keys.left = keys.right = keys.up = keys.down = false; s.finger = null; };
  return { keys, step, jump, trick, drop, flying: () => s.air >= 0, place: () => s.x, follow: (x: number | null) => { s.finger = x; } };
}
export type Rider = ReturnType<typeof createRider>;
