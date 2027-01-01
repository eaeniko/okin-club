import type { ComponentType } from "react";
import { CreatorsShowcase } from "@/features/demos/creators/creators-showcase";
import { ForumShowcase } from "@/features/demos/forum/forum-showcase";
import { LitShowcase } from "@/features/demos/lit/lit-showcase";
import { SkillsShowcase } from "@/features/demos/skills/skills-showcase";
import { TrackerShowcase } from "@/features/demos/tracker/tracker-showcase";
import type { AppId } from "@/lib/app-ids";
import { LANGUAGE_TAGS, type Locale } from "@/lib/locales";
import { WindowObjects } from "./window-objects";

const PICTURES: Record<AppId, ComponentType<Readonly<{ locale: Locale }>>> = {
  skills: SkillsShowcase,
  lit: LitShowcase,
  tracker: TrackerShowcase,
  forum: ForumShowcase,
  creators: CreatorsShowcase,
};

type ShowcaseProps = Readonly<{
  app: AppId;
  appName: string;
  linkText: string;
  locale: Locale;
}>;

// A still picture of the app, drawn in HTML, inside one link: a screen reader hears only the link.
// The margin above it is the room of the things on its edge.
export function Showcase({ app, appName, linkText, locale }: ShowcaseProps) {
  const Picture = PICTURES[app];

  return (
    <a
      href={`#try-${app}`}
      className="group/showcase scroll-window lift relative block min-w-0 flex-1 rounded-3xl border border-border bg-background transition-colors hover:border-product lg:mt-16 min-[90rem]:mt-0"
    >
      <div aria-hidden="true" lang={LANGUAGE_TAGS[locale]}>
        <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="ml-2 text-sm text-muted-foreground">{appName}</span>
        </div>
        <div className="@container p-3 text-sm wrap-anywhere max-[19rem]:p-2 min-[24rem]:p-4">
          <Picture locale={locale} />
        </div>
      </div>
      <span className="flex justify-center px-3 pb-4">
        <span className="rounded-full border border-product px-4 py-2.5 max-[19rem]:px-2 text-center text-sm font-semibold text-product-text transition-colors group-hover/showcase:bg-product-button group-hover/showcase:text-on-product scene:px-5 scene:text-base">
          {linkText}
        </span>
      </span>
      <WindowObjects app={app} />
    </a>
  );
}
