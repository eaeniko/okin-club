import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CoinPurse } from "./coin-purse";
import { countPoints, INITIAL_FORUM } from "./forum-state";

describe("CoinPurse", () => {
  it.each([3, 2, 0])(
    "AC-5b: with %i points, the coins spent are still drawn, and empty",
    (points) => {
      const { container } = render(<CoinPurse points={points} />);
      const count = (state: string) =>
        container.querySelectorAll(`[data-coin=${state}]`).length;

      expect(count("kept")).toBe(points);
      expect(count("spent")).toBe(countPoints(INITIAL_FORUM) - points);
      expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe(
        "true",
      );
    },
  );
});
