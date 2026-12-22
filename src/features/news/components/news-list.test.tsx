import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NewsList } from "./news-list";

const ENTRY = { date: "2027-01-01", title: "A new year" };

describe("NewsList", () => {
  it("AC-4: shows nothing when there is no entry", () => {
    const { container } = render(
      <NewsList title="News" locale="en" items={[]} />,
    );

    expect(container.childElementCount).toBe(0);
  });

  it.each([
    { locale: "en" as const, date: "January 1, 2027" },
    { locale: "pt" as const, date: "1 de janeiro de 2027" },
  ])("AC-4: writes the day of the file in $locale", ({ locale, date }) => {
    render(<NewsList title="News" locale={locale} items={[ENTRY]} />);

    expect(screen.getByRole("time").textContent).toBe(date);
  });
});
