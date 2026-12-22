import { expect, test, type Page } from "@playwright/test";

const APP_COUNT = 5;
const PAGES = [
  {
    address: "/",
    group: "Effects",
    modes: { anime: "Anime", simple: "Simple", paused: "Paused" },
  },
  {
    address: "/pt",
    group: "Efeitos",
    modes: { anime: "Anime", simple: "Simples", paused: "Pausado" },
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
  test(`AC-14: ${address} opens in Anime and names the three modes in its language`, async ({
    page,
  }) => {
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
  });
}

test("AC-14: each Oki of the opening breathes at its own pace", async ({
  page,
}) => {
  await page.goto("/");

  const rhythms = await readBreathingRhythms(page);

  expect(rhythms).toHaveLength(APP_COUNT);
  expect(new Set(rhythms).size).toBe(APP_COUNT);
});

test("AC-14: Simple keeps only the blink", async ({ page }) => {
  await page.goto("/");

  await page.getByText("Simple", { exact: true }).click();

  await expect(page.getByRole("radio", { name: "Simple" })).toBeChecked();
  expect(await readAnimationNames(page)).toEqual(["blink"]);
});

test("AC-14, AC-17: the keyboard pauses everything and brings it back", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Anime" }).focus();

  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Paused" })).toBeChecked();
  expect(await readAnimationNames(page)).toEqual([]);

  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Anime" })).toBeChecked();
  expect(await readAnimationNames(page)).toContain("breathe");
});

test("AC-14: a reload forgets the choice, and nothing is stored", async ({
  page,
  context,
}) => {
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
});

test("AC-14: starts as Simple when the browser saves data", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true, effectiveType: "4g" },
    });
  });
  await page.goto("/");

  await expect(page.getByRole("radio", { name: "Simple" })).toBeChecked();
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("AC-14, AC-17: opens in Paused with nothing moving, and the person's choice wins", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("radio", { name: "Paused" })).toBeChecked();
    expect(await readAnimationNames(page)).toEqual([]);

    await page.getByText("Anime", { exact: true }).click();

    await expect(page.getByRole("radio", { name: "Anime" })).toBeChecked();
    expect(await readAnimationNames(page)).toEqual(
      expect.arrayContaining(["breathe", "blink"]),
    );
  });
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
