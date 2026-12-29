import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import { HeroTab } from "./hero-tab";
import LitDemo from "./lit-demo";
import { START_PACE } from "./lit-mode";
import { LitShowcase } from "./lit-showcase";
import { createTasks, toggleTask } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

const { react } = vi.hoisted(() => ({
  react: vi.fn<(target: Element, reaction: Reaction) => void>(),
}));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

// What the demo must never speak of (AC-14). "May" is left out: it is also a verb.
const FORBIDDEN_WORDS = new Set(
  [
    "price prices shop store bought coin coins",
    "preço preços loja lojas comprado comprada comprados compradas moeda moedas",
    "january february march april june july august september october november december",
    "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro",
    "rank ranking league leaderboard ranque liga placar",
  ].flatMap((line) => line.split(" ")),
);
const FORBIDDEN_MARKS = {
  "a price": /[$€£]/,
  "a year": /\b20\d\d\b/,
  "a day of a month": /\b\d{1,2}\/\d{1,2}\b/,
  "another person": /@\w/,
};

function findForbidden(text: string) {
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const marks = Object.entries(FORBIDDEN_MARKS)
    .filter(([, pattern]) => pattern.test(text))
    .map(([what]) => what);
  return [...words.filter((word) => FORBIDDEN_WORDS.has(word)), ...marks];
}

const LANGUAGES = [
  {
    locale: "en",
    bad: "What if today goes wrong?",
    press: [
      "Add both",
      "Today didn't work out: use a rest day",
      "Switch now Relaxed",
      "Switch next season Challenge",
    ],
    // The ones that are only there for a moment.
    seen: [
      "Not this one? Pick the right one:",
      "2 left.",
      "Just one left. No rush.",
      "All done!",
      "Today is a rest day.",
      "In Relaxed, a bad day changes nothing",
    ],
    noAi: "with no AI on this page",
    ai: /\bAI\b/g,
  },
  {
    locale: "pt",
    bad: "E se hoje der tudo errado?",
    press: [
      "Adicionar as duas",
      "Hoje não deu: usar folga",
      "Mudar agora Tranquilo",
      "Mudar na próxima temporada Desafio",
    ],
    seen: [
      "Não é esse? Escolha o certo:",
      "Faltam 2.",
      "Só falta uma. Sem pressa.",
      "Tudo feito!",
      "Hoje é folga.",
      "No Tranquilo, um dia ruim não muda nada",
    ],
    noAi: "sem IA nesta página",
    ai: /\bIA\b/g,
  },
] as const;

// One space between two texts: together, the last word of one and the first of the next would be a single word.
function readTexts(container: Element) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const texts: string[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode.nodeValue ?? "");
  return texts.join(" ");
}

// Every screen before and after its actions, and every message told to a screen reader.
function collectWords({ locale, bad, press }: (typeof LANGUAGES)[number]) {
  const { container } = render(<LitDemo locale={locale} />);
  const words = [readTexts(container)];
  const tabs = screen.getAllByRole("tab");
  // Twice: the second time in the other mode.
  for (const tab of [...tabs, ...tabs]) {
    fireEvent.click(tab);
    words.push(readTexts(container));
    for (const name of [bad, ...press]) {
      const button = screen.queryByRole("button", { name });
      if (!button) continue;
      fireEvent.click(button);
      words.push(readTexts(container));
    }
    for (const box of screen.queryAllByRole("checkbox")) fireEvent.click(box);
    const [chip] = screen.queryAllByRole("button", { expanded: false });
    if (!chip) continue;
    fireEvent.click(chip);
    words.push(readTexts(container));
  }
  const messages = react.mock.calls.map(([, { gain, message }]) =>
    [gain, message].join(" "),
  );
  return [...words, ...messages];
}

// What the Oki says with two tasks left, with one and with none.
function collectOkiLines(locale: Locale) {
  const start = createTasks(
    LIT_TEXTS[locale].tasks,
    LIT_TEXTS[locale].subtasks,
  );
  const oneLeft = toggleTask(start, "train");
  return [start, oneLeft, toggleTask(oneLeft, "bills")].map((tasks) => {
    const { container } = render(
      <HeroTab
        locale={locale}
        state={{ tasks, pace: START_PACE }}
        onAct={() => undefined}
      />,
    );
    return readTexts(container);
  });
}

describe.each(LANGUAGES)("the words of LIT in $locale", (language) => {
  it("spec 004, AC-14: no price, shop, date, ranking or other person, and AI only where it says there is none", () => {
    react.mockClear();
    const { container } = render(<LitShowcase locale={language.locale} />);
    const words = [
      readTexts(container),
      ...collectWords(language),
      ...collectOkiLines(language.locale),
    ];
    // All five were pressed: the words after them were read too.
    expect(react.mock.calls.length).toBeGreaterThan(language.press.length);

    for (const text of words) {
      expect(findForbidden(text)).toEqual([]);
      expect(text.replaceAll(language.noAi, "")).not.toMatch(language.ai);
    }
    const all = words.join(" ");
    for (const text of [language.noAi, ...language.seen])
      expect(all).toContain(text);
  });
});

it("the search for forbidden words finds them", () => {
  expect(
    findForbidden("Na loja, em março: R$ 5 até 12/03/2027, com @ana"),
  ).toEqual(["loja", "março", ...Object.keys(FORBIDDEN_MARKS)]);
});
