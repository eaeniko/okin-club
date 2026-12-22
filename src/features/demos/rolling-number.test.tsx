import { readFileSync } from "node:fs";
import { render, type RenderResult } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RollingNumber } from "./rolling-number";

function drawnDigits({ container }: RenderResult) {
  return [...container.querySelectorAll("[data-digit]")];
}

function digitValues(view: RenderResult) {
  return drawnDigits(view).map((digit) => digit.getAttribute("data-digit"));
}

describe("RollingNumber", () => {
  it("AC-19: a screen reader gets the whole number once, never the digits", () => {
    const view = render(<RollingNumber value={120} />);

    expect(view.container.textContent).toBe("120");
    expect(view.getByText("120").closest("[aria-hidden]")).toBeNull();
    expect(digitValues(view)).toEqual(["1", "2", "0"]);
    for (const digit of drawnDigits(view))
      expect(digit.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(view.container.querySelector("[aria-live], [role]")).toBeNull();
    expect(view.container.querySelector("[style]")).toBeNull();
  });

  it.each([
    { from: 9, to: 10, digits: ["1", "0"] },
    { from: 99, to: 100, digits: ["1", "0", "0"] },
    { from: 100, to: 99, digits: ["9", "9"] },
  ])(
    "AC-19: from $from to $to the units keep their place and roll",
    ({ from, to, digits }) => {
      const view = render(<RollingNumber value={from} />);
      const units = drawnDigits(view).at(-1);

      view.rerender(<RollingNumber value={to} />);

      expect(view.container.textContent).toBe(String(to));
      expect(digitValues(view)).toEqual(digits);
      expect(drawnDigits(view).at(-1)).toBe(units);
    },
  );

  it.each([-3, 2.5, 1e21, Number.NaN])(
    "AC-19: %d is plain text, with no digit to roll",
    (value) => {
      const view = render(<RollingNumber value={value} />);

      expect(view.container.textContent).toBe(String(value));
      expect(drawnDigits(view)).toEqual([]);
      expect(view.container.querySelector("[aria-hidden]")).toBeNull();
    },
  );
});

describe("--ease-spring", () => {
  it("AC-20: passes the target once, by about 6%, and settles on it", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const curve = /--ease-spring:\s*linear\(([^)]*)\)/.exec(css)?.[1] ?? "";
    const points = curve.split(",").map((point) => Number.parseFloat(point));
    const firstPast = points.findIndex((point) => point > 1);
    const peak = Math.max(...points);

    expect(points[0]).toBe(0);
    expect(points.at(-1)).toBe(1);
    expect(peak).toBeCloseTo(1.06, 2);
    // Once past the target it only comes back to it, never below.
    expect(points.slice(firstPast).every((point) => point >= 1)).toBe(true);
  });
});
