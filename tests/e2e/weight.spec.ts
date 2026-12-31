import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { expect, test, type Page, type Response } from "@playwright/test";
import { demoLink } from "./app-links";
import { delayFonts } from "./late-fonts";
import { readLayoutShift, watchLayoutShift } from "./layout-shift";
import { countFallen, goToTheEnd, readRain, SETTLED } from "./rain-floor";
import { waitFrames } from "./wait-frames";

// How our own JavaScript is weighed (AC-27). The browser says which scripts it downloaded, so nothing
// depends on the names the build gives to its files. The framework's scripts are the ones the build
// itself lists as shared by every page (rootMainFiles); all the rest counts as ours, even the small
// part of Next.js that comes in the page's files: the measure errs to the heavier side. Each file is
// compressed here with gzip, whatever the server sent. A text that only our code has guards against a
// future build that would put our code among the framework's files and make this test pass for nothing.
const BYTES_PER_KB = 1000;
const FIRST_LOAD_LIMIT = 15 * BYTES_PER_KB;
const DEMO_LIMIT = 60 * BYTES_PER_KB;
const PAGE_LIMIT = 70 * BYTES_PER_KB;
// The target of the project (docs/architecture.md, Performance).
const SHIFT_LIMIT = 0.1;
const SCREENS = [
  { width: 390, height: 664 },
  { width: 1366, height: 650 },
];
// The two fonts of the site and their two Thai partners (src/app/th/fonts.ts).
const TH_FONT_COUNT = 4;
// 360 px, the width of many phones, is the size that fails when Anuphan is "swap": 0.12, over the limit, and 0.047 with
// "optional". Either way the notice has three lines before any font and two as soon as the Latin letters come, with Anuphan or
// without it. The other two sizes pass with "swap" too.
const TH_SCREENS = [{ width: 360, height: 740 }, ...SCREENS];
const OUR_FIRST_CODE = "effectsReady";
// A text only the code of that demo has.
const DEMO_CODE: Record<string, string> = {
  Skills: "Two on the shelf",
  LIT: "Quest of the week",
  Tracker: "Your shelf",
  Forum: "Upvote",
  Creators: "How I edit in one hour",
};

// A text only the engine of the effects has, once: a second one is a second copy of it.
const ENGINE_CODE = "destination-out";

async function readFrameworkFiles() {
  const manifest = JSON.parse(
    await readFile(".next/build-manifest.json", "utf8"),
  ) as { rootMainFiles: string[] };
  expect(manifest.rootMainFiles.length).toBeGreaterThan(0);
  return manifest.rootMainFiles;
}

function collectScripts(page: Page) {
  const responses: Response[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script")
      responses.push(response);
  });
  return responses;
}

async function weigh(responses: Response[]) {
  const framework = await readFrameworkFiles();
  const ours = responses.filter(
    (response) => !framework.some((file) => response.url().endsWith(file)),
  );
  const bodies = await Promise.all(ours.map((response) => response.body()));
  return {
    frameworkCount: responses.length - ours.length,
    code: bodies.map(String).join(""),
    bytes: bodies.reduce((sum, body) => sum + gzipSync(body).byteLength, 0),
  };
}

for (const address of ["/", "/pt", "/roadmap", "/th"]) {
  test(`AC-27: our own JavaScript in the first load of ${address} is at most 15 KB`, async ({
    page,
  }) => {
    const responses = collectScripts(page);
    await page.goto(address, { waitUntil: "networkidle" });

    const { frameworkCount, code, bytes } = await weigh(responses);

    expect(frameworkCount).toBe((await readFrameworkFiles()).length);
    expect(code).toContain(OUR_FIRST_CODE);
    expect(bytes).toBeLessThanOrEqual(FIRST_LOAD_LIMIT);
    test.info().annotations.push({ type: "bytes", description: String(bytes) });
  });
}

for (const address of ["/", "/pt", "/th"]) {
  test(`spec 011, AC-17: the compressed HTML of ${address} is at most 70 KB`, async ({
    request,
  }) => {
    const response = await request.get(address);
    expect(response.ok()).toBe(true);

    const bytes = gzipSync(await response.body()).byteLength;

    expect(bytes).toBeLessThanOrEqual(PAGE_LIMIT);
    test.info().annotations.push({ type: "bytes", description: String(bytes) });
  });
}

// A little at a time, as with a wheel: what comes in with the scroll has its time to move.
async function scrollToTheEnd(page: Page, step: number) {
  const readLeft = () =>
    page.evaluate(
      () => document.body.scrollHeight - window.innerHeight - window.scrollY,
    );
  while ((await readLeft()) > step) {
    await page.evaluate((distance) => {
      window.scrollBy(0, distance);
    }, step);
    await waitFrames(page, 2);
  }
  await goToTheEnd(page);
}

for (const address of ["/", "/pt"])
  for (const screen of SCREENS)
    test(`spec 011, AC-17: at ${String(screen.width)} px nothing jumps on ${address} from the top to the rain`, async ({
      page,
    }) => {
      await watchLayoutShift(page);
      await page.setViewportSize(screen);
      await page.goto(address);

      await scrollToTheEnd(page, screen.height / 2);
      await expect
        .poll(async () => countFallen(await readRain(page)), SETTLED)
        .toBeGreaterThan(0);

      const shift = Number(await readLayoutShift(page));
      expect(shift).toBeLessThan(SHIFT_LIMIT);
      test
        .info()
        .annotations.push({ type: "shift", description: String(shift) });
    });

// The page has no rain. With the fonts late, the first screen is drawn with the ones of the system, and the letters change
// in front of the person.
for (const hasLateFonts of [false, true])
  for (const screen of TH_SCREENS)
    test(`spec 016, AC-6: at ${String(screen.width)} px nothing jumps on /th from the top to the footer, with the fonts ${hasLateFonts ? "one second late" : "on time"}`, async ({
      page,
    }) => {
      await watchLayoutShift(page);
      await page.setViewportSize(screen);
      const held = hasLateFonts ? await delayFonts(page) : [];
      await page.goto("/th");
      await page.evaluate(() => document.fonts.ready);
      expect(held).toHaveLength(hasLateFonts ? TH_FONT_COUNT : 0);

      await scrollToTheEnd(page, screen.height / 2);
      await expect(page.getByRole("contentinfo")).toBeInViewport();
      await waitFrames(page, 2);

      const shift = Number(await readLayoutShift(page));
      expect(shift).toBeLessThan(SHIFT_LIMIT);
      test
        .info()
        .annotations.push({ type: "shift", description: String(shift) });
    });

for (const [app, ownText] of Object.entries(DEMO_CODE)) {
  test(`AC-27: ${app}, with the effects once, is at most 60 KB`, async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const responses = collectScripts(page);
    await demoLink(page, app).click();
    await expect(
      page.getByRole("dialog").getByRole("heading", { level: 3 }).first(),
    ).toBeVisible();
    await page.waitForLoadState("networkidle");

    const { code, bytes } = await weigh(responses);

    expect(code).toContain(ownText);
    expect(code.split(ENGINE_CODE)).toHaveLength(2);
    expect(bytes).toBeLessThanOrEqual(DEMO_LIMIT);
    test.info().annotations.push({ type: "bytes", description: String(bytes) });
  });
}
