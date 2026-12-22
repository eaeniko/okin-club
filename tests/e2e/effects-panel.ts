import { expect, type Page } from "@playwright/test";

// The floating button of the page, closed until somebody opens it.
export function effectsButton(page: Page) {
  return page.getByRole("button", { name: /^(?:Effects|Efeitos): / });
}

// The control of the page itself, not the one inside an open demo.
export async function openEffects(page: Page) {
  const panel = page.locator("#effects-panel");
  if (!(await panel.isVisible())) await effectsButton(page).click();
  return panel;
}

export async function chooseMode(page: Page, mode: string) {
  const panel = await openEffects(page);
  await panel.getByText(mode, { exact: true }).click();
}

// Every mode is in the button, and only the one that is on shows.
export async function expectModeOnButton(page: Page, text: string) {
  await expect(effectsButton(page)).toHaveText(text, { useInnerText: true });
}
