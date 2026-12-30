import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, type Page } from "@playwright/test";
import type { Vite } from "vitest/node";
import { waitForLanding } from "../open-demo";

const FOLDER = import.meta.dirname;
const ADDRESS = "/sample-app";
const SCRIPT_ADDRESS = `${ADDRESS}.js`;

// Vite comes with Vitest: nothing more to install, and nothing of this goes into the build of the site.
async function buildScript() {
  const vitest = createRequire(import.meta.url).resolve("vitest/package.json");
  const viteFile = createRequire(vitest).resolve("vite");
  const { build } = (await import(pathToFileURL(viteFile).href)) as typeof Vite;
  const result = await build({
    configFile: false,
    root: path.resolve(FOLDER, "../../.."),
    logLevel: "error",
    publicDir: false,
    resolve: { tsconfigPaths: true },
    build: {
      write: false,
      rolldownOptions: {
        input: path.join(FOLDER, "sample-app.tsx"),
        output: { codeSplitting: false },
      },
    },
  });
  if (!("output" in result)) throw new Error("Nothing was built");
  return result.output[0].code;
}

let script: Promise<string> | undefined;

// The same styles and fonts as the real pages.
async function readPage(page: Page) {
  const home = await (await page.request.get("/")).text();
  const styles = home.match(/<link rel="stylesheet"[^>]*>/g) ?? [];
  const [, fonts = ""] = /<html[^>]* class="([^"]*)"/.exec(home) ?? [];
  expect(styles.length).toBeGreaterThan(0);
  expect(fonts).not.toBe("");
  return `<!doctype html><html lang="en" class="${fonts}"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sample</title>${styles.join("")}</head><body class="relative"><div id="root"></div><script type="module" src="${SCRIPT_ADDRESS}"></script></body></html>`;
}

export async function openSampleApp(page: Page) {
  script ??= buildScript();
  const code = await script;
  const html = await readPage(page);
  await page.route(`**${ADDRESS}`, (route) =>
    route.fulfill({ contentType: "text/html", body: html }),
  );
  await page.route(`**${SCRIPT_ADDRESS}`, (route) =>
    route.fulfill({ contentType: "text/javascript", body: code }),
  );
  await page.goto(ADDRESS);
  await page.getByRole("link", { name: "Try the sample" }).click();
  const dialog = page.getByRole("dialog", { name: "Sample" });
  await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await waitForLanding(page);
  return dialog;
}
