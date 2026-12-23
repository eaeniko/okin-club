import { expect, test } from "@playwright/test";
import { chooseMode, effectsButton } from "./effects-panel";

const PAGES = [
  { address: "/", backToTop: "Back to the top", other: "Português" },
  { address: "/pt", backToTop: "Voltar ao topo", other: "English" },
];
const SIDE_DRAWING = ".side-object";
const COPYRIGHT = {
  "/": "Okin. Name, logo, texts and drawings: all rights reserved.",
  "/pt": "Okin. Nome, logo, textos e desenhos: todos os direitos reservados.",
} as Record<string, string>;

for (const { address, backToTop, other } of PAGES) {
  test(
    `spec 010, AC-5: ${address} goes back to the top from the right corner`,
    { tag: "@every-browser" },
    async ({ page }) => {
      await page.goto(address);
      const link = page.getByRole("link", { name: backToTop });
      const width = page.viewportSize()?.width ?? 0;

      await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });
      await expect(link).toBeInViewport({ ratio: 1 });
      const [right, left] = await Promise.all([
        link.boundingBox(),
        effectsButton(page).boundingBox(),
      ]);
      expect(right?.x).toBeGreaterThan(width / 2);
      expect((left?.x ?? width) + (left?.width ?? 0)).toBeLessThan(width / 2);

      await link.click();
      await expect
        .poll(() => page.evaluate(() => Math.round(window.scrollY)))
        .toBe(0);
    },
  );

  test(`spec 010, AC-5: ${address} has no way back while it is at the top`, async ({
    page,
  }) => {
    await page.goto(address);
    await expect(page.getByRole("link", { name: backToTop })).toHaveCount(0);
  });

  test(`spec 010, AC-1: ${address} has the flag beside the name of the language, after a line`, async ({
    page,
  }) => {
    await page.goto(address);
    const language = page.getByRole("link", { name: other, exact: true });

    await expect(language).toHaveText(other);
    await expect(language.locator("svg")).toBeVisible();
    expect(
      await language.evaluate((link) => {
        const line = link.previousElementSibling;
        return line?.tagName === "SPAN" && line.clientHeight > line.clientWidth;
      }),
    ).toBe(true);
  });

  test(`spec 010, AC-2 and AC-3: the footer of ${address} says who made it, the year and what is reserved`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date("2031-06-15T12:00:00Z"));
    await page.goto(address);
    const footer = page.getByRole("contentinfo");

    await expect(
      footer.getByRole("link", { name: "@eaeniko" }),
    ).toHaveAttribute("href", "https://x.com/eaeniko");
    await expect(
      footer.getByText(`© 2031 ${String(COPYRIGHT[address])}`),
    ).toBeVisible();
  });
}

test("spec 010, AC-4: the last two Okis of the page have a pace of their own", async ({
  page,
}) => {
  await page.goto("/");
  const paces = await page
    .locator('main svg[data-app="base"], footer svg[data-app="base"]')
    .evaluateAll((okis) =>
      okis.slice(-2).map((oki) =>
        [".oki-breathe", ".oki-blink"].map((part) => {
          const moving = oki.querySelector(part);
          return moving && getComputedStyle(moving).animationDuration;
        }),
      ),
    );

  expect(paces).toHaveLength(2);
  expect(paces[0]?.[0]).not.toBe(paces[1]?.[0]);
  expect(paces[0]?.[1]).not.toBe(paces[1]?.[1]);
});

for (const width of [1440, 1920]) {
  test(`spec 010, AC-7: at ${String(width)} px the drawings stay on the sides`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator(SIDE_DRAWING).first()).toBeVisible();

    const problems = await page.evaluate(async () => {
      const found: string[] = [];
      const step = 200;
      for (let top = 0; top < document.body.scrollHeight; top += step) {
        window.scrollTo(0, top);
        await new Promise(requestAnimationFrame);
        const { scrollWidth, clientWidth } = document.documentElement;
        if (scrollWidth > clientWidth) found.push(`wider at ${String(top)}`);
        for (const drawing of document.querySelectorAll(".side-object")) {
          const own = drawing.getBoundingClientRect();
          const section = drawing.closest("section")?.getBoundingClientRect();
          if (section && own.right > section.left && own.left < section.right)
            found.push(`over the section at ${String(top)}`);
        }
      }
      return found;
    });

    expect(problems).toEqual([]);
  });
}

test("spec 010, AC-7: a smaller screen has no drawings on the sides", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1439, height: 900 });
  await page.goto("/");
  for (const drawing of await page.locator(SIDE_DRAWING).all())
    await expect(drawing).toBeHidden();
});

for (const mode of ["Simple", "Paused"]) {
  test(`spec 010, AC-8: in ${mode} the drawings on the sides are still`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await chooseMode(page, mode);
    const drawing = page.locator(SIDE_DRAWING).first();
    const readPlace = () =>
      drawing.evaluate((shape) => {
        const { translate, rotate } = getComputedStyle(shape);
        return { translate, rotate };
      });

    const before = await readPlace();
    await page.evaluate(() => {
      window.scrollTo(0, 900);
    });
    expect(before).toEqual({ translate: "none", rotate: "none" });
    expect(await readPlace()).toEqual(before);
  });
}
