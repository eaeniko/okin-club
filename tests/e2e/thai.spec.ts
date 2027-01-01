import { expect, test, type Page, type Request } from "@playwright/test";
import { KEPT_WORDS } from "../../src/app/th/keep-words";
import { THAI_PAGE_DISCORD_URL } from "../../src/app/th/links";
import thaiTexts from "../../src/app/th/texts.json" with { type: "json" };
import { readTexts } from "../read-texts";
import { demoLink } from "./app-links";
import { readBrokenWords } from "./broken-words";
import { chooseMode, effectsButton } from "./effects-panel";
import { openLanguages } from "./language-list";
import { delayFonts, FONT_FILES } from "./late-fonts";
import { readCutTexts } from "./screen-checks";
import { openWithLetters, THAI_LETTERS } from "./thai-letters";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const APPS = ["skills", "lit", "tracker", "forum", "creators"];
const THAI_URL = "https://okin.club/th";
const PAGE_TITLE = "Okin: ชีวิตประจำวันในแบบเกมที่คุณควบคุมเอง";
const PAGE_DESCRIPTION =
  "Okin เปลี่ยนชีวิตประจำวันให้เป็นเกมที่คุณควบคุมเอง ห้าแอปที่กำลังสร้าง ลองเดโมของแต่ละแอปได้เลย";
const COVER_URL = "https://okin.club/link-cover-th.png";
const COVER_ALT =
  "Okin เปลี่ยนชีวิตประจำวันให้เป็นเกมที่คุณควบคุมเอง Oki สีขาวห้าตัว แต่ละตัวแต่งตัวตามแอปของตัวเอง";
// What a shared link shows: every tag, with each value it has.
const SHARED_LINK = {
  "og:type": ["website"],
  "og:site_name": ["Okin Club"],
  "og:title": [PAGE_TITLE],
  "og:description": [PAGE_DESCRIPTION],
  "og:url": [THAI_URL],
  "og:locale": ["th_TH"],
  "og:locale:alternate": ["en_US", "pt_BR"],
  "og:image": [COVER_URL],
  "og:image:alt": [COVER_ALT],
  "og:image:type": ["image/png"],
  "og:image:width": ["1200"],
  "og:image:height": ["630"],
  "twitter:card": ["summary_large_image"],
  "twitter:title": [PAGE_TITLE],
  "twitter:description": [PAGE_DESCRIPTION],
  "twitter:image": [COVER_URL],
  "twitter:image:alt": [COVER_ALT],
  "twitter:image:type": ["image/png"],
  "twitter:image:width": ["1200"],
  "twitter:image:height": ["630"],
};
const APP_NAMES = ["Skills", "LIT", "Tracker", "Forum", "Creators"];
const MAIN_SENTENCE = "Okin เปลี่ยนชีวิตประจำวันให้เป็นเกมที่คุณควบคุมเอง";
const TRY_SKILLS = "ลองใช้ Skills";
const LEARN_MORE = "ดูเพิ่มเติม";
const TRY_LIT = "ลองใช้ LIT";
const DEMO_NOTE = "เดโมเป็นภาษาอังกฤษ";
// \u00a0 is a space that does not break: the sign after it stays with its word, as in texts.json.
const DEMOS_NEED_SCRIPT =
  "เดโมต้องใช้ JavaScript ส่วนอื่น\u00a0ๆ ของหน้านี้ใช้งานได้โดยไม่ต้องใช้";
const NOTICE = {
  label: "เกี่ยวกับคำแปลของหน้านี้",
  text: "หน้านี้แปลด้วย AI และผู้สร้างพูดภาษาไทยไม่ได้ ถ้าเจอคำที่ฟังดูแปลก บอกได้เลย จะรีบแก้ให้",
  link: "บอกใน Discord",
};
// A text only the demo of LIT has, in English.
const LIT_TEXT = "Quest of the week";
// Names stay in Latin letters, in every language.
const NAMES = [
  ...["Okin", "Oki", "KIN", "CLUB", "Club", "okinclub", "eaeniko"],
  ...["Skills", "LIT", "Tracker", "Forum", "Creators", "RPG", "XP", "AI"],
  ...["Discord", "GitHub", "YouTube", "Instagram", "LinkedIn"],
];
// What is there in another language on purpose: the pictures of the demos and the links to the other pages.
const NOT_THAI = '[lang="en"], a[lang="pt-BR"], noscript, script, style';

// The texts that are not on the page today, each with its reason. One that comes in makes the test fail: take it out.
const NOT_ON_THE_PAGE = [
  // No app is available yet (content/products.json).
  "apps.states.available",
  // The footer has no support link until it gets the address (P-047).
  "footer.support",
  "footer.supportNote",
];

const WIDTHS = [195, 320, 390, 1280];
const SMALL_PHONES = [
  { width: 360, height: 640 },
  { width: 375, height: 640 },
  { width: 390, height: 664 },
];
const TEXT_FAMILY = "Space Grotesk";
const SITE_FAMILIES = [TEXT_FAMILY, "Unbounded"];
const THAI_FAMILIES = ["Anuphan", "Prompt"];
// They weigh 25.6 KB together (AC-6): there is room for a new version of the fonts.
const THAI_FONTS_LIMIT = 35_000;

const findNotice = (page: Page) =>
  page.getByRole("complementary", { name: NOTICE.label });
const countAnimations = (page: Page) =>
  page.evaluate(() => document.getAnimations().length);
const pausedMode = (page: Page) =>
  page.locator("#effects-panel .effects-paused");

// Open Graph writes the name of a tag in "property", and the card of X in "name".
function readMeta(page: Page, name: string) {
  return page
    .locator(`meta[property="${name}"], meta[name="${name}"]`)
    .evaluateAll((tags) => tags.map((tag) => tag.getAttribute("content")));
}

// What a text of the dictionary becomes on the page. The year is an element of its own, so the text comes in two parts.
function fillPlaces(text: string) {
  const filled = text.replace("{service}", "Ko-fi");
  const texts = filled.includes("{app}")
    ? APP_NAMES.map((name) => filled.replace("{app}", name))
    : filled.split("{year}");
  return texts.map((part) => part.trim());
}

// Every text and every attribute in the HTML of the build, each one whole: a word inside a longer text is not that word.
// A word kept on one line (keep-words.tsx) has an element of its own: it goes back into its text, which is still one.
// Read without running it, so what is inside <noscript> counts. The scripts carry the same texts again, for React: a text
// that is only there is not on the page.
async function readWrittenTexts(page: Page) {
  const response = await page.request.get("/th");
  return page.evaluate(
    ({ html, keptWords }) => {
      const written = new DOMParser().parseFromString(html, "text/html");
      for (const script of written.querySelectorAll("script, style"))
        script.remove();
      for (const span of written.querySelectorAll("span.whitespace-nowrap"))
        if (keptWords.includes(span.innerHTML))
          span.replaceWith(span.innerHTML);
      written.normalize();
      const texts: string[] = [];
      const walker = written.createTreeWalker(written, NodeFilter.SHOW_TEXT);
      while (walker.nextNode())
        texts.push(walker.currentNode.textContent ?? "");
      for (const element of written.querySelectorAll("*"))
        for (const { value } of element.attributes) texts.push(value);
      return texts.map((text) => text.trim());
    },
    { html: await response.text(), keptWords: KEPT_WORDS },
  );
}

// The addresses of the font files a page asks for, each one once.
async function readFontFiles(page: Page, address: string) {
  const files = new Set<string>();
  const noteFont = (request: Request) => {
    const { pathname } = new URL(request.url());
    if (pathname.endsWith(".woff2")) files.add(pathname);
  };
  page.on("request", noteFont);
  await page.goto(address, { waitUntil: "networkidle" });
  page.off("request", noteFont);
  return [...files];
}

// The families with a file that came. The reserve ones of next/font are left out: they are fonts of the machine.
function readLoadedFamilies(page: Page) {
  return page.evaluate(() =>
    [...document.fonts]
      .filter(({ status }) => status === "loaded")
      .map(({ family }) => family.replaceAll('"', ""))
      .filter((family) => !family.endsWith(" Fallback")),
  );
}

// Every word in Latin letters, the texts for a screen reader and the ones that wait for their turn included.
function readLatinWords(page: Page) {
  return page.locator("body").evaluate((body, notThai) => {
    const texts: (string | null)[] = [];
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode())
      if (!walker.currentNode.parentElement?.closest(notThai))
        texts.push(walker.currentNode.textContent);
    for (const element of body.querySelectorAll("[aria-label], [data-word]"))
      if (!element.closest(notThai))
        texts.push(
          element.getAttribute("aria-label"),
          element.getAttribute("data-word"),
        );
    return texts.flatMap((text) => text?.match(/[A-Za-z]{2,}/g) ?? []);
  }, NOT_THAI);
}

test("AC-1: the parts come in the order of the spec", async ({ page }) => {
  await page.goto("/th");
  const parts = [
    page.getByRole("banner"),
    findNotice(page),
    page.locator("section:has(#opening-title)"),
    ...APPS.map((app) => page.locator(`#${app}`)),
    page.locator("#together-title"),
    page.locator("#principles-title"),
    page.locator("#follow-along-title"),
    page.getByRole("contentinfo"),
  ];

  const tops = await Promise.all(
    parts.map((part) =>
      part.evaluate((element) => element.getBoundingClientRect().top),
    ),
  );

  expect(tops).toEqual([...new Set(tops)].sort((one, other) => one - other));
});

test("AC-1: every Thai text is on the page", async ({ page }) => {
  await page.goto("/th");
  const written = new Set(await readWrittenTexts(page));

  const missing = readTexts(thaiTexts)
    .filter(([, text]) =>
      fillPlaces(String(text)).some((part) => !written.has(part)),
    )
    .map(([path]) => path);

  expect(missing).toEqual(NOT_ON_THE_PAGE);
});

test("AC-1: no text of the page is in English", async ({ page }) => {
  await page.goto("/th");
  await expect(page.locator("html")).toHaveAttribute("lang", "th");

  const words = await readLatinWords(page);

  // Proves the words were read.
  expect(words).toEqual(expect.arrayContaining(["Okin", "LIT", "RPG"]));
  expect(words.filter((word) => !NAMES.includes(word))).toEqual([]);
});

test(
  "AC-3: a demo opens in English over /th and closing it comes back",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/th");
    const link = demoLink(page, "LIT", TRY_LIT);
    await link.click();

    const dialog = page.getByRole("dialog", { name: "LIT" });
    await expect(dialog).toHaveAttribute("lang", "en");
    await expect(dialog.getByText(LIT_TEXT, { exact: true })).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();

    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL("/th");
    await expect(link).toBeFocused();
  },
);

test(
  "AC-3: /th#try-lit opens LIT, and closing it stays on /th",
  EVERY_BROWSER,
  async ({ page }) => {
    await page.goto("/th#try-lit");
    const dialog = page.getByRole("dialog", { name: "LIT" });
    await expect(dialog.getByText(LIT_TEXT, { exact: true })).toBeVisible();

    await dialog.getByRole("button", { name: "Close" }).click();

    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL("/th");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      MAIN_SENTENCE,
    );
  },
);

async function openingButtons(page: Page, app: string) {
  const panel = page.locator(`.opening-panel[data-app="${app.toLowerCase()}"]`);
  await page.locator(".opening label", { hasText: app }).click();
  const note = panel.getByText(DEMO_NOTE, { exact: true });
  await expect(note).toBeVisible();
  const [tryBox, noteBox, moreBox] = await Promise.all(
    [panel.getByRole("link").first(), note, panel.getByRole("link").last()].map(
      (part) => part.boundingBox(),
    ),
  );
  if (!tryBox || !noteBox || !moreBox) throw new Error("A part is missing");
  return { tryBox, noteBox, moreBox };
}

// Creators has the longest name, so the widest button.
for (const app of ["Skills", "Creators"]) {
  for (const viewport of [
    { width: 1024, height: 768 },
    { width: 1366, height: 650 },
  ])
    test(
      `AC-3: at ${String(viewport.width)} px the note of ${app} stands between its two buttons`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto("/th");

        const { tryBox, noteBox, moreBox } = await openingButtons(page, app);

        expect(noteBox.x).toBeGreaterThanOrEqual(tryBox.x + tryBox.width);
        expect(noteBox.x + noteBox.width).toBeLessThanOrEqual(moreBox.x);
        expect(moreBox.y).toBeCloseTo(tryBox.y, 0);
      },
    );

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 760, height: 1024 },
  ])
    test(
      `AC-3: at ${String(viewport.width)} px the note of ${app} stands under its two buttons, side by side`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto("/th");

        const { tryBox, noteBox, moreBox } = await openingButtons(page, app);

        expect(moreBox.y).toBeCloseTo(tryBox.y, 0);
        expect(noteBox.y).toBeGreaterThanOrEqual(tryBox.y + tryBox.height);
      },
    );
}

test("AC-3: each app says twice that its demo is in English", async ({
  page,
}) => {
  await page.goto("/th");

  for (const app of APPS)
    await expect(
      page.locator(`#${app}`).getByText(DEMO_NOTE, { exact: true }),
    ).toBeVisible();
  // In the opening one app shows at a time.
  const inOpening = page
    .locator(".opening")
    .getByText(DEMO_NOTE, { exact: true });
  await expect(inOpening).toHaveCount(APPS.length);
  await expect(inOpening.filter({ visible: true })).toHaveCount(1);
});

test("AC-3: the still picture of each app says it is in English", async ({
  page,
}) => {
  await page.goto("/th");

  for (const app of APPS)
    await expect(
      page.locator(`#${app} [aria-hidden="true"][lang="en"]`),
    ).toHaveCount(1);
});

test("AC-2: every link to Discord is the one of this page", async ({
  page,
}) => {
  await page.goto("/th");

  // The notice, "follow along" and the footer.
  const links = page.getByRole("link", { name: /Discord/ });
  const addresses = await links.evaluateAll((all) =>
    all.map((link) => link.getAttribute("href")),
  );

  expect(addresses).toEqual([
    THAI_PAGE_DISCORD_URL,
    THAI_PAGE_DISCORD_URL,
    THAI_PAGE_DISCORD_URL,
  ]);
});

test("AC-4: the header leads to the roadmap and to the three languages", async ({
  page,
}) => {
  await page.goto("/th");
  await openLanguages(page);

  const links = await page
    .getByRole("banner")
    .getByRole("link")
    .evaluateAll((all) =>
      all.map((link) => [link.textContent, link.getAttribute("href")]),
    );

  expect(links).toEqual([
    ["KINCLUB", "/th"],
    ["Roadmap", "/roadmap"],
    ["English", "/"],
    ["Português", "/pt"],
    ["ไทย", "/th"],
  ]);
});

test("AC-2: the notice stands above the opening and has no button", async ({
  page,
}) => {
  await page.goto("/th");
  const notice = findNotice(page);

  await expect(notice).toHaveText(`${NOTICE.text} ${NOTICE.link}`);
  await expect(
    notice.getByRole("link", { name: NOTICE.link, exact: true }),
  ).toHaveAttribute("href", THAI_PAGE_DISCORD_URL);
  await expect(notice.getByRole("button")).toHaveCount(0);
  // The "secondary" of DESIGN.md: a surface of the site, not a warning.
  await expect(notice).toHaveCSS("background-color", "rgb(33, 30, 51)");
  const noticeBox = await notice.boundingBox();
  const openingBox = await page.locator(".opening").boundingBox();
  if (!noticeBox || !openingBox) throw new Error("No notice or no opening");
  expect(noticeBox.y + noticeBox.height).toBeLessThanOrEqual(openingBox.y);
});

// A finger needs more than the height of the letters. The room comes from the notice, which does not grow.
const NOTICE_LINK_HEIGHT = 32;
for (const letters of THAI_LETTERS)
  for (const width of [195, 320, 355, 360, 390])
    test(
      `AC-2: the link of the notice is on one line at ${String(width)} px, with the letters of ${letters}`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.setViewportSize({ width, height: 640 });
        await openWithLetters(page, letters);
        const notice = findNotice(page);
        const link = notice.getByRole("link", { name: NOTICE.link });

        expect(
          await link.evaluate((element) => element.getClientRects().length),
        ).toBe(1);
        const linkBox = await link.boundingBox();
        const noticeBox = await notice.boundingBox();
        if (!linkBox || !noticeBox) throw new Error("No notice or no link");
        expect(linkBox.height).toBeGreaterThanOrEqual(NOTICE_LINK_HEIGHT);
        expect(linkBox.y).toBeGreaterThanOrEqual(noticeBox.y);
        expect(linkBox.y + linkBox.height).toBeLessThanOrEqual(
          noticeBox.y + noticeBox.height,
        );
      },
    );

test("AC-1, AC-5, AC-7: title, description, canonical, alternates and shared link", async ({
  page,
}) => {
  await page.goto("/th");

  await expect(page).toHaveTitle(PAGE_TITLE);
  expect(await readMeta(page, "description")).toEqual([PAGE_DESCRIPTION]);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    THAI_URL,
  );
  const alternates = await page
    .locator('link[rel="alternate"]')
    .evaluateAll((links) =>
      links.map((link) => [
        link.getAttribute("hreflang"),
        link.getAttribute("href"),
      ]),
    );
  expect(alternates).toEqual([
    ["en", "https://okin.club"],
    ["pt-BR", "https://okin.club/pt"],
    ["th", THAI_URL],
    ["x-default", "https://okin.club"],
  ]);
  for (const [name, values] of Object.entries(SHARED_LINK))
    expect.soft(await readMeta(page, name), name).toEqual(values);
});

for (const address of ["/", "/pt"])
  test(`AC-6: ${address} downloads no Thai font`, async ({ page }) => {
    const fonts = await readFontFiles(page, address);
    const loaded = await readLoadedFamilies(page);

    // Preloaded and never used, a file would be in the first list only.
    expect(fonts).toHaveLength(SITE_FAMILIES.length);
    expect(loaded).toEqual(expect.arrayContaining(SITE_FAMILIES));
    for (const family of THAI_FAMILIES) expect(loaded).not.toContain(family);
    // The same two files as the other page.
    const others = await readFontFiles(page, address === "/" ? "/pt" : "/");
    expect(new Set(others)).toEqual(new Set(fonts));
  });

// With the Latin files late, a browser could look for those letters in the next font of the list, and download one more file.
// None of the defects tried failed only there: it guards the order of the fonts in thai.css against a change of the browsers.
for (const hasLateLatin of [false, true])
  test(`AC-6: /th downloads the two font files of / and two small ones more, with the Latin ones ${hasLateLatin ? "one second late" : "on time"}`, async ({
    page,
  }) => {
    const siteFonts = await readFontFiles(page, "/");
    const held = hasLateLatin ? await delayFonts(page, siteFonts) : [];
    const thaiFonts = await readFontFiles(page, "/th");
    expect(new Set(held)).toEqual(new Set(hasLateLatin ? siteFonts : []));

    expect(siteFonts).toHaveLength(SITE_FAMILIES.length);
    expect(thaiFonts).toEqual(expect.arrayContaining(siteFonts));
    const partners = thaiFonts.filter((file) => !siteFonts.includes(file));
    expect(partners).toHaveLength(THAI_FAMILIES.length);
    const sizes = await Promise.all(
      partners.map(async (file) => {
        const response = await page.request.get(file);
        expect(response.ok()).toBe(true);
        return (await response.body()).byteLength;
      }),
    );
    const bytes = sizes.reduce((sum, size) => sum + size, 0);
    expect(bytes).toBeLessThanOrEqual(THAI_FONTS_LIMIT);
    expect(await readLoadedFamilies(page)).toEqual(
      expect.arrayContaining([...SITE_FAMILIES, ...THAI_FAMILIES]),
    );
    test.info().annotations.push({ type: "bytes", description: String(bytes) });
  });

test("AC-6: each text of /th begins with the font of the site", async ({
  page,
}) => {
  await page.goto("/th", { waitUntil: "networkidle" });

  // thai.css writes two names by hand: a name that next/font changes would leave the page without that font.
  // The h1 is only for a screen reader, in the font of the texts; the h2 has the one of the titles.
  const families = await page.evaluate(() => {
    const loaded = [...document.fonts]
      .filter(({ status }) => status === "loaded")
      .map(({ family }) => family.replaceAll('"', ""));
    return ["body", "h1", "h2"].map((selector) => {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`No ${selector}`);
      const [first = ""] = getComputedStyle(element).fontFamily.split(",");
      const family = first.replaceAll('"', "");
      return { selector, family, isLoaded: loaded.includes(family) };
    });
  });
  expect(families).toEqual([
    { selector: "body", family: TEXT_FAMILY, isLoaded: true },
    { selector: "h1", family: TEXT_FAMILY, isLoaded: true },
    { selector: "h2", family: "Unbounded", isLoaded: true },
  ]);
});

async function expectNoSidewaysScroll(page: Page, width: number) {
  const scrollWidth = await page.evaluate(
    () => document.documentElement.scrollWidth,
  );
  expect(scrollWidth).toBeLessThanOrEqual(width);
}

test("AC-8: without its fonts the page still fits on a small phone", async ({
  page,
}) => {
  const width = 320;
  await page.route(FONT_FILES, (route) => route.abort());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width, height: 640 });
  await page.goto("/th");
  await page.evaluate(() => document.fonts.ready);

  expect(await readLoadedFamilies(page)).toEqual([]);
  await expectNoSidewaysScroll(page, width);
});

// accessibility.spec.ts looks at the same with whichever letters came: the ones of Anuphan, unless its file was late.
for (const width of WIDTHS)
  test(`AC-8: with the letters of the system the page still fits at ${String(width)} px`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 640 });
    await openWithLetters(page, "system");

    await expectNoSidewaysScroll(page, width);
    expect(await readCutTexts(page.locator("body *"))).toEqual([]);
  });

// The browser takes the words from the same dictionary it breaks the lines with. A word it does not know, or reads wrong
// beside another one, it cuts, and here it is as wrong: this test does not see it. The words found cut that way, by the word
// list of another browser, are in KEPT_WORDS, and the test after this one is theirs.
for (const letters of THAI_LETTERS)
  for (const width of WIDTHS)
    test(`AC-8: no word is cut at ${String(width)} px, with the letters of ${letters}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 640 });
      await openWithLetters(page, letters);

      expect(await readBrokenWords(page.locator("body"), "th")).toEqual([]);
    });

// Every place where one of the words is drawn, in one element or in several: whether it is on one line, and whether it is kept
// there. One that only happens to fit at this width was forgotten by keepWords.
function readKeptWords(page: Page) {
  return page.locator("body").evaluate((body, keptWords) => {
    const findBlock = (element: Element): Element =>
      element.parentElement && getComputedStyle(element).display === "inline"
        ? findBlock(element.parentElement)
        : element;
    const blocks = new Map<Element, Text[]>();
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode as Text;
      const parent = text.parentElement;
      if (!parent?.checkVisibility({ visibilityProperty: true })) continue;
      if (parent.closest(".sr-only")) continue;
      const block = findBlock(parent);
      blocks.set(block, [...(blocks.get(block) ?? []), text]);
    }

    // The place of a letter, counted from the start of the block.
    const findLetter = (texts: Text[], order: number) => {
      let before = 0;
      for (const text of texts) {
        if (order < before + text.length)
          return { text, offset: order - before };
        before += text.length;
      }
      throw new Error(`No letter ${String(order)}`);
    };
    const isOnOneLine = (texts: Text[], index: number, length: number) => {
      const range = document.createRange();
      const first = findLetter(texts, index);
      const last = findLetter(texts, index + length - 1);
      range.setStart(first.text, first.offset);
      range.setEnd(last.text, last.offset + 1);
      const lines = [...range.getClientRects()]
        .filter(({ width }) => width > 0)
        .map(({ top }) => Math.round(top));
      return new Set(lines).size === 1;
    };
    const isKept = (texts: Text[], index: number, length: number) => {
      const { text } = findLetter(texts, index);
      const parent = text.parentElement;
      return (
        text === findLetter(texts, index + length - 1).text &&
        parent !== null &&
        getComputedStyle(parent).whiteSpace === "nowrap"
      );
    };

    const anyWord = new RegExp(keptWords.join("|"), "g");
    const places = [];
    for (const texts of blocks.values()) {
      const whole = texts.map(({ data }) => data).join("");
      for (const { index, 0: word } of whole.matchAll(anyWord))
        places.push({
          word,
          whole,
          isWhole: isOnOneLine(texts, index, word.length),
          isKept: isKept(texts, index, word.length),
        });
    }
    return places;
  }, KEPT_WORDS);
}

for (const letters of THAI_LETTERS)
  for (const width of [195, 320, 360, 375, 390, 412, 768, 1280])
    test(
      `AC-8: the words the browsers get wrong stay whole at ${String(width)} px, with the letters of ${letters}`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize({ width, height: 640 });
        await openWithLetters(page, letters);
        const found = new Set<string>();

        for (const app of APPS) {
          // In the opening one app shows at a time.
          await page.locator(`.opening-pick[value="${app}"]`).check();
          const places = await readKeptWords(page);
          for (const { word } of places) found.add(word);
          expect
            .soft(
              places.filter(({ isWhole, isKept }) => !isWhole || !isKept),
              app,
            )
            .toEqual([]);
        }

        // Proves the words were found.
        expect(found).toEqual(new Set(KEPT_WORDS));
      },
    );

// The room is a number of the CSS, the same with any letters.
test("AC-8: every title has room for the marks", async ({ page }) => {
  await page.goto("/th");

  const rooms = await page
    .locator(".opening [data-nosnippet], main h2")
    .evaluateAll((titles) =>
      titles.map((title) => {
        const { lineHeight, fontSize } = getComputedStyle(title);
        return {
          title: title.textContent,
          room: parseFloat(lineHeight) / parseFloat(fontSize),
        };
      }),
    );

  // The opening, the five apps, "together", the principles and "follow along".
  expect(rooms).toHaveLength(9);
  // 1.4, less what the browser rounds.
  for (const { title, room } of rooms)
    expect.soft(room, title).toBeGreaterThanOrEqual(1.39);
});

for (const letters of THAI_LETTERS)
  for (const screen of SMALL_PHONES)
    test(`the first screen of a phone has the title and both buttons (${String(screen.width)}x${String(screen.height)}, letters of ${letters})`, async ({
      page,
    }) => {
      await page.setViewportSize(screen);
      await openWithLetters(page, letters);
      const opening = page.locator(".opening");

      for (const part of [
        opening.locator("[data-nosnippet]"),
        opening.getByRole("link", { name: TRY_SKILLS, exact: true }),
        opening.getByRole("link", { name: LEARN_MORE }),
      ])
        await expect(part).toBeInViewport({ ratio: 1 });
    });

async function expectSkillsUncovered(page: Page) {
  const effects = await effectsButton(page).boundingBox();
  const skills = await page
    .locator(".opening label", { hasText: "Skills" })
    .boundingBox();
  if (!effects || !skills) throw new Error("No effects button or no Skills");
  // Above it, and not only apart: pushed further down, Skills would be off the screen.
  expect(
    skills.y + skills.height,
    "the bottom of Skills, against the top of the effects button",
  ).toBeLessThanOrEqual(effects.y);
}

// On the smallest phones there is little to spare, and Firefox is the one that needs the most.
for (const letters of THAI_LETTERS)
  for (const screen of [
    { width: 320, height: 640 },
    { width: 340, height: 640 },
    ...SMALL_PHONES,
    { width: 390, height: 844 },
    { width: 1280, height: 800 },
    { width: 1366, height: 650 },
  ])
    test(
      `the effects button covers no app of the opening (${String(screen.width)}x${String(screen.height)}, letters of ${letters})`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.setViewportSize(screen);
        await openWithLetters(page, letters);

        await expectSkillsUncovered(page);
      },
    );

for (const letters of THAI_LETTERS)
  test(`a notice of more lines takes the room from the opening, not from the apps (letters of ${letters})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openWithLetters(page, letters);
    const notice = findNotice(page);
    const before = await notice.boundingBox();

    await notice.locator("p").evaluate((text) => {
      text.prepend(text.textContent);
    });

    const after = await notice.boundingBox();
    expect(after?.height).toBeGreaterThan(before?.height ?? Number.NaN);
    await expectSkillsUncovered(page);
  });

test("AC-10: with reduced motion, and in Paused, nothing moves", async ({
  page,
}) => {
  await page.goto("/th");
  await expect(page.locator("html")).toHaveAttribute("data-effects-ready", "");
  // In Anime something moves, or the rest would pass for nothing.
  expect(await countAnimations(page)).toBeGreaterThan(0);

  await chooseMode(page, "หยุดชั่วคราว");
  await expect(pausedMode(page)).toBeChecked();
  expect(await countAnimations(page)).toBe(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(pausedMode(page)).toBeChecked();
  expect(await countAnimations(page)).toBe(0);
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("without JavaScript the page is whole and says so in Thai", async ({
    page,
  }) => {
    await page.goto("/th");

    // A search by text does not look inside <noscript>.
    const needsScript = page.locator("noscript p");
    await expect(needsScript).toHaveText(DEMOS_NEED_SCRIPT);
    await expect(needsScript).toBeVisible();
    await expect(findNotice(page)).toBeVisible();
    for (const app of APPS) await expect(page.locator(`#${app}`)).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
  });
});
