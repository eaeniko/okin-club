import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const ENGLISH_URL = "https://okin.club";
const PORTUGUESE_URL = "https://okin.club/pt";
const THAI_URL = "https://okin.club/th";
const ALTERNATES = [
  { language: "en", href: ENGLISH_URL },
  { language: "pt-BR", href: PORTUGUESE_URL },
  { language: "th", href: THAI_URL },
  { language: "x-default", href: ENGLISH_URL },
];

// The Thai page is only a landing: it has no roadmap.
const ROADMAP_ALTERNATES = ALTERNATES.filter(
  ({ language }) => language !== "th",
).map(({ language, href }) => ({
  language,
  href: `${href}/roadmap`,
}));

const LANDING_PAGES = [
  {
    address: "/",
    url: ENGLISH_URL,
    title: "Okin: everyday life as a game you control",
    description:
      "Okin turns everyday life into a game you control. Five apps in the making: try a demo of each one.",
    locale: "en_US",
    alternateLocale: "pt_BR",
    cover: "/link-cover-en.png",
    coverAlt:
      "Okin turns everyday life into a game you control. Five white Okis, each one dressed for its app.",
  },
  {
    address: "/pt",
    url: PORTUGUESE_URL,
    title: "Okin: o dia a dia como um jogo que você controla",
    description:
      "O Okin transforma o dia a dia em um jogo que você controla. Cinco apps em construção: experimente uma demonstração de cada um.",
    locale: "pt_BR",
    alternateLocale: "en_US",
    cover: "/link-cover-pt.png",
    coverAlt:
      "O Okin transforma o dia a dia em um jogo que você controla. Cinco Okis brancos, cada um vestido para o seu app.",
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
const COVER = { contentType: "image/png", width: 1200, height: 630 };
// Some of the apps that show a link leave out a heavier picture.
const COVER_MAX_BYTES = 300_000;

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

function readImageSize(page: Page, address: string) {
  return page.evaluate(async (source) => {
    const image = new Image();
    image.src = source;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  }, address);
}

function readPath(address: string | null) {
  return new URL(address ?? "", ENGLISH_URL).pathname;
}

const ROADMAP_DESCRIPTIONS = {
  en: "What we are making now in each Okin app, what comes next and what is already live.",
  pt: "O que estamos fazendo agora em cada app do Okin, o que vem depois e o que já está no ar.",
};
const PAGES = [
  ...LANDING_PAGES.map((landing) => ({ ...landing, alternates: ALTERNATES })),
  ...LANDING_PAGES.map((landing) => ({
    ...landing,
    address: landing.address === "/" ? "/roadmap" : "/pt/roadmap",
    url: `${landing.url}/roadmap`,
    title: "Roadmap | Okin",
    description:
      landing.locale === "en_US"
        ? ROADMAP_DESCRIPTIONS.en
        : ROADMAP_DESCRIPTIONS.pt,
    alternates: ROADMAP_ALTERNATES,
  })),
];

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
      expect(alternates).toEqual(expected.alternates);
    });

    test("AC-22: a shared link shows the large cover, in its language", async ({
      page,
    }) => {
      const openGraph = await readMeta(page, "property", "og:");
      const card = await readMeta(page, "name", "twitter:");
      const imageUrl =
        openGraph.find(([property]) => property === "og:image")?.[1] ?? "";

      expect(imageUrl).toBe(`${ENGLISH_URL}${expected.cover}`);
      expectTags(openGraph, {
        "og:type": "website",
        "og:site_name": "Okin Club",
        "og:title": expected.title,
        "og:description": expected.description,
        "og:url": expected.url,
        "og:locale": expected.locale,
        "og:locale:alternate": expected.alternateLocale,
        "og:image": imageUrl,
        "og:image:alt": expected.coverAlt,
        "og:image:type": COVER.contentType,
        "og:image:width": String(COVER.width),
        "og:image:height": String(COVER.height),
      });
      expectTags(card, {
        "twitter:card": "summary_large_image",
        "twitter:title": expected.title,
        "twitter:description": expected.description,
        "twitter:image": imageUrl,
        "twitter:image:alt": expected.coverAlt,
        "twitter:image:type": COVER.contentType,
        "twitter:image:width": String(COVER.width),
        "twitter:image:height": String(COVER.height),
      });
    });

    test("AC-22: every icon and the cover load under the policy", async ({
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

      const cover = {
        path: expected.cover,
        contentType: COVER.contentType,
        source: `public${expected.cover}`,
      };
      for (const { path, contentType, source } of [...ICONS, cover]) {
        const response = await request.get(path);
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toBe(contentType);
        expect(await response.body()).toEqual(await readFile(source));

        expect((await readImageSize(page, path)).width).toBeGreaterThan(0);
      }
    });
  });
}

// The rest of the shared link of /th is in thai.spec.ts.
const COVER_PAGES = [
  ...LANDING_PAGES,
  { address: "/th", cover: "/link-cover-th.png" },
];
for (const { address, cover } of COVER_PAGES)
  test(`AC-22, spec 016 AC-7: the cover of ${address} is 1200×630 and light enough to be shown`, async ({
    page,
    request,
  }) => {
    await page.goto(address);

    const { width, height } = COVER;
    expect(await readImageSize(page, cover)).toEqual({ width, height });
    const picture = await (await request.get(cover)).body();
    expect(picture.byteLength).toBeLessThan(COVER_MAX_BYTES);
  });

test("AC-22: the sitemap lists every page with their alternates", async ({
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
    {
      tags,
      address: `${ENGLISH_URL}/roadmap`,
      alternates: ROADMAP_ALTERNATES,
    },
    {
      tags,
      address: `${PORTUGUESE_URL}/roadmap`,
      alternates: ROADMAP_ALTERNATES,
    },
    { tags, address: THAI_URL, alternates: ALTERNATES },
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
