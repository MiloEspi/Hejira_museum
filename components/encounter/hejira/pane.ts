import layers from "./layers.json";
import places from "./places.json";
import { ramp, type Scene } from "./play";
import { GLASS, LAYER, MUSIC, PLACE, SNOW, VEIL } from "./shaders";

const WIDTH = 1600;
const HEIGHT = 1000;
type Name = keyof typeof layers;
type Box = [number, number, number, number];
type Colour = [number, number, number];

/** The wipers of her car: where each one turns, how far it reaches and how far it goes. They open from the middle, like two arms. */
const WIPERS = { at: [418, 1182, 724], size: 1.06, swings: 1.86 } as const;
/** What the wheel turns around */
const HUB = [500, 880] as const;
/** On its sheet the wheel is painted this much higher, so that the sleeves don’t end at the edge */
const UP = 60;

const SHEET: Box = [0, 0, WIDTH, HEIGHT];
const DAY: Colour = [1, 1, 1];
/** The pane of the café that is always misted over, on the sheet */
export const MISTED: Box = [128, 62, 276, 700];

/** Where each thing is in things.webp, and where it touches the ground */
const THINGS = {
  pole: { cut: [0, 60, 345, 930], foot: [160, 980] },
  pine: { cut: [350, 290, 420, 700], foot: [560, 960] },
  sign: { cut: [780, 560, 360, 440], foot: [960, 980] },
  fence: { cut: [1140, 740, 400, 260], foot: [1330, 980] },
} as const;
/** What goes by, again and again: how far along the road, how far to the side, and how big */
const SIDES: { thing: keyof typeof THINGS; at: number; side: number; size: number }[] = [
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ thing: "pole" as const, at: i, side: 1050, size: 1 })),
  ...[0.3, 0.72, 1.4, 1.9, 2.6, 3.1, 3.45, 4.2, 4.8, 5.5].map((at, i) => ({ thing: "pine" as const, at, side: (i % 3 ? -1 : 1) * (1250 + ((i * 370) % 900)), size: 0.75 + ((i * 7) % 5) * 0.12 })),
  ...[0.1, 0.55, 1.0, 2.15, 2.4, 2.85, 4.4, 4.65, 5.1].map((at) => ({ thing: "fence" as const, at, side: -1000, size: 0.8 })),
  { thing: "sign", at: 3.8, side: -960, size: 0.8 },
];
const ROAD = 6;

/** The lace: which ribbon of the sheet, where it hangs, how wide, how far down, and how late */
const RIBBONS = [
  { cut: [370, 0, 250, 1000], x: 470, wide: 104, long: 420, late: 0.3 },
  { cut: [670, 0, 320, 1000], x: 1290, wide: 150, long: 470, late: 0.2 },
  { cut: [30, 0, 290, 1000], x: 590, wide: 168, long: 560, late: 0 },
  { cut: [370, 0, 250, 1000], x: 1090, wide: 136, long: 600, late: 0.12 },
  { cut: [670, 0, 320, 1000], x: 832, wide: 196, long: 640, late: 0.06 },
] as const;
const BOLT = [1030, 290, 500, 130] as const;
const FRAMES = 12;

/** The two roads of the valley. Z is how far on the ground; they are painted with these same numbers in hejira_b.py. */
const winding = (z: number) => -240 + 560 * Math.sin(2.35 * (z - 1) + 3.5);
/** How far one gets on the road that winds, when the same has been driven on both */
const BENDS = (() => {
  const far = [1.1];
  while (far[far.length - 1] < 8.5) { const z = far[far.length - 1]; far.push(z + 0.02 / Math.hypot(1, (560 * 2.35 * Math.cos(2.35 * (z - 1) + 3.5)) / 766.5)); }
  return far;
})();

/** Where the Sun is, and the ways around it: how wide, how high. And who goes on each one, how big, how fast and from where. */
const SUN = [800, 318] as const;
const TILT = -0.157;
const WAYS = [
  { who: "p0", rx: 150, ry: 50, size: 0.42, speed: 0.2, from: 1.9 },
  { who: "p1", rx: 222, ry: 76, size: 0.5, speed: 0.15, from: 1.2 },
  { who: "earth", rx: 312, ry: 108, size: 0.62, speed: 0.045, from: 0.3 },
  { who: "p3", rx: 420, ry: 146, size: 0.52, speed: 0.07, from: 2.5 },
  { who: "p4", rx: 560, ry: 196, size: 0.78, speed: 0.04, from: 3.5 },
  { who: "p5", rx: 720, ry: 250, size: 0.66, speed: 0.03, from: 5.6 },
] as const;
type Bit = keyof typeof places.bits;
/** The dust in the light of the church, and where each speck goes when it turns out to be a world */
const DUST = Array.from({ length: 64 }, (_, i) => {
  const r = (n: number) => { const v = Math.sin((i + 1) * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
  return { x: 590 + 420 * r(1), y: 480 + 300 * r(2), way: 340 + 420 * r(3), angle: 6.283 * r(4), size: 0.16 + 0.3 * r(5), late: r(6) * 0.4, drift: r(7) * 6.28 };
});

/** The drawings that are seen at each moment. Only those are kept in memory, and the next ones. */
function needs(scene: Scene): Name[] {
  const { place, second: t } = scene;
  if (place === "road") return ["road", "things", "hood", "wiper", "dash", "wheel"];
  if (place === "cafe") return [
    "sky", "street", "cafe", "her", "him",
    ...(scene.clouds > 0 ? ["clouds" as const] : []), ...(scene.dusk > 0 ? ["dusk" as const] : []),
    ...(t > 84 && t < 97 ? ["walkers" as const] : []), ...(t > 96 && t < 300 ? ["lace" as const, "waltz" as const] : []), ...(t > 300 ? ["back" as const] : []),
  ];
  if (place === "car") return ["door", "bits", ...(t < 146 ? ["valley" as const] : ["wood0" as const, "wood1" as const, "near" as const])];
  if (place === "table") return ["street", "counter", "hers", "his", "bits"];
  if (place === "room") return ["field0", "steps0", "sill", "her", ...(t > 205 ? ["field1" as const, "steps1" as const, "book" as const] : [])];
  if (place === "church") return ["vitral", "church", "bits", ...(t > 262 ? ["space" as const] : [])];
  return ["city", "bits", "hotel", "her"];
}
/** Where there is a narrow pane to write on */
export const isMisted = ({ place, space }: Scene) => place === "cafe" || place === "car" || place === "room" || (place === "hotel" && space === 0);
/** These are seen bigger than they are, so they are kept as they come */
const WHOLE: Name[] = ["road", "things", "walkers", "lace", "waltz", "bits"];

export interface Pane {
  /** Asks for the drawings of these moments, and lets go of all the others */
  want(scenes: Scene[]): void;
  /** True when everything that this moment shows is here */
  has(scene: Scene): boolean;
  resize(width: number, height: number, density: number): void;
  /** `seconds` moves what doesn’t depend on the song: the snow, the steam */
  draw(scene: Scene, seconds: number, veil?: number, slide?: number): void;
  write(x: number, y: number, begins: boolean): void;
  /** True while there is still something written on the misted pane */
  written(): boolean;
  dispose(): void;
}

/** The window, painted layer by layer: first what is outside, then the glass, and the frame on top. */
export function createPane(canvas: HTMLCanvasElement, widest: number, onArrive: () => void, onFail: (error: unknown) => void): Pane {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "low-power" })!;

  const program = (paint: string) => {
    const made = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, PLACE], [gl.FRAGMENT_SHADER, paint]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    const places: Record<string, WebGLUniformLocation> = {};
    for (let i = 0; i < gl.getProgramParameter(made, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(made, i)!;
      places[name] = gl.getUniformLocation(made, name)!;
    }
    return { made, places };
  };
  type Program = ReturnType<typeof program>;
  const [layer, snow, music, glass, veil] = [LAYER, SNOW, MUSIC, GLASS, VEIL].map(program);
  gl.bindVertexArray(gl.createVertexArray());
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const texture = (min: number, mag: number, wrap: number) => {
    const made = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return made;
  };

  // The dice of the snow. Always the same ones, so that it falls the same way every time.
  let seed = 1976;
  const dice = new Uint8Array(256 * 256 * 4).map(() => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed >>> 24; });
  const noise = texture(gl.LINEAR, gl.LINEAR, gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, dice);

  // What is outside is painted apart, to be able to blur it
  const outside = texture(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE);
  const away = gl.createFramebuffer();
  let [across, down] = [0, 0];

  // What a finger writes on the misted pane
  const finger = document.createElement("canvas");
  finger.width = 276; finger.height = 700;
  const pen = finger.getContext("2d", { willReadFrequently: false })!;
  const marks = texture(gl.LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE);
  let strokes: { x: number; y: number; at: number; begins: boolean }[] = [];
  const LASTS = 9000;
  let blank = false;

  const art: Partial<Record<Name, WebGLTexture>> = {};
  let wanted = new Set<Name>();
  const coming = new Set<Name>();
  const load = async (name: Name) => {
    const answer = await fetch(`/illustrations/hejira/${name}.webp`);
    if (!answer.ok) throw new Error(name);
    const blob = await answer.blob();
    const whole = await createImageBitmap(blob, { premultiplyAlpha: "premultiply" });
    // No bigger than the window: all of them together would not fit in the memory of a small computer
    const wide = WHOLE.includes(name) ? Math.min(whole.width, widest < 1300 ? 1400 : 2400) : Math.round(Math.min(whole.width, (widest * layers[name][2]) / WIDTH));
    const image = wide < whole.width
      ? await createImageBitmap(whole, { resizeWidth: wide, resizeHeight: Math.round((wide * whole.height) / whole.width), resizeQuality: "high", premultiplyAlpha: "premultiply" })
      : whole;
    if (gl.isContextLost() || !wanted.has(name)) { whole.close(); image.close(); return; }
    gl.activeTexture(gl.TEXTURE1);
    art[name] = texture(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    whole.close(); image.close();
  };

  const wear = ({ made, places }: Program, seconds: number) => {
    gl.useProgram(made);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, noise);
    gl.uniform1i(places.uNoise, 0);
    gl.uniform1f(places.uTime, seconds);
    gl.uniform4f(places.uRect, ...SHEET);
    gl.uniform3f(places.uTurn, 0, 0, 0);
  };
  const paint = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  interface Way { at?: Box; cut?: readonly [number, number, number, number]; light?: Colour; alpha?: number; /** Grain by grain, in patches like snow */ patches?: boolean; grain?: [number, number]; turn?: [number, number, number]; sway?: [number, number, number]; zoom?: number }
  /** Paints a layer, or a piece of it. `cut` is measured on the sheet. */
  const put = (name: Name, { at = layers[name] as Box, cut, light = DAY, alpha = 1, patches, grain = [-1, 2], turn = [0, 0, 0], sway = [0, 0, 0], zoom = -1 }: Way = {}) => {
    const p = layer.places;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, art[name] ?? null);
    gl.uniform1i(p.uArt, 1);
    gl.uniform4f(p.uRect, ...at);
    gl.uniform3f(p.uTurn, ...turn);
    if (cut) gl.uniform4f(p.uCut, cut[0] / WIDTH, cut[1] / HEIGHT, cut[2] / WIDTH, cut[3] / HEIGHT);
    else gl.uniform4f(p.uCut, 0, 0, 1, 1);
    gl.uniform4f(p.uLook, ...light, patches ? -alpha : alpha);
    gl.uniform2f(p.uGrain, ...grain);
    gl.uniform3f(p.uSway, ...sway);
    gl.uniform1f(p.uZoom, zoom);
    paint();
  };

  const fall = (seconds: number, speed: number, wind: number, much: number, rushing: boolean) => {
    wear(snow, seconds);
    gl.uniform4f(snow.places.uFall, seconds * speed, seconds * wind, much, rushing ? 1 : 0);
    paint();
  };

  const road = (scene: Scene, seconds: number) => {
    wear(layer, seconds);
    put("road", { zoom: scene.gone * 1.1 });
    const near = SIDES.map((one) => ({ ...one, far: 0.55 + ((((one.at - scene.gone) % ROAD) + ROAD) % ROAD) * 2.6 })).sort((a, b) => b.far - a.far);
    for (const { thing, side, size, far } of near) {
      const { cut, foot } = THINGS[thing];
      const k = size / far;
      const [x, y] = [830 + side / far, 408 + 470 / far];
      put("things", { cut, at: [x + (cut[0] - foot[0]) * k, y + (cut[1] - foot[1]) * k, cut[2] * k, cut[3] * k], alpha: Math.min(1, (0.55 + ROAD * 2.6 - far) / 3) });
    }
    put("hood");
  };

  const street = (scene: Scene, seconds: number, slide: number) => {
    const { light } = scene;
    wear(layer, seconds);
    put("sky", { light });
    if (scene.clouds > 0) put("clouds", { at: [-70 + 40 * Math.sin(seconds * 0.05), -330 * (1 - scene.clouds) - 30, 1740, 1000], light, alpha: Math.min(1, scene.clouds * 2.5) });
    put("street", { light, at: [slide * 0.4, 0, WIDTH, HEIGHT] });
    if (scene.back > 0) {
      // They begin at the door of the café, which is below
      const [x, y, wide, high] = layers.back as Box;
      const part = scene.back;
      put("back", { light, at: [x + slide * 0.4, y + high * (1 - part), wide, high * part], cut: [0, HEIGHT * (1 - part), WIDTH, HEIGHT * part] });
    }
    if (scene.dusk > 0) put("dusk", { alpha: scene.dusk });
    if (scene.lace > 0 && scene.torn < 1) {
      RIBBONS.forEach(({ cut, x, wide, long, late }, i) => {
        const out = Math.min(1, Math.max(0, (scene.lace - late) / 0.7));
        if (!out) return;
        const length = long * out;
        const shown = Math.min(1, length / (wide * (1000 / cut[2])));
        const white: Colour = i < 2 ? [0.72, 0.78, 0.88] : [0.9, 0.93, 0.98];
        const grain: [number, number] = [scene.torn * 1.1 - 0.05, 2];
        put("lace", { cut: [cut[0], 1000 * (1 - shown), cut[2], 1000 * shown], at: [x - wide / 2, 118, wide, length], light: white, patches: true, grain, sway: [0.055, 0.012, seconds * 1.1 + i * 2] });
        put("lace", { cut: BOLT, at: [x - wide * 0.7, 84, wide * 1.4, wide * 0.36], light: white, patches: true, grain, alpha: Math.min(1, out * 4) });
      });
    }
    if (scene.dancer > 0) {
      const turns = (seconds * 0.27 * FRAMES) % FRAMES;
      // She holds each step, and then goes quickly to the next: with both at once she would have four arms
      const [now, blend] = [Math.floor(turns), ramp(0.55, 1, turns % 1)];
      const big = 1.62;
      const [x, y] = [800 + 80 * Math.sin(seconds * 0.55), 716 + 14 * Math.sin(seconds * 1.1)];
      const dressed = scene.dancer * 1.15 - 0.05;
      const frame = (which: number, grain: [number, number], patches = false) => {
        const [column, row] = [which % 6, Math.floor(which / 6)];
        put("waltz", { cut: [2 + column * 266, row * 500, 266, 500], at: [x - 133 * big, y - 478 * big, 266 * big, 500 * big], light: [0.93, 0.95, 1], grain, patches });
      };
      // She is made of snow: first she gathers, and then each step comes out of the one before it, grain by grain
      if (dressed < 1) frame(now, [-1, dressed], true);
      else { frame(now, [blend, 2]); frame((now + 1) % FRAMES, [-1, blend]); }
    }
  };

  /** One of the small things, with the point `fx, fy` of it at `x, y` */
  const bit = (which: Bit, x: number, y: number, size: number, way: Way & { fx?: number; fy?: number; flip?: boolean } = {}) => {
    const [left, top, wide, high] = places.bits[which];
    const { fx = 0.5, fy = 0.5, flip, ...rest } = way;
    put("bits", { cut: flip ? [left + wide, top, -wide, high] : [left, top, wide, high], at: [x - wide * size * (flip ? 1 - fx : fx), y - high * size * fy, wide * size, high * size], ...rest });
  };

  const valley = (scene: Scene, seconds: number) => {
    wear(layer, seconds);
    put("valley", { light: scene.light });
    const cars = scene.cars.map((way, i) => {
      const gone = Math.max(0, way);
      const z = i ? BENDS[Math.min(BENDS.length - 1, Math.floor((gone * 12) / 0.02))] : 1.1 + gone * 6.9;
      return { x: 1000 + (i ? winding(z) : 240) / z, y: 239.5 + 766.5 / z, z, lean: i ? 0.05 * Math.cos(2.35 * (z - 1) + 3.5) : 0 };
    }).sort((a, b) => b.z - a.z);
    for (const { x, y, z, lean } of cars) bit("away", x, y + 6 / z, 0.62 / z, { fy: 0.9, light: scene.light, turn: [x, y, lean], alpha: Math.min(1, (8.6 - z) / 0.8) });
  };

  const wood = (scene: Scene, seconds: number, slide: number) => {
    const { light, pan } = scene;
    const x = -WIDTH * pan + slide * 0.4;
    wear(layer, seconds);
    if (pan < 1) put("wood0", { light, at: [x, 0, WIDTH, HEIGHT] });
    if (pan > 0) put("wood1", { light, at: [x + WIDTH - 0.5, 0, WIDTH, HEIGHT] });
    // The breath of each of them goes its own way
    if (pan < 0.6) for (const [at, side, late] of [[812, -1, 0], [1118, 1, 1.9]] as const) {
      const t = (seconds * 0.3 + late) % 1;
      bit("puff", at + x + side * (26 + 52 * t), 268 - 46 * t, 0.12 + 0.24 * t, { alpha: 0.8 * Math.sin(Math.PI * t) });
    }
    if (scene.music > 0) {
      wear(music, seconds);
      gl.uniform4f(music.places.uFall, 0, 0, scene.music, 0);
      paint();
    }
    if (pan > 0) { wear(layer, seconds); put("near", { light, at: [WIDTH * 1.55 * (1 - pan), 0, WIDTH, HEIGHT] }); }
  };

  const field = (scene: Scene, seconds: number, slide: number) => {
    const { light, pan, steps } = scene;
    const x = -WIDTH * pan + slide * 0.4;
    wear(layer, seconds);
    (["field0", "field1"] as const).forEach((name, i) => { if (i ? pan > 0 : pan < 1) put(name, { light, at: [x + i * (WIDTH - 0.5), 0, WIDTH, HEIGHT] }); });
    (["steps0", "steps1"] as const).forEach((name, i) => {
      const [left, top, wide, high] = layers[name] as Box;
      const part = Math.min(1, Math.max(0, (steps - i * WIDTH - left) / wide));
      if (part > 0 && (i ? pan > 0 : pan < 1)) put(name, { light, at: [x + i * WIDTH + left, top, wide * part, high], cut: [0, 0, WIDTH * part, HEIGHT] });
    });
  };

  const city = (scene: Scene, seconds: number, slide: number) => {
    wear(layer, seconds);
    const x0 = slide * 0.4;
    put("city", { at: [x0, 0, WIDTH, HEIGHT] });
    if (scene.flags <= 0) return;
    places.stacks.forEach(([x, y, k], i) => bit("flag", x + x0, y, 0.52 * k * (0.5 + 0.5 * scene.flags), { fx: 0.01, fy: 0.72, alpha: scene.flags * 0.95, sway: [0.11, -0.019, seconds * 2.1 + i * 1.7] }));
    // The same, the other way round, in the mirrors of the bank
    [[1036, 452], [1112, 544], [1228, 492]].forEach(([x, y], i) => bit("flag", x + x0, y, 0.17, { fx: 0.01, fy: 0.72, flip: true, alpha: scene.flags * 0.75, light: [0.72, 0.78, 0.95], sway: [0.11, -0.05, -seconds * 2.1 + i] }));
  };

  /** From the dust of the church to everything else */
  const space = (scene: Scene, seconds: number) => {
    const { second: t, space: out, near } = scene;
    const turned = (rx: number, ry: number, angle: number) => {
      const [x, y] = [rx * Math.cos(angle), ry * Math.sin(angle)];
      return [SUN[0] + x * Math.cos(TILT) - y * Math.sin(TILT), SUN[1] + x * Math.sin(TILT) + y * Math.cos(TILT)] as const;
    };
    const home = WAYS[2];
    const at = turned(home.rx, home.ry, home.from + home.speed * (t - 268));
    // We come down to the one where she lives
    const k = 1 + 0.75 * near;
    const [ox, oy] = [at[0] + (800 - at[0]) * near - at[0] * k, at[1] + (440 - at[1]) * near - at[1] * k];
    const P = (x: number, y: number) => [x * k + ox, y * k + oy] as const;
    wear(layer, seconds);
    if (out > 0) put("space", { at: [ox, oy, WIDTH * k, HEIGHT * k], patches: out < 1, grain: [-1, out * 1.15 - 0.05] });
    for (const { x, y, way, angle, size, late, drift } of DUST) {
      const go = ramp(late, late + 0.6, out);
      const [fx, fy] = [x + 26 * Math.sin(seconds * 0.25 + drift), y + 18 * Math.cos(seconds * 0.2 + drift)];
      const [wx, wy] = turned(way, way * 0.35, angle + (t - 268) * (9 / way));
      const [px, py] = P(fx + (wx - fx) * go, fy + (wy - fy) * go);
      bit("mote", px, py, size * (1 + 0.3 * near), { alpha: (0.5 + 0.4 * Math.sin(seconds * 0.9 + drift * 3)) * (1 - 0.35 * go) * ramp(252, 262, t) });
    }
    if (out <= 0.3) return;
    const born = ramp(0.3, 1, out);
    const bodies = WAYS.map(({ who, rx, ry, size, speed, from }) => { const angle = from + speed * (t - 268); const [x, y] = turned(rx, ry, angle); return { who: who as Bit, x, y, size: size * (0.86 + 0.16 * Math.sin(angle)), front: Math.sin(angle) }; }).sort((a, b) => a.front - b.front);
    const sun = () => { const [x, y] = P(...SUN); bit("sun", x, y, 0.56 * k * born, { turn: [x, y, seconds * 0.03] }); };
    let shone = false;
    for (const { who, x, y, size, front } of bodies) {
      if (!shone && front > 0) { sun(); shone = true; }
      const [px, py] = P(x, y);
      if (who === "earth") {
        // Somebody else’s world, always as near as this, and the thread between the two
        const [ux, uy] = [px + 118 * k * Math.cos(0.5 + seconds * 0.05), py - 62 * k];
        if (scene.tied > 0) {
          const [dx, dy] = [ux - px, uy - py];
          const [far, lean] = [Math.hypot(dx, dy), Math.atan2(dy, dx)];
          put("bits", { cut: [140, 20, 420 * scene.tied, 80], at: [px, py - 11 * k, far * scene.tied, 22 * k], turn: [px, py, lean] });
        }
        bit("other", ux, uy, 0.42 * k * born);
        const m = seconds * 0.5;
        bit("moon", px - 52 * k * Math.cos(m), py + 20 * k * Math.sin(m), 0.16 * k * born);
      }
      bit(who, px, py, size * k * born);
    }
    if (!shone) sun();
  };

  const crowd = (scene: Scene, seconds: number) => {
    const cuts = [[8, 0, 340, 1000], [350, 0, 500, 1000], [851, 0, 425, 1000], [1288, 0, 304, 1000]] as const;
    wear(layer, seconds);
    for (const { which, x, step, flip } of scene.walkers) {
      const cut = cuts[which];
      const sway = Math.sin(step * 7.4);
      const box: Box = [x, 980 - 1138 + Math.abs(sway) * 9, cut[2] * 1.15, 1150];
      put("walkers", { cut: flip ? [cut[0] + cut[2], 0, -cut[2], 1000] : cut, at: box, light: [scene.light[0] * 0.92, scene.light[1] * 0.92, scene.light[2] * 0.95], turn: [x + box[2] / 2, 980, sway * 0.012] });
    }
  };

  /** All of one window. `half`: how far it is moved on the canvas, and the piece of it that is painted */
  const whole = (scene: Scene, seconds: number, white: number, slide: number, half?: [number, number, number]) => {
    const { place } = scene;
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, away);
    gl.viewport(0, 0, across, down);
    if (place === "road") road(scene, seconds);
    else if (place === "cafe") street(scene, seconds, slide);
    else if (place === "car") { if (scene.second < 146) valley(scene, seconds); else wood(scene, seconds, slide); }
    else if (place === "room") field(scene, seconds, slide);
    else if (place === "hotel") city(scene, seconds, slide);
    else { wear(layer, seconds); if (place === "table") put("street", { light: scene.light, at: [-160, -640, 1920, 1200] }); else put("vitral", { light: scene.light }); }
    if (place === "road") fall(seconds, 0.75, 0, scene.falling * 0.62, true);
    else if (scene.falling > 0) fall(seconds, 74, 13, scene.falling, false);
    if (scene.walkers.length) crowd(scene, seconds);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, outside);
    gl.generateMipmap(gl.TEXTURE_2D);

    // The marks on the misted pane close again by themselves
    const now = performance.now();
    strokes = strokes.filter(({ at }) => now - at < LASTS);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, marks);
    if (strokes.length || !blank) {
      blank = !strokes.length;
      pen.fillStyle = "#000";
      pen.fillRect(0, 0, 276, 700);
      pen.lineCap = "round";
      strokes.forEach((to, i) => {
        const from = to.begins ? to : strokes[i - 1] ?? to;
        const left = 1 - (now - to.at) / LASTS;
        pen.strokeStyle = `rgba(255,255,255,${Math.min(1, left * 2)})`;
        pen.lineWidth = 9 + 8 * left;
        pen.beginPath(); pen.moveTo(from.x, from.y); pen.lineTo(to.x, to.y + 0.1); pen.stroke();
      });
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, finger);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (half) { gl.enable(gl.SCISSOR_TEST); gl.scissor(half[1], 0, half[2], canvas.height); }
    gl.viewport(half ? Math.round(half[0]) : 0, 0, canvas.width, canvas.height);
    wear(glass, seconds);
    const g = glass.places;
    gl.uniform1i(g.uOutside, 2);
    gl.uniform1i(g.uWritten, 3);
    (["her", "him"] as const).forEach((who, i) => { gl.activeTexture(gl.TEXTURE4 + i); gl.bindTexture(gl.TEXTURE_2D, art[who] ?? null); });
    gl.uniform1i(g.uHer, 4);
    gl.uniform1i(g.uHim, 5);
    gl.uniform4f(g.uHerAt, ...(layers.her as Box));
    gl.uniform4f(g.uHimAt, ...(layers.him as Box));
    gl.uniform4f(g.uMirror, art.her ? scene.her : 0, art.him ? scene.him : 0, ...scene.mirror);
    gl.uniform4f(g.uPane, scene.glass, scene.mist, 0.92, 0);
    gl.uniform4f(g.uWipe, scene.wipes, scene.still, WIPERS.swings, place === "road" ? 1 : 0);
    gl.uniform4f(g.uAxis, ...WIPERS.at, WIPERS.size);
    if (isMisted(scene)) gl.uniform4f(g.uMisted, ...MISTED);
    else gl.uniform4f(g.uMisted, -9, -9, 1, 1);
    paint();

    wear(layer, seconds);
    if (place === "road") {
      const angle = -WIPERS.swings * (0.5 - 0.5 * Math.cos(scene.wipes * 2 * Math.PI));
      const [left, top, wide, high] = (layers.wiper as Box).map((v, i) => WIPERS.size * (v - [100, 500, 0, 0][i])) as Box;
      const [one, other, y] = WIPERS.at;
      put("wiper", { at: [other - left - wide, y + top, wide, high], cut: [WIDTH, 0, -WIDTH, HEIGHT], turn: [other, y, -angle] });
      put("wiper", { at: [one + left, y + top, wide, high], turn: [one, y, angle] });
      put("dash");
      // Her hands are never quite still
      const [x, above, ...size] = layers.wheel as Box;
      put("wheel", { at: [x, above + UP, ...size], turn: [...HUB, 0.022 * Math.sin(scene.gone * 1.9) + 0.012 * Math.sin(scene.gone * 4.3 + 1)] });
    } else if (place === "cafe") {
      const dim = 1 - 0.3 * scene.dusk;
      put("cafe", { light: [dim, dim * 0.98, dim] });
    } else if (place === "car") put("door", { light: scene.light });
    else if (place === "hotel") put("hotel");
    else if (place === "room") {
      put("sill", { light: scene.light });
      if (scene.notebook > 0) {
        const [, , wide, high] = layers.book as Box;
        put("book", { light: scene.light, at: [1020, 620 + 420 * (1 - scene.notebook), wide * 0.66, high * 0.66], turn: [1190, 860, 0.1 * (1 - scene.notebook)] });
      }
    } else if (place === "table") {
      put("counter", { light: scene.light });
      // What a touch does, in the coffee and in her hand
      const [x, y] = [1068, 442];
      if (scene.tremble > 0) for (const late of [0, 0.5]) {
        const t = (seconds * 0.75 + late) % 1;
        bit("ring", x, y, 0.2 + 0.75 * t, { alpha: scene.tremble * (1 - t) });
      }
      const shake = scene.tremble * Math.sin(seconds * 27);
      const [hx, hy, ...hers] = layers.hers as Box;
      put("hers", { light: scene.light, at: [hx + 1.8 * shake, hy + 1.1 * scene.tremble * Math.sin(seconds * 34), ...hers], turn: [760, 1000, 0.003 * shake] });
      const [sx, sy, ...his] = layers.his as Box;
      if (scene.hand > 0) put("his", { light: scene.light, at: [sx - 820 * (1 - scene.hand), sy + 90 * (1 - scene.hand), ...his], turn: [0, 760, 0.1 * (1 - scene.hand)] });
    } else {
      if (scene.space < 1) {
        put("church", { light: [1, 1, 1] });
        scene.flames.forEach((alive, i) => {
          const [x, y, k] = places.candles[i];
          if (alive > 0) bit("flame", x, y + 4, 0.46 * k * alive, { fy: 0.78, turn: [x, y, 0.07 * Math.sin(seconds * 3.1 + i * 2.3) + 0.04 * Math.sin(seconds * 7.3 + i)], sway: [0.05, 0.05, seconds * 5 + i] });
        });
      }
      if (art.space || scene.space <= 0) space(scene, seconds);
    }
    wear(veil, seconds);
    const own = scene.veil >= white;
    gl.uniform4f(veil.places.uVeil, own ? scene.veil : white, own ? scene.opens : 1, place === "cafe" ? 1 : 0, 0);
    paint();
  };

  return {
    want(scenes) {
      if (gl.isContextLost()) return;
      const all = new Set(scenes.flatMap(needs));
      if (all.size === wanted.size && [...all].every((name) => wanted.has(name))) return;
      wanted = all;
      for (const name of Object.keys(art) as Name[]) if (!wanted.has(name)) { gl.deleteTexture(art[name]!); delete art[name]; }
      for (const name of wanted) {
        if (art[name] || coming.has(name)) continue;
        coming.add(name);
        load(name).then(onArrive, onFail).finally(() => coming.delete(name));
      }
    },
    has: (scene) => needs(scene).every((name) => art[name]),
    resize(width, height, density) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      [across, down] = [Math.min(1600, canvas.width), Math.min(1000, canvas.height)];
      gl.bindTexture(gl.TEXTURE_2D, outside);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, across, down, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, away);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, outside, 0);
    },
    draw(scene, seconds, white = 0, slide = 0) {
      if (gl.isContextLost()) return;
      const { halves } = scene;
      if (halves <= 0) { whole(scene, seconds, white, slide); return; }
      // The first verse on one side and the last one on the other: the same picture, and each half goes to its place
      const [w, h] = [canvas.width, canvas.height];
      const middle = Math.round(w / 2);
      gl.enable(gl.SCISSOR_TEST);
      whole({ ...scene, back: scene.back * (1 - ramp(0.1, 0.6, halves)), him: 0 }, seconds, white, slide, [-0.35 * halves * w, 0, middle]);
      whole(scene, seconds, white, slide, [0.15 * halves * w, middle, w - middle]);
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, w, h);
      wear(layer, seconds);
      const wide = 24 * Math.min(1, halves * 3);
      put("cafe", { cut: [404, 62, 24, 700], at: [800 - wide / 2, 0, wide, HEIGHT] });
    },
    write(x, y, begins) { strokes.push({ x: x - MISTED[0], y: y - MISTED[1], at: performance.now(), begins }); },
    written: () => strokes.length > 0 || !blank,
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
