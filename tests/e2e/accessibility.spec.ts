import { expect, test, type Locator } from "@playwright/test";
import { effectsButton, openEffects, openProfile } from "./effects-panel";
import { waitForLanding, waitForReaction } from "./open-demo";
import {
  countFallen,
  goToTheEnd,
  readRain,
  SETTLED,
  THING_COUNT,
} from "./rain-floor";
import {
  checkAxe,
  checkFit,
  DEMO_WIDTHS,
  MIN_TARGET_HEIGHT,
  openDemo,
  readCutTexts,
  readLowTargets,
} from "./screen-checks";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const LANDINGS = ["/", "/pt"];
const ADDRESSES = [...LANDINGS, "/th", "/roadmap", "/pt/roadmap"];
// A 390 px phone zoomed to 200%, the narrowest phone, both sides of the width where the header fits in
// one line, and both sides of the width where a showcase stands beside its text. 640 is a computer of 1280 px zoomed
// to 200%.
const WIDTHS = [195, 320, 390, 640, 759, 760, 1023, 1024, 1280];
const SCREEN_HEIGHT = 640;
const PHONE = { width: 390, height: SCREEN_HEIGHT };
const DESKTOP = { width: 1280, height: SCREEN_HEIGHT };

const APPS = ["Skills", "LIT", "Tracker", "Forum", "Creators"];
const MOST_TAB_STOPS = 40;
const IDEAS = [
  "Okin Walk",
  "Okin profile",
  "Focus room",
  "Seasons",
  "Desk Oki",
  "Guilds",
];
const IDEAS_IN_PORTUGUESE = [
  "Okin Walk",
  "Perfil Okin",
  "Sala de foco",
  "Temporadas",
  "Oki de mesa",
  "Guildas",
];
const SOCIAL = ["Discord", "GitHub", "YouTube", "X", "Instagram", "LinkedIn"];
const FOOTER = ["@eaeniko", ...SOCIAL, "The code is open."];
const FOOTER_IN_PORTUGUESE = ["@eaeniko", ...SOCIAL, "O código é aberto."];
// The order of the roadmap page.
const ROADMAP_APPS = ["Skills", "Forum", "LIT", "Tracker", "Creators"];
const TAB_STOPS: Record<string, string[]> = {
  "/roadmap": [
    "KINCLUB",
    "Roadmap",
    "Language: English",
    ...ROADMAP_APPS.map((app) => `Try the demo: ${app}`),
    ...FOOTER,
    "Effects: Anime",
    "#top",
  ],
  "/pt/roadmap": [
    "KINCLUB",
    "Roadmap",
    "Idioma: Português",
    ...ROADMAP_APPS.map((app) => `Testar a demonstração: ${app}`),
    ...FOOTER_IN_PORTUGUESE,
    "Efeitos: Anime",
    "#top",
  ],
  "/": [
    "KINCLUB",
    "Roadmap",
    "Language: English",
    "Stop changing the app",
    "Try Skills",
    "#skills",
    "Skills",
    ...APPS.flatMap((app) => [`Try ${app}`, `Open the ${app} demo`]),
    "Call the Okis",
    "Relaxed",
    "Try the LIT demo",
    ...IDEAS.map((idea) => `Ask for this one on X: ${idea}`),
    "See the whole roadmap",
    "Follow @okinclub on X",
    "Join the Discord",
    "Make it rain again",
    ...FOOTER,
    "Effects: Anime",
    "#top",
  ],
  "/pt": [
    "KINCLUB",
    "Roadmap",
    "Idioma: Português",
    "Parar a troca de apps",
    "Testar o Skills",
    "#skills",
    "Skills",
    ...APPS.flatMap((app) => [
      `Testar o ${app}`,
      `Abrir a demonstração do ${app}`,
    ]),
    "Chamar os Okis",
    "Tranquilo",
    "Testar a demonstração do LIT",
    ...IDEAS_IN_PORTUGUESE.map((idea) => `Pedir esta no X: ${idea}`),
    "Ver o roadmap completo",
    "Seguir @okinclub no X",
    "Entrar no Discord",
    "Chover de novo",
    ...FOOTER_IN_PORTUGUESE,
    "Efeitos: Anime",
    "#top",
  ],
  "/th": [
    "KINCLUB",
    "Roadmap",
    "ภาษา: ไทย",
    "บอกใน Discord",
    "หยุดสลับแอป",
    "ลองใช้ Skills",
    "#skills",
    "Skills",
    ...APPS.flatMap((app) => [`ลองใช้ ${app}`, `เปิดเดโมของ ${app}`]),
    "เรียกเหล่า Oki",
    "ติดตาม @okinclub บน X",
    "เข้าร่วม Discord",
    "@eaeniko",
    ...SOCIAL,
    "โค้ดเปิดให้ทุกคนดูได้",
    "เอฟเฟกต์: อนิเมะ",
    "#top",
  ],
};

// The two tasks that take LIT to the next level, in this order.
const LEVEL_UPS = [
  {
    address: "/",
    tasks: ["Go to the gym", "Pay the electricity bill"],
    result: "You reached level 5!",
  },
  {
    address: "/pt",
    tasks: ["Ir à academia", "Pagar a conta de luz"],
    result: "Você chegou ao nível 5!",
  },
];

function readFocusedName(focused: Locator) {
  return focused.evaluate((element) => {
    const href = element.getAttribute("href") ?? "";
    if (element instanceof HTMLInputElement)
      return element.labels?.[0]?.textContent ?? "";
    if (href.startsWith("#") && !href.startsWith("#try-")) return href;
    const readText = (node: Node): string => {
      const isHidden =
        node instanceof Comment ||
        (node instanceof Element &&
          (node.getAttribute("aria-hidden") === "true" ||
            !node.checkVisibility()));
      if (isHidden) return "";
      return node.childNodes.length === 0
        ? (node.textContent ?? "")
        : [...node.childNodes].map(readText).join("");
    };
    return readText(element);
  });
}

// Whether the header, which stays at the top, or a button at a corner of the screen hides the focused element. A
// showcase taller than the space left between them cannot fit whole: some of it has to show.
function isCovered(focused: Locator) {
  return focused.evaluate((element) => {
    const header = document.querySelector("header");
    const buttons = [...document.querySelectorAll(".corner-button")];
    if (!header || buttons.length !== 2)
      throw new Error("No header or no button at a corner");
    if (header.contains(element) || buttons.includes(element)) return false;

    const own = element.getBoundingClientRect();
    const corners = buttons.map((button) => button.getBoundingClientRect());
    const cornersTop = Math.min(...corners.map(({ top }) => top));
    const headerBottom = header.getBoundingClientRect().bottom;
    // The height at rest: a showcase that is still coming in is smaller.
    const height =
      element instanceof HTMLElement ? element.offsetHeight : own.height;
    const hasRoom = height <= cornersTop - headerBottom;
    if (!hasRoom) return own.bottom < headerBottom;
    return (
      own.top < headerBottom ||
      corners.some(
        (corner) =>
          own.right > corner.left &&
          own.left < corner.right &&
          own.bottom > corner.top,
      )
    );
  });
}

// Runs the check on the first screen of a demo and on each of the others, if it has them.
async function checkEachScreen(dialog: Locator, check: () => Promise<void>) {
  await check();
  const others = dialog
    .getByRole("group", { name: /^(Screens of|Telas do) / })
    .locator("button[aria-pressed=false]");
  const names = await others.allTextContents();
  for (const name of names) {
    await dialog.getByRole("button", { name, exact: true }).click();
    await check();
  }
  const tabs = dialog.getByRole("tab", { selected: false });
  for (const name of await tabs.allTextContents()) {
    await dialog.getByRole("tab", { name, exact: true }).click();
    await check();
  }
}

for (const address of ADDRESSES) {
  test(`AC-20: axe finds no violation on ${address}`, async ({ page }) => {
    await page.goto(address);

    await checkAxe(page);
  });

  for (const width of WIDTHS) {
    test(`AC-21: ${address} has no sideways scroll and no cut text at ${String(width)} px`, async ({
      page,
    }) => {
      // Everything in its final place: scroll-motion.spec.ts looks at the page while it moves.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: SCREEN_HEIGHT });
      await page.goto(address);
      await page.evaluate(() => document.fonts.ready);

      const scrollWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      expect(scrollWidth).toBeLessThanOrEqual(width);

      expect(await readCutTexts(page.locator("body *"))).toEqual([]);
    });
  }

  for (const screen of [DESKTOP, PHONE]) {
    test(`AC-21: Tab reaches everything on ${address} at ${String(screen.width)} px, visible and with its focus`, async ({
      page,
    }) => {
      await page.setViewportSize(screen);
      await page.goto(address);

      const expected = TAB_STOPS[address] ?? [];
      const reached: string[] = [];
      while (reached.length < expected.length) {
        await page.keyboard.press("Tab");
        const focused = page.locator(":focus");
        await expect(focused).toHaveCSS("outline-style", "solid");
        await expect(focused).toHaveCSS("outline-width", "3px");
        const name = await readFocusedName(page.locator(":focus"));
        expect(
          await isCovered(page.locator(":focus")),
          `${name} is covered`,
        ).toBe(false);
        reached.push(name);
      }

      expect(reached).toEqual(expected);
    });
  }

  test(`AC-21: every button and stand-alone link of ${address} is at least 44 px high`, async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(address);
    await openEffects(page);

    expect(
      await readLowTargets(
        // The links of the closed list have no size: language-selector.spec.ts opens it.
        page.locator(
          "button:not(.sr-only), label, a:not(p a, #language-list a)",
        ),
      ),
    ).toEqual([]);
  });
}

for (const address of LANDINGS)
  test(`spec 011, AC-14: axe finds no violation at the end of ${address}, after the rain`, async ({
    page,
  }) => {
    await page.goto(address);
    await goToTheEnd(page);
    await expect
      .poll(async () => countFallen(await readRain(page)), SETTLED)
      .toBe(THING_COUNT);

    await checkAxe(page);
  });

// A new level, the largest reaction: what it leaves on the screen, in Anime.
for (const { address, tasks, result } of LEVEL_UPS)
  test(`spec 011, AC-8: axe finds no violation in LIT on ${address} after a new level`, async ({
    page,
  }) => {
    const dialog = await openDemo(page, address, "LIT");
    await waitForLanding(page);
    for (const name of tasks)
      await waitForReaction(page, () =>
        dialog.getByRole("checkbox", { name }).click(),
      );
    await expect(dialog.getByRole("status")).toContainText(result);

    await checkAxe(page);
  });

test("AC-21: the keyboard of a phone makes the page smaller instead of covering it, and the zoom stays free", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    "content",
    "width=device-width, initial-scale=1, interactive-widget=resizes-content",
  );
});

test("AC-21: going back with Shift+Tab, the header covers nothing either", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  await page.getByRole("link", { name: "LinkedIn" }).focus();

  for (let step = 0; step < APPS.length * 2 + 4; step += 1) {
    await page.keyboard.press("Shift+Tab");
    const name = await readFocusedName(page.locator(":focus"));
    expect(await isCovered(page.locator(":focus")), `${name} is covered`).toBe(
      false,
    );
  }
});

for (const screen of [DESKTOP, PHONE])
  test(
    `spec 003, AC-4, AC-5: at ${String(screen.width)} px the header, in one line, and the effects button stay on the screen`,
    EVERY_BROWSER,
    async ({ page }) => {
      await page.setViewportSize(screen);
      await page.goto("/pt");
      await page.evaluate(() => {
        window.scrollTo(0, 3000);
      });

      await expect(effectsButton(page)).toBeInViewport({ ratio: 1 });
      const header = page.getByRole("banner");
      await expect(header).toBeInViewport({ ratio: 1 });
      const box = await header.boundingBox();
      expect(box?.height).toBeLessThan(MIN_TARGET_HEIGHT * 2);
    },
  );

test.describe("with a demo open", () => {
  // Paused from the start: nothing is caught halfway through a transition.
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const address of LANDINGS)
    for (const app of APPS) {
      test(`AC-20: axe finds no violation on ${address} with ${app} open`, async ({
        page,
      }) => {
        const dialog = await openDemo(page, address, app);

        await checkEachScreen(dialog, () => checkAxe(page));
        // In LIT the effects are in the profile: see below.
        if (app === "LIT") return;
        // Spec 014, AC-9.
        await effectsButton(dialog).click();
        await expect(dialog.locator("[popover]")).toBeVisible();
        await checkAxe(page);
      });

      test(`AC-21: ${app} fits a narrow phone on ${address}, with nothing cut and every button 44 px high`, async ({
        page,
      }) => {
        for (const width of DEMO_WIDTHS) {
          await page.setViewportSize({ width, height: SCREEN_HEIGHT });
          const dialog = await openDemo(page, address, app);
          await page.evaluate(() => document.fonts.ready);

          await checkEachScreen(dialog, () => checkFit(dialog, width));
          await page.goto("about:blank");
        }
      });
    }

  test("AC-21: with the colors of the system, the chosen effect still stands out", async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active" });
    // In LIT the effects are choices like the others of its profile (below).
    const dialog = await openDemo(page, "/", "Skills");
    const readBackground = (option: string) =>
      dialog
        .getByRole("radio", { name: option })
        .evaluate(
          (input) =>
            getComputedStyle(input.nextElementSibling ?? input).backgroundColor,
        );

    const chosenColor = await page.evaluate(() => {
      const sample = document.createElement("i");
      sample.style.backgroundColor = "SelectedItem";
      document.body.append(sample);
      return getComputedStyle(sample).backgroundColor;
    });

    await effectsButton(dialog).click();
    expect(await readBackground("Paused")).toBe(chosenColor);
    expect(await readBackground("Simple")).not.toBe(chosenColor);
  });

  test("spec 004, AC-3: with the colors of the system, the chosen tab and the pressed button still stand out", async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active" });
    const dialog = await openDemo(page, "/", "LIT");
    const readBackground = (control: Locator) =>
      control.evaluate((element) => getComputedStyle(element).backgroundColor);
    const notes = dialog.getByRole("tab", { name: "Notes" });

    await notes.click();
    expect(await readBackground(notes)).not.toBe(
      await readBackground(dialog.getByRole("tab", { name: "Today" })),
    );

    await openProfile(dialog);
    await dialog.getByRole("button", { name: /^Mode/ }).click();
    const badDay = dialog.getByRole("button", {
      name: "What if today goes wrong?",
    });
    const before = await readBackground(badDay);
    await badDay.click();
    await page.mouse.move(1, 1);
    expect(await readBackground(badDay)).not.toBe(before);
  });

  test("AC-21: with the colors of the system, the chosen screen still stands out", async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active" });
    const dialog = await openDemo(page, "/", "Skills");
    const readBackground = (name: string) =>
      dialog
        .getByRole("button", { name, exact: true })
        .evaluate((button) => getComputedStyle(button).backgroundColor);

    expect(await readBackground("Courses")).not.toBe(
      await readBackground("Skill tree"),
    );
  });

  test("spec 004, AC-16: with the colors of the system, the chosen pace still stands out", async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/");
    const readBackground = (pace: string) =>
      page
        .getByRole("group", { name: "How much does the game ask of you?" })
        .getByText(pace, { exact: true })
        .evaluate((text) => getComputedStyle(text).backgroundColor);

    expect(await readBackground("Relaxed")).not.toBe(
      await readBackground("Challenge"),
    );
  });

  for (const app of APPS) {
    test(`AC-21: Tab reaches every control of ${app}, each with a visible focus`, async ({
      page,
    }) => {
      const dialog = await openDemo(page, "/", app);
      await checkEachScreen(dialog, async () => {
        const reached = new Set<string>();
        for (let step = 0; step < MOST_TAB_STOPS; step += 1) {
          await page.keyboard.press("Tab");
          const focused = dialog.locator(":focus");
          // Between the last control and the first, the focus passes through the browser's own bar.
          if ((await focused.count()) === 0) continue;
          await expect(focused).toHaveCSS("outline-style", "solid");
          await expect(focused).toHaveCSS("outline-width", "3px");
          await expect(focused).toBeInViewport();
          reached.add(
            await focused.evaluate((element) =>
              String([...document.querySelectorAll("*")].indexOf(element)),
            ),
          );
        }

        // A group of radio buttons is one stop.
        const expected = await dialog
          .locator(
            "button:not([tabindex='-1']):visible, [role=tabpanel]:visible, a:visible, input:not([type=radio]):visible, input:checked[type=radio]:visible",
          )
          .count();
        expect(reached.size).toBe(expected);
      });
    });
  }
});
