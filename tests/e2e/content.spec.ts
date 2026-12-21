import { expect, test, type Locator } from "@playwright/test";

const PAGES = [
  {
    address: "/",
    title: "Okin: everyday life as a game you control",
    description:
      "Okin turns everyday life into a game you control. The first apps are on the way.",
    mainSentence: "Okin turns everyday life into a game you control.",
    state: "Under construction. The first apps are on the way. Follow along:",
    appListLabel: "Coming next",
    socialLinksLabel: "Okin links",
    languageLink: { name: "Português", href: "/pt", lang: "pt-BR" },
  },
  {
    address: "/pt",
    title: "Okin: o dia a dia como um jogo que você controla",
    description:
      "O Okin transforma o dia a dia em um jogo que você controla. Os primeiros apps estão a caminho.",
    mainSentence: "O Okin transforma o dia a dia em um jogo que você controla.",
    state: "Em construção. Os primeiros apps estão a caminho. Acompanhe:",
    appListLabel: "Os próximos",
    socialLinksLabel: "Links do Okin",
    languageLink: { name: "English", href: "/", lang: "en" },
  },
];

const APP_LINKS = [
  { name: "Skills", href: "https://skills.okin.club" },
  { name: "Forum", href: "https://forum.okin.club" },
  { name: "Tracker", href: "https://tracker.okin.club" },
  { name: "LIT", href: "https://lit.okin.club" },
];

const SOCIAL_LINKS = [
  { name: "Discord", href: "https://discord.gg/f4N4YagkNQ" },
  { name: "GitHub", href: "https://github.com/eaeniko" },
  { name: "YouTube", href: "https://www.youtube.com/@eaeniko" },
  { name: "X", href: "https://x.com/eaeniko" },
  { name: "Instagram", href: "https://www.instagram.com/eaeniko/" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/eaeniko/" },
];

const LANGUAGE_LINK_COUNT = 1;

function readLinks(container: Locator) {
  return container.getByRole("link").evaluateAll((links) =>
    links.map((link) => ({
      name: link.textContent,
      href: link.getAttribute("href"),
    })),
  );
}

for (const expected of PAGES) {
  test.describe(`AC-6: ${expected.address}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(expected.address);
    });

    test("shows its texts", async ({ page }) => {
      await expect(page).toHaveTitle(expected.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        expected.description,
      );
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        expected.mainSentence,
      );
      await expect(
        page.getByText(expected.state, { exact: true }),
      ).toBeVisible();
      await expect(page.getByRole("img", { name: "Okin Club" })).toBeVisible();
    });

    test("links to the four apps and the six social profiles, and nowhere else", async ({
      page,
    }) => {
      const appList = page.getByRole("list", { name: expected.appListLabel });
      const socialLinks = page.getByRole("navigation", {
        name: expected.socialLinksLabel,
      });

      expect(await readLinks(appList)).toEqual(APP_LINKS);
      expect(await readLinks(socialLinks)).toEqual(SOCIAL_LINKS);
      await expect(page.getByRole("link")).toHaveCount(
        APP_LINKS.length + SOCIAL_LINKS.length + LANGUAGE_LINK_COUNT,
      );
    });

    test("links to the other language, marked with its own language", async ({
      page,
    }) => {
      const { name, href, lang } = expected.languageLink;
      const languageLink = page.getByRole("link", { name, exact: true });

      await expect(languageLink).toHaveAttribute("lang", lang);
      await languageLink.click();
      await expect(page).toHaveURL(href);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
    });
  });
}
