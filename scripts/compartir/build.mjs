// The pictures that WhatsApp, Facebook and the others show next to a link: public/share/*.jpg
// Needs Chrome and the site running:  node scripts/compartir/build.mjs http://localhost:3000
// The Spanish ones, public/share/es/*.jpg:  … http://localhost:3000 es
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const SITE = process.argv[2] ?? "http://localhost:3000";
const SPANISH = process.argv[3] === "es";
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9555;
const SLUGS = ["coyote", "amelia", "furry", "strange-boy", "hejira", "sharon", "black-crow", "blue-motel", "refuge"];
/** Where the label on the left would cover what the drawing is about */
const RIGHT = ["coyote", "hejira", "sharon"];
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const profile = mkdtempSync(join(tmpdir(), "hejira-share-"));
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let page;
for (let i = 0; i < 40 && !page; i++) {
  await sleep(300);
  page = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).then((all) => all.find((x) => x.type === "page")).catch(() => undefined);
}
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((done) => { socket.onopen = done; });
let id = 0;
const waiting = new Map();
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  waiting.get(message.id)?.(message.result);
};
const send = (method, params = {}) => new Promise((done) => {
  waiting.set(++id, done);
  socket.send(JSON.stringify({ id, method, params }));
});
const run = async (expression) => {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description);
  return result.result.value;
};
const open = async (path) => {
  await send("Page.navigate", { url: SITE + path });
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    if (await run("document.readyState === 'complete' && !!document.querySelector('h1')").catch(() => false)) break;
  }
  await sleep(1200);
};
const save = async (name) => {
  await run("document.fonts.ready.then(() => 1)");
  await sleep(400);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  // WhatsApp leaves out pictures of more than 300 KB or so
  const { size } = await sharp(Buffer.from(data, "base64")).jpeg({ quality: 80, mozjpeg: true }).toFile(`public/share/${name}.jpg`);
  console.log(name, Math.round(size / 1024), "KB");
};

const LABEL = `
  .share-label { position: fixed; z-index: 9999; left: 48px; bottom: 44px; max-width: 620px; padding: 24px 38px 26px;
    background: #f7edd6; color: #22160a; box-shadow: 0 10px 34px rgba(20, 12, 4, 0.45); }
  .share-label.is-right { left: auto; right: 48px; bottom: 26px; }
  .share-label small { display: block; font: 24px/1.2 var(--font-courier-prime); }
  .share-label b { display: block; margin: 6px 0 4px; font: 400 76px/1 var(--font-italiana); }
  .share-label i { display: block; font: italic 32px/1.2 var(--font-im-fell-english); }`;

mkdirSync("public/share", { recursive: true });
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

if (SPANISH) mkdirSync("public/share/es", { recursive: true });
const HOME = SPANISH ? "/es" : "", FOLDER = SPANISH ? "es/" : "";
// The map itself, without its buttons
await open(`${HOME}/the-map`);
await run(`(() => {
  const style = document.createElement("style");
  style.textContent = ${JSON.stringify(LABEL)} + \`
    nextjs-portal, .map-view__zoom, .keepsake, .map-region { display: none !important; }
    .map-view__frame { position: fixed !important; inset: 0 0 0 230px !important; z-index: 9998; width: auto !important; height: auto !important; border: 0 !important; overflow: visible !important; }
    .share-paper { position: fixed; inset: 0; z-index: 9997; background: #e6dcc3; }
    .share-label { left: 40px; width: 350px; padding: 24px 28px 26px; }\`;
  document.head.append(style);
  const label = document.createElement("div");
  label.className = "share-label";
  label.innerHTML = "<small>Joni Mitchell, 1976</small><b>Hejira</b><i>${SPANISH ? "Nueve canciones, tres viajes, un mapa" : "Nine songs, three journeys, one map"}</i>";
  document.body.append(label, Object.assign(document.createElement("div"), { className: "share-paper" }));
  window.dispatchEvent(new Event("resize"));
})()`);
await sleep(1500);
await save(`${FOLDER}hejira-museum`);

const poster = (picture, small, big, text, right = false) => run(`(() => {
  const label = document.querySelector(".share-label") ?? document.body.appendChild(Object.assign(document.createElement("div"), { className: "share-label" }));
  label.classList.toggle("is-right", ${right});
  label.innerHTML = ${JSON.stringify(`<small>${small}</small><b>${big}</b><i>${text}</i>`)};
  if (!document.querySelector("#share-style")) document.head.append(Object.assign(document.createElement("style"), { id: "share-style", textContent: ${JSON.stringify(LABEL)} + "nextjs-portal{display:none!important} #share-back{position:fixed;inset:0;z-index:9998;width:100vw;height:100vh;object-fit:cover;object-position:center 30%}" }));
  const back = document.querySelector("#share-back") ?? document.body.appendChild(Object.assign(document.createElement("img"), { id: "share-back" }));
  back.src = ${JSON.stringify(picture)};
  return back.decode().then(() => 1);
})()`);

for (const [i, slug] of SLUGS.entries()) {
  await open(`${HOME}/song/${slug}`);
  const [title, place] = await run(`[document.querySelector("h1").innerText.replace(/\\s+/g, " "), document.querySelector(".postcard__place")?.innerText.trim() ?? ""]`);
  await poster(`/illustrations/${slug === "furry" ? "furry-room" : slug}.webp`, `Hejira, ${SPANISH ? "canción" : "track"} ${i + 1}`, title, place, RIGHT.includes(slug));
  await save(FOLDER + slug);
}
await open(`${HOME}/refuge-of-the-roads`);
await (SPANISH
  ? poster("/illustrations/refuge.webp", "Hejira, después de la última canción", "Qué pasó después", "El viaje a casa, y qué fue de todos")
  : poster("/illustrations/refuge.webp", "Hejira, after the last song", "What happened next", "The drive home, and everybody after that"));
await save(`${FOLDER}what-happened-next`);

await send("Browser.close");
chrome.kill();
await sleep(800);
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
process.exit(0);
