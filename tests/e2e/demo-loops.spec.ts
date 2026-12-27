import { expect, test, type Locator, type Page } from "@playwright/test";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const MOST_TAB_STOPS = 40;
const TRACKER_ADDRESS = "/#try-tracker";
const SHELF_TITLE = "Your shelf";
// On the screen when the demo opens.
const FIRST_EXAMPLE = "Witcher";
const LAST_EXAMPLE = "Zelda";
const PROGRESS = "Your progress";
const LONG_AFTER_MS = 10_000;

// Walks with Tab, as a person without a mouse does, until the element has the focus.
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let step = 0; step < MOST_TAB_STOPS; step += 1) {
    if (await target.evaluate((element) => element.matches(":focus"))) return;
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}

test("AC-10, AC-21: Skills, with the keyboard: a lesson finishes a course and unlocks an achievement", async ({
  page,
}) => {
  await page.goto("/#try-skills");
  const dialog = page.getByRole("dialog", { name: "Skills" });
  const course = dialog
    .getByRole("listitem")
    .filter({ hasText: "Everyday English" });
  const achievement = dialog
    .getByRole("listitem")
    .filter({ hasText: "Two on the shelf" });
  await expect(course.getByText("95%")).toBeVisible();
  await expect(achievement.getByText("Finish two courses")).toBeVisible();

  await tabTo(page, course.getByRole("button"));
  await page.keyboard.press("Enter");

  await expect(course.getByText("100%")).toBeVisible();
  await expect(achievement.getByText("Unlocked")).toBeVisible();
  await expect(course.getByRole("button", { name: "Finished" })).toBeFocused();
  await expect(dialog.getByRole("status")).toHaveText(
    "Everyday English: 20 of 20 lessons. Course finished! Achievement unlocked: Two on the shelf.",
  );
});

test("AC-10, AC-21: LIT, with the keyboard: a written task is corrected, completed and undone", async ({
  page,
}) => {
  await page.goto("/#try-lit");
  const dialog = page.getByRole("dialog", { name: "LIT" });
  const task = dialog.getByRole("listitem").first();
  const status = dialog.getByRole("status");
  const progress = dialog.getByRole("region", { name: PROGRESS });

  await tabTo(page, dialog.getByRole("textbox"));
  await page.keyboard.type("Walk with <b>Ana</b>");
  const choices = dialog.getByRole("group", { name: "Goes to" });
  await expect(choices.getByRole("radio", { name: "Vigor" })).toBeChecked();
  await tabTo(page, choices.getByRole("radio", { name: "Vigor" }));
  await page.keyboard.press("ArrowLeft");
  await expect(
    choices.getByRole("radio", { name: "Intelligence" }),
  ).toBeChecked();
  await page.keyboard.press("Enter");
  await expect(task).toContainText("Walk with <b>Ana</b>");
  await expect(dialog.getByRole("textbox")).toHaveValue("");
  await expect(dialog.getByRole("textbox")).toBeFocused();

  await tabTo(page, task.getByRole("button"));
  await page.keyboard.press("Enter");
  const attributes = dialog.getByRole("group", {
    name: "Not this one? Pick the right one:",
  });
  await page.keyboard.press("Escape");
  await expect(attributes).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Enter");
  await tabTo(page, attributes.getByRole("button", { name: "Vigor" }));
  await page.keyboard.press("Enter");
  await expect(status).toHaveText(
    "Walk with <b>Ana</b>: now in Vigor. Achievement earned: I know myself.",
  );
  await expect(task.getByRole("button", { name: /^Vigor/ })).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Space");
  await expect(task.getByRole("checkbox")).toBeChecked();
  await expect(progress).toContainText("80 / 100 XP");

  await page.keyboard.press("Space");
  await expect(task.getByRole("checkbox")).not.toBeChecked();
  await expect(progress).toContainText("60 / 100 XP");
  await expect(status).toHaveText(
    "Walk with <b>Ana</b>: open again, −20 XP in Vigor. Level 4, 60 of 100 XP. Energy: 2.",
  );
});

test(
  "spec 004, AC-3, AC-10 to AC-13: LIT, with the keyboard: the arrows walk its tabs, a rest earns an achievement and the mode goes down",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/#try-lit");
    const dialog = page.getByRole("dialog", { name: "LIT" });
    const status = dialog.getByRole("status");
    const progress = dialog.getByRole("region", { name: PROGRESS });
    const tab = (name: string) => dialog.getByRole("tab", { name });

    await tabTo(page, tab("Today"));
    await page.keyboard.press("ArrowRight");
    await expect(tab("Hero")).toBeFocused();
    await expect(tab("Hero")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("tabpanel", { name: "Hero" })).toBeFocused();
    await tabTo(page, dialog.getByRole("button", { name: /use a rest day$/ }));
    await page.keyboard.press("Enter");
    await expect(progress).toContainText("7 days");
    await expect(status).toHaveText(
      "Rest day used. Streak: 7 days. Rest days kept: 0. Achievement earned: 7 days in a row.",
    );
    await expect(
      dialog.getByRole("button", { name: "Rest day used: 7 days in a row" }),
    ).toBeFocused();

    await tab("Hero").focus();
    await page.keyboard.press("ArrowRight");
    await expect(
      dialog.getByRole("listitem").filter({ hasText: "7 days in a row" }),
    ).toContainText("Earned");
    await page.keyboard.press("End");
    await expect(tab("Mode")).toBeFocused();
    await tabTo(page, dialog.getByRole("button", { name: /^Switch now/ }));
    await page.keyboard.press("Enter");
    await expect(progress).toContainText("Relaxed");
    await expect(status).toHaveText("Your mode now: Relaxed.");
  },
);

// The text of the button takes two lines before the rest in the first one, and after it in the second.
const NARROW_PHONES = [
  { address: "/#try-lit", width: 360, tab: "Hero" },
  { address: "/pt#try-lit", width: 320, tab: "Herói" },
];
const REST_BUTTON = /rest day|folga/i;

for (const { address, width, tab } of NARROW_PHONES)
  test(`spec 004, AC-10: on ${address} at ${String(width)} px, a rest keeps the height of its card, so nothing under it moves`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(address);
    const dialog = page.getByRole("dialog", { name: "LIT" });
    await dialog.getByRole("tab", { name: tab }).click();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const button = dialog.getByRole("button", { name: REST_BUTTON });
    // The height in the layout: the button leans for a moment, and that moves nothing else.
    const readCardHeight = () =>
      button.evaluate((element) => {
        const card = element.closest("section");
        if (!card) throw new Error("No card");
        return card.offsetHeight;
      });
    const before = await readCardHeight();

    await button.click();

    await expect(button).toHaveAttribute("aria-disabled", "true");
    expect(await readCardHeight()).toBe(before);
  });

test("AC-10, AC-21: Tracker, with the keyboard: one word finds the book, the game and the series, and saving fills the shelf", async ({
  page,
}) => {
  await page.goto(TRACKER_ADDRESS);
  const dialog = page.getByRole("dialog", { name: "Tracker" });
  const field = dialog.getByRole("textbox");
  const shelf = dialog
    .locator("section")
    .filter({ hasText: SHELF_TITLE })
    .getByRole("listitem");
  await expect(shelf).toHaveCount(5);

  await tabTo(page, field);
  await expect(field).toHaveValue(FIRST_EXAMPLE);
  await expect(
    dialog.getByRole("button", { name: /^Saved? The Witcher/ }),
  ).toHaveCount(3);
  // The example is selected: writing takes its place.
  await page.keyboard.type("  WITCHER ");
  await expect(
    dialog.getByRole("button", { name: /^Saved? The Witcher/ }),
  ).toHaveCount(3);
  await tabTo(
    page,
    dialog.getByRole("button", { name: "Save The Witcher 3 (Game)" }),
  );
  await page.keyboard.press("Enter");
  await expect(shelf).toHaveCount(6);
  await expect(shelf.first()).toHaveText("The Witcher 3");
  await page.keyboard.press("Enter");
  await expect(shelf).toHaveCount(5);

  await field.fill("My own zine");
  await tabTo(page, dialog.getByRole("button", { name: "Suggest title" }));
  await page.keyboard.press("Enter");
  await expect(dialog.getByRole("status")).toContainText("nothing was sent");

  await field.focus();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("AC-12: the Tracker types its examples in Anime, with the focus still on Close, until the first click", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto(TRACKER_ADDRESS);
  const dialog = page.getByRole("dialog", { name: "Tracker" });
  const field = dialog.getByRole("textbox");

  await expect(field).toHaveValue("Dune");
  await expect(field).toHaveValue(FIRST_EXAMPLE);
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();

  await dialog.getByRole("heading", { name: SHELF_TITLE }).click();
  await page.clock.runFor(LONG_AFTER_MS);
  await expect(field).toHaveValue(FIRST_EXAMPLE);
});

test(
  "AC-12: left alone, the Tracker rests on its last example, and a click selects it",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.clock.install();
    await page.goto(TRACKER_ADDRESS);
    const field = page.getByRole("dialog").getByRole("textbox");
    await expect(field).toHaveValue(FIRST_EXAMPLE);

    await page.clock.runFor(2 * LONG_AFTER_MS);
    await expect(field).toHaveValue(LAST_EXAMPLE);
    await page.clock.runFor(LONG_AFTER_MS);
    await expect(field).toHaveValue(LAST_EXAMPLE);

    await field.click();
    await page.keyboard.type("dune");
    await expect(field).toHaveValue("dune");
  },
);

test(
  "AC-12, AC-14: with reduced motion the Tracker types nothing by itself",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto(TRACKER_ADDRESS);
    const field = page.getByRole("dialog").getByRole("textbox");
    await expect(field).toHaveValue(FIRST_EXAMPLE);

    await page.clock.runFor(LONG_AFTER_MS);

    await expect(field).toHaveValue(FIRST_EXAMPLE);
  },
);

test("AC-10, AC-21: Forum, with the keyboard: a community, an order, a vote up, its undo, and a vote down that costs a point and gives it back", async ({
  page,
}) => {
  await page.goto("/#try-forum");
  const dialog = page.getByRole("dialog", { name: "Forum" });
  const status = dialog.getByRole("status");
  const titles = dialog.getByRole("heading", { level: 3 });
  const post = dialog.getByRole("listitem").filter({ hasText: "@leo" });
  const score = (count: number) =>
    post.getByText(String(count), { exact: true });
  await expect(titles).toHaveCount(5);

  await tabTo(
    page,
    dialog
      .getByRole("group", { name: "Community" })
      .getByRole("button", { name: "Study" }),
  );
  await page.keyboard.press("Enter");
  await expect(titles).toHaveText([
    "How do you go back to a course after a break?",
    "Flashcards or summaries for vocabulary?",
  ]);
  await tabTo(
    page,
    dialog
      .getByRole("group", { name: "Order" })
      .getByRole("button", { name: "Newest" }),
  );
  await page.keyboard.press("Space");
  await expect(titles.first()).toHaveText(
    "Flashcards or summaries for vocabulary?",
  );

  await tabTo(page, post.getByRole("button", { name: /^Vote up/ }));
  await page.keyboard.press("Enter");
  await expect(score(32)).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(score(31)).toBeVisible();

  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(score(30)).toBeVisible();
  await expect(status).toHaveText(
    'You voted down "How do you go back to a course after a break?": 30 votes, 1 point spent.',
  );
  await expect(dialog.getByText(/^Your points: 2/)).toBeVisible();
  await page.keyboard.press("Space");
  await expect(status).toHaveText("Vote removed: 31 votes, 1 point back.");
  await expect(dialog.getByText(/^Your points: 3/)).toBeVisible();
});

test("AC-10, AC-21: Creators, with the keyboard: a video goes from the idea to published, and the focus goes along", async ({
  page,
}) => {
  await page.goto("/#try-creators");
  const dialog = page.getByRole("dialog", { name: "Creators" });
  const video = dialog
    .getByRole("listitem")
    .filter({ hasText: "How I edit in one hour" });
  const button = video.getByRole("button");
  const leftBefore = (await video.boundingBox())?.x ?? 0;

  await tabTo(page, button);
  for (const stage of ["Recording · 2/4", "Editing · 3/4", "Published · 4/4"]) {
    await page.keyboard.press("Enter");
    await expect(video.getByText(stage)).toBeVisible();
    await expect(button).toBeFocused();
  }

  expect((await video.boundingBox())?.x).toBeGreaterThan(leftBefore);
  await expect(dialog.getByRole("status")).toHaveText(
    "How I edit in one hour: published, +50 XP. Creator level 4, 0 of 200 XP.",
  );
  await page.keyboard.press("Enter");
  await expect(dialog.getByText("0 / 200 XP", { exact: true })).toBeVisible();
});
