import { expect, test } from "@playwright/test";

const PERMANENT_REDIRECT = 308;

const PAGES = [
  {
    address: "/",
    languageTag: "en",
    mainSentence: "Okin turns everyday life into a game you control.",
  },
  {
    address: "/pt",
    languageTag: "pt-BR",
    mainSentence: "O Okin transforma o dia a dia em um jogo que você controla.",
  },
  { address: "/roadmap", languageTag: "en", mainSentence: "Roadmap" },
  { address: "/pt/roadmap", languageTag: "pt-BR", mainSentence: "Roadmap" },
  {
    address: "/th",
    languageTag: "th",
    mainSentence: "Okin เปลี่ยนชีวิตประจำวันให้เป็นเกมที่คุณควบคุมเอง",
  },
];

const REDIRECTS = [
  { source: "/en/roadmap", target: "/roadmap" },
  { source: "/en", target: "/" },
  { source: "/pt-br", target: "/pt" },
  { source: "/pt-BR", target: "/pt" },
];

for (const { address, languageTag, mainSentence } of PAGES) {
  test(`AC-1: ${address} answers 200 in ${languageTag} and keeps the address`, async ({
    page,
  }) => {
    const response = await page.goto(address);

    expect(response?.status()).toBe(200);
    expect(response?.request().redirectedFrom()).toBeNull();
    expect(new URL(page.url()).pathname).toBe(address);
    await expect(page.locator("html")).toHaveAttribute("lang", languageTag);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      mainSentence,
    );
  });

  test(`AC-9: ${address} sets no cookie and writes nothing to the browser storage`, async ({
    page,
    context,
  }) => {
    const response = await page.goto(address, { waitUntil: "networkidle" });

    expect(response?.status()).toBe(200);
    expect(await response?.headerValue("set-cookie")).toBeNull();
    expect(await context.cookies()).toEqual([]);
    const storedItems = await page.evaluate(
      () => localStorage.length + sessionStorage.length,
    );
    expect(storedItems).toBe(0);
  });
}

for (const { source, target } of REDIRECTS) {
  test(`AC-22: ${source} answers one 308 to ${target}`, async ({ request }) => {
    const redirect = await request.get(source, { maxRedirects: 0 });

    expect(redirect.status()).toBe(PERMANENT_REDIRECT);
    expect(redirect.headers()["location"]).toBe(target);

    const destination = await request.get(target, { maxRedirects: 0 });

    expect(destination.status()).toBe(200);
  });
}

for (const address of ["/", "/pt"]) {
  test(`AC-1: ${address} is served from the build, not rendered on each visit`, async ({
    request,
  }) => {
    const response = await request.get(address);

    // Next.js sends this header only for a page it prerendered.
    expect(response.headers()["x-nextjs-cache"]).toBe("HIT");
  });
}

for (const address of [
  "/xx",
  "/pt/xx",
  "/PT",
  "/xx/opengraph-image.png",
  "/th/roadmap",
  "/TH",
  "/th-th",
]) {
  test(`AC-22: ${address} answers 404`, async ({ request }) => {
    const response = await request.get(address);

    expect(response.status()).toBe(404);
  });
}

test.describe("with a browser set to Portuguese", () => {
  test.use({ locale: "pt-BR" });

  test("AC-1: / still answers in English", async ({ page }) => {
    const response = await page.goto("/");

    expect(await response?.request().headerValue("accept-language")).toContain(
      "pt-BR",
    );
    expect(new URL(page.url()).pathname).toBe("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Okin turns everyday life into a game you control.",
    );
  });
});
