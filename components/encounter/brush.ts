export type Point = [number, number];

const at = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Smooth closed path through the points */
export function blob(points: Point[]): string {
  const n = points.length;
  let d = `M${at(points[0])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    d += `C${at([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${at([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${at(c)}`;
  }
  return `${d}Z`;
}

/** A brush line: it swells in the middle. `from` and `to` say how much width is left at the ends (0 to 1). */
export function brush(points: Point[], width: number, from = 0, to = 0): string {
  const last = points.length - 1;
  const left: Point[] = [];
  const right: Point[] = [];
  points.forEach(([x, y], i) => {
    const a = points[Math.max(i - 1, 0)];
    const b = points[Math.min(i + 1, last)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = i / last;
    const end = t < 0.5 ? from : to;
    const half = (width / 2) * (end + (1 - end) * Math.sin(Math.PI * Math.min(Math.max(t, 0.02), 0.98)) ** 0.6);
    const nx = (-(b[1] - a[1]) / length) * half;
    const ny = ((b[0] - a[0]) / length) * half;
    left.push([x + nx, y + ny]);
    right.push([x - nx, y - ny]);
  });
  return blob([...left, ...right.reverse()]);
}
