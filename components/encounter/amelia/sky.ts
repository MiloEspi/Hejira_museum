import type { FlightStep } from "@/lib/last-flight";
import { STARTS, type Spot } from "./schedule";

/*
 * What passes over the map: the light of each hour, the weather of each leg, and what she is singing about.
 * It is painted on a canvas between the map and the route, frame by frame, so it doesn’t depend on CSS animations:
 * the site stops those for whoever asks for less motion, and a computer with its window effects off asks for it without knowing.
 */

type Colour = [r: number, g: number, b: number, a: number];

/* ───────── The light ───────── */

/** The colour that each hour puts over the map */
const HOURS: [hour: number, colour: Colour][] = [
  [0, [10, 20, 50, 0.64]], [4.4, [18, 28, 64, 0.58]], [5.8, [150, 76, 104, 0.38]], [7, [255, 178, 116, 0.2]], [9, [255, 240, 210, 0]],
  [15.5, [255, 236, 200, 0]], [17.6, [255, 170, 84, 0.2]], [19, [186, 72, 74, 0.34]], [20.4, [30, 34, 72, 0.52]], [24, [10, 20, 50, 0.64]],
];
const between = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Colour, b: Colour, t: number) => a.map((v, i) => between(v, b[i], t)) as Colour;

export function lightAt(hour: number): Colour {
  const h = ((hour % 24) + 24) % 24;
  const next = HOURS.findIndex(([at]) => at >= h);
  if (next <= 0) return HOURS[0][1];
  const [[from, a], [to, b]] = [HOURS[next - 1], HOURS[next]];
  return mix(a, b, (h - from) / (to - from));
}

const LANDS = 14;
const LEAVES = 6;
const hoursFrom = (a: number, b: number) => (b - a + 24) % 24;

/** What time it is for her: on the ground the afternoon goes, the night passes and the next day begins */
export function hourAt(steps: FlightStep[], { stop, way, rest }: Spot): number {
  const here = steps[stop];
  const next = steps[stop + 1];
  const lands = here.lands ?? LANDS;
  const leaves = here.leaves ?? LEAVES;
  if (!next) return lands;
  if (way > 0) return leaves + hoursFrom(leaves, next.lands ?? LANDS) * way;
  // The first half of the stop is for reading, by daylight
  return lands + hoursFrom(lands, leaves) * Math.max(0, (rest - 0.3) / 0.7);
}

/* ───────── What she sings ───────── */

export interface Moments {
  /** “It scrambles time and seasons”: how many hours go by at once */
  spin: number;
  /** “I wish that he was here tonight” */
  night: number;
  /** “A ghost of aviation”, “swallowed by the sky” */
  ghost: number;
  swallowed: number;
  /** “Like Icarus ascending” */
  sun: number;
  /** “In clouds at icy altitudes” */
  icy: number;
  /** “And looking down on everything”: the camera goes up until the whole route is seen. Then, “I crashed into his arms”. */
  above: number;
  /** “I dreamed of 747s / over geometric farms” */
  jet: number;
  farms: number;
}

export const QUIET: Moments = { spin: 0, night: 0, ghost: 0, swallowed: 0, sun: 0, icy: 0, above: 0, jet: 0, farms: 0 };

const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** From nothing to all and back to nothing, between two seconds of the song */
const during = (now: number, from: number, to: number, rise = 1.2, fall = 1.2) => smooth((now - from) / rise) * smooth((to - now) / fall);

export function momentsAt(now: number): Moments {
  const s = STARTS;
  return {
    spin: 48 * smooth((now - s[8]) / (s[9] - s[8])),
    night: during(now, s[18] + 1, s[20] + 3, 1.6, 3),
    ghost: during(now, s[24], s[26] + 3, 1.4, 2.4),
    swallowed: during(now, s[25] - 0.4, s[26] + 2.4, 1.8, 2.2),
    sun: during(now, s[27] - 0.6, s[29], 2.4, 2.6),
    icy: during(now, s[32] + 0.6, s[33] + 1.4, 2.4, 2),
    above: during(now, s[33] - 0.2, s[34] + 1.2, 1.8, 1),
    jet: Math.min(1, Math.max(0, (now - s[39]) / 5.6)),
    farms: during(now, s[40] - 1.6, s[41] + 0.6, 2.2, 0.8),
  };
}

/* ───────── The canvas ───────── */

const CLOUDS = ["cloud-1", "cloud-2", "cloud-3", "cloud-4"].map((name) => `/illustrations/amelia/${name}.webp`);
const WEATHER = {
  clear: { cloud: 0.2, rain: 0, sand: 0 },
  cloud: { cloud: 0.62, rain: 0, sand: 0 },
  rain: { cloud: 0.85, rain: 1, sand: 0 },
  sand: { cloud: 0.1, rain: 0, sand: 1 },
};
const skyOf = (step?: FlightStep) => WEATHER[step?.sky ?? "clear"];

/** Always the same numbers, so that nothing jumps: from 0 to 1 */
const dice = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const rgba = ([r, g, b, a]: Colour, k = 1) => `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${a * k})`;

interface Cloud { x: number; y: number; picture: number; size: number; near: number }

export interface View {
  /** Centre of the camera in units of the map, and pixels of the screen for each one */
  x: number;
  y: number;
  scale: number;
  hour: number;
  spot: Spot;
  moments: Moments;
  /** Seconds since the last frame, and whether the wind blows by itself */
  passed: number;
  windy: boolean;
}

export class Sky {
  private context: CanvasRenderingContext2D;
  private pictures: HTMLImageElement[] = [];
  private shadows: HTMLCanvasElement[] = [];
  private weather = { ...WEATHER.clear };
  private seen: { x: number; y: number; scale: number } | null = null;
  private time = 0;
  private clouds: Cloud[] = Array.from({ length: 26 }, (_, i) => ({
    x: dice(i) * 1.6 - 0.3, y: dice(i + 50) * 1.4 - 0.2, picture: i % 4, size: 0.2 + dice(i + 90) * 0.17, near: 1.1 + dice(i + 130) * 0.5,
  }));

  constructor(private canvas: HTMLCanvasElement, private steps: FlightStep[], loaded: () => void) {
    this.context = canvas.getContext("2d")!;
    CLOUDS.forEach((src, i) => {
      const picture = new Image();
      picture.onload = () => {
        // Its shadow on the map is the same cloud, all dark
        const dark = document.createElement("canvas");
        [dark.width, dark.height] = [picture.width, picture.height];
        const ink = dark.getContext("2d")!;
        ink.drawImage(picture, 0, 0);
        ink.globalCompositeOperation = "source-in";
        ink.fillStyle = "#0d2230";
        ink.fillRect(0, 0, dark.width, dark.height);
        this.pictures[i] = picture;
        this.shadows[i] = dark;
        loaded();
      };
      picture.src = src;
    });
  }

  paint({ x, y, scale, hour, spot, moments, passed, windy }: View) {
    const { canvas, context: c, clouds, steps } = this;
    const sharp = Math.min(1.5, window.devicePixelRatio || 1);
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (canvas.width !== Math.round(w * sharp) || canvas.height !== Math.round(h * sharp)) {
      canvas.width = Math.round(w * sharp);
      canvas.height = Math.round(h * sharp);
    }
    c.setTransform(sharp, 0, 0, sharp, 0, 0);
    c.clearRect(0, 0, w, h);
    this.time += windy ? passed : 0;
    const t = this.time;

    // The weather changes little by little, from that of one leg to that of the next
    const wanted = skyOf(steps[spot.way > 0 || spot.rest > 0.75 ? spot.stop + 1 : spot.stop]);
    const pace = 1 - Math.exp(-passed * 1.5);
    for (const key of ["cloud", "rain", "sand"] as const) this.weather[key] = between(this.weather[key], wanted[key], pace);
    const { rain, sand } = this.weather;
    const cover = Math.min(1, this.weather.cloud + moments.swallowed * 0.8 + moments.icy * 0.9 - moments.sun * 0.3);

    if (moments.farms > 0) this.farms(w, h, x, y, scale, moments.farms);
    if (moments.jet > 0 && moments.jet < 1) this.jet(w, h, moments.jet);

    // Clouds: they go past the camera, and the wind takes them to the east
    const moved = this.seen && Math.abs(this.seen.scale - scale) < scale * 0.2 ? { x: (x - this.seen.x) * scale, y: (y - this.seen.y) * scale } : { x: 0, y: 0 };
    this.seen = { x, y, scale };
    const wind = windy ? passed * (6 + rain * 22 + sand * 30) : 0;
    const thick = 1 + (moments.swallowed + moments.icy) * 0.9;
    clouds.forEach((cloud, i) => {
      cloud.x += (wind * cloud.near - moved.x * cloud.near) / w;
      cloud.y -= (moved.y * cloud.near) / h;
      // What goes out at one side comes in at the other
      cloud.x = ((((cloud.x + 0.45) % 1.9) + 1.9) % 1.9) - 0.45;
      cloud.y = ((((cloud.y + 0.35) % 1.7) + 1.7) % 1.7) - 0.35;
      const there = Math.min(1, Math.max(0, cover * clouds.length - i));
      const picture = this.pictures[cloud.picture];
      if (!there || !picture) return;
      const wide = Math.max(w, 620) * cloud.size * thick;
      const tall = (wide * picture.height) / picture.width;
      const [left, top] = [cloud.x * w - wide / 2, cloud.y * h - tall / 2];
      c.globalAlpha = there * 0.26;
      c.drawImage(this.shadows[cloud.picture], left + 14 * cloud.near, top + 30 * cloud.near, wide, tall);
      c.globalAlpha = there * (0.8 + 0.18 * Math.min(1, moments.swallowed + moments.icy));
      c.drawImage(picture, left, top, wide, tall);
    });
    c.globalAlpha = 1;

    const wash = (colour: Colour, k = 1) => { if (colour[3] * k > 0.004) { c.fillStyle = rgba(colour, k); c.fillRect(0, 0, w, h); } };
    if (sand > 0.01) this.sand(w, h, t, sand, wash);
    wash([30, 48, 66, 0.36], rain);
    wash([206, 228, 240, 0.3], moments.icy);
    wash(mix(lightAt(hour), lightAt(23), moments.night));

    if (moments.sun > 0.01) {
      const glow = c.createRadialGradient(w * 0.78, -h * 0.05, 0, w * 0.78, -h * 0.05, w * 0.75);
      glow.addColorStop(0, rgba([255, 246, 196, 0.98], moments.sun));
      glow.addColorStop(0.14, rgba([255, 214, 110, 0.8], moments.sun));
      glow.addColorStop(0.5, rgba([255, 150, 70, 0.34], moments.sun));
      glow.addColorStop(1, rgba([255, 130, 60, 0], moments.sun));
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);
    }
    if (rain > 0.01) this.rain(w, h, t, rain);
  }

  private rain(w: number, h: number, t: number, much: number) {
    const { context: c } = this;
    const drops = Math.round((w * h) / 2600);
    c.lineWidth = 1.3;
    for (const [part, colour] of [[0, "rgba(214, 232, 236, 0.62)"], [1, "rgba(140, 176, 190, 0.6)"]] as const) {
      c.strokeStyle = colour;
      c.beginPath();
      for (let i = part; i < drops * much; i += 2) {
        const long = 14 + dice(i + 7) * 20;
        const fall = 430 + dice(i + 3) * 260;
        const down = (dice(i) * (h + 60) + t * fall) % (h + 60) - 40;
        const across = ((dice(i + 500) * (w + 200) - t * fall * 0.28) % (w + 200) + w + 200) % (w + 200) - 60;
        c.moveTo(across, down);
        c.lineTo(across - long * 0.28, down + long);
      }
      c.stroke();
    }
  }

  private sand(w: number, h: number, t: number, much: number, wash: (colour: Colour, k?: number) => void) {
    const { context: c } = this;
    wash([224, 164, 84, 0.5], much);
    for (let i = 0; i < 9; i++) {
      const r = w * (0.16 + dice(i + 20) * 0.16);
      const cx = ((dice(i) * (w + 2 * r) + t * (50 + dice(i + 4) * 60)) % (w + 2 * r)) - r;
      const cy = h * (dice(i + 9) * 1.1) + Math.sin(t * 0.7 + i) * 14;
      const heap = c.createRadialGradient(cx, cy, 0, cx, cy, r);
      heap.addColorStop(0, rgba([250, 210, 138, 0.62], much));
      heap.addColorStop(1, rgba([238, 180, 100, 0], much));
      c.fillStyle = heap;
      c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    }
    for (const [part, colour] of [[0, [255, 233, 180, 0.75]], [1, [150, 88, 50, 0.5]]] as [number, Colour][]) {
      c.strokeStyle = rgba(colour, much);
      c.lineWidth = 1.5;
      c.beginPath();
      for (let i = part; i < (w * h) / 3800; i += 2) {
        const long = 18 + dice(i + 30) * 46;
        const fast = 260 + dice(i + 60) * 300;
        const across = ((dice(i + 80) * (w + 160) + t * fast) % (w + 160)) - 80;
        const up = dice(i + 200) * h + Math.sin(t * 2.2 + i) * 6;
        c.moveTo(across, up);
        c.quadraticCurveTo(across + long / 2, up - 4, across + long, up + 2);
      }
      c.stroke();
    }
  }

  /** Fields from the air, where there is only sea */
  private farms(w: number, h: number, x: number, y: number, scale: number, much: number) {
    const { context: c } = this;
    const colours = ["#a8b45c", "#d9b65c", "#6f9450", "#c98e4e", "#8aa656", "#e3c878", "#587f4c"];
    const size = Math.max(64, w * 0.085);
    c.save();
    c.globalAlpha = much * 0.86;
    c.translate(w / 2, h / 2);
    c.rotate(-0.16);
    const [dx, dy] = [(x * scale) % (size * 40), (y * scale) % (size * 40)];
    const reach = Math.hypot(w, h) / 2 + size;
    for (let i = Math.floor((dx - reach) / size); i * size < dx + reach; i++) {
      for (let j = Math.floor((dy - reach) / size); j * size < dy + reach; j++) {
        const n = i * 31 + j * 17;
        const [left, top] = [i * size - dx, j * size - dy];
        c.fillStyle = colours[Math.floor(dice(n) * colours.length)];
        c.fillRect(left + 1.5, top + 1.5, size - 3, size - 3);
        if (dice(n + 5) > 0.62) {
          c.fillStyle = colours[Math.floor(dice(n + 9) * colours.length)];
          c.beginPath();
          c.arc(left + size / 2, top + size / 2, size * 0.43, 0, 7);
          c.fill();
        } else {
          c.strokeStyle = "rgba(70, 62, 40, 0.3)";
          c.lineWidth = 1.2;
          c.beginPath();
          for (let k = 1; k < 6; k++) {
            if (dice(n + 2) > 0.5) { c.moveTo(left + 4, top + (size * k) / 6); c.lineTo(left + size - 4, top + (size * k) / 6); }
            else { c.moveTo(left + (size * k) / 6, top + 4); c.lineTo(left + (size * k) / 6, top + size - 4); }
          }
          c.stroke();
        }
      }
    }
    c.restore();
  }

  /** The shadow of a 747: four engines, and wings that go back */
  private jet(w: number, h: number, way: number) {
    const { context: c } = this;
    const k = Math.max(w, 560) / 300;
    c.save();
    c.translate(w * (1.25 - way * 1.5), h * (0.86 - way * 0.62));
    c.rotate(Math.atan2(-h * 0.62, -w * 1.5));
    c.scale(k, k);
    c.fillStyle = "rgba(8, 26, 40, 0.5)";
    c.beginPath();
    c.moveTo(35, 0);
    for (const side of [1, -1]) {
      const points = [[31, 2.6], [12, 3], [-9, 31], [-14, 31], [-5, 3], [-25, 2.2], [-34, 12], [-38, 12], [-33, 0]];
      for (const [px, py] of side === 1 ? points : points.reverse()) c.lineTo(px, py * side);
    }
    c.closePath();
    c.fill();
    for (const [ex, ey] of [[6, 11], [-1, 20]]) for (const side of [1, -1]) c.fillRect(ex - 2, ey * side - 1.3, 7, 2.6);
    c.restore();
  }
}
