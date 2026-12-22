import type { ComponentType } from "react";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";

export type DemoProps = Readonly<{ locale: Locale }>;
export type DemoComponent = ComponentType<DemoProps>;

// Plain imports instead of a lazy component: a download that fails can be shown and tried again.
export const DEMO_LOADERS: Record<
  AppId,
  () => Promise<{ default: DemoComponent }>
> = {
  skills: () => import("./skills/skills-demo"),
  lit: () => import("./lit/lit-demo"),
  tracker: () => import("./tracker/tracker-demo"),
  forum: () => import("./forum/forum-demo"),
  creators: () => import("./creators/creators-demo"),
};
