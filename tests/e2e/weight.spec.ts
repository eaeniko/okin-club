import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { expect, test, type Page, type Response } from "@playwright/test";
import { demoLink } from "./app-links";

// How our own JavaScript is weighed (AC-27). The browser says which scripts it downloaded, so nothing
// depends on the names the build gives to its files. The framework's scripts are the ones the build
// itself lists as shared by every page (rootMainFiles); all the rest counts as ours, even the small
// part of Next.js that comes in the page's files: the measure errs to the heavier side. Each file is
// compressed here with gzip, whatever the server sent. A text that only our code has guards against a
// future build that would put our code among the framework's files and make this test pass for nothing.
const BYTES_PER_KB = 1000;
const FIRST_LOAD_LIMIT = 15 * BYTES_PER_KB;
const DEMO_LIMIT = 60 * BYTES_PER_KB;
const PAGE_LIMIT = 45 * BYTES_PER_KB;
const OUR_FIRST_CODE = "effectsReady";
// A text only the code of that demo has.
const DEMO_CODE: Record<string, string> = {
  Skills: "Two on the shelf",
  LIT: "Today's tasks",
  Tracker: "Your shelf",
  Forum: "Upvote",
  Creators: "How I edit in one hour",
};

async function readFrameworkFiles() {
  const manifest = JSON.parse(
    await readFile(".next/build-manifest.json", "utf8"),
  ) as { rootMainFiles: string[] };
  expect(manifest.rootMainFiles.length).toBeGreaterThan(0);
  return manifest.rootMainFiles;
}

function collectScripts(page: Page) {
  const responses: Response[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script")
      responses.push(response);
  });
  return responses;
}

async function weigh(responses: Response[]) {
  const framework = await readFrameworkFiles();
  const ours = responses.filter(
    (response) => !framework.some((file) => response.url().endsWith(file)),
  );
  const bodies = await Promise.all(ours.map((response) => response.body()));
  return {
    frameworkCount: responses.length - ours.length,
    code: bodies.map(String).join(""),
    bytes: bodies.reduce((sum, body) => sum + gzipSync(body).byteLength, 0),
  };
}

for (const address of ["/", "/pt", "/roadmap"]) {
  test(`AC-27: our own JavaScript in the first load of ${address} is at most 15 KB`, async ({
    page,
  }) => {
    const responses = collectScripts(page);
    await page.goto(address, { waitUntil: "networkidle" });

    const { frameworkCount, code, bytes } = await weigh(responses);

    expect(frameworkCount).toBe((await readFrameworkFiles()).length);
    expect(code).toContain(OUR_FIRST_CODE);
    expect(bytes).toBeLessThanOrEqual(FIRST_LOAD_LIMIT);
    test.info().annotations.push({ type: "bytes", description: String(bytes) });
  });
}

for (const address of ["/", "/pt"]) {
  test(`spec 011, AC-17: the compressed HTML of ${address} is at most 45 KB`, async ({
    request,
  }) => {
    const response = await request.get(address);
    expect(response.ok()).toBe(true);

    const bytes = gzipSync(await response.body()).byteLength;

    expect(bytes).toBeLessThanOrEqual(PAGE_LIMIT);
    test.info().annotations.push({ type: "bytes", description: String(bytes) });
  });
}

for (const [app, ownText] of Object.entries(DEMO_CODE)) {
  test(`AC-27: ${app}, with the effects, is at most 60 KB`, async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const responses = collectScripts(page);
    await demoLink(page, app).click();
    await expect(
      page.getByRole("dialog").getByRole("heading", { level: 3 }).first(),
    ).toBeVisible();
    await page.waitForLoadState("networkidle");

    const { code, bytes } = await weigh(responses);

    expect(code).toContain(ownText);
    expect(bytes).toBeLessThanOrEqual(DEMO_LIMIT);
    test.info().annotations.push({ type: "bytes", description: String(bytes) });
  });
}
