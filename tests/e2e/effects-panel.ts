import { expect, type Locator, type Page } from "@playwright/test";

// The button of the page, or the one of an open demo: closed until somebody opens it.
export function effectsButton(place: Page | Locator) {
  return place.getByRole("button", { name: /^(?:Effects|Efeitos): / });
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
export async function expectModeOnButton(place: Page | Locator, text: string) {
  await expect(effectsButton(place)).toHaveText(text, { useInnerText: true });
}

// The modes of an open demo: opened, chosen and closed again, so nothing covers the demo.
export async function chooseModeInDemo(dialog: Locator, mode: string) {
  await effectsButton(dialog).click();
  const panel = dialog.locator("[popover]");
  await panel.getByText(mode, { exact: true }).click();
  await panel.press("Escape");
  await expect(panel).toBeHidden();
}
