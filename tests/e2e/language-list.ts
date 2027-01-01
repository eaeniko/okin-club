import { expect, type Page } from "@playwright/test";

export const findLanguageList = (page: Page) => page.locator("#language-list");

export function languageButton(page: Page) {
  return page
    .getByRole("banner")
    .getByRole("button", { name: /^(?:Language|Idioma|ภาษา): / });
}

export async function openLanguages(page: Page) {
  const list = findLanguageList(page);
  if (!(await list.isVisible())) await languageButton(page).click();
  await expect(list).toBeVisible();
  return list;
}
