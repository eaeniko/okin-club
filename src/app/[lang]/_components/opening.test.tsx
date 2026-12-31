import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Product } from "@/features/products/server/products";
import { APP_IDS } from "@/lib/app-ids";
import englishTexts from "../dictionaries/en.json";
import { Opening } from "./opening";

const NOTE = "A note.";
const PRODUCTS: Product[] = APP_IDS.map((id) => ({
  id,
  name: id,
  state: "planned",
  sentence: "A sentence.",
  audience: "everyone",
}));

// What comes right after the "Try" link of each app, in the HTML of the build: the turns of the apps need a browser.
function readAfterTry(demoNote?: string) {
  const page = document.createElement("div");
  page.innerHTML = renderToStaticMarkup(
    <Opening products={PRODUCTS} texts={englishTexts} demoNote={demoNote} />,
  );
  return APP_IDS.map((app) => {
    const next = page.querySelector(
      `a[href="#try-${app}"]`,
    )?.nextElementSibling;
    return next?.getAttribute("href") ?? next?.textContent;
  });
}

describe("Opening", () => {
  it("spec 016, AC-3: says right after each Try what the demo is in", () => {
    expect(readAfterTry(NOTE)).toEqual(APP_IDS.map(() => NOTE));
  });

  it("spec 016, AC-3: goes straight to Learn more when no note is asked for", () => {
    expect(readAfterTry()).toEqual(APP_IDS.map((app) => `#${app}`));
  });
});
