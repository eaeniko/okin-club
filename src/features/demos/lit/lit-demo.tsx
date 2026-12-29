"use client";

import { useState } from "react";
import { CreateMenu } from "../create-menu";
import type { DemoRootProps } from "../demo-registry";
import { DemoTabs } from "../demo-tabs";
import { AchievementsTab } from "./achievements-tab";
import { LitBrand, LitHeader } from "./lit-header";
import { ACHIEVEMENTS_ICON, TASK_ICON, TODAY_ICON } from "./lit-icons";
import { START_PACE } from "./lit-mode";
import type { LitState } from "./lit-progress";
import { createTasks } from "./lit-state";
import { LIT_TABS, LIT_TEXTS, type LitTab } from "./lit-texts";
import { ProfilePanel } from "./profile-panel";
import { ScreenTitle } from "./screen-title";
import { EMPTY_DRAFT } from "./task-form";
import { TaskPanel } from "./task-panel";
import { TodayScreen } from "./today-screen";
import { TODAY_TEXTS } from "./today-texts";
import { useLitAct } from "./use-lit-act";

const TAB_ICONS = { today: TODAY_ICON, achievements: ACHIEVEMENTS_ICON };

type OpenPanel = "profile" | "task";

export default function LitDemo({ locale, effectsTexts }: DemoRootProps) {
  const texts = LIT_TEXTS[locale];
  const { create, close, newTask } = TODAY_TEXTS[locale];
  const [tab, setTab] = useState<LitTab>("today");
  const [panel, setPanel] = useState<OpenPanel | null>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [query, setQuery] = useState("");
  const [state, setState] = useState<LitState>(() => ({
    tasks: createTasks(texts.tasks, texts.subtasks),
    pace: START_PACE,
  }));
  const options = { locale, state, onState: setState };
  const act = useLitAct(options);

  function closePanel() {
    setPanel(null);
  }

  // The same on every screen.
  const createMenu = (
    <CreateMenu
      label={create}
      closeText={close}
      items={[{ id: "task", name: newTask, icon: TASK_ICON }]}
      onChoose={() => {
        setPanel("task");
      }}
    />
  );

  return (
    <div className="flex flex-col">
      <LitHeader
        locale={locale}
        state={state}
        onProfile={() => {
          setPanel("profile");
        }}
      />
      <DemoTabs
        look="app"
        label={texts.tabsLabel}
        tabs={LIT_TABS}
        names={texts.tabs}
        icons={TAB_ICONS}
        head={<LitBrand />}
        chosen={tab}
        onChoose={setTab}
      >
        <div className="mx-auto w-full max-w-184 pt-1">
          {tab === "today" ? (
            <TodayScreen
              locale={locale}
              state={state}
              onAct={act}
              query={query}
              onQuery={setQuery}
              create={createMenu}
            />
          ) : (
            <div className="flex flex-col gap-4">
              <ScreenTitle title={texts.tabs[tab]} create={createMenu} />
              <div className="enter">
                <AchievementsTab locale={locale} state={state} />
              </div>
            </div>
          )}
        </div>
      </DemoTabs>
      {panel === "profile" && (
        <ProfilePanel
          {...options}
          effectsTexts={effectsTexts}
          onClose={closePanel}
        />
      )}
      {panel === "task" && (
        <TaskPanel
          {...options}
          draft={draft}
          onDraft={setDraft}
          onClose={closePanel}
        />
      )}
    </div>
  );
}
