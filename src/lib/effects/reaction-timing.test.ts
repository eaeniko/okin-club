import { expect, it } from "vitest";
import { snapOut } from "./reaction-timing";

it("spec 011, AC-5: long past its end, what snapped out has no size, never a negative one", () => {
  expect(snapOut(2.6)).toBe(0);
});
