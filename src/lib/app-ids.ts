// The five apps, in the order the page shows them.
export const APP_IDS = [
  "skills",
  "lit",
  "tracker",
  "forum",
  "creators",
] as const;
export type AppId = (typeof APP_IDS)[number];
