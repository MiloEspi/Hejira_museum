import layers from "./layers.json";
import { ramp, type Scene } from "./play";
import { GLASS, LAYER, PLACE, SNOW, VEIL } from "./shaders";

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

export interface Pane {
  ready: Promise<void>;
  resize(width: number, height: number, density: number): void;
  /** `seconds` moves what doesn’t depend on the song: the snow, the steam */
  draw(scene: Scene, seconds: number, veil?: number, slide?: number): void;
  write(x: number, y: number, begins: boolean): void;
  /** True while there is still something written on the misted pane */
  written(): boolean;
  dispose(): void;
}

/** The window, painted layer by layer: first what is outside, then the glass, and the frame on top. */
export function createPane(canvas: HTMLCanvasElement, small: boolean): Pane {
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
  const [layer, snow, glass, veil] = [LAYER, SNOW, GLASS, VEIL].map(program);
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

  const art = {} as Record<Name, WebGLTexture>;
  const load = async (name: Name) => {
    const answer = await fetch(`/illustrations/hejira/${name}.webp`);
    if (!answer.ok) throw new Error(name);
    const blob = await answer.blob();
    const whole = await createImageBitmap(blob, { premultiplyAlpha: "premultiply" });
    const image = small && whole.width > 1400
      ? await createImageBitmap(whole, { resizeWidth: 1400, resizeHeight: Math.round((1400 * whole.height) / whole.width), resizeQuality: "high", premultiplyAlpha: "premultiply" })
      : whole;
    if (gl.isContextLost()) return;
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
    gl.bindTexture(gl.TEXTURE_2D, art[name]);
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

  return {
    ready: Promise.all((Object.keys(layers) as Name[]).map(load)).then(() => {}),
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
      gl.bindFramebuffer(gl.FRAMEBUFFER, away);
      gl.viewport(0, 0, across, down);
      if (scene.road) road(scene, seconds);
      else street(scene, seconds, slide);
      if (scene.road) fall(seconds, 0.75, 0, scene.falling * 0.62, true);
      else fall(seconds, 74, 13, scene.falling, false);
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
      gl.viewport(0, 0, canvas.width, canvas.height);
      wear(glass, seconds);
      const g = glass.places;
      gl.uniform1i(g.uOutside, 2);
      gl.uniform1i(g.uWritten, 3);
      (["her", "him"] as const).forEach((who, i) => { gl.activeTexture(gl.TEXTURE4 + i); gl.bindTexture(gl.TEXTURE_2D, art[who]); });
      gl.uniform1i(g.uHer, 4);
      gl.uniform1i(g.uHim, 5);
      gl.uniform4f(g.uHerAt, ...(layers.her as Box));
      gl.uniform4f(g.uHimAt, ...(layers.him as Box));
      gl.uniform4f(g.uMirror, scene.her, scene.him, ...scene.mirror);
      gl.uniform4f(g.uPane, scene.glass, scene.mist, 0.92, 0);
      gl.uniform4f(g.uWipe, scene.wipes, scene.still, WIPERS.swings, scene.road ? 1 : 0);
      gl.uniform4f(g.uAxis, ...WIPERS.at, WIPERS.size);
      if (scene.road) gl.uniform4f(g.uMisted, -9, -9, 1, 1);
      else gl.uniform4f(g.uMisted, ...MISTED);
      paint();

      wear(layer, seconds);
      if (scene.road) {
        const angle = -WIPERS.swings * (0.5 - 0.5 * Math.cos(scene.wipes * 2 * Math.PI));
        const [left, top, wide, high] = (layers.wiper as Box).map((v, i) => WIPERS.size * (v - [100, 500, 0, 0][i])) as Box;
        const [one, other, y] = WIPERS.at;
        put("wiper", { at: [other - left - wide, y + top, wide, high], cut: [WIDTH, 0, -WIDTH, HEIGHT], turn: [other, y, -angle] });
        put("wiper", { at: [one + left, y + top, wide, high], turn: [one, y, angle] });
        put("dash");
        // Her hands are never quite still
        const [x, above, ...size] = layers.wheel as Box;
        put("wheel", { at: [x, above + UP, ...size], turn: [...HUB, 0.022 * Math.sin(scene.gone * 1.9) + 0.012 * Math.sin(scene.gone * 4.3 + 1)] });
      } else {
        const dim = 1 - 0.3 * scene.dusk;
        put("cafe", { light: [dim, dim * 0.98, dim] });
      }
      wear(veil, seconds);
      const own = scene.veil >= white;
      gl.uniform4f(veil.places.uVeil, own ? scene.veil : white, own ? scene.opens : 1, scene.road ? 0 : 1, 0);
      paint();
    },
    write(x, y, begins) { strokes.push({ x: x - MISTED[0], y: y - MISTED[1], at: performance.now(), begins }); },
    written: () => strokes.length > 0 || !blank,
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
