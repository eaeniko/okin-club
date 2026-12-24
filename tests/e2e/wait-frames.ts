import type { Page } from "@playwright/test";

// Time for the page to draw what changed, and for what moves to take some steps.
export function waitFrames(page: Page, count: number) {
  return page.evaluate(async (frames) => {
    for (let frame = 0; frame < frames; frame += 1)
      await new Promise(requestAnimationFrame);
  }, count);
}
