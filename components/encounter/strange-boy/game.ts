import { bigWave, cam, ramp, type Panorama } from "./panorama";
import type { Doing } from "./play";

/**
 * The whole ride as a game. There are no points: what he does well makes his red tie longer, and every blow cuts a piece off.
 * In the school yard there are benches, things on the ground and the big shadows; in the quarrel he only keeps his balance;
 * then come the roofs of the cars, and at the end the wave.
 */

/** The longest that the tie can grow, in units of the drawing, over what it always has */
const LONGEST = 560;
/** He is as tall as a man in this many units: that gives the metres */
const METRE = 174;
const ALWAYS = 117;

/** What was dropped on the pavement: where it is, half its width, and its height. It is drawn in scripts/ilustracion/strange-boy.py */
const DROPPED: [number, number, number][] = [[620, 40, 62], [1240, 24, 48], [1700, 38, 50], [2210, 24, 48], [2560, 40, 62]];
/** The parking meters at the kerb, that end as buoys */
const METERS = [2790, 3330, 3900, 4470, 5250, 6300, 7500];
const [METER_LAYER, METER_LANE, METER_HIGH] = [0.97, -36, 90];
/** The big shadows on the wall of the school, in their layer */
const [WALL, SHADOWS_AT] = [0.44, 80.8];

/** The four parts of the ride, by the second in which each one begins. They are also the order of the advice in SkateRide.tsx. */
export const PARTS = [0, 90.5, 104, 112.5];
export const partOf = (seconds: number) => PARTS.findLastIndex((from) => seconds >= from);

export function createGame(from: number) {
  const game = { from, tie: 0, chain: 0, over: false };
  const done = new Set<string>();
  let safe = 0;

  /** The longer it is, the harder it is to make it longer */
  const grow = (units: number) => { game.tie = Math.min(LONGEST, game.tie + units * (1 - 0.7 * (game.tie / LONGEST))); };
  const cut = () => {
    if (safe > 0) return false;
    safe = 1.2;
    game.chain = 0;
    game.tie = Math.max(0, game.tie - Math.max(42, game.tie * 0.3));
    return true;
  };

  /** True when something has hit him, and he has to be seen to stagger */
  const step = (dt: number, road: Panorama, seconds: number, end: number, him: Doing) => {
    if (game.over) return false;
    safe -= dt;
    const run = cam(road, seconds);
    let hit = false;

    if (him.landed) {
      const { turns, bad, on } = him.landed;
      if (bad) cut();
      else {
        if (turns) { grow(30 * turns * (1 + 0.25 * Math.min(4, game.chain))); game.chain++; }
        if (on) grow(10);
      }
    }
    if (him.fell) cut();
    if (!him.free) { if (!him.fell) grow(7 * dt); return false; }
    if (him.on) grow((him.on === "bench" ? 17 : 28) * dt);

    DROPPED.forEach(([x, half, high], i) => {
      const gap = x - run - him.x;
      const key = `dropped ${i}`;
      if (done.has(key) || Math.abs(gap) > half + 14) return;
      // Behind it and in front of it there is room to pass
      if (him.on || Math.abs(him.near) > 24) return;
      if (him.high > high - 16) { if (gap < 0) { done.add(key); grow(16); } } else { done.add(key); hit = cut(); }
    });
    METERS.forEach((x, i) => {
      const key = `meter ${i}`;
      if (done.has(key) || him.on || Math.abs(x - run * METER_LAYER - him.x) > 24) return;
      if (Math.abs(him.near - METER_LANE) < 13 && him.high < METER_HIGH) { done.add(key); hit = cut() || hit; }
    });

    // On the ground, among the big shadows, he grows small again. Up on a bench or in the air they don't reach him.
    if (seconds > 79.6 && seconds < 85 && !him.on && him.high < 20) {
      const middle = cam(road, SHADOWS_AT) * WALL + 230 - run * WALL - him.x;
      if (middle > -250 && middle < 190) game.tie = Math.max(0, game.tie - 55 * dt);
    }

    // The higher on the wave, the better, as long as he doesn't go over the top of it
    if (seconds > PARTS[3] && !him.on) {
      const high = bigWave(him.x, seconds) / 178;
      if (him.x < -322 && high > 0.5) { if (cut()) hit = true; }
      else grow(26 * ramp(0.55, 0.95, high) * dt);
    }
    if (seconds >= end) game.over = true;
    return hit;
  };
  const metres = () => (ALWAYS + game.tie) / METRE;

  return { game, step, metres };
}
export type Game = ReturnType<typeof createGame>;
