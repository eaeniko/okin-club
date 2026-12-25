"use client";

import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import type { DemoProps } from "../demo-registry";
import { DemoTabs } from "../demo-tabs";
import { HeroTab } from "./hero-tab";
import { LitHeader } from "./lit-header";
import { START_PACE } from "./lit-mode";
import type { LitState } from "./lit-progress";
import { createTasks } from "./lit-state";
import type { Act } from "./lit-tab-props";
import { LIT_TABS, LIT_TEXTS, type LitTab } from "./lit-texts";
import { EMPTY_DRAFT } from "./task-form";
import { TodayTab } from "./today-tab";

export default function LitDemo({ locale }: DemoProps) {
  const texts = LIT_TEXTS[locale];
  const react = useReaction();
  const [tab, setTab] = useState<LitTab>("today");
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [state, setState] = useState<LitState>(() => ({
    tasks: createTasks(texts.tasks),
    pace: START_PACE,
  }));

  const act: Act = (target, next, reaction) => {
    setState(next);
    react(target, reaction);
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
          {tab === "hero" && <HeroTab locale={locale} state={state} />}
        </div>
      </DemoTabs>
    </div>
  );
}
