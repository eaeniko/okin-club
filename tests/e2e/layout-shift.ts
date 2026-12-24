import type { Page } from "@playwright/test";

// Adds up everything that jumps on the page, from its first picture on. Call it before the page opens.
export function watchLayoutShift(page: Page) {
  return page.addInitScript(() => {
    new PerformanceObserver((list) => {
      const { dataset } = document.documentElement;
      for (const entry of list.getEntries())
        if ("value" in entry)
          dataset.shift = String(
            Number(dataset.shift ?? 0) + Number(entry.value),
          );
    }).observe({ type: "layout-shift", buffered: true });
  });
}

// Null while nothing jumped.
export function readLayoutShift(page: Page) {
  return page.locator("html").getAttribute("data-shift");
}
