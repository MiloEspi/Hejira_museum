/**
 * The crow, feather by feather, seen from above. Its bones move and the feathers go with them,
 * so that between gliding, beating the wings, falling and braking there are no drawings: there is only one bird.
 * Its wings, open, are 1 wide. x goes to its right, y ahead and z up.
 */

export type Vec = [number, number, number];
/** One feather or one piece: where it begins, where it ends, and the way across, that says how wide it is */
export interface Piece { cut: string; from: Vec; to: Vec; across: Vec }

const RAD = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** From the wrist to the tip. Some are broken, and not the same ones at each side: it is a ragged crow. */
const LONG = [0.2, 0.206, 0.213, 0.22, 0.226, 0.23, 0.231, 0.224, 0.204, 0.168];
const BROKEN: Record<string, number> = { "1:4": 0.72, "1:7": 0.9, "-1:2": 0.8, "-1:6": 0.78, "1:s3": 0.74, "-1:s6": 0.7 };

export interface Pose {
  /** 0 is open, 1 is shut to fall, and 1.5 is at rest */
  fold: number;
  /** Where the wings are in their beat, in turns, and how deep they go */
  beat: number;
  depth: number;
  /** From 0 to 1, the tail opened like a fan to brake */
  brake: number;
  /** Which way it looks, in radians */
  look: number;
  /** To which side he goes: the tail turns, and the wing of that side shuts a little */
  steer?: number;
}

export function crowPieces({ fold, beat, depth, brake, look, steer = 0 }: Pose): Piece[] {
  const pieces: Piece[] = [];
  const turn = beat * Math.PI * 2;
  // On the way up the wing shuts a little, and its end comes later than its beginning
  const beating = fold + Math.max(0, Math.cos(turn)) * depth * 0.2 * Math.max(0, 1 - fold);
  const open = Math.max(0, 1 - fold);
  const lift = (0.1 + Math.sin(turn) * depth * 0.62) * open + 0.05;
  const late = (Math.sin(turn - 1) * depth * 0.55 - 0.02) * open;

  const tail = 11;
  for (let k = 0; k < tail; k++) {
    // From the sides to the middle, that is on top
    const i = k % 2 ? tail - 1 - (k >> 1) : k >> 1;
    const u = (i / (tail - 1)) * 2 - 1;
    const angle = u * mix(mix(13 + Math.abs(steer) * 7, 4, fold), 36, brake) * RAD - steer * 0.3;
    const long = 0.215 * (1 - Math.abs(u) * 0.12) * (i === 3 ? 0.86 : 1);
    const from: Vec = [u * 0.022, -0.115, 0];
    pieces.push({ cut: "feather2", from, to: [from[0] + Math.sin(angle) * long, from[1] - Math.cos(angle) * long, -0.012], across: [Math.cos(angle) * 0.05, Math.sin(angle) * 0.05, 0] });
  }

  for (const side of [-1, 1]) {
    const shut = beating + Math.max(0, steer * side) * 0.16 * open;
    /** From the plane of the wing (out, ahead) to the air */
    const inner = (u: number, v: number): Vec => [side * u * Math.cos(lift), v, u * Math.sin(lift)];
    const outer = (u: number, v: number): Vec => [side * u * Math.cos(lift + late), v, u * Math.sin(lift + late)];
    const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const bone = (length: number, from: number, to: number): [number, number] => {
      const angle = mix(from, to, shut) * RAD;
      return [Math.cos(angle) * length, Math.sin(angle) * length];
    };
    const shoulder: Vec = [side * 0.035, 0.085, 0.01];
    const arm = bone(0.115, 24, -58);
    const fore = bone(0.15, 2, 57);
    const hand = bone(0.085, -14, -74);
    const elbow = add(shoulder, inner(...arm));
    const wrist = add(elbow, inner(...fore));
    const tip = add(wrist, outer(...hand));
    const along = (a: Vec, b: Vec, t: number): Vec => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

    /** A feather that comes out of `from`, at that angle in the plane of the wing */
    const feather = (cut: string, from: Vec, angle: number, long: number, wide: number, plane: typeof inner) => {
      const [c, s] = [Math.cos(angle * RAD), Math.sin(angle * RAD)];
      pieces.push({ cut, from, to: add(from, plane(c * long, s * long)), across: plane(-s * wide * side, c * wide * side).map((n, i) => (i === 0 ? n * 1 : n)) as Vec });
    };
    // The long ones, from the outside to the inside
    for (let i = 9; i >= 0; i--) {
      const u = i / 9;
      feather(`feather${(i + (side > 0 ? 0 : 1)) % 3}`, along(wrist, tip, 0.1 + u * 0.9), mix(mix(-86, -10, u ** 1.15), mix(-93, -84, u), shut), LONG[i] * (BROKEN[`${side}:${i}`] ?? 1), 0.052, outer);
    }
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      feather(`feather${(i * 2 + 1) % 3}`, along(wrist, elbow, u), mix(mix(-84, -95, u), mix(-93, -88, u), shut), mix(0.2, 0.184, u) * (BROKEN[`${side}:s${i}`] ?? 1), 0.056, inner);
    }
    for (let i = 0; i < 5; i++) feather("feather2", along(elbow, shoulder, i / 5), mix(-96, -86, shut), mix(0.182, 0.16, i / 4), 0.06, inner);
    // Two rows of short ones, that cover where the others come out
    for (let i = 8; i >= 0; i--) feather("covert", along(wrist, tip, 0.05 + (i / 8) * 0.9), mix(mix(-86, -22, i / 8), -90, shut), 0.104, 0.043, outer);
    for (let i = 0; i < 9; i++) feather("covert", along(wrist, elbow, i / 8), mix(-88, -90, shut), 0.112, 0.048, inner);
    for (let i = 0; i < 5; i++) feather("covert", along(elbow, shoulder, i / 4), -92, 0.112, 0.052, inner);
    for (let i = 0; i < 8; i++) feather("covert", along(wrist, elbow, i / 7), -88, 0.054, 0.036, inner);

    const patch = (from: Vec, to: Vec, wide: number, plane: typeof inner, [u, v]: [number, number]) => {
      const length = Math.hypot(u, v);
      const over = (n: number): Vec => add(from, [(to[0] - from[0]) * n, (to[1] - from[1]) * n - wide * 0.16, (to[2] - from[2]) * n]);
      pieces.push({ cut: "crow_arm", from: over(-0.14), to: over(1.14), across: plane((-v / length) * wide * side, (u / length) * wide * side) });
    };
    patch(tip, wrist, 0.036, outer, [-hand[0], -hand[1]]);
    patch(wrist, elbow, 0.05, inner, [-fore[0], -fore[1]]);
    patch(elbow, shoulder, 0.064, inner, [-arm[0], -arm[1]]);
  }

  pieces.push({ cut: "crow_body", from: [0, 0.155, 0.02], to: [0, -0.225, 0], across: [0.165, 0, 0] });
  const [c, s] = [Math.cos(look), Math.sin(look)];
  const neck: Vec = [0, 0.095, 0.03];
  pieces.push({ cut: "crow_head", from: [neck[0] + s * 0.175, neck[1] + c * 0.175, 0.02], to: [neck[0] - s * 0.022, neck[1] - c * 0.022, 0.03], across: [c * 0.118, -s * 0.118, 0] });
  return pieces;
}
