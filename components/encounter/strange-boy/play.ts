import { bigWave, cam, groundAt, ramp, stepAt, type Panorama } from "./panorama";

/**
 * How he moves when somebody plays with him: keys, clicks and fingers. The song still takes the street along;
 * this only moves him inside the picture. He never falls: at most he wobbles. What can be won is in game.ts.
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
  /** Somebody plays: in the quarrel he has to keep his balance */
  played: boolean;
}
/** What he is doing, for game.ts */
export interface Doing {
  x: number; near: number; high: number; free: boolean;
  on: "bench" | "roof" | null;
  /** He came down in this moment: with so many turns, badly or not, and on what */
  landed: { turns: number; bad: boolean; on: boolean } | null;
  /** In the quarrel, he has lost his balance in this moment */
  fell: boolean;
}

const GRAVITY = 1500;
const LEAP = 560;
/** With the key held he weighs half for a moment, and so he jumps higher: that is how he gets to a roof */
const [LIGHT, LIGHT_FOR] = [0.5, 0.42];
const FLIP = 0.4;
/** The line of the benches and the cars, over there from his */
const LANE = -78;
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
    /** The turns already done in this jump, and the jump that just ended */
    turns: 0,
    landed: null as Doing["landed"],
    /** The jump is still held */
    held: false,
    /** How far he leans when he stands on the board and she shouts: at 1, he falls */
    tip: 0, tipping: 0, calm: 0, poise: 0, clock: 0,
  };
  const keys: Held = { left: false, right: false, up: false, down: false };

  const jump = (helped = false) => {
    s.helped = helped;
    s.held = true;
    if (s.air >= 0) s.again = 0.16;
    else if (s.crouch < 0) s.crouch = 0.08;
  };
  const trick = (water: boolean) => {
    if (s.air >= 0) {
      // High enough, one turn can follow another
      if (s.trick && s.trick.done < 1) return;
      if (s.trick) s.turns++;
      s.trick = { kind: keys.left || keys.right || water ? "spin" : "flip", done: 0 };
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

    // A bench or a roof under him
    const ground = groundAt(s.x, s.near, seconds, run);
    const under = stepAt(s.x, seconds, run);
    if (s.bench >= 0 && (!free || under?.on !== s.bench)) { s.bench = -1; s.air = 0; s.vy = 130; }
    const wants = keys.up || s.helped;
    const next = stepAt(s.x, seconds, run, 14);
    const reaching = s.air >= 0 && wants && !!next && free;
    const deep = s.bench >= 0 || reaching ? LANE : !free ? 0 : depth ? (depth > 0 ? NEAR : FAR) : clamp(s.near, FAR, NEAR) * 0.8;
    s.near = toward(s.near, deep, s.bench >= 0 || reaching ? 11 : s.near < FAR ? 7 : depth ? 4.5 : 3, dt);

    // Up and down
    s.again -= dt;
    if (s.crouch >= 0 && !free) { s.crouch = -1; s.wants = false; }
    if (s.crouch >= 0 && (s.crouch -= dt) < 0) {
      s.crouch = -1;
      s.air = 0;
      // From high up in the wave he flies further
      s.vy = LEAP + (water ? clamp(bigWave(s.x, seconds), 0, 180) * 0.5 : 0);
      s.bench = -1;
      s.turns = 0;
      if (s.wants) { s.trick = { kind: keys.left || keys.right ? "spin" : "flip", done: 0 }; s.wants = false; }
    }
    if (s.air >= 0) {
      s.air += dt;
      s.vy -= GRAVITY * (s.held && s.vy > 0 && s.air < LIGHT_FOR ? LIGHT : 1) * dt;
      const before = s.high;
      s.high += s.vy * dt;
      if (s.trick && s.air > 0.1) s.trick.done = Math.min(1, s.trick.done + dt / FLIP);
      // He lands on it only from above: if he is late, he goes past it
      const top = next ? ground - next.y : 0;
      const floor = reaching && s.near < -46 && before > top - 22 ? top : 0;
      if (s.vy < 0 && s.high <= floor) {
        s.high = floor;
        s.air = -1;
        s.down = 0;
        if (floor) s.bench = next!.on;
        // The board had not finished its turn
        const bad = !!s.trick && s.trick.done < 0.9;
        if (bad) s.wobble = 0;
        s.landed = { turns: s.turns + (s.trick && !bad ? 1 : 0), bad, on: !!floor };
        s.turns = 0;
        s.trick = null;
        s.vy = 0;
        if (s.again > 0) jump(s.helped);
      }
    } else if (s.bench < 0) s.high = toward(s.high, 0, 18, dt);
    // The roof goes down while it turns into water, and he goes down with it
    else if (under) s.high = ground - under.y;

    // In the quarrel he can't go, and the board moves under him. The guitar rocks it, and her shout pushes it.
    let fell = false;
    s.clock += dt;
    const standing = around.played && !free;
    s.poise = toward(s.poise, standing ? 1 : 0, 5, dt);
    if (standing) {
      s.calm -= dt;
      const shout = 1 + 0.7 * ramp(91.2, 91.5, seconds) * (1 - ramp(92.4, 93, seconds));
      const push = (Math.sin(s.clock * 1.3) * 1.5 + Math.sin(s.clock * 2.3 + 1) * 0.9) * shout;
      const help = s.finger !== null ? clamp((s.finger - s.x) / 90, -1, 1) : Number(keys.right) - Number(keys.left);
      s.tipping += ((s.calm > 0 ? -6 * s.tip : 2.2 * s.tip + push) + help * 5 - s.tipping * 2.4) * dt;
      s.tip += s.tipping * dt;
      if (Math.abs(s.tip) > 1) { fell = true; s.wobble = 0; s.tip *= 0.4; s.tipping = 0; s.calm = 2.4; }
    } else { s.tip = toward(s.tip, 0, 6, dt); s.tipping = 0; }

    for (const k of ["down", "cut", "wobble"] as const) s[k] += dt;
    const grounded = s.air < 0 && s.crouch < 0;
    s.push = toward(s.push, sides > 0 && grounded && !water && s.bench < 0 ? 1 : 0, 12, dt);
    s.brake = toward(s.brake, sides < 0 && grounded && !water && s.bench < 0 ? 1 : 0, 12, dt);
    s.slide = toward(s.slide, s.bench >= 0 && grounded ? 1 : 0, 14, dt);
    s.roll += dt;

    // What is seen of all that, one over the other
    const moves: Move[] = [];
    const add = (at: number, weight: number) => { if (weight > 0.01) moves.push({ at, weight: Math.min(1, weight) }); };
    // By himself he would have a foot on the ground
    add(89.6, s.poise);
    add(s.tip < 0 ? 219 : 220, Math.abs(s.tip) * s.poise);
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
      || sides !== 0 || depth !== 0 || s.bench >= 0 || s.poise > 0.01;
    const landed = s.landed;
    s.landed = null;
    const on = s.bench >= 0 && grounded ? under?.kind ?? null : null;
    return { x: s.x, near: s.near, high: s.high, free, on, landed, fell, tilt: s.tip * s.poise * 0.1 + clamp(s.vx / 300, -1, 1) * 0.09 + (s.air >= 0 ? clamp(s.vy / 900, -1, 1) * -0.05 : 0), moves, busy };
  }

  const drop = () => { keys.left = keys.right = keys.up = keys.down = false; s.finger = null; s.held = false; };
  /** Something hits him. From the top of the wave he slides down again. */
  const bump = () => { s.wobble = 0; s.vx += s.x < -300 ? 330 : -120; };
  /** The key of the jump is let go: from there he weighs what he weighs */
  const release = () => { s.held = false; };
  return { keys, step, jump, trick, drop, bump, release, flying: () => s.air >= 0, place: () => s.x, follow: (x: number | null) => { s.finger = x; } };
}
export type Rider = ReturnType<typeof createRider>;
