"use client";

import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import type { DemoProps } from "../demo-registry";
import { DemoTabs } from "../demo-tabs";
import { AchievementsTab } from "./achievements-tab";
import { ACHIEVEMENTS_TEXTS } from "./achievements-texts";
import { HeroTab } from "./hero-tab";
import { LitHeader } from "./lit-header";
import { START_PACE } from "./lit-mode";
import {
  findNewAchievements,
  type Achievement,
  type LitState,
} from "./lit-progress";
import { createTasks } from "./lit-state";
import type { Act } from "./lit-tab-props";
import { LIT_TABS, LIT_TEXTS, type LitTab } from "./lit-texts";
import { ModeTab } from "./mode-tab";
import { EMPTY_DRAFT } from "./task-form";
import { TodayTab } from "./today-tab";

// In one place for every action: what it earned is the big news, after what it did.
function nameAchievements(
  locale: Locale,
  reaction: Reaction,
  earned: readonly Achievement[],
): Reaction {
  const { names, result } = ACHIEVEMENTS_TEXTS[locale];
  // The last of the list is the biggest: a new level.
  const biggest = earned.at(-1);
  if (biggest === undefined) return reaction;
  const results = earned.map((name) => result(names[name]));
  return {
    kind: "unlock",
    gain: names[biggest],
    message: [reaction.message, ...results].join(" "),
  };
}

export default function LitDemo({ locale }: DemoProps) {
  const texts = LIT_TEXTS[locale];
  const react = useReaction();
  const [tab, setTab] = useState<LitTab>("today");
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [state, setState] = useState<LitState>(() => ({
    tasks: createTasks(texts.tasks, texts.subtasks),
    pace: START_PACE,
  }));

  const act: Act = (target, next, reaction) => {
    setState(next);
    react(
      target,
      nameAchievements(locale, reaction, findNewAchievements(state, next)),
    );
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <LitHeader locale={locale} state={state} />
      <DemoTabs
        label={texts.tabsLabel}
        tabs={LIT_TABS}
        names={texts.tabs}
        chosen={tab}
        onChoose={setTab}
      >
        <div key={tab} className="enter">
          {tab === "today" && (
            <TodayTab
              locale={locale}
              state={state}
              onAct={act}
              draft={draft}
              onDraft={setDraft}
            />
          )}
          {tab === "hero" && (
            <HeroTab locale={locale} state={state} onAct={act} />
          )}
          {tab === "achievements" && (
            <AchievementsTab locale={locale} state={state} />
          )}
          {tab === "mode" && (
            <ModeTab locale={locale} state={state} onAct={act} />
          )}
        </div>
      </DemoTabs>
    </div>
  );
}
