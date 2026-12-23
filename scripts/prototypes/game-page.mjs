// Opens a playable page (one HTML file with a three.js game) in a browser with no window, where the game advances
// by steps and never by the clock: the same steps always give the same picture. Works inside the AI's sandbox.
//
// It was written for the page "Arena do foco" and holds on to three pieces of its code: `let world = null;`, the frame
// loop before `const hot`, and `const renderer =`. A piece that changes there stops the script here with an error.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const PAGE_ADDRESS = "http://game.test/";
const THREE_FILE = /three@[^/]+\/build\/([\w.]+)$/;
const START_TIMEOUT_MS = 60_000;
// Draws 3D with the processor: there is no video card in the sandbox.
const SOFTWARE_3D = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];

const FRAME_LOOP = /let last = performance\.now\(\);\s*const frame = [\s\S]*?requestAnimationFrame\(frame\);\s*\}\s*const hot/;
const STEPS_INSTEAD_OF_CLOCK = `window.gameSteps = (count, { draw = true } = {}) => {
  for (let step = 0; step < count; step++) { focusStep(1 / 60); world.step(1 / 60); }
  if (draw) world.render();
};
window.isGameReady = true;
}
const hot`;

function replaceOnce(html, piece, replacement) {
  const changed = html.replace(piece, () => replacement);
  if (changed === html) throw new Error(`The page no longer has this piece: ${piece}`);
  return changed;
}

function underControl(html) {
  const withGame = replaceOnce(html, "let world = null;", "let world = null; window.game = () => ({ world, state, play, leave, showLook });");
  const withSteps = replaceOnce(withGame, FRAME_LOOP, STEPS_INSTEAD_OF_CLOCK);
  return replaceOnce(withSteps, "const renderer = makeRenderer", "const renderer = window.gameRenderer = makeRenderer");
}

// `threeFolder` holds the build files of the three.js version the page asks for (three.module.min.js and the
// files it imports), saved from cdn.jsdelivr.net. Every other outside address is refused.
export async function openGameBrowser({ htmlFile, threeFolder }) {
  const html = underControl(readFileSync(htmlFile, "utf8"));
  const browser = await chromium.launch({ args: SOFTWARE_3D });

  async function answer(route) {
    const address = route.request().url();
    if (address === PAGE_ADDRESS) return route.fulfill({ contentType: "text/html", body: html });
    const [, fileName] = THREE_FILE.exec(address) ?? [];
    if (!fileName) return route.abort();
    const file = path.join(threeFolder, fileName);
    if (!existsSync(file)) throw new Error(`Missing in ${threeFolder}: ${fileName}`);
    return route.fulfill({
      contentType: "text/javascript",
      headers: { "access-control-allow-origin": "*" },
      body: readFileSync(file),
    });
  }

  async function openPage({ width, height, look = "anime", hasReducedMotion = false }) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: hasReducedMotion ? "reduce" : "no-preference",
    });
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.stack ?? error.message));
    await page.route("**/*", answer);
    await page.goto(PAGE_ADDRESS);
    await page.waitForFunction("window.isGameReady", null, { timeout: START_TIMEOUT_MS });
    await page.evaluate((name) => {
      window.game().showLook(name);
      window.game().world.look(name);
    }, look);
    return { page, problems };
  }

  return { openPage, close: () => browser.close() };
}
