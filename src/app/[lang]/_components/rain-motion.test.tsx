import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { startRain } from "./rain-motion";

// jsdom has neither, and here nothing changes its size or its place.
class StillObserver {
  observe = vi.fn();
  disconnect = vi.fn();
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", StillObserver);
  vi.stubGlobal("ResizeObserver", StillObserver);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

it("spec 011, AC-16: a rain that was stopped does not start any more", () => {
  const [open, closed] = [
    document.createElement("div"),
    document.createElement("div"),
  ];
  startRain(open).pour();
  expect(open.dataset.raining).toBeDefined();

  const { pour, stop } = startRain(closed);
  stop();
  pour();

  expect(closed.dataset.raining).toBeUndefined();
});
