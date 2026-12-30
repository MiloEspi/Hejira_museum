/**
 * Paints the country behind the journeys map:
 *   public/maps/journey-wash.webp   watercolour regions
 *   public/maps/journey-lines.svg   pen outlines, sharp at any zoom
 * Run from the project root: node scripts/build-journey-map.mjs
 * The projection must stay the same as in lib/routes-coords.ts.
 */
import fs from "node:fs";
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

const REGIONS = [
  ["#5e8c52", ["53", "41"]], // Pacific northwest
  ["#d4915a", ["04", "35"]], ["#daa060", ["06", "32"]], // southwest
  ["#93785a", ["30", "16", "56", "08", "49"]], // Rockies
  ["#dcc06a", ["38", "46", "31", "20", "40"]], // plains
  ["#7e9a6a", ["27", "19", "29", "17", "18", "39"]], // midwest
  ["#6a98b4", ["55", "26"]], // the cold lakes
  ["#b08650", ["09", "25", "33", "44", "50", "23", "36", "34", "42"]], // northeast
  ["#7a8a5a", ["10", "24", "11", "54", "51", "37", "21", "47"]], // Appalachia
  ["#5f8040", ["01", "28", "22", "05", "13", "45"]], // deep south
  ["#c08a54", ["48"]], ["#4a8a54", ["12"]], // Texas, Florida
];
const regionOf = Object.fromEntries(REGIONS.flatMap(([color, ids]) => ids.map((id) => [id, color])));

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
const ring = (points) => `${points.map((p, i) => `${i ? "L" : "M"}${projection(p).map((n) => n.toFixed(1))}`).join("")}Z`;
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

const statePaths = states.map((f) => ({ d: path(f), color: regionOf[String(f.id)] ?? "#d9c8a6" }));
const nation = path(mesh(usTopo, usTopo.objects.states, (a, b) => a === b && !["02", "15", "72", "78", "60", "66", "69"].includes(String(a.id))));
const inner = path(mesh(usTopo, usTopo.objects.states, (a, b) => a !== b));
const north = path(canada);
const south = path(mexico);

const wash = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="2400" height="${(2400 * HEIGHT) / WIDTH}">
<defs>
  <filter id="paint" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="3" seed="5"/>
    <feDisplacementMap in="SourceGraphic" scale="7"/>
    <feGaussianBlur stdDeviation="0.9"/>
  </filter>
  <filter id="blotch" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="4" seed="11"/>
    <feColorMatrix values="0 0 0 0 0.95  0 0 0 0 0.89  0 0 0 0 0.79  1.9 0 0 0 -0.78"/>
  </filter>
  <filter id="sea"><feGaussianBlur stdDeviation="7"/></filter>
  <clipPath id="land"><path d="${north}${south}${statePaths.map((s) => s.d).join("")}"/></clipPath>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="#ede1c8"/>
<g filter="url(#sea)" fill="none" stroke="#6f97a5" stroke-width="26" opacity="0.42"><path d="${north}${south}${nation}"/></g>
<path d="${north}${south}${statePaths.map((s) => s.d).join("")}" fill="#ede1c8"/>
<g filter="url(#paint)">
  <path d="${north}" fill="#c3b88c" opacity="0.6"/>
  <path d="${south}" fill="#d8c79a" opacity="0.6"/>
  <path d="${lakes}" fill="#efe5d0"/>
  <path d="${lakes}" fill="#8fb1bd" opacity="0.65"/>
  ${statePaths.map((s) => `<path d="${s.d}" fill="#efe5d0"/><path d="${s.d}" fill="${s.color}" fill-opacity="0.66" stroke="${s.color}" stroke-width="2.4" stroke-opacity="0.4"/>`).join("\n  ")}
</g>
<g clip-path="url(#land)"><rect width="${WIDTH}" height="${HEIGHT}" filter="url(#blotch)" opacity="0.45"/></g>
</svg>`;

await sharp(Buffer.from(wash)).webp({ quality: 72 }).toFile("public/maps/journey-wash.webp");

fs.writeFileSync(
  "public/maps/journey-lines.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none" stroke="#3d2818" stroke-linejoin="round">` +
  `<path d="${north}${south}" stroke-width=".7" opacity=".35"/><path d="${provinces}" stroke-width=".6" stroke-dasharray="4 3" opacity=".3"/>` +
  `<path d="${inner}" stroke-width=".5" opacity=".34"/><path d="${nation}" stroke-width=".9" opacity=".6"/></svg>\n`,
);
