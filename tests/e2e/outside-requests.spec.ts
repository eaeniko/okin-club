import { expect, test } from "@playwright/test";

const SITE_FONTS = ["Unbounded", "Space Grotesk"];
const PAGES = [
  { address: "/", fonts: SITE_FONTS },
  { address: "/pt", fonts: SITE_FONTS },
  { address: "/th", fonts: [...SITE_FONTS, "Prompt", "Anuphan"] },
];

for (const { address, fonts } of PAGES) {
  test(`AC-25: ${address} asks nothing of another origin and breaks no policy`, async ({
    page,
    baseURL,
  }) => {
    const requestedUrls: URL[] = [];
    const consoleErrors: string[] = [];
    page.on("request", (request) => {
      requestedUrls.push(new URL(request.url()));
    });
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => consoleErrors.push(error.message));
    // Chromium also writes each violation to the console; the event does not depend on its wording.
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (violation) => {
        console.error(`policy violation: ${violation.violatedDirective}`);
      });
    });

    await page.goto(address, { waitUntil: "networkidle" });

    const outsideUrls = requestedUrls.filter(
      ({ origin }) => origin !== baseURL,
    );
    expect(outsideUrls.map(String)).toEqual([]);
    expect(consoleErrors).toEqual([]);
    // Proves the check saw the page's own fonts pass the policy.
    const loadedFonts = await page.evaluate(() =>
      [...document.fonts]
        .filter(({ status }) => status === "loaded")
        .map(({ family }) => family),
    );
    expect(loadedFonts).toEqual(expect.arrayContaining(fonts));
  });
}
