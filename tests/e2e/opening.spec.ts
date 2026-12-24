import { expect, test, type Page, type Route } from "@playwright/test";
import { demoLink } from "./app-links";
import { chooseMode, effectsButton } from "./effects-panel";
import { waitFrames } from "./wait-frames";

// Runs in the three engines (playwright.config.ts).
const OPEN_SKILLS = "Try Skills";
const SCRIPT_IS_READY = "data-effects-ready";
const TIMER_LINE = ".opening-timer";
const CHOSEN_LINE = `.opening-pick:checked ~ svg ${TIMER_LINE}`;
const IS_PRESSED = "aria-pressed";
const EVERY_BROWSER = { tag: "@every-browser" };
const TURN_MS = 7000;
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
    goToApp: (app: string) => `Learn more about ${app}`,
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
    goToApp: (app: string) => `Saiba mais sobre o ${app}`,
  },
];
const [ENGLISH] = PAGES;

const opening = (page: Page, sentence = ENGLISH?.sentence) =>
  page.getByRole("region", { name: sentence, exact: true });
const pick = (page: Page, app: string) =>
  opening(page).getByRole("radio", { name: app });
// The clock of the opening: the line around the chosen button.
const readTimer = (page: Page) =>
  page.locator(TIMER_LINE).evaluateAll((lines) =>
    lines.flatMap((line) =>
      line.getAnimations().map((animation) => ({
        app: line.closest("label")?.textContent,
        duration: animation.effect?.getComputedTiming().duration,
        state: animation.playState,
      })),
    ),
  );
// Almost at the end of the turn: a test does not wait for a whole one.
const jumpToTheEnd = (page: Page) =>
  page.locator(TIMER_LINE).evaluateAll((lines) => {
    for (const animation of lines.flatMap((line) => line.getAnimations()))
      animation.currentTime = 6900;
  });
// For what is not about time: no other app comes while the test looks.
async function stopTheTurns(page: Page) {
  await waitForScript(page);
  await page.locator(TIMER_LINE).evaluateAll((lines) => {
    for (const animation of lines.flatMap((line) => line.getAnimations()))
      animation.pause();
  });
}
const waitForScript = (page: Page) =>
  expect(page.locator("html")).toHaveAttribute(SCRIPT_IS_READY, "");

for (const expected of PAGES)
  for (const [index, app] of APPS.entries())
    test(`spec 010, AC-10: on ${expected.address} the button of ${app} fills the opening with that app`, async ({
      page,
    }) => {
      await page.goto(expected.address);
      await stopTheTurns(page);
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

for (const app of APPS)
  test(`spec 010, AC-10: the shadow is on the ground, behind the Oki of ${app}`, async ({
    page,
  }) => {
    await page.goto("/");
    await stopTheTurns(page);
    await pick(page, app).check();
    const oki = page.locator(".opening-oki:visible svg");
    await expect(oki).toHaveAttribute("data-app", app.toLowerCase());
    // While it jumps, the Oki has a layer of its own and hides the defect.
    await expect
      .poll(() =>
        page
          .locator(".opening-oki:visible")
          .evaluate((element) => element.getAnimations().length),
      )
      .toBe(0);

    const layers = await page.locator(".opening-shadow").evaluate((shadow) => {
      const { left, top, width, height } = shadow.getBoundingClientRect();
      // The tip of the body, where the two are one over the other. From the front to the back.
      return document
        .elementsFromPoint(left + width / 2, top + height / 4)
        .flatMap((element) => {
          if (element === shadow) return ["shadow"];
          return element.closest(".opening-oki") ? ["oki"] : [];
        });
    });

    expect(layers[0]).toBe("oki");
    expect(layers.at(-1)).toBe("shadow");
  });

for (const { address, sentence, states, forgiving } of PAGES)
  test(`spec 010, AC-10: on ${address} each app has its state and its sentence`, async ({
    page,
  }) => {
    await page.goto(address);
    await stopTheTurns(page);
    const region = opening(page, sentence);
    const panel = region.locator(".opening-panel:visible");
    await expect(panel).toContainText(states[0] ?? "missing");

    await region.getByRole("radio", { name: "LIT" }).check();

    await expect(panel).toContainText(states[1] ?? "missing");
    await expect(panel).toContainText(forgiving);
  });

for (const address of ["/", "/pt"])
  for (const screen of [
    { width: 1366, height: 650 },
    { width: 1920, height: 950 },
    { width: 390, height: 780 },
    // The first screens of an iPhone and of a small Android, with the bars of the browser there.
    { width: 390, height: 664 },
    { width: 375, height: 640 },
  ])
    test(`spec 010, AC-10: ${address} fits its opening in the first screen of ${String(screen.width)}x${String(screen.height)}, buttons included`, async ({
      page,
    }) => {
      await page.setViewportSize(screen);
      await page.goto(address);

      const corner = await effectsButton(page).boundingBox();
      for (const app of APPS) {
        const button = page.locator(".opening label", { hasText: app });
        await expect(button).toBeInViewport({ ratio: 1 });
        const box = await button.boundingBox();
        // Under the button at the corner, a finger would open the effects.
        expect((box?.y ?? Number.NaN) + (box?.height ?? 0)).toBeLessThanOrEqual(
          corner?.y ?? Number.NaN,
        );
      }
      const bottom = await page
        .locator(".opening")
        .evaluate((element) => element.getBoundingClientRect().bottom);
      expect(bottom).toBeGreaterThan(screen.height * 0.9);
    });

test(
  "spec 010, AC-11: in Anime the line goes around the chosen button in seven seconds, and then it is the next app",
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

// One after the other, as on a slow connection: together, the browser does not count the jump.
async function holdLetters(page: Page) {
  const waiting: Route[] = [];
  await page.route("**/*.woff2*", (route) => {
    waiting.push(route);
  });
  const readLoaded = () =>
    page.evaluate(
      () =>
        [...document.fonts].filter(({ status }) => status === "loaded").length,
    );
  return async function release() {
    expect(waiting).toHaveLength(2);
    for (const [order, route] of waiting.entries()) {
      await route.continue();
      await expect.poll(readLoaded).toBeGreaterThan(order);
      await waitFrames(page, 5);
    }
  };
}

for (const screen of [
  { width: 1366, height: 650 },
  { width: 390, height: 664 },
])
  test(`spec 010, AC-10: at ${String(screen.width)} px nothing jumps when the letters of the brand come late`, async ({
    page,
  }) => {
    const releaseLetters = await holdLetters(page);
    await page.addInitScript(() => {
      new PerformanceObserver((list) => {
        const { dataset } = document.documentElement;
        for (const entry of list.getEntries())
          if ("value" in entry)
            dataset.shift = String(
              Number(dataset.shift ?? 0) + Number(entry.value),
            );
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.setViewportSize(screen);
    await page.goto("/", { waitUntil: "commit" });
    await waitForScript(page);
    // The letters of the system stay on the screen until all that comes in on opening the page is there.
    await expect
      .poll(() => page.evaluate(() => performance.now()))
      .toBeGreaterThan(1500);

    await releaseLetters();

    await expect(page.locator(".opening-word-run").first()).toBeVisible();
    const shift = await page.locator("html").getAttribute("data-shift");
    expect(shift).not.toBeNull();
    // The target of the project (docs/architecture.md, Performance).
    expect(Number(shift)).toBeLessThan(0.1);
  });

test("spec 010, AC-11: the line follows the whole edge of the button", async ({
  page,
}) => {
  await page.goto("/");
  const { line, button } = await page.locator(CHOSEN_LINE).evaluate((timer) => {
    const label = timer.closest("label");
    if (!label) throw new Error("No line around the chosen button");
    const read = (element: Element) => {
      const { left, top, right, bottom } = element.getBoundingClientRect();
      return [left, top, right, bottom];
    };
    return { line: read(timer), button: read(label) };
  });

  for (const [side, place] of line.entries())
    expect(Math.abs(place - (button[side] ?? Number.NaN))).toBeLessThan(3);
});

test("spec 010, AC-11: the time only starts with the script that hears the end of it", async ({
  page,
}) => {
  let release = () => {};
  const isReleased = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*.js*", async (route) => {
    await isReleased;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(pick(page, "Skills")).toBeChecked();
  expect(await readTimer(page)).toEqual([]);

  release();

  await waitForScript(page);
  expect(await readTimer(page)).toMatchObject([
    { app: "Skills", state: "running" },
  ]);
});

for (const app of ["Skills", "LIT"])
  test(`spec 010, AC-11: whoever chooses ${app} keeps it`, async ({ page }) => {
    await page.goto("/");
    await waitForScript(page);

    // By the real mouse, also on the one that is already chosen.
    await pick(page, app).click();

    await expect.poll(() => readTimer(page)).toEqual([]);
    await expect(pick(page, app)).toBeChecked();
    await expect(page.locator(CHOSEN_LINE)).toHaveCSS(
      "stroke-dashoffset",
      /^0(?:px)?$/,
    );
  });

test("spec 010, AC-11: the first Tab after the header stops the turns, and starts them again", async ({
  page,
}) => {
  await page.goto("/");
  await waitForScript(page);
  const hold = opening(page).getByRole("button", {
    name: "Stop changing the app",
  });
  await page.getByRole("link", { name: "Português", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(hold).toBeFocused();
  await expect(hold).toBeInViewport({ ratio: 1 });
  await expect(hold).toHaveAttribute(IS_PRESSED, "false");

  await page.keyboard.press("Enter");
  await expect(hold).toHaveAttribute(IS_PRESSED, "true");
  expect(await readTimer(page)).toEqual([]);

  await page.keyboard.press("Enter");
  await expect(hold).toHaveAttribute(IS_PRESSED, "false");
  expect(await readTimer(page)).toHaveLength(1);
});

test("spec 010, AC-11: closing a demo with the mouse leaves its link there, with the focus", async ({
  page,
}) => {
  await page.goto("/");
  await waitForScript(page);
  const link = opening(page).getByRole("link", { name: OPEN_SKILLS });
  await link.click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /^Close/ })
    .click();
  await expect(link).toBeFocused();
  await page.mouse.move(5, 300);

  await expect
    .poll(async () => (await readTimer(page))[0]?.state)
    .toBe("paused");
  await expect(link).toBeVisible();
  await expect(link).toBeFocused();
});

test("spec 010, AC-11: it waits for a link under the mouse, for the keyboard, under a demo and out of the screen", async ({
  page,
}) => {
  await page.goto("/");
  await waitForScript(page);
  const readState = async () => (await readTimer(page))[0]?.state;
  const link = opening(page).getByRole("link", { name: OPEN_SKILLS });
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
      await expect(page.locator(CHOSEN_LINE)).toHaveCSS(
        "stroke-dashoffset",
        /^0(?:px)?$/,
      );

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
      opening(page).getByRole("link", { name: "Learn more about Creators" }),
    ).toBeVisible();
    await expect(
      opening(page).getByRole("link", { name: "Learn more about Skills" }),
    ).toBeHidden();
  });
});

for (const { address, sentence, parts } of PAGES)
  test(`spec 010, AC-13: on ${address} a screen reader gets the sentence once, whole, and only the app that shows`, async ({
    page,
  }) => {
    await page.goto(address);
    await stopTheTurns(page);
    const region = opening(page, sentence);

    for (const app of ["Skills", "Forum"]) {
      await region.getByRole("radio", { name: app }).check();
      await expect(region.getByRole("heading")).toHaveText([sentence]);
      const spoken = await region.ariaSnapshot();
      // The name of the region and the title.
      expect(spoken.split(sentence)).toHaveLength(3);
      // The drawn sentence is cut in pieces: any of them here would be read a second time.
      const drawn = parts[APPS.indexOf(app)] ?? "missing";
      const title = (
        await region.locator("[data-nosnippet]").innerText()
      ).replaceAll(/\s+/g, " ");
      expect(title).toContain(drawn);
      const others = spoken.replaceAll(sentence, "");
      expect(others).not.toContain(title.split(drawn)[0]?.trim());
      expect(
        spoken.split("\n").filter((line) => line.endsWith(`: ${drawn}`)),
      ).toEqual([]);
      await expect(region.getByRole("link")).toHaveCount(2);
    }
    await expect(
      page.locator(".opening [aria-live], .opening [role=status]"),
    ).toHaveCount(0);
  });

test("spec 010, AC-10: the link of the opening opens the demo and gets the focus back", async ({
  page,
}) => {
  await page.goto("/");
  const link = opening(page).getByRole("link", { name: OPEN_SKILLS });
  await link.click();
  await expect(page.getByRole("dialog", { name: "Skills" })).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(link).toBeFocused();
  await expect(demoLink(page, "Skills")).not.toBeFocused();
});
