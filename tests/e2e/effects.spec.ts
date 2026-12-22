import { expect, test, type Page } from "@playwright/test";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const APP_COUNT = 5;
const CALL_OKIS = "Call the Okis";
const PAGES = [
  {
    address: "/",
    group: "Effects",
    modes: { anime: "Anime", simple: "Simple", paused: "Paused" },
    callOkis: CALL_OKIS,
  },
  {
    address: "/pt",
    group: "Efeitos",
    modes: { anime: "Anime", simple: "Simples", paused: "Pausado" },
    callOkis: "Chamar os Okis",
  },
];

function readAnimationNames(page: Page) {
  return page.evaluate(() => [
    ...new Set(
      document
        .getAnimations()
        .map((animation) =>
          animation instanceof CSSAnimation ? animation.animationName : "other",
        ),
    ),
  ]);
}

function readBreathingRhythms(page: Page) {
  return page
    .getByRole("main")
    .getByRole("listitem")
    .locator(".oki-breathe")
    .evaluateAll((okis) =>
      okis.map((oki) => getComputedStyle(oki).animationDuration),
    );
}

function readAnimationStyles(page: Page) {
  return page
    .locator(".oki-breathe, .oki-blink")
    .evaluateAll((parts) => [
      ...new Set(parts.map((part) => getComputedStyle(part).animationName)),
    ]);
}

for (const { address, group, modes } of PAGES) {
  test(
    `AC-14: ${address} opens in Anime and names the three modes in its language`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto(address);

      const control = page.getByRole("group", { name: group });
      await expect(control.getByRole("radio")).toHaveCount(3);
      for (const name of Object.values(modes))
        await expect(control.getByText(name, { exact: true })).toBeVisible();
      await expect(
        control.getByRole("radio", { name: modes.anime }),
      ).toBeChecked();
      expect(await readAnimationNames(page)).toEqual(
        expect.arrayContaining(["breathe", "blink"]),
      );
    },
  );
}

test(
  "AC-14: each Oki of the opening breathes at its own pace",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/");

    const rhythms = await readBreathingRhythms(page);

    expect(rhythms).toHaveLength(APP_COUNT);
    expect(new Set(rhythms).size).toBe(APP_COUNT);
  },
);

test("AC-14: Simple keeps only the blink", EVERY_BROWSER, async ({ page }) => {
  await page.goto("/");

  await page.getByText("Simple", { exact: true }).click();

  await expect(page.getByRole("radio", { name: "Simple" })).toBeChecked();
  expect(await readAnimationNames(page)).toEqual(["blink"]);
});

test(
  "AC-14, AC-17: the keyboard pauses everything and brings it back",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/");
    await page.getByRole("radio", { name: "Anime" }).focus();

    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Paused" })).toBeChecked();
    expect(await readAnimationNames(page)).toEqual([]);

    // Back the same way: Safari does not go from the last option to the first.
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("radio", { name: "Anime" })).toBeChecked();
    expect(await readAnimationNames(page)).toContain("breathe");
  },
);

test(
  "AC-14: a reload forgets the choice, and nothing is stored",
  EVERY_BROWSER,
  async ({ page, context }) => {
    await page.goto("/");
    await page.getByText("Paused", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "Paused" })).toBeChecked();

    await page.reload({ waitUntil: "networkidle" });

    await expect(page.getByRole("radio", { name: "Anime" })).toBeChecked();
    expect(await readAnimationNames(page)).toContain("breathe");
    expect(await context.cookies()).toEqual([]);
    const storedItems = await page.evaluate(
      () => localStorage.length + sessionStorage.length,
    );
    expect(storedItems).toBe(0);
  },
);

test(
  "AC-14: starts as Simple when the browser saves data",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "connection", {
        value: { saveData: true, effectiveType: "4g" },
      });
    });
    await page.goto("/");

    await expect(page.getByRole("radio", { name: "Simple" })).toBeChecked();
  },
);

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test(
    "AC-14, AC-17: opens in Paused with nothing moving, and the person's choice wins",
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("radio", { name: "Paused" })).toBeChecked();
      expect(await readAnimationNames(page)).toEqual([]);

      await page.getByText("Anime", { exact: true }).click();

      await expect(page.getByRole("radio", { name: "Anime" })).toBeChecked();
      expect(await readAnimationNames(page)).toEqual(
        expect.arrayContaining(["breathe", "blink"]),
      );
    },
  );
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("AC-19: Paused still stops the Okis, and Anime brings them back", async ({
    page,
  }) => {
    await page.goto("/");
    expect(await readAnimationStyles(page)).toEqual(["breathe", "blink"]);

    await page.getByText("Paused", { exact: true }).click();
    expect(await readAnimationStyles(page)).toEqual(["none"]);

    await page.getByText("Anime", { exact: true }).click();
    expect(await readAnimationStyles(page)).toEqual(["breathe", "blink"]);
  });

  test.describe("and reduced motion", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });

    test("AC-19: the Okis stay still", async ({ page }) => {
      await page.goto("/");

      expect(await readAnimationStyles(page)).toEqual(["none"]);
    });
  });
});

const OPENING_OKIS = 'main li a[href^="#"] svg[data-app]';
const JUMP_GAP_MS = 120;
const LOOKING_EYES = ".oki-eyes[transform]";

// Each jump still to come or going on, by the order of its Oki, with the moment it starts.
function readJumps(page: Page) {
  return page.locator(OPENING_OKIS).evaluateAll((okis) =>
    okis.flatMap((oki, order) =>
      oki.getAnimations().map((jump) => ({
        order,
        delay: jump.effect?.getTiming().delay,
      })),
    ),
  );
}

// Slow enough for the test to look at the jumps before they end.
async function callSlowly(page: Page, callOkis: string) {
  await page.getByRole("button", { name: callOkis }).click();
  await page.locator(OPENING_OKIS).evaluateAll((okis) => {
    for (const jump of okis.flatMap((oki) => oki.getAnimations()))
      jump.playbackRate = 0.1;
  });
}

for (const { address, modes, callOkis } of PAGES) {
  test(`Okis answer: on ${address} each one jumps once, one after the other, and a second click changes nothing`, async ({
    page,
  }) => {
    await page.goto(address);

    await callSlowly(page, callOkis);
    const jumps = await readJumps(page);
    await page.getByRole("button", { name: callOkis }).click();

    expect(jumps).toEqual(
      Array.from({ length: APP_COUNT }, (_, order) => ({
        order,
        delay: order * JUMP_GAP_MS,
      })),
    );
    expect(await readJumps(page)).toHaveLength(APP_COUNT);
  });

  test(
    `Okis answer, AC-14: on ${address} the button only shows in Anime`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto(address);
      const button = page.getByRole("button", { name: callOkis });
      await expect(button).toBeVisible();

      for (const mode of [modes.simple, modes.paused]) {
        await page.getByText(mode, { exact: true }).click();
        await expect(button).toBeHidden();
      }
      await page.getByText(modes.anime, { exact: true }).click();
      await expect(button).toBeVisible();
    },
  );
}

test("Okis answer: they can be called again when the jumps end", async ({
  page,
}) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: CALL_OKIS });

  for (let call = 0; call < 2; call += 1) {
    await button.click();
    expect(await readJumps(page)).toHaveLength(APP_COUNT);
    await expect.poll(() => readJumps(page)).toEqual([]);
  }
});

for (const { mode, left } of [
  { mode: "Simple", left: ["blink"] },
  { mode: "Paused", left: [] },
]) {
  test(
    `Okis answer, AC-14, AC-17: leaving Anime for ${mode} ends the jumps and the look`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto("/");
      await callSlowly(page, CALL_OKIS);
      await page.mouse.move(10, 10);
      await expect(page.locator(LOOKING_EYES)).toHaveCount(APP_COUNT);

      await page.getByText(mode, { exact: true }).click();

      await expect(page.getByRole("radio", { name: mode })).toBeChecked();
      expect(await readAnimationNames(page)).toEqual(left);
      await page.mouse.move(400, 400);
      await waitTwoFrames(page);
      await expect(page.locator(LOOKING_EYES)).toHaveCount(0);

      await page.getByText("Anime", { exact: true }).click();
      expect(await readJumps(page)).toEqual([]);
    },
  );
}

function waitTwoFrames(page: Page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }),
  );
}

function readLooks(page: Page) {
  return page
    .locator(`${OPENING_OKIS} .oki-eyes`)
    .evaluateAll((eyes) =>
      eyes.map((eye) => new DOMMatrix(getComputedStyle(eye).transform).e),
    );
}

test("Okis answer: in Anime the eyes follow the mouse, and look ahead when it leaves", async ({
  page,
}) => {
  await page.goto("/");
  const middleOki = await page.locator(OPENING_OKIS).nth(2).boundingBox();
  if (!middleOki) throw new Error("No Oki");
  await expect(page.locator(LOOKING_EYES)).toHaveCount(0);

  await page.mouse.move(
    middleOki.x + middleOki.width / 2,
    middleOki.y + middleOki.height / 2,
  );
  await expect(page.locator(LOOKING_EYES)).toHaveCount(APP_COUNT);
  const looks = await readLooks(page);
  expect(looks.slice(0, 2).every((look) => look > 0)).toBe(true);
  expect(Math.abs(looks[2] ?? Number.NaN)).toBeLessThan(1);
  expect(looks.slice(3).every((look) => look < 0)).toBe(true);

  await page.evaluate(() => {
    document.documentElement.dispatchEvent(
      new PointerEvent("pointerleave", { pointerType: "mouse" }),
    );
  });
  await expect(page.locator(LOOKING_EYES)).toHaveCount(0);
});

test("Okis answer: the eyes move at most once per frame, and ignore a finger", async ({
  page,
}) => {
  await page.goto("/");
  const readChanges = (pointerType: string) =>
    page.evaluate(async (type) => {
      const eye = document.querySelector("main .oki-eyes");
      if (!eye) throw new Error("No eyes");
      let changes = 0;
      const observer = new MutationObserver((records) => {
        changes += records.length;
      });
      observer.observe(eye, { attributes: true });
      await new Promise(requestAnimationFrame);
      for (let clientX = 0; clientX < 50; clientX += 1)
        window.dispatchEvent(
          new PointerEvent("pointermove", {
            pointerType: type,
            clientX,
            clientY: 5,
          }),
        );
      await new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      });
      observer.disconnect();
      return changes;
    }, pointerType);

  expect(await readChanges("touch")).toBe(0);
  expect(await readChanges("mouse")).toBe(1);
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("Okis answer, AC-19: no button that would do nothing", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByText(CALL_OKIS)).toBeHidden();
  });
});
