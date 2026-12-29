import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressCard } from "./progress-card";
import { START_PACE } from "./lit-mode";
import { LitShowcase } from "./lit-showcase";
import { createTasks } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";

describe.each([
  { locale: "en", progress: "Your progress" },
  { locale: "pt", progress: "Seu progresso" },
] as const)("LitShowcase in $locale", ({ locale, progress }) => {
  const readHeader = () => screen.getByRole("region", { name: progress });

  it("spec 004, AC-15: draws the header of the state the demo opens with", () => {
    const demo = render(
      <ProgressCard
        locale={locale}
        state={{
          tasks: createTasks(
            LIT_TEXTS[locale].tasks,
            LIT_TEXTS[locale].subtasks,
          ),
          pace: START_PACE,
        }}
      />,
    );
    const expected = readHeader().outerHTML;
    demo.unmount();

    render(<LitShowcase locale={locale} />);

    expect(readHeader().outerHTML).toBe(expected);
  });
});
