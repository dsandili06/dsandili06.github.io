/**
 * Writes `public/og/*.png`, the picture that each page shows when its link is shared.
 * Run `node scripts/generate-og.mjs` after a new writeup or a change in its text. It needs
 * Chrome; when it is not in its usual place, set its path in CHROME.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import sharp from "sharp";
import { createServer } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "og");
const WIDTH = 1200;
const HEIGHT = 630;

const chrome = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));
if (!chrome) throw new Error("Chrome not found. Set its path in CHROME.");

/** Waits until `read` gives a value. */
async function until(read, what) {
  for (let tries = 0; tries < 150; tries++) {
    const value = await read();
    if (value) return value;
    await sleep(100);
  }
  throw new Error(`Timed out: ${what}`);
}

/** Opens a page in Chrome and returns the function that sends it commands. */
async function connect(profile) {
  const portFile = join(profile, "DevToolsActivePort");
  await until(
    () => existsSync(portFile) && readFileSync(portFile, "utf8").includes("\n"),
    "Chrome",
  );
  const port = readFileSync(portFile, "utf8").split("\n")[0];
  const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(pages.find(({ type }) => type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    const answer = waiting.get(id);
    if (!answer) return;
    waiting.delete(id);
    if (error) answer.reject(new Error(error.message));
    else answer.resolve(result);
  };
  let last = 0;
  return (method, params = {}) =>
    new Promise((resolve, reject) => {
      waiting.set(++last, { resolve, reject });
      socket.send(JSON.stringify({ id: last, method, params }));
    });
}

const server = await createServer({
  root,
  configFile: false,
  logLevel: "error",
  cacheDir: join(root, "node_modules", ".vite-og"),
  resolve: { alias: { "@": join(root, "src") } },
  server: { host: "127.0.0.1", port: 5199, hmr: false },
  plugins: [
    tailwindcss(),
    {
      name: "og-cards",
      configureServer({ middlewares, ssrLoadModule }) {
        middlewares.use("/og-cards", (_request, response, next) => {
          ssrLoadModule("/scripts/ogCards.tsx").then(({ renderCards }) => {
            response.setHeader("content-type", "text/html; charset=utf-8");
            response.end(renderCards());
          }, next);
        });
      },
    },
  ],
});
const profile = mkdtempSync(join(tmpdir(), "og-"));
let browser;
try {
  await server.listen();
  const url = `${server.resolvedUrls.local[0]}og-cards`;
  browser = spawn(
    chrome,
    ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"],
    { stdio: "ignore" },
  );
  const send = await connect(profile);
  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true })).result.value;

  await send("Emulation.setDeviceMetricsOverride", {
    width: WIDTH,
    height: HEIGHT,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url });
  await until(
    () =>
      evaluate(
        "'ready' in (document.body?.dataset ?? {}) && [...document.images].every((i) => i.naturalWidth)",
      ),
    "the cards",
  );
  const cards = await evaluate(
    "[...document.querySelectorAll('[data-card]')].map((c) => ({ name: c.dataset.card, y: c.offsetTop }))",
  );
  mkdirSync(outDir, { recursive: true });
  for (const { name, y } of cards) {
    const { data } = await send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: { x: 0, y, width: WIDTH, height: HEIGHT, scale: 1 },
    });
    await sharp(Buffer.from(data, "base64"))
      .png({ palette: true, quality: 90, compressionLevel: 9, effort: 10 })
      .toFile(join(outDir, `${name}.png`));
  }
  console.log(`${cards.length} pictures in public/og`);
  await send("Browser.close").catch(() => {});
} finally {
  browser?.kill();
  await server.close();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
