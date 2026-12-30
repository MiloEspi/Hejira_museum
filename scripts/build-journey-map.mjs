/**
 * Draws the continent behind the journeys map:
 *   public/maps/journey-ground.webp   paper, water and the colour of the land
 *   public/maps/journey-lines.svg     pen outlines, sharp at any zoom
 *   public/maps/journey-relief.webp   mountains, desert, wheat, woods and coast, on a clear background
 * The shapes come from here; scripts/ilustracion/mapa.py paints them (needs Chrome and Pillow).
 * Run from the project root: node scripts/build-journey-map.mjs [ground|relief] [--draft]
 * The projection must stay the same as in lib/routes-coords.ts and mapa.py.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import nodePath from "node:path";
import sharp from "sharp";
import { geoAlbers, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";

const WIDTH = 1400;
const HEIGHT = 900;

const projection = geoAlbers()
  .rotate([96, 0]).center([0, 39.4]).parallels([29, 50])
  .scale(1430).translate([WIDTH / 2, HEIGHT / 2])
  .clipExtent([[-30, -30], [WIDTH + 30, HEIGHT + 30]]);
const path = geoPath(projection).digits(1);

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const usTopo = read("public/maps/us-states-10m.json");
const worldTopo = read("public/maps/countries-50m.json");

const states = feature(usTopo, usTopo.objects.states).features
  .filter((f) => !["02", "15", "60", "66", "69", "72", "78"].includes(String(f.id)));
const country = (id) => feature(worldTopo, worldTopo.objects.countries).features.find((f) => String(f.id) === id);
const canada = country("124");
const mexico = country("484");

// The Canadian shores of the Great Lakes, by hand. The American side is exact:
// the states are painted on top and cut the rest.
const LAKES = [
  [[-84.5, 46.5], [-84.8, 46.9], [-84.9, 47.9], [-86, 48.65], [-86.5, 48.75], [-88.2, 48.9], [-89.2, 48.4], [-89.6, 48], [-92, 46.8], [-92, 46.4], [-87.5, 46.2], [-85, 46.3]],
  [[-82.45, 43], [-81.75, 43.3], [-81.72, 43.75], [-81.6, 44.2], [-81.35, 44.5], [-81.65, 45.25], [-81.1, 44.95], [-80.95, 44.6], [-80.6, 44.62], [-80.1, 44.48], [-79.85, 44.8], [-80.2, 45.35], [-80.9, 45.9], [-82.4, 46.15], [-84.1, 46.25], [-84.7, 45.9], [-85, 45.6], [-84, 44.4], [-83.6, 43.6], [-82.7, 43.3]],
  [[-78.9, 42.9], [-79.3, 42.86], [-80.05, 42.56], [-80.25, 42.78], [-81.2, 42.65], [-81.9, 42.25], [-82.5, 41.92], [-82.65, 42.03], [-83.1, 42.05], [-83.6, 41.6], [-82, 41.2], [-80, 41.8], [-78.8, 42.6]],
  [[-76.45, 44.2], [-77, 43.88], [-77.6, 43.98], [-78.2, 43.95], [-78.85, 43.85], [-79.4, 43.63], [-79.82, 43.3], [-79.25, 43.2], [-79, 43.2], [-77.5, 43.15], [-76.1, 43.4], [-76.1, 44]],
  [[-87.6, 41.5], [-86.6, 41.8], [-86, 43], [-86.4, 44], [-85.4, 45.3], [-84.8, 45.9], [-86, 46.1], [-87.2, 45.9], [-88.1, 44.6], [-88, 43], [-87.9, 42]],
  [[-96.8, 50.4], [-96.4, 51.1], [-97, 51.8], [-98.3, 53.2], [-97.9, 53.8], [-97.1, 52.7], [-96.3, 51.4], [-96.2, 50.5]],
];
/** A smooth shore through the points (Catmull-Rom) */
const ring = (points) => {
  const at = points.map((p) => projection(p));
  const p = (i) => at[(i + at.length) % at.length];
  const f = (a, b, c, k) => [0, 1].map((n) => (a[n] + ((c[n] - b[n]) * k) / 6).toFixed(1));
  return `M${p(0).map((n) => n.toFixed(1))}${at.map((_, i) => `C${f(p(i), p(i - 1), p(i + 1), 1)} ${f(p(i + 1), p(i), p(i + 2), -1)} ${f(p(i + 1), p(0), p(0), 0)}`).join("")}Z`;
};
const lakes = LAKES.map(ring).join("");

const line = (coordinates) => path({ type: "LineString", coordinates });
const provinces = [
  [[-120, 60], [-120, 53.8], [-118.4, 52.4], [-116.3, 51.3], [-114.7, 50.3], [-114.05, 49]],
  [[-110, 60], [-110, 49]],
  [[-102, 60], [-101.36, 49]],
  [[-90, 56.5], [-95.15, 52.85], [-95.15, 49.4]],
  [[-79.5, 51.5], [-79.5, 47.5], [-78.7, 46.3], [-77.1, 45.85], [-75.7, 45.43], [-74.5, 45.3]],
  [[-66.4, 48], [-68.4, 47.9], [-69.05, 47.4]],
].map(line).join("");

const north = path(canada);
const south = path(mexico);
const land = states.map((f) => path(f)).join("");

/* The coast is a full line and a border is a broken one. The two sources do not agree
   on the borders to the pixel, so the states' version of them is left out. */
const borders = mesh(worldTopo, worldTopo.objects.countries, (a, b) => {
  const pair = [String(a.id), String(b.id)];
  return a !== b && pair.includes("840") && (pair.includes("124") || pair.includes("484"));
});
const borderPoints = borders.coordinates.flatMap((part) => part.slice(1).flatMap((to, i) => {
  const [a, b] = [projection(part[i]), projection(to)];
  const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2));
  return Array.from({ length: steps + 1 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / steps, a[1] + ((b[1] - a[1]) * k) / steps]);
})).filter(([x, y]) => x > -60 && y > -60 && x < WIDTH + 60 && y < HEIGHT + 60);
const onBorder = (point) => {
  const [x, y] = projection(point);
  return borderPoints.some(([bx, by]) => Math.hypot(bx - x, by - y) < 3.5);
};

const FAR = ["02", "15", "72", "78", "60", "66", "69"];
const shore = mesh(usTopo, usTopo.objects.states, (a, b) => a === b && !FAR.includes(String(a.id)));
const coastUS = path({
  type: "MultiLineString",
  coordinates: shore.coordinates.flatMap((part) => {
    const pieces = [[]];
    for (const point of part) {
      if (onBorder(point)) pieces.push([]);
      else pieces.at(-1).push(point);
    }
    return pieces.filter((piece) => piece.length > 1);
  }),
});
const coastOf = (id) => path(mesh(worldTopo, worldTopo.objects.countries, (a, b) => a === b && String(a.id) === id));
const coast = coastUS + coastOf("124") + coastOf("484");
const inner = path(mesh(usTopo, usTopo.objects.states, (a, b) => a !== b));

fs.writeFileSync(
  "public/maps/journey-lines.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none" stroke="#3d2818" stroke-linejoin="round">` +
  `<path d="${coast}" stroke-width=".9" opacity=".6"/>` +
  `<path d="${path(borders)}" stroke-width="1" stroke-dasharray="7 3 1.5 3" opacity=".5"/>` +
  `<path d="${inner}${provinces}" stroke-width=".55" stroke-dasharray="3 2.4" opacity=".34"/></svg>\n`,
);

const work = fs.mkdtempSync(nodePath.join(os.tmpdir(), "hejira-map-"));
fs.writeFileSync(nodePath.join(work, "shapes.json"), JSON.stringify({ north, south, land, lakes, coast }));
// White where there is land: nothing grows on the water
await sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"><rect width="100%" height="100%"/>` +
  `<path d="${north}${south}" fill="#fff"/><path d="${lakes}"/><path d="${land}" fill="#fff"/></svg>`,
)).png().toFile(nodePath.join(work, "land.png"));
execFileSync("python", ["scripts/ilustracion/mapa.py", work, "public/maps", ...process.argv.slice(2)], { stdio: "inherit" });
fs.rmSync(work, { recursive: true, force: true });
