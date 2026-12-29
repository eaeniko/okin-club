import { expect, test, type Page } from "@playwright/test";
import { openNewNote, openNewTask } from "./open-demo";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
// Letters only, so that no encoding hides it in an address.
const MARKER = "qzxprivatemarker";

// Everything that leaves the page or that a tool of the browser could keep.
function watchPage(page: Page) {
  const seen = { requests: [] as string[], messages: [] as string[] };
  page.on("request", (request) => {
    seen.requests.push(`${request.url()} ${request.postData() ?? ""}`);
  });
  page.on("console", (message) => seen.messages.push(message.text()));
  page.on("pageerror", (error) => seen.messages.push(error.message));
  return seen;
}

async function readKept(page: Page) {
  const cookies = await page.context().cookies();
  const inPage = await page.evaluate(async () => ({
    local: Object.entries(localStorage),
    session: Object.entries(sessionStorage),
    // An older browser has the storage but not the list.
    databases:
      "databases" in indexedDB
        ? (await indexedDB.databases()).map(({ name }) => name)
        : [],
  }));
  return { cookies, ...inPage };
}

async function expectNothingLeft(
  page: Page,
  { requests, messages }: ReturnType<typeof watchPage>,
) {
  // Proves that the requests were seen: the demo itself is downloaded.
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.filter((request) => request.includes(MARKER))).toEqual([]);
  expect(messages.filter((message) => message.includes(MARKER))).toEqual([]);
  expect(page.url()).not.toContain(MARKER);
  expect(await readKept(page)).toEqual({
    cookies: [],
    local: [],
    session: [],
    databases: [],
  });
}

async function reopen(page: Page, app: string) {
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.locator(`a[href="#try-${app}"]`).first().click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toBeVisible();
}

test(
  "AC-9: a task written in LIT is sent nowhere, kept nowhere and gone when the demo opens again",
  EVERY_BROWSER,
  async ({ page }) => {
    const seen = watchPage(page);
    await page.goto("/#try-lit");
    const dialog = page.getByRole("dialog", { name: "LIT" });

    const search = dialog.getByRole("textbox", { name: "Search tasks" });

    const panel = await openNewTask(dialog);
    await panel.getByRole("textbox").pressSequentially(MARKER);
    await panel.getByRole("button", { name: "More options" }).click();
    await panel.getByRole("button", { name: /^Subtasks/ }).click();
    const subtask = dialog.getByRole("dialog", { name: "Subtasks" });
    await subtask.getByRole("textbox").pressSequentially(`${MARKER} again`);
    await subtask.getByRole("button", { name: "Back" }).click();
    await panel.getByRole("button", { name: "Add", exact: true }).click();
    await search.pressSequentially(MARKER);
    await dialog.getByRole("checkbox", { name: MARKER, exact: true }).check();
    await expect(dialog.getByRole("status")).toContainText(MARKER);
    await expectNothingLeft(page, seen);
    await reopen(page, "lit");
    await expect(search).toHaveValue("");
    await expect(page.getByText(MARKER)).toHaveCount(0);
    await expectNothingLeft(page, seen);
  },
);

test(
  "spec 015, AC-17: a note and a folder of LIT are sent nowhere, kept nowhere and gone when the demo opens again",
  EVERY_BROWSER,
  async ({ page }) => {
    const seen = watchPage(page);
    await page.goto("/#try-lit");
    const dialog = page.getByRole("dialog", { name: "LIT" });
    const notes = dialog.getByRole("tab", { name: "Notes" });
    const search = dialog.getByRole("textbox", { name: "Search notes" });

    await notes.click();
    await dialog.getByRole("button", { name: "New folder" }).click();
    const folder = dialog.getByRole("dialog", { name: "New folder" });
    await folder.getByRole("textbox").pressSequentially(MARKER);
    await page.keyboard.press("Enter");
    await expect(
      dialog.getByRole("button", { name: MARKER, pressed: true }),
    ).toBeVisible();
    await expect(dialog.getByRole("status")).toContainText(MARKER);
    const note = await openNewNote(dialog);
    await note.getByRole("textbox").pressSequentially(`${MARKER} again`);
    await note.getByRole("button", { name: "Keep" }).click();
    await search.pressSequentially(MARKER);
    await dialog.getByRole("button", { name: /^Archive / }).click();
    await expect(dialog.getByRole("status")).toContainText("again: archived");
    await expectNothingLeft(page, seen);
    await reopen(page, "lit");
    await notes.click();
    await expect(search).toHaveValue("");
    await expect(page.getByText(MARKER)).toHaveCount(0);
    await expectNothingLeft(page, seen);
  },
);

test(
  "AC-9: a search, a saved title and a suggestion in the Tracker are sent nowhere, kept nowhere and gone when the demo opens again",
  EVERY_BROWSER,
  async ({ page }) => {
    const seen = watchPage(page);
    await page.goto("/#try-tracker");
    const dialog = page.getByRole("dialog", { name: "Tracker" });
    const field = dialog.getByRole("textbox");

    await field.fill("dune");
    await dialog.getByRole("button", { name: "Save Dune (Book)" }).click();
    await expect(dialog.getByRole("status")).toContainText("on your shelf");
    await field.fill("");
    await field.pressSequentially(MARKER);
    await dialog.getByRole("button", { name: "Suggest title" }).click();
    await expect(dialog.getByRole("status")).toContainText("nothing was sent");
    await expectNothingLeft(page, seen);
    await reopen(page, "tracker");
    await expect(field).not.toHaveValue(MARKER);
    await expect(page.getByText(MARKER)).toHaveCount(0);
    await field.fill("dune");
    await expect(
      dialog.getByRole("button", { name: "Save Dune (Book)" }),
    ).toBeVisible();
    await expectNothingLeft(page, seen);
  },
);
