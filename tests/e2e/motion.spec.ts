import { expect, test, type Page } from "@playwright/test";

const APP_NAMES = ["Skills", "Forum", "Tracker", "LIT"];
const BLINK_MS = 3000;
const EYES_CLOSED_AT_MS = 2880;
const GLANCE_MS = 8000;
const ANIMATION_NAME = "animation-name";
const PAUSE_LABEL = "Pause animation";
const OKI_EYES = ".oki-blink";
const OKI_GAZE = ".oki-glance";
const LOOKING_LEFT = "matrix(1, 0, 0, 1, -8, 0)";
const LOOKING_RIGHT = "matrix(1, 0, 0, 1, 8, 0)";
const OPEN_EYES = ".app-eyes-open";
const CLOSED_EYES = ".app-eyes-closed";

function readAnimations(page: Page) {
  return page.evaluate(() =>
    document.getAnimations().map((animation) => {
      const { duration, iterations } = animation.effect?.getTiming() ?? {};
      const name =
        animation instanceof CSSAnimation ? animation.animationName : "other";
      return { name, duration, iterations };
    }),
  );
}

async function readAnimationNames(page: Page) {
  const animations = await readAnimations(page);
  return animations.map(({ name }) => name);
}

async function finishTheGlance(page: Page) {
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      if (animation.effect?.getTiming().iterations !== Infinity)
        animation.finish();
    }
  });
}

async function expectAwake(page: Page, name: string) {
  const app = page.getByRole("link", { name, exact: true });
  await expect(app.locator(OPEN_EYES)).toHaveCSS("opacity", "1");
  await expect(app.locator(CLOSED_EYES)).toHaveCSS("opacity", "0");
}

async function expectAsleep(page: Page, name: string) {
  const app = page.getByRole("link", { name, exact: true });
  await expect(app.locator(OPEN_EYES)).toHaveCSS("opacity", "0");
  await expect(app.locator(CLOSED_EYES)).toHaveCSS("opacity", "1");
}

async function expectOkiEyesOpen(page: Page) {
  await expect(page.locator(OKI_EYES)).toHaveCSS("transform", "none");
  await expect(page.locator(OKI_GAZE)).toHaveCSS("transform", "none");
}

for (const { address, label } of [
  { address: "/", label: PAUSE_LABEL },
  { address: "/pt", label: "Pausar animação" },
]) {
  test(`AC-6: ${address} names the pause control in its language`, async ({
    page,
  }) => {
    await page.goto(address);

    await expect(page.getByRole("checkbox", { name: label })).toBeVisible();
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  });
}

test("AC-10: the blink repeats every 3 s and the glance runs once", async ({
  page,
}) => {
  await page.goto("/");

  const animations = await readAnimations(page);
  const repeated = animations.filter(({ iterations }) => iterations !== 1);

  expect(repeated).toEqual([
    { name: "blink", duration: BLINK_MS, iterations: Infinity },
  ]);
  expect(animations).toContainEqual({
    name: "glance",
    duration: GLANCE_MS,
    iterations: 1,
  });
});

test("AC-10: the apps on each side wake up while the Oki looks at them", async ({
  page,
}) => {
  await page.goto("/");

  for (const { atMs, gaze, awake, asleep } of [
    {
      atMs: 3000,
      gaze: LOOKING_LEFT,
      awake: ["Skills", "Forum"],
      asleep: ["Tracker", "LIT"],
    },
    {
      atMs: 7000,
      gaze: LOOKING_RIGHT,
      awake: ["Tracker", "LIT"],
      asleep: ["Skills", "Forum"],
    },
  ]) {
    await page.evaluate((time) => {
      for (const animation of document.getAnimations()) {
        animation.pause();
        animation.currentTime = time;
      }
    }, atMs);
    await expect(page.locator(OKI_GAZE)).toHaveCSS("transform", gaze);
    for (const name of awake) await expectAwake(page, name);
    for (const name of asleep) await expectAsleep(page, name);
  }
});

test("AC-10: leaving an app does not play the glance again", async ({
  page,
}) => {
  await page.goto("/");
  await finishTheGlance(page);
  await page.getByRole("link", { name: "Skills" }).hover();
  await expectAwake(page, "Skills");
  await page.getByRole("heading", { level: 1 }).hover();
  await expectAsleep(page, "Skills");

  expect(await readAnimationNames(page)).toEqual(["blink"]);
});

test("AC-11: the keyboard pauses all motion with the eyes open, and starts it again", async ({
  page,
}) => {
  await page.goto("/");
  const pause = page.getByRole("checkbox", { name: PAUSE_LABEL });
  const namesOnOpening = await readAnimationNames(page);

  await pause.press("Space");
  await expect(pause).toBeChecked();
  expect(await readAnimations(page)).toEqual([]);
  await expectOkiEyesOpen(page);

  await pause.press("Space");
  await expect(pause).not.toBeChecked();
  expect(await readAnimationNames(page)).toEqual(namesOnOpening);
});

test("AC-11: pausing in the middle of a blink opens the eyes", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate((time) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = time;
    }
  }, EYES_CLOSED_AT_MS);
  await expect(page.locator(OKI_EYES)).not.toHaveCSS("transform", "none");

  await page.getByText(PAUSE_LABEL).click();

  await expectOkiEyesOpen(page);
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("AC-11: the mouse pauses the motion and brings it back", async ({
    page,
  }) => {
    await page.goto("/");
    const okiEyes = page.locator(OKI_EYES);
    await expect(okiEyes).toHaveCSS(ANIMATION_NAME, "blink");

    await page.getByText(PAUSE_LABEL).click();
    await expect(okiEyes).toHaveCSS(ANIMATION_NAME, "none");
    await expectOkiEyesOpen(page);

    await page.getByText(PAUSE_LABEL).click();
    await expect(okiEyes).toHaveCSS(ANIMATION_NAME, "blink");
  });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("AC-12: nothing moves and there is no pause control", async ({
    page,
  }) => {
    await page.goto("/");

    expect(await readAnimations(page)).toEqual([]);
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByText(PAUSE_LABEL)).toBeHidden();
    await expectOkiEyesOpen(page);
    await page.getByRole("link", { name: "LIT" }).hover();
    await expectAwake(page, "LIT");
  });
});

for (const name of APP_NAMES) {
  test(`${name} opens its eyes under the mouse and with the keyboard focus`, async ({
    page,
  }) => {
    await page.goto("/");
    await finishTheGlance(page);
    const app = page.getByRole("link", { name, exact: true });
    await expectAsleep(page, name);

    await app.hover();
    await expectAwake(page, name);
    await page.getByRole("heading", { level: 1 }).hover();
    await expectAsleep(page, name);

    await page.getByText(PAUSE_LABEL).click();
    // A key press first: a focus that follows the keyboard is the one that shows.
    await page.keyboard.press("Tab");
    await app.focus();
    await expectAwake(page, name);
  });
}
