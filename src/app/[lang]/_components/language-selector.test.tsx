import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SiteLanguage, SitePage } from "@/lib/locales";
import { LanguageSelector } from "./language-selector";

const ONLY_HOME = "เฉพาะหน้าแรก";
const hidePopover = vi.fn();

// jsdom hides a closed popover and cannot open it: the tests read the hidden list, and see only the call that closes it.
beforeEach(() => {
  hidePopover.mockReset();
  Object.assign(HTMLElement.prototype, { hidePopover });
});

function renderSelector(
  current: SiteLanguage,
  page: SitePage,
  label = "Language",
) {
  render(
    <>
      <LanguageSelector current={current} page={page} label={label} />
      <button type="button">Outside</button>
    </>,
  );
}

const getSelectorButton = () => screen.getByRole("button", { name: /English/ });

const readLinks = (attributes: string[]) =>
  screen
    .getAllByRole("link", { hidden: true })
    .map((link) => attributes.map((name) => link.getAttribute(name)));

describe("LanguageSelector", () => {
  it("AC-3, AC-4: lists the three languages, each one with its own tag", () => {
    renderSelector("en", "home");

    expect(readLinks(["href", "lang", "hreflang"])).toEqual([
      ["/", "en", "en"],
      ["/pt", "pt-BR", "pt-BR"],
      ["/th", "th", "th"],
    ]);
  });

  it("AC-3: each language has the flag of its own", () => {
    renderSelector("en", "home");
    const flags = screen
      .getAllByRole("link", { hidden: true })
      .map((link) => link.querySelector("svg")?.innerHTML);

    expect(new Set(flags).size).toBe(3);
    // Green is only in the one of Brazil, and only the one of Thailand has nothing but three stripes.
    expect(flags[1]).toContain("#0b9444");
    expect(flags[2]?.match(/<rect /g)).toHaveLength(3);
  });

  it("AC-4: from a roadmap, leads to the roadmaps and to the Thai landing", () => {
    renderSelector("pt", "roadmap");

    expect(readLinks(["href"])).toEqual([
      ["/roadmap"],
      ["/pt/roadmap"],
      ["/th"],
    ]);
  });

  it("AC-4: on a roadmap, says in Thai that Thai has only the home page", () => {
    renderSelector("en", "roadmap");
    const note = screen.getByText(ONLY_HOME);

    expect(note.closest("[lang]")?.getAttribute("lang")).toBe("th");
    expect(note.closest("a")?.getAttribute("href")).toBe("/th");
  });

  it("AC-4: on a landing, has no such line", () => {
    renderSelector("en", "home");

    expect(screen.queryByText(ONLY_HOME)).toBeNull();
  });

  it.each<[SiteLanguage, (string | null)[]]>([
    ["en", ["page", null, null]],
    ["pt", [null, "page", null]],
    ["th", [null, null, "page"]],
  ])("AC-5: on %s, marks only that language", (current, marks) => {
    renderSelector(current, "home");

    expect(readLinks(["aria-current"]).flat()).toEqual(marks);
  });

  it.each<[SiteLanguage, string, string]>([
    ["en", "Language", "Language: English"],
    ["pt", "Idioma", "Idioma: Português"],
    ["th", "ภาษา", "ภาษา: ไทย"],
  ])("AC-6: on %s, the button says what it is", (current, label, name) => {
    renderSelector(current, "home", label);

    expect(screen.getByRole("button", { name })).toBeDefined();
    expect(screen.getByRole("navigation", { name: label })).toBeDefined();
  });

  it("AC-7: the button opens the list with no script of ours", () => {
    renderSelector("en", "home");
    const list = screen.getByRole("list", { hidden: true });

    expect(list.id).not.toBe("");
    expect(getSelectorButton().getAttribute("popovertarget")).toBe(list.id);
    expect(list.getAttribute("popover")).toBe("auto");
  });

  it("AC-8: closes when the focus goes outside", () => {
    renderSelector("en", "home");
    fireEvent.blur(getSelectorButton(), {
      relatedTarget: screen.getByRole("button", { name: "Outside" }),
    });

    expect(hidePopover).toHaveBeenCalledOnce();
  });

  it("AC-8: stays open when the focus goes to a link of the list", () => {
    renderSelector("en", "home");
    fireEvent.blur(getSelectorButton(), {
      relatedTarget: screen.getByText("Português").closest("a"),
    });

    expect(hidePopover).not.toHaveBeenCalled();
  });

  it("a browser without popover: the focus leaves the links with no error", () => {
    Reflect.deleteProperty(HTMLElement.prototype, "hidePopover");
    // React gives the error of a handler to the window, and the event itself never fails.
    const noteError = vi.fn((event: Event) => {
      event.preventDefault();
    });
    window.addEventListener("error", noteError);

    renderSelector("en", "home");
    fireEvent.blur(screen.getByText("Português"), {
      relatedTarget: screen.getByRole("button", { name: "Outside" }),
    });
    window.removeEventListener("error", noteError);

    expect(noteError).not.toHaveBeenCalled();
  });
});
