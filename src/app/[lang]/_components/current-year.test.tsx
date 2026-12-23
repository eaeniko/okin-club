import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CurrentYear } from "./current-year";

describe("CurrentYear", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2031-06-15T12:00:00Z") });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("spec 010, AC-3: shows the year of the visitor's clock, not the one of the build", () => {
    const { container } = render(<CurrentYear builtIn={2026} />);

    expect(container.textContent).toBe("2031");
  });

  it("spec 010, AC-3: without JavaScript, shows the year of the build", () => {
    expect(renderToString(<CurrentYear builtIn={2026} />)).toBe("2026");
  });
});
