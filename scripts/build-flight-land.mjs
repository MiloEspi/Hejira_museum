/**
 * Draws the coastlines behind the last-flight map into public/maps/flight-land.svg.
 * Run from the project root: node scripts/build-flight-land.mjs
 * The projection must stay the same as in lib/last-flight.ts.
 */
import fs from "node:fs";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";

const WIDTH = 1000;
const HEIGHT = 460;
const topology = JSON.parse(fs.readFileSync("node_modules/world-atlas/land-50m.json", "utf8"));

const projection = geoMercator()
  .rotate([-32.5, 0]).center([0, 13]).scale(171)
  .translate([WIDTH / 2, HEIGHT / 2])
  .clipExtent([[-10, -10], [WIDTH + 10, HEIGHT + 10]]);

// Drop specks and points closer together than the eye can tell apart
const simplify = (ring) => {
  const points = ring.replace(/[MZ]/g, "").split("L").map((p) => p.split(",").map(Number));
  const kept = [points[0]];
  for (const [x, y] of points) {
    const [lx, ly] = kept.at(-1);
    if (Math.hypot(x - lx, y - ly) > 0.8) kept.push([x, y]);
  }
  return kept.length > 2 ? `M${kept.map((p) => p.join(",")).join("L")}Z` : "";
};

const land = geoPath(projection).digits(1)(feature(topology, topology.objects.land))
  .split(/(?=M)/).map(simplify).join("");

// Coast lines drawn wider and fainter each time, like the water lining on old charts
const water = [9, 6, 3]
  .map((w, i) => `<use href="#l" fill="none" stroke="#7fa0ad" stroke-width="${w}" stroke-linejoin="round" opacity="${0.07 + i * 0.05}"/>`)
  .join("");

fs.writeFileSync(
  "public/maps/flight-land.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}"><defs><path id="l" d="${land}"/></defs>${water}<use href="#l" fill="#3d5058" stroke="#8ba5a8" stroke-width=".5"/></svg>\n`,
);
