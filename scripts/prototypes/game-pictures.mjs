// Takes pictures of the scenes of "Arena do foco", one browser tab each, at the same time.
// node scripts/prototypes/game-pictures.mjs <page.html> <three folder> <output folder> [scenes] [WxH] [look] [calm]
// e.g. ... page.html three/ pictures/ camp,arena,boss 390x844 pixel calm
import path from "node:path";
import { openGameBrowser } from "./game-page.mjs";

const [htmlFile, threeFolder, outputFolder, scenes = "camp,arena,boss,soneca,flies", size = "1280x720", look = "anime", calm] = process.argv.slice(2);
if (!outputFolder) throw new Error("Usage: game-pictures.mjs <page.html> <three folder> <output folder> [scenes] [WxH] [look] [calm]");
const [width, height] = size.split("x").map(Number);

// Each one runs inside the page.
const SCENES = {
  camp: () => window.gameSteps(260),
  arena: () => {
    window.game().play("arena");
    const { world } = window.game();
    window.gameSteps(30);
    Object.assign(world.round, { hp: 9999, max: 9999 });
    for (let step = 0; step < 1560; step++) {
      world.input.x = Math.sin(step / 90);
      world.input.z = Math.cos(step / 70);
      world.round.t += 1 / 60;
      window.gameSteps(1, { draw: false });
      const choice = document.querySelector("#choose");
      if (choice.open) {
        choice.close();
        world.round.paused = false;
      }
    }
    window.gameSteps(1);
  },
  boss: () => {
    window.game().play("arena");
    const { world } = window.game();
    window.gameSteps(20);
    Object.assign(world.round, { hp: 9999, max: 9999, t: 96 });
    window.gameSteps(150);
  },
  soneca: () => {
    window.game().play("soneca");
    window.gameSteps(330);
  },
  flies: () => {
    window.game().play("flies");
    window.gameSteps(200);
  },
};

// The panels slide in with CSS: the picture waits for every animation that has an end.
const animationsEnd = () =>
  Promise.allSettled(
    document
      .getAnimations()
      .filter((animation) => Number.isFinite(animation.effect.getComputedTiming().endTime))
      .map((animation) => animation.finished),
  ).then(() => undefined);

const browser = await openGameBrowser({ htmlFile, threeFolder });

async function takePicture(scene) {
  if (!Object.hasOwn(SCENES, scene)) throw new Error(`No such scene: ${scene}`);
  const { page, problems } = await browser.openPage({ width, height, look, hasReducedMotion: calm === "calm" });
  await page.evaluate(SCENES[scene]);
  await page.evaluate(animationsEnd);
  await page.evaluate(() => window.gameSteps(1));
  const file = path.join(outputFolder, `${look}-${size}-${scene}.png`);
  await page.screenshot({ path: file });
  await page.close();
  return [file, ...problems].join("\n");
}

try {
  const results = await Promise.all(scenes.split(",").map(takePicture));
  process.stdout.write(`${results.join("\n")}\n`);
} finally {
  await browser.close();
}
