import { expect, test, type Locator, type Page } from "@playwright/test";
import { openProfile } from "./effects-panel";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const MOST_TAB_STOPS = 40;
const TRACKER_ADDRESS = "/#try-tracker";
const SHELF_TITLE = "Your shelf";
// On the screen when the demo opens.
const FIRST_EXAMPLE = "Witcher";
const LAST_EXAMPLE = "Zelda";
const WRITTEN = "Walk with <b>Ana</b>";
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

test(
  "spec 015, AC-10 to AC-13: LIT, with the keyboard: a task is created, corrected, finished and undone",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/#try-lit");
    const dialog = page.getByRole("dialog", { name: "LIT" });
    const list = dialog.getByRole("list", { name: "Your tasks" });
    const task = list.locator("> li").filter({ hasText: WRITTEN });
    const box = task.getByRole("checkbox");
    const words = task.getByRole("button");
    const status = dialog.getByRole("status");
    const create = dialog.getByRole("button", { name: "Create" });
    const panel = dialog.getByRole("dialog", { name: "New task" });
    const editPanel = dialog.getByRole("dialog", { name: "Edit task" });

    await tabTo(page, create);
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await expect(panel.getByRole("textbox")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(panel.getByRole("textbox")).toBeFocused();
    await expect(panel.getByRole("textbox")).toHaveAccessibleDescription(
      "Give the task a name first.",
    );
    await page.keyboard.type(WRITTEN);
    await tabTo(page, panel.getByRole("button", { name: "More options" }));
    await page.keyboard.press("Enter");
    await tabTo(page, panel.getByRole("button", { name: /^Reminder/ }));
    await page.keyboard.press("Enter");
    await expect(
      dialog.getByRole("button", { name: "None", exact: true }),
    ).toBeFocused();
    await tabTo(
      page,
      dialog.getByRole("button", { name: "08:00", exact: true }),
    );
    await page.keyboard.press("Space");
    await expect(
      panel.getByRole("button", { name: /^Reminder\s*08:00$/ }),
    ).toBeFocused();
    await tabTo(page, panel.getByRole("button", { name: "Add", exact: true }));
    await page.keyboard.press("Enter");
    await expect(panel).toHaveCount(0);
    await expect(create).toBeFocused();
    await expect(status).toHaveText(
      "Task added to Vigor: Walk with <b>Ana</b>. Achievement earned: Your way.",
    );

    await tabTo(page, words);
    await page.keyboard.press("Enter");
    await expect(editPanel).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(editPanel).toHaveCount(0);
    await expect(dialog).toBeVisible();
    await expect(words).toBeFocused();
    await page.keyboard.press("Enter");
    await tabTo(page, editPanel.getByRole("button", { name: /^Attribute/ }));
    await page.keyboard.press("Enter");
    await tabTo(
      page,
      dialog.getByRole("button", { name: "Focus", exact: true }),
    );
    await page.keyboard.press("Enter");
    await tabTo(page, editPanel.getByRole("button", { name: "Save" }));
    await page.keyboard.press("Enter");
    await expect(editPanel).toHaveCount(0);
    await expect(status).toHaveText(
      "Walk with <b>Ana</b>: now in Focus. Achievement earned: I know myself.",
    );
    await expect(words).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Space");
    await expect(box).toBeChecked();
    await expect(box).toBeFocused();
    await expect(
      dialog.getByRole("button", { name: /^Level 4, 80 of 100 XP/ }),
    ).toBeVisible();

    await page.keyboard.press("Space");
    await expect(box).not.toBeChecked();
    await expect(box).toBeFocused();
    await expect(
      dialog.getByRole("button", { name: /^Level 4, 60 of 100 XP/ }),
    ).toBeVisible();
    await expect(status).toHaveText(
      "Walk with <b>Ana</b>: open again, −20 XP in Focus. Level 4, 60 of 100 XP. Energy: 2.",
    );
  },
);

test(
  "spec 004, AC-10 to AC-13: LIT, with the keyboard: a rest earns an achievement and the mode goes down, inside the profile",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/#try-lit");
    const dialog = page.getByRole("dialog", { name: "LIT" });
    const level = dialog.getByRole("button", { name: /Open your profile$/ });
    const profile = dialog.getByRole("dialog", { name: "Your profile" });
    const status = profile.getByRole("status");

    await tabTo(page, level);
    await page.keyboard.press("Enter");
    await tabTo(page, profile.getByRole("button", { name: /use a rest day$/ }));
    await page.keyboard.press("Enter");
    await expect(
      profile.getByRole("listitem").filter({ hasText: "Friday, today" }),
    ).toContainText("rest day");
    await expect(status).toHaveText(
      "Rest day used. Streak: 7 days. Rest days kept: 0. Achievement earned: 7 days in a row.",
    );
    await expect(
      profile.getByRole("button", { name: "Rest day used: 7 days in a row" }),
    ).toBeFocused();
    await tabTo(page, profile.getByRole("button", { name: /^Mode/ }));
    await page.keyboard.press("Enter");
    const mode = dialog.getByRole("dialog", { name: "Mode" });
    await tabTo(page, mode.getByRole("button", { name: /^Switch now/ }));
    await page.keyboard.press("Enter");
    await expect(mode.getByRole("status")).toHaveText(
      "Your mode now: Relaxed.",
    );
    await tabTo(page, mode.getByRole("button", { name: "Back" }));
    await page.keyboard.press("Enter");
    await expect(
      profile.getByRole("button", { name: "Mode Relaxed" }),
    ).toBeFocused();
    await expect(
      profile.getByRole("button", { name: "Achievements 2 of 5" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(profile).toHaveCount(0);
    await expect(level).toBeFocused();
  },
);

test(
  "spec 015, AC-20a: LIT, with the keyboard: the three phrases of the assistant, and what two of them offer",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/#try-lit");
    const dialog = page.getByRole("dialog", { name: "LIT" });
    const find = (name: string) => dialog.getByRole("button", { name });
    const status = dialog.getByRole("status");
    await tabTo(page, dialog.getByRole("tab", { name: "Today" }));
    await page.keyboard.press("End");

    await tabTo(page, find("Remind me to pay the internet bill at 19:00."));
    await page.keyboard.press("Enter");
    await expect(dialog.locator("li p:focus")).toContainText(
      "Pay the internet bill (Focus), with a reminder at 19:00.",
    );
    await expect(status).toHaveText("");
    await page.keyboard.press("Tab");
    await expect(find("Add it")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(find("It is on your list")).toBeFocused();
    await expect(status).toHaveText(
      "Task added to Focus: Pay the internet bill.",
    );
    await expect(find("Reminders, 2 for today")).toBeVisible();

    await page.keyboard.press("Tab");
    await expect(
      find("Today I need to buy fruit and study English."),
    ).toBeFocused();
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    await expect(find("Add both")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(find("They are on your list")).toBeFocused();

    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(dialog.locator("li p:focus")).toHaveText(
      "Oki: Start with Pay the internet bill: its reminder is at 19:00.",
    );
  },
);

const REST_BUTTON = /rest day|folga/i;

for (const address of ["/#try-lit", "/pt#try-lit"])
  test(`spec 015: on ${address} at 390 px the button of the rest day fits one line`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(address);
    const profile = await openProfile(
      page.getByRole("dialog", { name: "LIT" }),
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    const lines = await profile
      .getByRole("button", { name: REST_BUTTON })
      .locator("span")
      .evaluate((label) => {
        const range = document.createRange();
        range.selectNodeContents(label);
        return range.getClientRects().length;
      });

    expect(lines).toBe(1);
  });

// The text of the button takes one line before the rest, and two after it.
const NARROW_PHONES = [
  { address: "/#try-lit", width: 320 },
  { address: "/pt#try-lit", width: 320 },
];

for (const { address, width } of NARROW_PHONES)
  test(`spec 004, AC-10: on ${address} at ${String(width)} px, a rest keeps its button in its place and as tall as it was, so nothing around it moves`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(address);
    const profile = await openProfile(
      page.getByRole("dialog", { name: "LIT" }),
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const button = profile.getByRole("button", { name: REST_BUTTON });
    // In the layout: the button leans for a moment, and that moves nothing else.
    const readPlace = () =>
      button.evaluate(({ offsetTop, offsetHeight }: HTMLElement) => ({
        offsetTop,
        offsetHeight,
      }));
    const before = await readPlace();

    await button.click();

    await expect(button).toHaveAttribute("aria-disabled", "true");
    expect(await readPlace()).toEqual(before);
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
    // The first example is there before the typing is ready, and a clock moved then moves nothing: wait for the next word.
    await expect(field).toHaveValue("Dune");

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
