import { fireEvent, render, screen, within } from "@testing-library/react";
import { Fragment } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locales";
import { BellPanel } from "./bell-panel";
import LitDemo from "./lit-demo";
import { addTask, createTasks } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { NO_DETAILS } from "./task-details";

vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => () => undefined,
  ReactionLayer: Fragment,
}));

const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};
const PAGES = [
  {
    locale: "en",
    title: "Reminders",
    one: "Reminders, 1 for today",
    zero: "Reminders, none for today",
    none: "No reminders for today",
    notice: "The demo sends no notifications: reminders show only here.",
    bill: "Pay the electricity bill",
  },
  {
    locale: "pt",
    title: "Lembretes",
    one: "Lembretes, 1 para hoje",
    zero: "Lembretes, nenhum para hoje",
    none: "Nenhum lembrete para hoje",
    notice: "A demonstração não envia avisos: os lembretes só aparecem aqui.",
    bill: "Pagar a conta de luz",
  },
] as const;

const openLit = (locale: Locale) =>
  render(<LitDemo locale={locale} effectsTexts={EFFECTS_TEXTS} />);
const bell = (name: string) => screen.getByRole("button", { name });
const findDot = (name: string) => bell(name).querySelector("[data-dot]");

beforeEach(() => {
  // jsdom draws nothing, and has no modal dialogs.
  Element.prototype.scrollIntoView = () => undefined;
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

describe.each(PAGES)(
  "spec 015, AC-21: the bell in $locale",
  ({ locale, title, one, zero, none, notice, bill }) => {
    it("says how many there are, with a dot, and its panel has the task and the time", () => {
      openLit(locale);
      expect(findDot(one)).not.toBeNull();

      fireEvent.click(bell(one));

      const panel = within(screen.getByRole("dialog", { name: title }));
      const items = panel.getAllByRole("listitem");
      expect(items.map(({ textContent }) => textContent)).toEqual([
        `19:00${bill}`,
      ]);
      expect(panel.getByText(notice)).toBeDefined();
      expect(panel.queryByText(none)).toBeNull();
    });

    it("with its task done says there is none, with no dot, and the notice stays", () => {
      openLit(locale);

      fireEvent.click(screen.getByRole("checkbox", { name: bill }));

      expect(findDot(zero)).toBeNull();
      fireEvent.click(bell(zero));
      const panel = within(screen.getByRole("dialog", { name: title }));
      expect(panel.getByText(none)).toBeDefined();
      expect(panel.queryByRole("list")).toBeNull();
      expect(panel.getByText(notice)).toBeDefined();
    });
  },
);

describe("spec 015, AC-21: the panel of the bell", () => {
  it("has the reminders by time, and none of tomorrow", () => {
    const start = createTasks(LIT_TEXTS.en.tasks, LIT_TEXTS.en.subtasks);
    const early = addTask(start, {
      ...NO_DETAILS,
      text: "Drink water",
      attribute: null,
      reminder: "08:00",
    });
    const tasks = addTask(early, {
      ...NO_DETAILS,
      text: "Call home",
      attribute: null,
      reminder: "12:00",
      when: "tomorrow",
    });
    render(<BellPanel locale="en" tasks={tasks} onClose={() => undefined} />);

    expect(
      screen.getAllByRole("listitem").map(({ textContent }) => textContent),
    ).toEqual(["08:00Drink water", "19:00Pay the electricity bill"]);
  });

  it("is the same at any hour, and asks for no permission to notify", () => {
    const requestPermission = vi.fn();
    vi.stubGlobal("Notification", { requestPermission });
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      for (const hour of ["06:00", "23:00"]) {
        vi.setSystemTime(new Date(`2026-12-29T${hour}:00`));
        const { unmount } = openLit("en");
        fireEvent.click(bell(PAGES[0].one));
        const panel = within(screen.getByRole("dialog"));
        expect(panel.getByRole("listitem").textContent).toContain("19:00");
        unmount();
      }
      expect(requestPermission).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });

  it("closing it gives the focus back to the bell", () => {
    openLit("en");
    bell(PAGES[0].one).focus();
    fireEvent.click(bell(PAGES[0].one));

    fireEvent(screen.getByRole("dialog"), new Event("close"));

    expect(document.activeElement).toBe(bell(PAGES[0].one));
  });
});
