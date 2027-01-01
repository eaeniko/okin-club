import { expect, type Locator, type Page } from "@playwright/test";

// The button of the page, or the one of an open demo: closed until somebody opens it.
export function effectsButton(place: Page | Locator) {
  return place.getByRole("button", { name: /^(?:Effects|Efeitos|เอฟเฟกต์): / });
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

// The panel of LIT with what is about the person, the effects included.
export async function openProfile(dialog: Locator) {
  await dialog
    .getByRole("button", { name: /Open your profile$|Abrir seu perfil$/ })
    .click();
  const profile = dialog.getByRole("dialog", {
    name: /^(?:Your profile|Seu perfil)$/,
  });
  await expect(profile).toBeVisible();
  return profile;
}

// The effects of LIT are a row of its profile. One press chooses, and the profile comes back.
export async function chooseModeInProfile(profile: Locator, mode: string) {
  const dialog = profile.page().getByRole("dialog", { name: "LIT" });
  await profile.getByRole("button", { name: /^(?:Effects|Efeitos)/ }).click();
  await dialog.getByRole("button", { name: mode, exact: true }).click();
  await expect(
    profile.getByRole("button", { name: /^(?:Effects|Efeitos)/ }),
  ).toContainText(mode);
}

// The modes of an open demo: opened, chosen and closed again, so nothing covers the demo.
export async function chooseModeInDemo(dialog: Locator, mode: string) {
  const frame = dialog.locator(".demo-app");
  await expect(frame.or(effectsButton(dialog)).first()).toBeVisible();
  if ((await frame.count()) > 0) {
    const profile = await openProfile(dialog);
    await chooseModeInProfile(profile, mode);
    await profile.press("Escape");
    await expect(profile).toHaveCount(0);
    return;
  }
  await effectsButton(dialog).click();
  const panel = dialog.locator("[popover]");
  await panel.getByText(mode, { exact: true }).click();
  await panel.press("Escape");
  await expect(panel).toBeHidden();
}
