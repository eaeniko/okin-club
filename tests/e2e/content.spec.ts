import { expect, test, type Locator, type Page } from "@playwright/test";

// Runs in the three engines (playwright.config.ts).
const EVERY_BROWSER = { tag: "@every-browser" };
const APPS = ["Skills", "LIT", "Tracker", "Forum", "Creators"];
const PAGES = [
  {
    address: "/",
    lead: "Five apps in the making, each one for a part of your life. You will use one or all of them: what you do in one will count in the others, if you let it.",
    audienceLabel: "Who it's for",
    skipSeason: "nothing is lost if you skip one",
    ownPace: {
      title: "At your own pace",
      relaxed: {
        name: "Relaxed",
        asks: "Nothing is ever lost. Good for starting out, or for a hard time.",
        badDay: "Nothing changes. Tomorrow you go on from where you stopped.",
      },
      challenge: {
        name: "Challenge",
        asks: "You keep rest days for bad days. Miss a day without one and you lose life. If life runs out, you lose XP and a level.",
        badDay: "A rest day you kept covers it. Without one, you lose 20 life.",
      },
      demoLink: "Try the LIT demo",
    },
    pause: "One button turns off everything that feels like a game.",
    languageLink: { name: "Português", href: "/pt", lang: "pt-BR" },
    headings: [
      "Okin turns everyday life into a game you control.",
      ...APPS,
      "Gamification without pressure",
      "At your own pace",
      "Ideas on the way",
      "Roadmap",
      "News",
      "Follow along",
    ],
    states: [
      "In development",
      "Planned",
      "Planned",
      "In development",
      "Planned",
    ],
    sentences: [
      "All your courses, from every platform, on one shelf.",
      "Your real life becomes an RPG, and the game forgives.",
      "Keep everything you read, watch and play, and find it again whenever you want.",
      "The Okin community's forum.",
      "The dashboard of your life as a creator, made to feel like a game.",
    ],
    audiences: [
      "people with courses spread over several platforms",
      "people who want to get through the day without guilt and like RPGs",
      "people who like to record what they saw and remember it later",
      "people who want to talk with others who gamify their lives",
      "people who stream, post or make videos and want to grow without a spreadsheet",
    ],
    tryApp: (app: string) => `Try ${app}`,
    openDemo: (app: string) => `Open the ${app} demo`,
    roadmapPath: "/roadmap",
    roadmapGroups: ["Doing now", "Planned", "Done"],
    seeRoadmap: "See the whole roadmap",
    effectsButton: "Effects: Anime",
    news: { date: "December 21, 2026", title: "okin.club is live." },
    callOkis: "Call the Okis",
    ideaLink: (idea: string) => `Ask for this one on X: ${idea}`,
    ideaPost: (idea: string) =>
      `What I want first from Okin: ${idea}. @okinclub @eaeniko`,
    followLinks: ["Follow @okinclub on X", "Join the Discord"],
    socialLinksLabel: "Okin links",
    madeBy: "Made by @eaeniko",
    openCode: "The code is open.",
    demosNeedScript:
      "The demos need JavaScript. Everything else on this page works without it.",
  },
  {
    address: "/pt",
    lead: "São cinco apps em construção, cada um para uma parte da sua vida. Você vai usar um só ou todos: o que fizer em um vai poder contar nos outros, se você deixar.",
    audienceLabel: "Para quem",
    skipSeason: "quem pular um não perde nada",
    ownPace: {
      title: "No seu ritmo",
      relaxed: {
        name: "Tranquilo",
        asks: "Nada se perde, nunca. Bom para começar ou para uma fase difícil.",
        badDay: "Nada muda. Amanhã você continua de onde parou.",
      },
      challenge: {
        name: "Desafio",
        asks: "Você guarda folgas para os dias ruins. Um dia perdido sem folga tira vida. Se a vida acaba, você perde XP e um nível.",
        badDay:
          "Uma folga guardada cobre o dia. Sem folga, você perde 20 de vida.",
      },
      demoLink: "Testar a demonstração do LIT",
    },
    pause: "Um botão desliga tudo o que é jogo.",
    languageLink: { name: "English", href: "/", lang: "en" },
    headings: [
      "O Okin transforma o dia a dia em um jogo que você controla.",
      ...APPS,
      "Gamificação sem pressão",
      "No seu ritmo",
      "Ideias a caminho",
      "Roadmap",
      "Novidades",
      "Acompanhe de perto",
    ],
    states: [
      "Em desenvolvimento",
      "Planejado",
      "Planejado",
      "Em desenvolvimento",
      "Planejado",
    ],
    sentences: [
      "Todos os seus cursos, de todas as plataformas, numa estante só.",
      "Sua vida real vira um RPG, e o jogo perdoa.",
      "Guarde tudo o que você lê, vê e joga, e ache de novo quando quiser.",
      "O fórum da comunidade Okin.",
      "O painel da sua vida de criador, com cara de jogo.",
    ],
    audiences: [
      "quem tem cursos espalhados por várias plataformas",
      "quem quer dar conta do dia sem culpa e gosta de RPG",
      "quem gosta de registrar o que viu e lembrar depois",
      "quem quer conversar com outras pessoas que gamificam a vida",
      "quem faz live, vídeo ou post e quer crescer sem planilha",
    ],
    tryApp: (app: string) => `Testar o ${app}`,
    openDemo: (app: string) => `Abrir a demonstração do ${app}`,
    roadmapPath: "/pt/roadmap",
    roadmapGroups: ["Fazendo agora", "Planejado", "Feito"],
    seeRoadmap: "Ver o roadmap completo",
    effectsButton: "Efeitos: Anime",
    news: { date: "21 de dezembro de 2026", title: "O okin.club está no ar." },
    callOkis: "Chamar os Okis",
    ideaLink: (idea: string) => `Pedir esta no X: ${idea}`,
    ideaPost: (idea: string) =>
      `O que eu quero primeiro do Okin: ${idea}. @okinclub @eaeniko`,
    followLinks: ["Seguir @okinclub no X", "Entrar no Discord"],
    socialLinksLabel: "Links do Okin",
    madeBy: "Feito por @eaeniko",
    openCode: "O código é aberto.",
    demosNeedScript:
      "As demonstrações precisam de JavaScript. O resto da página funciona sem ele.",
  },
];

const SOCIAL_LINKS = [
  { name: "Discord", href: "https://discord.gg/f4N4YagkNQ" },
  { name: "GitHub", href: "https://github.com/eaeniko" },
  { name: "YouTube", href: "https://www.youtube.com/@eaeniko" },
  { name: "X", href: "https://x.com/eaeniko" },
  { name: "Instagram", href: "https://www.instagram.com/eaeniko/" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/eaeniko/" },
];
const IDEA_COUNT = 6;
const PRINCIPLE_COUNT = 5;

function readLinks(container: Locator) {
  return container.getByRole("link").evaluateAll((links) =>
    links.map((link) => ({
      name: link.textContent,
      href: link.getAttribute("href"),
    })),
  );
}

const SHELTERED = {
  umbrella: "1",
  bolt: "0",
  life: "100",
  bar: "none",
};
const HIT = { umbrella: "0", bolt: "1", life: "80", bar: "0.8 1" };

// What the picture of the bad day shows, as a person sees it.
function readBadDay(page: Page) {
  return page.locator(".bad-day").evaluate((picture) => {
    const read = (part: string) => {
      const element = picture.querySelector(part);
      if (!element) throw new Error(`No ${part} in the picture`);
      return getComputedStyle(element);
    };
    const shownLives = [...picture.querySelectorAll(".life-kept, .life-lost")]
      .filter((life) => getComputedStyle(life).opacity === "1")
      .map((life) => life.textContent);
    return {
      umbrella: read(".bad-day-umbrella").opacity,
      bolt: read(".bad-day-strike").opacity,
      life: shownLives.join(" and "),
      bar: read(".bad-day-life").scale,
    };
  });
}

type OwnPaceTexts = (typeof PAGES)[number]["ownPace"];

// Hidden from everybody: what does not show is not in the page for a screen reader either.
async function expectOnlyCardOf(
  page: Page,
  texts: OwnPaceTexts,
  shown: "relaxed" | "challenge",
) {
  const section = page.getByRole("region", { name: texts.title });
  const hidden = shown === "relaxed" ? "challenge" : "relaxed";
  for (const text of [texts[shown].asks, texts[shown].badDay])
    await expect(section.getByText(text, { exact: true })).toBeVisible();
  // Hidden from everybody, a screen reader too, but it keeps its place.
  await expect(section.locator(`.${hidden}-card`)).toHaveCSS(
    "visibility",
    "hidden",
  );
  await expect(section.getByRole("heading", { level: 3 })).toHaveText([
    texts[shown].name,
  ]);
}

for (const expected of PAGES) {
  test.describe(expected.address, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(expected.address);
    });

    test("spec 009, AC-1: shows every part in order, in its language", async ({
      page,
    }) => {
      const header = page.getByRole("banner");
      await expect(
        header.getByRole("img", { name: "Okin Club" }),
      ).toBeVisible();
      await expect(
        header.getByRole("link", { name: "Roadmap", exact: true }),
      ).toHaveAttribute("href", expected.roadmapPath);

      expect(
        await page
          .getByRole("main")
          .locator("h1, h2")
          .evaluateAll((headings) =>
            headings.map((heading) => heading.textContent),
          ),
      ).toEqual(expected.headings);
      await expect(
        page.getByText(expected.lead, { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("contentinfo").getByText(expected.madeBy),
      ).toBeVisible();
    });

    test("AC-1: links to the other language, marked with its own language", async ({
      page,
    }) => {
      const { name, href, lang } = expected.languageLink;
      const languageLink = page.getByRole("link", { name, exact: true });

      await expect(languageLink).toHaveAttribute("lang", lang);
      await languageLink.click();
      await expect(page).toHaveURL(href);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
    });

    test("AC-2: the opening has a card per app, with its state and a link to its section", async ({
      page,
    }) => {
      const cards = await page
        .getByRole("main")
        .getByRole("listitem")
        .locator('a[href^="#"]')
        .evaluateAll((links) =>
          links.map((link) => ({
            href: link.getAttribute("href"),
            text: link.textContent,
            okis: link.querySelectorAll("svg[data-app]").length,
          })),
        );

      expect(cards).toEqual(
        APPS.map((app, index) => ({
          href: `#${app.toLowerCase()}`,
          text: `${app}${expected.states[index] ?? ""}`,
          okis: 1,
        })),
      );
    });

    for (const [index, app] of APPS.entries()) {
      test(`AC-2: ${app} has its sentence, audience, state and two links to the demo`, async ({
        page,
      }) => {
        const section = page.getByRole("region", { name: app, exact: true });
        await expect(section).toHaveAttribute("id", app.toLowerCase());
        for (const text of [
          expected.sentences[index],
          expected.audiences[index],
          expected.audienceLabel,
          expected.states[index],
        ])
          await expect(section.getByText(text ?? "missing")).toBeVisible();

        const demoAddress = `#try-${app.toLowerCase()}`;
        await expect(section.getByRole("link")).toHaveCount(2);
        for (const name of [expected.tryApp(app), expected.openDemo(app)])
          await expect(
            section.getByRole("link", { name, exact: true }),
          ).toHaveAttribute("href", demoAddress);
      });
    }

    test("AC-2: links to no app's own address while none is available", async ({
      page,
    }) => {
      await expect(page.locator('a[href*=".okin.club"]')).toHaveCount(0);
    });

    test("AC-1; spec 009, AC-4: ideas and principles are complete, and each idea opens X with its post written", async ({
      page,
    }) => {
      const [principlesTitle = "", , ideasTitle = ""] = expected.headings.slice(
        1 + APPS.length,
      );
      const ideas = page.getByRole("region", { name: ideasTitle });
      const principles = page.getByRole("region", { name: principlesTitle });

      await expect(ideas.getByRole("listitem")).toHaveCount(IDEA_COUNT);
      await expect(ideas.getByText(expected.skipSeason)).toBeVisible();
      await expect(principles.getByText(expected.pause)).toBeVisible();
      const names = await ideas
        .getByRole("heading", { level: 3 })
        .allTextContents();
      expect(await readLinks(ideas)).toEqual(
        names.map((idea) => ({
          name: expected.ideaLink(idea),
          href: `https://x.com/intent/tweet?${new URLSearchParams({
            text: expected.ideaPost(idea),
            url: "https://okin.club",
          }).toString()}`,
        })),
      );
      await expect(principles.getByRole("listitem")).toHaveCount(
        PRINCIPLE_COUNT,
      );
    });

    test(
      "spec 004, AC-16, AC-17: the arrow keys switch between the two paces, nothing below moves, and a link opens the LIT demo",
      EVERY_BROWSER,
      async ({ page }) => {
        const { title, relaxed, challenge, demoLink } = expected.ownPace;
        const section = page.getByRole("region", { name: title });
        const link = section.getByRole("link", { name: demoLink });
        // From the top of the section: the page itself scrolls when a radio button gets the focus.
        const readLinkTop = async () =>
          Number((await link.boundingBox())?.y) -
          Number((await section.boundingBox())?.y);
        const linkTop = await readLinkTop();
        const relaxedRadio = section.getByRole("radio", { name: relaxed.name });
        const challengeRadio = section.getByRole("radio", {
          name: challenge.name,
        });
        await expect(section.getByRole("radio")).toHaveCount(2);
        await expect(relaxedRadio).toBeChecked();
        await expectOnlyCardOf(page, expected.ownPace, "relaxed");

        await relaxedRadio.focus();
        await page.keyboard.press("ArrowRight");
        await expect(challengeRadio).toBeChecked();
        await expectOnlyCardOf(page, expected.ownPace, "challenge");
        expect(await readLinkTop()).toBeCloseTo(linkTop, 1);
        // The effects control is another group: its choice stays.
        await expect(
          page.getByRole("button", { name: expected.effectsButton }),
        ).toBeVisible();

        await page.keyboard.press("ArrowLeft");
        await expect(relaxedRadio).toBeChecked();
        await expectOnlyCardOf(page, expected.ownPace, "relaxed");

        await link.click();
        await expect(page.getByRole("dialog", { name: "LIT" })).toBeVisible();
      },
    );

    test("spec 003, AC-10: the landing shows only what is being done, with a link to the roadmap; the news has the date in the page's language", async ({
      page,
    }) => {
      const roadmap = page.getByRole("region", { name: "Roadmap" });
      await expect(roadmap.getByRole("heading", { level: 3 })).toHaveText(
        expected.roadmapGroups.slice(0, 1),
      );
      await expect(roadmap.getByRole("listitem")).toHaveCount(2);
      await expect(
        roadmap.getByRole("link", { name: expected.seeRoadmap }),
      ).toHaveAttribute("href", expected.roadmapPath);

      const news = page
        .getByRole("article")
        .filter({ hasText: expected.news.title });
      await expect(news.getByRole("time")).toHaveText(expected.news.date);
      await expect(news.getByRole("time")).toHaveAttribute(
        "datetime",
        "2026-12-21",
      );
    });

    test("spec 009, AC-2: no section after the apps is made of cards", async ({
      page,
    }) => {
      for (const title of expected.headings.slice(1 + APPS.length)) {
        const section = page.getByRole("region", { name: title, exact: true });
        await expect(section).toBeVisible();
        const boxes = await section
          .locator(":is(ul, li, article, div):has(h2, h3, p)")
          .evaluateAll((parts) =>
            parts
              .map((part) => getComputedStyle(part).backgroundColor)
              .filter((color) => color !== "rgba(0, 0, 0, 0)"),
          );
        expect(boxes, title).toEqual([]);
      }
    });

    test("spec 009, AC-3: the picture of the bad day answers to the pace, and only the texts are read out", async ({
      page,
    }) => {
      const { title, relaxed, challenge } = expected.ownPace;
      const section = page.getByRole("region", { name: title });
      await expect(section.locator(".bad-day")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
      await expect.poll(() => readBadDay(page)).toEqual(SHELTERED);

      await section.getByText(challenge.name, { exact: true }).first().click();
      await expect.poll(() => readBadDay(page)).toEqual(HIT);

      await section.getByText(relaxed.name, { exact: true }).first().click();
      await expect.poll(() => readBadDay(page)).toEqual(SHELTERED);
    });

    test("spec 009, AC-5: follow along on X and on Discord, with no button that does nothing and no field to type in", async ({
      page,
    }) => {
      const buttons = page.getByRole("button");

      await expect(buttons).toHaveText(
        [expected.callOkis, expected.effectsButton],
        { useInnerText: true },
      );
      const followAlong = page.getByRole("region", {
        name: expected.headings.at(-1) ?? "missing",
      });
      const [onX = "", onDiscord = ""] = expected.followLinks;
      expect(await readLinks(followAlong)).toEqual([
        { name: onX, href: "https://x.com/okinclub" },
        { name: onDiscord, href: "https://discord.gg/f4N4YagkNQ" },
      ]);
      await expect(page.getByRole("textbox")).toHaveCount(0);
      await expect(
        page.locator(
          'textarea, select, [contenteditable], input:not([type="radio"])',
        ),
      ).toHaveCount(0);
    });

    test("AC-6: the footer has the six social links, the author, the code and nothing to buy", async ({
      page,
    }) => {
      const footer = page.getByRole("contentinfo");

      expect(
        await readLinks(
          footer.getByRole("navigation", { name: expected.socialLinksLabel }),
        ),
      ).toEqual(SOCIAL_LINKS);
      const [author, ...others] = await readLinks(footer);
      expect(author).toEqual({
        name: "@eaeniko",
        href: "https://x.com/eaeniko",
      });
      expect(others.slice(SOCIAL_LINKS.length)).toEqual([
        {
          name: expected.openCode,
          href: "https://github.com/eaeniko/okin-club",
        },
      ]);
      expect(await page.content()).not.toMatch(/ko-fi|R\$|US\$|€/i);
    });
  });
}

for (const { roadmapPath, roadmapGroups, address, languageLink } of PAGES) {
  test(`spec 003, AC-7, AC-8: ${roadmapPath} has every group, each app with its demo, and the same page in the other language`, async ({
    page,
  }) => {
    await page.goto(roadmapPath);

    await expect(page.getByRole("heading", { level: 2 })).toHaveText(
      roadmapGroups,
    );
    const items = page.getByRole("main").getByRole("listitem");
    await expect(items).toHaveCount(7);
    const home = address === "/" ? "/" : "/pt";
    expect(
      (await readLinks(page.getByRole("main"))).map(({ href }) => href),
    ).toEqual(
      ["skills", "forum", "lit", "tracker", "creators"].map(
        (app) => `${home}#try-${app}`,
      ),
    );
    await expect(
      page.getByRole("link", { name: "Roadmap", exact: true }),
    ).toHaveAttribute("aria-current", "page");

    await page
      .getByRole("link", { name: languageLink.name, exact: true })
      .click();
    await expect(page).toHaveURL(address === "/" ? "/pt/roadmap" : "/roadmap");
  });

  test(`spec 003, AC-8: a link of ${roadmapPath} opens the demo of that app`, async ({
    page,
  }) => {
    await page.goto(roadmapPath);
    await page.getByRole("main").getByRole("link").first().click();
    await expect(page.getByRole("dialog", { name: "Skills" })).toBeVisible();
  });
}

test("spec 003, AC-13: the pictures far below wait, and all of them load on the way down", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto("/", { waitUntil: "networkidle" });
  const pictures = page.locator("main img");
  const countLoaded = () =>
    pictures.evaluateAll(
      (all) =>
        all.filter(
          (picture) =>
            picture instanceof HTMLImageElement && picture.naturalWidth > 0,
        ).length,
    );
  const total = await pictures.count();
  expect(total).toBeGreaterThan(0);
  expect(await countLoaded()).toBeLessThan(total);

  for (let index = 0; index < total; index += 1)
    await pictures.nth(index).scrollIntoViewIfNeeded();
  await expect.poll(countLoaded).toBe(total);
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  for (const { address, ownPace } of PAGES)
    test(
      `spec 004, AC-16; spec 009, AC-3: ${address} switches the pace and its picture without JavaScript`,
      EVERY_BROWSER,
      async ({ page }) => {
        await page.goto(address);
        await expectOnlyCardOf(page, ownPace, "relaxed");

        await page
          .getByRole("group")
          .getByText(ownPace.challenge.name, { exact: true })
          .click();

        await expectOnlyCardOf(page, ownPace, "challenge");
        await expect.poll(() => readBadDay(page)).toEqual(HIT);
      },
    );

  for (const { address, headings, openDemo, demosNeedScript } of PAGES) {
    test(`AC-19: ${address} keeps its texts and showcases, and says what needs JavaScript`, async ({
      page,
    }) => {
      await page.goto(address);

      await expect(page.locator("h1, h2")).toHaveText(headings);
      for (const app of APPS)
        await expect(
          page.getByRole("link", { name: openDemo(app) }),
        ).toBeVisible();
      const notice = page.locator("noscript p");
      await expect(notice).toHaveText(demosNeedScript);
      await expect(notice).toBeVisible();
    });
  }
});

test("AC-19: with JavaScript on, the line about it does not show", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("noscript")).toBeHidden();
});
