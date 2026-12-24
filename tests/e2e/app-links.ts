import type { Page } from "@playwright/test";

// The section of an app. The opening has a link to the demo with the same name while it is the turn of that app.
export function appSection(page: Page, app: string) {
  return page.getByRole("region", { name: app, exact: true });
}

export function demoLink(page: Page, app: string, name = `Try ${app}`) {
  return appSection(page, app).getByRole("link", { name, exact: true });
}
