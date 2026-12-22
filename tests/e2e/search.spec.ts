import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const ENGLISH_URL = "https://okin.club";
const PORTUGUESE_URL = "https://okin.club/pt";
const ALTERNATES = [
  { language: "en", href: ENGLISH_URL },
  { language: "pt-BR", href: PORTUGUESE_URL },
  { language: "x-default", href: ENGLISH_URL },
];
const IMAGE_ALT = "Okin Club";

const PAGES = [
  {
    address: "/",
    url: ENGLISH_URL,
    title: "Okin: everyday life as a game you control",
    description:
      "Okin turns everyday life into a game you control. Five apps, each one for a part of your life.",
    locale: "en_US",
    alternateLocale: "pt_BR",
  },
  {
    address: "/pt",
    url: PORTUGUESE_URL,
    title: "Okin: o dia a dia como um jogo que você controla",
    description:
      "O Okin transforma o dia a dia em um jogo que você controla. São cinco apps, cada um para uma parte da sua vida.",
    locale: "pt_BR",
    alternateLocale: "en_US",
  },
];

const ICONS = [
  {
    rel: "icon",
    path: "/favicon.ico",
    contentType: "image/x-icon",
    source: "src/app/favicon.ico",
  },
  {
    rel: "icon",
    path: "/icon.svg",
    contentType: "image/svg+xml",
    source: "src/app/icon.svg",
  },
  {
    rel: "apple-touch-icon",
    path: "/apple-icon.png",
    contentType: "image/png",
    source: "src/app/apple-icon.png",
  },
];
const PREVIEW_IMAGE = {
  path: "/link-preview.png",
  contentType: "image/png",
  source: "public/link-preview.png",
};

function readMeta(page: Page, attribute: "name" | "property", prefix: string) {
  return page
    .locator(`meta[${attribute}^="${prefix}"]`)
    .evaluateAll(
      (tags, key) =>
        tags.map((tag) => [tag.getAttribute(key), tag.getAttribute("content")]),
      attribute,
    );
}

// The length catches a repeated tag, which the object would hide.
function expectTags(
  tags: (string | null)[][],
  expected: Record<string, string>,
) {
  expect(Object.fromEntries(tags)).toEqual(expected);
  expect(tags).toHaveLength(Object.keys(expected).length);
}

function readPath(address: string | null) {
  return new URL(address ?? "", ENGLISH_URL).pathname;
}

for (const expected of PAGES) {
  test.describe(expected.address, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(expected.address);
    });

    test("AC-22: has its title, description, canonical and alternates", async ({
      page,
    }) => {
      await expect(page).toHaveTitle(expected.title);
      expect(await readMeta(page, "name", "description")).toEqual([
        ["description", expected.description],
      ]);

      const canonicals = await page
        .locator('link[rel="canonical"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
      expect(canonicals).toEqual([expected.url]);

      const alternates = await page
        .locator('link[rel="alternate"]')
        .evaluateAll((links) =>
          links.map((link) => ({
            language: link.getAttribute("hreflang"),
            href: link.getAttribute("href"),
          })),
        );
      expect(alternates).toEqual(ALTERNATES);
    });

    test("AC-22: has a link preview with the Oki icon", async ({ page }) => {
      const openGraph = await readMeta(page, "property", "og:");
      const card = await readMeta(page, "name", "twitter:");
      const imageUrl =
        openGraph.find(([property]) => property === "og:image")?.[1] ?? "";

      expect(imageUrl).toBe(`${ENGLISH_URL}${PREVIEW_IMAGE.path}`);
      expectTags(openGraph, {
        "og:type": "website",
        "og:site_name": "Okin Club",
        "og:title": expected.title,
        "og:description": expected.description,
        "og:url": expected.url,
        "og:locale": expected.locale,
        "og:locale:alternate": expected.alternateLocale,
        "og:image": imageUrl,
        "og:image:alt": IMAGE_ALT,
        "og:image:type": PREVIEW_IMAGE.contentType,
        "og:image:width": "512",
        "og:image:height": "512",
      });
      expectTags(card, {
        "twitter:card": "summary",
        "twitter:title": expected.title,
        "twitter:description": expected.description,
        "twitter:image": imageUrl,
        "twitter:image:alt": IMAGE_ALT,
        "twitter:image:type": PREVIEW_IMAGE.contentType,
        "twitter:image:width": "512",
        "twitter:image:height": "512",
      });
    });

    test("AC-22: every icon and the preview image load under the policy", async ({
      page,
      request,
    }) => {
      const icons = await page
        .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
        .evaluateAll((links) =>
          links.map((link) => ({
            rel: link.getAttribute("rel"),
            href: link.getAttribute("href"),
          })),
        );
      expect(
        icons.map(({ rel, href }) => ({ rel, path: readPath(href) })),
      ).toEqual(ICONS.map(({ rel, path }) => ({ rel, path })));

      for (const { path, contentType, source } of [...ICONS, PREVIEW_IMAGE]) {
        const response = await request.get(path);
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toBe(contentType);
        expect(await response.body()).toEqual(await readFile(source));

        const width = await page.evaluate(async (address) => {
          const image = new Image();
          image.src = address;
          await image.decode();
          return image.naturalWidth;
        }, path);
        expect(width).toBeGreaterThan(0);
      }
    });
  });
}

test("AC-22: the sitemap lists the two pages with their alternates", async ({
  page,
  request,
}) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  await page.goto("/");

  const entries = await page.evaluate(
    (xml) => {
      const sitemap = new DOMParser().parseFromString(xml, "application/xml");
      return [...sitemap.getElementsByTagName("url")].map((entry) => ({
        tags: [...new Set([...entry.children].map(({ tagName }) => tagName))],
        address: entry.querySelector("loc")?.textContent,
        alternates: [...entry.getElementsByTagName("xhtml:link")].map(
          (link) => ({
            language: link.getAttribute("hreflang"),
            href: link.getAttribute("href"),
          }),
        ),
      }));
    },
    await response.text(),
  );

  const tags = ["loc", "xhtml:link"];
  expect(entries).toEqual([
    { tags, address: ENGLISH_URL, alternates: ALTERNATES },
    { tags, address: PORTUGUESE_URL, alternates: ALTERNATES },
  ]);
});

test("AC-22: robots.txt allows everything and names the sitemap", async ({
  request,
}) => {
  const response = await request.get("/robots.txt");

  expect(response.status()).toBe(200);
  const lines = (await response.text()).split("\n").filter(Boolean);
  expect(lines).toEqual([
    "User-Agent: *",
    "Allow: /",
    "Sitemap: https://okin.club/sitemap.xml",
  ]);
});

test("AC-22: ads.txt answers exactly the file of the repository", async ({
  request,
}) => {
  const response = await request.get("/ads.txt");

  expect(response.status()).toBe(200);
  expect(await response.body()).toEqual(await readFile("public/ads.txt"));
});

// Opened on its own, the file gets the site's policy too, which blocks the <style> inside it.
test("AC-22: the SVG icon keeps its colors when its style is blocked", async ({
  page,
}) => {
  await page.goto("/icon.svg");

  await expect(page.locator("path")).toHaveCSS("fill", "rgb(20, 18, 31)");
  for (const eye of await page.locator("rect").all())
    await expect(eye).toHaveCSS("fill", "rgb(244, 241, 255)");
});
