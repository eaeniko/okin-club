import { expect, test, type Page, type Route } from "@playwright/test";
import { demoLink } from "./app-links";
import { readBrokenWords } from "./broken-words";
import { chooseMode, effectsButton, expectModeOnButton } from "./effects-panel";

const PAGES = [
  {
    address: "/",
    notice: "Demo: nothing is saved",
    close: "Close",
    tryLit: "Try LIT",
    showcase: "Open the LIT demo",
  },
  {
    address: "/pt",
    notice: "Demonstração: nada é salvo",
    close: "Fechar",
    tryLit: "Testar o LIT",
    showcase: "Abrir a demonstração do LIT",
  },
];
const APPS = [
  { id: "skills", name: "Skills" },
  { id: "lit", name: "LIT" },
  { id: "tracker", name: "Tracker" },
  { id: "forum", name: "Forum" },
  { id: "creators", name: "Creators" },
];
// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const SCRIPTS = "**/_next/static/chunks/*.js";

// A text only that demo has, in the language of the address the test opens.
const DEMO_TEXTS: Record<string, string> = {
  Skills: "Two on the shelf",
  LIT: "Quest of the week",
  Tracker: "Your shelf",
  Forum: "3 replies",
  Creators: "150 / 200 XP",
};
// One action of each demo, and what it changes on the screen.
const DEMO_ACTIONS: Record<
  string,
  { role: "button" | "checkbox"; name: RegExp; before: string; after: string }
> = {
  Skills: {
    role: "button",
    name: /^Continue React/,
    before: "25 of 40 lessons",
    after: "26 of 40 lessons",
  },
  LIT: {
    role: "checkbox",
    name: /^Go to the gym/,
    before: "2 of 4 done",
    after: "3 of 4 done",
  },
  Tracker: {
    role: "button",
    name: /^Save The Witcher 3/,
    before: "5",
    after: "6",
  },
  Forum: {
    role: "button",
    name: /^Vote up \(I drew/,
    before: "87",
    after: "88",
  },
  Creators: {
    role: "button",
    name: /How I edit/,
    before: "Idea · 1/4",
    after: "Recording · 2/4",
  },
};

const LIT_PICTURES = [
  {
    address: "/",
    count: "2 of 4 done",
    tasks: [
      "Pay the electricity bill",
      "Go to the gym",
      "Read ten pages",
      "Run 3 km",
    ],
    search: "Search",
  },
  {
    address: "/pt",
    count: "2 de 4 feitas",
    tasks: [
      "Pagar a conta de luz",
      "Ir à academia",
      "Ler dez páginas",
      "Correr 3 km",
    ],
    search: "Buscar",
  },
];

function demoText(page: Page, name: string) {
  return page
    .getByRole("dialog")
    .getByText(DEMO_TEXTS[name] ?? name, { exact: true });
}

async function openByClick(page: Page, name: string) {
  await demoLink(page, name).click();
  await expect(page.getByRole("dialog", { name })).toBeVisible();
}

function closeButton(page: Page) {
  return page.getByRole("dialog").getByRole("button", { name: "Close" });
}

for (const { address, notice, close, tryLit, showcase } of PAGES) {
  test(
    `AC-7, AC-9: on ${address} a click opens the demo over the whole screen, and Close gives the focus back`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto(address);
      for (const linkName of [tryLit, showcase]) {
        const link = demoLink(page, "LIT", linkName);
        await link.click();

        const dialog = page.getByRole("dialog", { name: "LIT" });
        await expect(dialog).toBeInViewport({ ratio: 1 });
        // While it falls it is a little smaller (motion.css, "demo-fall").
        await expect
          .poll(() =>
            dialog.evaluate((element) => {
              const { width, height } = element.getBoundingClientRect();
              return { width, height };
            }),
          )
          .toEqual(page.viewportSize());
        await expect(dialog.getByText(notice)).toBeVisible();
        await expect(page).toHaveURL(/#try-lit$/);
        const closing = dialog.getByRole("button", { name: close });
        await expect(closing).toBeFocused();

        await closing.click();
        await expect(dialog).toBeHidden();
        await expect(page).toHaveURL(address);
        await expect(link).toBeFocused();
      }
    },
  );
}

for (const { address, count, tasks, search } of LIT_PICTURES)
  test(`spec 015, AC-26: on ${address} the picture of LIT is the Today that the demo opens with, and only a picture`, async ({
    page,
  }) => {
    await page.goto(address);
    const picture = page.locator("#lit .scroll-window > div", {
      has: page.locator("[data-picture-header]"),
    });
    const drawn = picture.locator("[data-picture-task]");
    await expect(drawn).toContainText(tasks);
    await expect(picture).toContainText(count);
    await expect(picture).not.toContainText(search);
    await expect(
      picture.locator("a, button, input, textarea, select, [tabindex], [role]"),
    ).toHaveCount(0);
    for (const width of [195, 320, 390, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await readBrokenWords(picture), String(width)).toEqual([]);
    }

    await picture.click();
    const dialog = page.getByRole("dialog", { name: "LIT" });
    await expect(dialog.getByText(count, { exact: true })).toBeVisible();
    await expect(dialog.locator("[data-task]")).toContainText(tasks);
  });

test(
  "AC-7: Enter opens it, and Esc closes it and gives the focus back",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/");
    const link = demoLink(page, "Forum");
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog", { name: "Forum" })).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL("/");
    await expect(link).toBeFocused();
  },
);

test(
  "AC-7: Back closes it, stays on the page and keeps its place",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/");
    const link = demoLink(page, "Tracker");
    await link.scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    expect(scrollBefore).toBeGreaterThan(0);
    await openByClick(page, "Tracker");

    await page.goBack();

    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL("/");
    await expect(link).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  },
);

test(
  "AC-7: closing by the button leaves nothing for Back to open again",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/pt");
    await page.goto("/");
    await openByClick(page, "LIT");
    await closeButton(page).click();
    await expect(page).toHaveURL("/");

    await page.goBack();

    await expect(page).toHaveURL("/pt");
    await expect(page.getByRole("dialog")).toBeHidden();
  },
);

test.describe("on a phone", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test(
    "AC-7: a tap opens it, the page behind does not scroll and Close stays in view",
    EVERY_BROWSER,
    async ({ page }) => {
      await page.goto("/");
      await demoLink(page, "LIT").tap();
      await expect(page.getByRole("dialog", { name: "LIT" })).toBeVisible();
      const scrollBefore = await page.evaluate(() => window.scrollY);

      // Over the bar, which does not scroll: there a scroll would reach the page.
      await page.mouse.move(200, 20);
      await page.mouse.wheel(0, 600);
      await page.evaluate(
        () =>
          new Promise((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(resolve));
          }),
      );

      expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
      await expect(closeButton(page)).toBeInViewport({ ratio: 1 });
    },
  );
});

for (const { id, name } of APPS) {
  test(`AC-8: /#try-${id} opens that demo, and closing cleans the address`, async ({
    page,
  }) => {
    await page.goto(`/#try-${id}`);
    await expect(page.getByRole("dialog", { name })).toBeVisible();
    await expect(demoText(page, name)).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.dataset.samePage = "";
    });

    await page.keyboard.press("Escape");

    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL("/");
    // Next.js keeps its own data in the history entry: without it, Back would reload the page.
    const historyState = await page.evaluate(
      () => window.history.state as Record<string, unknown>,
    );
    expect(historyState).toMatchObject({ __NA: true });
    await expect(page.locator("html[data-same-page]")).toBeAttached();
  });
}

// While it wakes up, Next.js writes into the history the address the page was opened with, over any newer one (P-065).
for (const address of ["/", "/#lit"])
  test(`AC-8: a demo asked for while ${address} wakes up opens, and closing it keeps the visitor here`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const replaceState = history.replaceState.bind(history);
      let isFirst = true;
      history.replaceState = (...args) => {
        if (isFirst) window.location.hash = "#try-lit";
        isFirst = false;
        replaceState(...args);
      };
    });
    await page.goto(address);

    await expect(page.getByRole("dialog", { name: "LIT" })).toBeVisible();
    await expect(page).toHaveURL(/#try-lit$/);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

test("AC-8: an unknown name opens only the page", async ({ page }) => {
  await page.goto("/#try-x", { waitUntil: "networkidle" });

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test(
  "AC-7: another address over an open demo swaps it, and closing keeps the visitor here",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/");
    await openByClick(page, "Skills");
    await page.evaluate(() => {
      window.location.hash = "#try-lit";
    });

    await expect(page.getByRole("dialog", { name: "LIT" })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(demoText(page, "LIT")).toBeVisible();
    await expect(demoText(page, "Skills")).toHaveCount(0);

    await closeButton(page).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL("/");
    await expect(demoLink(page, "Skills")).toBeFocused();
  },
);

test("AC-13: a demo is downloaded only when it opens", async ({ page }) => {
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(request.url());
  });
  await page.goto("/", { waitUntil: "networkidle" });
  const scriptsBefore = scripts.length;
  await demoLink(page, "Skills").hover();
  expect(scripts).toHaveLength(scriptsBefore);

  await openByClick(page, "Skills");
  await expect(demoText(page, "Skills")).toBeVisible();

  expect(scripts.length).toBeGreaterThan(scriptsBefore);
});

test("AC-13: a blocked download shows the message, and Try again works", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.route(SCRIPTS, (route) => route.abort());
  await openByClick(page, "LIT");
  const dialog = page.getByRole("dialog");

  await expect(dialog.getByRole("alert")).toContainText(
    "The demo did not load. Check your connection. If that does not help, reload the page.",
  );
  await page.unroute(SCRIPTS);
  await dialog.getByRole("button", { name: "Try again" }).click();

  await expect(demoText(page, "LIT")).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(dialog.getByRole("group", { name: "LIT" })).toBeFocused();
});

test(
  "AC-7: closing during the download leaves no demo open when it ends",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const waiting: Route[] = [];
    await page.route(SCRIPTS, (route) => {
      waiting.push(route);
    });
    await openByClick(page, "LIT");
    await expect.poll(() => waiting.length).toBeGreaterThan(0);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const downloads = waiting.map((route) =>
      page.waitForResponse(route.request().url()),
    );
    await Promise.all(waiting.map((route) => route.continue()));
    await Promise.all(downloads);
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL("/");
  },
);

test("AC-9: using every demo stores nothing, asks nothing outside and breaks no policy, and each one starts over", async ({
  page,
  context,
  baseURL,
}) => {
  const outsideUrls: string[] = [];
  const consoleErrors: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).origin !== baseURL)
      outsideUrls.push(request.url());
  });
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  await page.goto("/");

  for (const { name } of APPS) {
    const action = DEMO_ACTIONS[name];
    if (!action) throw new Error(`No action for ${name}`);
    const dialog = page.getByRole("dialog");
    const before = dialog.getByText(action.before, { exact: true });
    await openByClick(page, name);
    await expect(before.first()).toBeVisible();
    await dialog.getByRole(action.role, { name: action.name }).first().click();
    await expect(
      dialog.getByText(action.after, { exact: true }).first(),
    ).toBeVisible();
    await expect(before).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);

    await openByClick(page, name);
    await expect(before.first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  }

  expect(outsideUrls).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  const storage = await page.evaluate(() => ({
    cookie: document.cookie,
    items: localStorage.length + sessionStorage.length,
  }));
  expect(storage).toEqual({ cookie: "", items: 0 });
});

test(
  "AC-14: the effects of the page and of the dialog follow each other",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/");
    await chooseMode(page, "Simple");
    await page.keyboard.press("Escape");

    await openByClick(page, "Skills");
    const dialog = page.getByRole("dialog");
    await expectModeOnButton(dialog, "Effects: Simple");
    await effectsButton(dialog).click();
    await expect(dialog.getByRole("radio", { name: "Simple" })).toBeChecked();
    await dialog
      .getByRole("group", { name: "Effects" })
      .getByText("Paused", { exact: true })
      .click();
    await expect(dialog.getByRole("radio", { name: "Paused" })).toBeChecked();
    await expectModeOnButton(dialog, "Effects: Paused");
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);

    await closeButton(page).click();
    await expect(dialog).toHaveCount(0);
    await expectModeOnButton(page, "Effects: Paused");
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  },
);

for (const width of [195, 320, 390, 760, 1024]) {
  test(`AC-21: at ${String(width)} px the bar of the dialog shows the name and Close side by side`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/pt#try-creators");
    const dialog = page.getByRole("dialog", { name: "Creators" });
    await expect(demoText(page, "Creators")).toBeVisible();

    // Both are read while nothing moves: the demo falls onto the screen.
    await dialog.evaluate((element) =>
      Promise.all(element.getAnimations().map(({ finished }) => finished)),
    );
    const title = await dialog.getByRole("heading", { level: 2 }).boundingBox();
    const close = await dialog
      .getByRole("button", { name: "Fechar" })
      .boundingBox();
    if (!title || !close) throw new Error("The bar is not on the screen");
    expect(title.x + title.width).toBeLessThanOrEqual(close.x);
    expect(title.y + title.height).toBeGreaterThan(close.y);
    expect(close.x + close.width).toBeLessThanOrEqual(width);
    const scrollWidth = await dialog.evaluate((element) => element.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  });
}
