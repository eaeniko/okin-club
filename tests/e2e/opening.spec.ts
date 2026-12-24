import { expect, test, type Page } from "@playwright/test";
import { demoLink } from "./app-links";
import { chooseMode } from "./effects-panel";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const TURN_MS = 5000;
const APPS = ["Skills", "LIT", "Tracker", "Forum", "Creators"];
const PAGES = [
  {
    address: "/",
    sentence: "Okin turns everyday life into a game you control.",
    choose: "Choose an app",
    parts: [
      "your courses",
      "your to-dos",
      "your shows",
      "your questions",
      "your videos",
    ],
    states: ["In development", "Planned"],
    forgiving: "Your real life becomes an RPG, and the game forgives.",
    tryApp: (app: string) => `Try ${app}`,
    goToApp: (app: string) => `Get to know ${app}`,
  },
  {
    address: "/pt",
    sentence: "O Okin transforma o dia a dia em um jogo que você controla.",
    choose: "Escolha um app",
    parts: [
      "seus cursos",
      "suas tarefas",
      "suas séries",
      "suas dúvidas",
      "seus vídeos",
    ],
    states: ["Em desenvolvimento", "Planejado"],
    forgiving: "Sua vida real vira um RPG, e o jogo perdoa.",
    tryApp: (app: string) => `Testar o ${app}`,
    goToApp: (app: string) => `Conhecer o ${app}`,
  },
];
const [ENGLISH] = PAGES;

const opening = (page: Page, sentence = ENGLISH?.sentence) =>
  page.getByRole("region", { name: sentence, exact: true });
const pick = (page: Page, app: string) =>
  opening(page).getByRole("radio", { name: app });
// The clock of the opening: the line around the chosen button.
const readTimer = (page: Page) =>
  page.locator(".opening-timer").evaluateAll((lines) =>
    lines.flatMap((line) =>
      line.getAnimations().map((animation) => ({
        app: line.closest("label")?.textContent,
        duration: animation.effect?.getComputedTiming().duration,
        state: animation.playState,
      })),
    ),
  );
// Almost at the end of the turn: a test does not wait five seconds.
const jumpToTheEnd = (page: Page) =>
  page.locator(".opening-timer").evaluateAll((lines) => {
    for (const animation of lines.flatMap((line) => line.getAnimations()))
      animation.currentTime = 4900;
  });
const waitForScript = (page: Page) =>
  expect(page.locator("html")).toHaveAttribute("data-effects-ready", "");

for (const expected of PAGES)
  for (const [index, app] of APPS.entries())
    test(`spec 010, AC-10: on ${expected.address} the button of ${app} fills the opening with that app`, async ({
      page,
    }) => {
      await page.goto(expected.address);
      const region = opening(page, expected.sentence);
      const group = region.getByRole("group", { name: expected.choose });
      await expect(group.getByRole("radio")).toHaveCount(APPS.length);

      await group.getByRole("radio", { name: app }).check();

      const id = app.toLowerCase();
      await expect(
        region.getByText(expected.parts[index] ?? "missing", { exact: true }),
      ).toBeVisible();
      await expect(region.locator(".opening-oki:visible svg")).toHaveAttribute(
        "data-app",
        id,
      );
      await expect(region.getByRole("link")).toHaveText([
        expected.tryApp(app),
        expected.goToApp(app),
      ]);
      await expect(
        region.getByRole("link", { name: expected.tryApp(app) }),
      ).toHaveAttribute("href", `#try-${id}`);
      await expect(
        region.getByRole("link", { name: expected.goToApp(app) }),
      ).toHaveAttribute("href", `#${id}`);
      await expect(
        region.locator(".opening-panel:visible").getByText(app, {
          exact: true,
        }),
      ).toBeVisible();
    });

for (const { address, sentence, states, forgiving } of PAGES)
  test(`spec 010, AC-10: on ${address} each app has its state and its sentence`, async ({
    page,
  }) => {
    await page.goto(address);
    const region = opening(page, sentence);
    const panel = region.locator(".opening-panel:visible");
    await expect(panel).toContainText(states[0] ?? "missing");

    await region.getByRole("radio", { name: "LIT" }).check();

    await expect(panel).toContainText(states[1] ?? "missing");
    await expect(panel).toContainText(forgiving);
  });

for (const screen of [
  { width: 1366, height: 650 },
  { width: 1920, height: 950 },
  { width: 390, height: 780 },
])
  test(`spec 010, AC-10: the opening fits the first screen at ${String(screen.width)} px, buttons included`, async ({
    page,
  }) => {
    await page.setViewportSize(screen);
    await page.goto("/");

    for (const app of APPS)
      await expect(
        opening(page).locator("label", { hasText: app }),
      ).toBeInViewport({ ratio: 1 });
    const bottom = await opening(page).evaluate(
      (element) => element.getBoundingClientRect().bottom,
    );
    expect(bottom).toBeGreaterThan(screen.height * 0.9);
  });

test(
  "spec 010, AC-11: in Anime the line goes around the chosen button in five seconds, and then it is the next app",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/");
    await waitForScript(page);
    expect(await readTimer(page)).toEqual([
      { app: "Skills", duration: TURN_MS, state: "running" },
    ]);

    for (const app of [...APPS.slice(1), "Skills"]) {
      await jumpToTheEnd(page);
      await expect(pick(page, app)).toBeChecked();
      await expect(
        opening(page).getByRole("link", { name: `Try ${app}` }),
      ).toBeVisible();
      expect(await readTimer(page)).toMatchObject([{ app }]);
    }
  },
);

test("spec 010, AC-11: the line follows the whole edge of the button", async ({
  page,
}) => {
  await page.goto("/");
  const { line, button } = await page.evaluate(() => {
    const timer = document.querySelector(
      ".opening-pick:checked ~ svg .opening-timer",
    );
    const label = timer?.closest("label");
    if (!timer || !label) throw new Error("No line around the chosen button");
    const read = (element: Element) => {
      const { left, top, right, bottom } = element.getBoundingClientRect();
      return [left, top, right, bottom];
    };
    return { line: read(timer), button: read(label) };
  });

  for (const [side, place] of line.entries())
    expect(Math.abs(place - (button[side] ?? Number.NaN))).toBeLessThan(3);
});

test("spec 010, AC-11: it waits for a link under the mouse, for the keyboard, under a demo and out of the screen", async ({
  page,
}) => {
  await page.goto("/");
  await waitForScript(page);
  const readState = async () => (await readTimer(page))[0]?.state;
  const link = opening(page).getByRole("link", { name: "Try Skills" });
  await expect.poll(readState).toBe("running");

  await link.hover();
  await expect.poll(readState).toBe("paused");
  await page.mouse.move(5, 300);
  await expect.poll(readState).toBe("running");

  await page.keyboard.press("Tab");
  await link.focus();
  await expect.poll(readState).toBe("paused");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect.poll(readState).toBe("paused");
  await page.keyboard.press("Escape");
  await expect(link).toBeFocused();

  await page.evaluate(() => {
    (document.activeElement as HTMLElement).blur();
    window.scrollTo(0, document.body.scrollHeight);
  });
  await expect.poll(readState).toBe("paused");
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await expect.poll(readState).toBe("running");
});

for (const mode of ["Simple", "Paused"])
  test(
    `spec 010, AC-12: in ${mode} no app comes by itself, the line is whole and choosing still works`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto("/");
      await chooseMode(page, mode);

      expect(await readTimer(page)).toEqual([]);
      await expect(
        page.locator(".opening-pick:checked ~ svg .opening-timer"),
      ).toHaveCSS("stroke-dashoffset", /^0(?:px)?$/);

      await pick(page, "Forum").check();
      await expect(
        opening(page).getByRole("link", { name: "Try Forum" }),
      ).toBeVisible();
    },
  );

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("spec 010, AC-12: the buttons still change the app", async ({
    page,
  }) => {
    await page.goto("/");

    await pick(page, "Creators").check();

    await expect(
      opening(page).getByRole("link", { name: "Get to know Creators" }),
    ).toBeVisible();
    await expect(
      opening(page).getByRole("link", { name: "Get to know Skills" }),
    ).toBeHidden();
  });
});

for (const { address, sentence, parts } of PAGES)
  test(`spec 010, AC-13: on ${address} a screen reader gets the sentence once, whole, and only the app that shows`, async ({
    page,
  }) => {
    await page.goto(address);
    const region = opening(page, sentence);

    await expect(region.getByRole("heading")).toHaveText([sentence]);
    const spoken = await region.ariaSnapshot();
    expect(spoken.split(sentence).length - 1).toBeLessThanOrEqual(2);
    const lines = spoken.split("\n");
    for (const part of parts)
      expect(lines.filter((line) => line.endsWith(part))).toEqual([]);
    await expect(region.getByRole("link")).toHaveCount(2);
    await expect(
      page.locator(".opening [aria-live], .opening [role=status]"),
    ).toHaveCount(0);
  });

test("spec 010, AC-10: the link of the opening opens the demo and gets the focus back", async ({
  page,
}) => {
  await page.goto("/");
  const link = opening(page).getByRole("link", { name: "Try Skills" });
  await link.click();
  await expect(page.getByRole("dialog", { name: "Skills" })).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(link).toBeFocused();
  await expect(demoLink(page, "Skills")).not.toBeFocused();
});
