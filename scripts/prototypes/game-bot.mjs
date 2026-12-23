// The same bot plays whole rounds of the arena, so two versions of the page can be compared: how long a round lasts, the
// damage taken and the weight of a frame. The seed makes the luck repeat. Read more than one seed: rounds differ a lot.
// node scripts/prototypes/game-bot.mjs <page.html> <three folder> [seeds]      e.g. ... page.html three/ 1,2,3,4
import { openGameBrowser } from "./game-page.mjs";

const [htmlFile, threeFolder, seeds = "1,2,3,4"] = process.argv.slice(2);
if (!threeFolder) throw new Error("Usage: game-bot.mjs <page.html> <three folder> [seeds]");

// Runs inside the page: repeatable luck (mulberry32) and a clock that only moves with the game.
function fixLuckAndClock(seed) {
  let luck = seed * 7919;
  Math.random = () => {
    luck = Math.trunc(luck + 0x6d2b79f5);
    let mixed = Math.imul(luck ^ (luck >>> 15), 1 | luck);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
  window.botClock = 1e6;
  performance.now = () => window.botClock;
}

// Runs inside the page: walk away from whoever is close, and back to the middle; take any power that is offered.
function playRound() {
  const LIFE = 1e6, BUSIEST_MOMENT = 94, LONGEST_ROUND = 260 * 60;
  window.game().play("arena");
  const { world } = window.game();
  const { hero, input } = world;
  const result = { won: false, seconds: 0, damage: 0, kills: 0, level: 0, triangles: 0 };
  Object.assign(world.round, { hp: LIFE, max: LIFE });

  const steer = (foes) => {
    let [x, z] = [-hero.x * 0.05, -hero.z * 0.05];
    for (const foe of foes) {
      const [dx, dz] = [hero.x - foe.x, hero.z - foe.z];
      const distance = Math.hypot(dx, dz) || 1;
      if (distance < 4) [x, z] = [x + dx / distance ** 2, z + dz / distance ** 2];
    }
    const length = Math.hypot(x, z) || 1;
    Object.assign(input, { x: x / length, z: z / length });
  };
  const choosePower = () => {
    if (!document.querySelector("#choose").open) return;
    window.botClock += 400;
    document.querySelector("#cards").children[Math.trunc(Math.random() * 3)]?.click();
    window.botClock += 400;
  };
  const weighFrame = () => {
    const { info } = window.gameRenderer;
    info.autoReset = false;
    info.reset();
    world.render();
    info.autoReset = true;
    return info.render.triangles;
  };

  for (let step = 0; step < LONGEST_ROUND && world.round && !world.round.over; step++) {
    const { round } = world;
    steer(round.foes);
    window.botClock += 1000 / 60;
    window.gameSteps(1, { draw: false });
    choosePower();
    if (round.t >= BUSIEST_MOMENT && !result.triangles) result.triangles = weighFrame();
    Object.assign(result, { won: round.won, seconds: Math.round(round.t), damage: Math.round(LIFE - round.hp), kills: round.kills, level: round.lvl });
  }
  // Out of steps is not the end of a round: without this, the limit of the test reads as a result.
  return { ...result, isFinished: Boolean(world.round?.over) };
}

const browser = await openGameBrowser({ htmlFile, threeFolder });
try {
  const lines = await Promise.all(
    seeds.split(",").map(async (seed) => {
      const { page, problems } = await browser.openPage({ width: 390, height: 844 });
      await page.evaluate(fixLuckAndClock, Number(seed));
      const result = await page.evaluate(playRound);
      await page.close();
      return [`seed ${seed} ${JSON.stringify(result)}`, ...problems].join("\n");
    }),
  );
  process.stdout.write(`${lines.join("\n")}\n`);
} finally {
  await browser.close();
}
