import type { ComponentProps, ComponentType } from "react";
import type { EffectsButton } from "@/components/ui/effects-button";
import type { ReactionLayer } from "@/components/ui/reaction-layer";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";
import type { DemoLanding } from "./demo-landing";

export type DemoProps = Readonly<{ locale: Locale }>;
export type EffectsTexts = ComponentProps<typeof EffectsButton>["texts"];
// What the stage gives to a demo. Its parts, and a demo that does not show the effects, need only DemoProps.
export type DemoRootProps = DemoProps &
  Readonly<{ effectsTexts: EffectsTexts }>;
type DemoComponent = ComponentType<DemoRootProps>;
// The effects come in the same download as the demo: the bundler puts a copy of their engine in each separate one.
export type DemoModule = Readonly<{
  default: DemoComponent;
  ReactionLayer: typeof ReactionLayer;
  DemoLanding: typeof DemoLanding;
}>;

// These have the strip of the site and a frame of their own (demo-strip.tsx, demo-frame.css); the others, the bar.
export const APPS_WITH_FRAME: readonly AppId[] = ["lit"];

// Plain imports instead of a lazy component: a download that fails can be shown and tried again.
export const DEMO_LOADERS: Record<AppId, () => Promise<DemoModule>> = {
  skills: () => import("./skills/skills-demo"),
  lit: () => import("./lit/lit-demo"),
  tracker: () => import("./tracker/tracker-demo"),
  forum: () => import("./forum/forum-demo"),
  creators: () => import("./creators/creators-demo"),
};
