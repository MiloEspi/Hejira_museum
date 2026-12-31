import { ramp } from "./path";
import type { World } from "./world";

/** The five heights that were drawn once and for all, for browsers without 3D: public/illustrations/refuge/sheet-0.webp to 4 */
export const SHEETS = [0.05, 0.235, 0.48, 0.73, 1];

/** The same climb with five drawings: each one gets smaller and dissolves into the next. It is moved like the world in 3D. */
export function createSheets(box: HTMLElement): World {
  const sheets = SHEETS.map((_, i) => {
    const image = document.createElement("img");
    image.alt = "";
    image.draggable = false;
    image.className = "away__sheet";
    image.src = `/illustrations/refuge/sheet-${i}.webp`;
    // The nearest on top
    image.style.zIndex = String(SHEETS.length - i);
    box.append(image);
    return image;
  });
  return {
    ready: Promise.all(sheets.map((image) => image.decode())).then(() => {}),
    draw(away) {
      sheets.forEach((image, i) => {
        const [before, here, after] = [SHEETS[i - 1] ?? -0.05, SHEETS[i], SHEETS[i + 1] ?? 1];
        const going = after > here ? Math.min(1, Math.max(0, (away - here) / (after - here))) : 0;
        // It always gets smaller, and never so much that its edges can be seen
        const way = Math.min(1, Math.max(0, (away - before) / (after - before)));
        image.style.visibility = away < before || going === 1 ? "hidden" : "visible";
        image.style.opacity = String(1 - ramp(0.25, 0.75, going));
        image.style.transform = `scale(${1.8 ** (1 - way)})`;
      });
    },
    resize() {},
    dispose() { sheets.forEach((image) => image.remove()); },
  };
}
