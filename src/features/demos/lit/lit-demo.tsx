"use client";

import { useRef, useState, type ReactNode } from "react";
import { CreateMenu } from "../create-menu";
import type { DemoRootProps } from "../demo-registry";
import { DemoTabs } from "../demo-tabs";
import { AchievementsTab } from "./achievements-tab";
import { LitBrand, LitHeader } from "./lit-header";
import { ACHIEVEMENTS_ICON, CHECK_ICON, TODAY_ICON } from "./lit-icons";
import { START_PACE } from "./lit-mode";
import type { LitState } from "./lit-progress";
import { findTasks } from "./lit-search";
import { createTasks, type LitTask } from "./lit-state";
import type { LitStateProps } from "./lit-tab-props";
import { LIT_TABS, LIT_TEXTS, type LitTab } from "./lit-texts";
import { ProfilePanel } from "./profile-panel";
import { ScreenTitle } from "./screen-title";
import { TaskPanel } from "./task-panel";
import { TodayScreen } from "./today-screen";
import { TODAY_TEXTS } from "./today-texts";
import { useLitAct } from "./use-lit-act";
import { useOpenPanel } from "./use-open-panel";
import { useRowReaction } from "./use-row-reaction";
import { useTaskWriting } from "./use-task-writing";

const TAB_ICONS = { today: TODAY_ICON, achievements: ACHIEVEMENTS_ICON };

type OpenPanel = "profile" | "task";

type OtherScreenProps = Readonly<{
  title: string;
  create: ReactNode;
  children: ReactNode;
}>;

function OtherScreen({ title, create, children }: OtherScreenProps) {
  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle title={title} create={create} />
      <div className="enter">{children}</div>
    </div>
  );
}

type LitFrameProps = LitStateProps &
  Readonly<{
    tab: LitTab;
    onTab: (tab: LitTab) => void;
    onProfile: () => void;
    children: ReactNode;
  }>;

// The header and the navigation, the same around every screen.
function LitFrame({
  locale,
  state,
  tab,
  onTab,
  onProfile,
  children,
}: LitFrameProps) {
  const { tabsLabel, tabs } = LIT_TEXTS[locale];
  return (
    <>
      <LitHeader locale={locale} state={state} onProfile={onProfile} />
      <DemoTabs
        look="app"
        label={tabsLabel}
        tabs={LIT_TABS}
        names={tabs}
        icons={TAB_ICONS}
        head={<LitBrand />}
        chosen={tab}
        onChoose={onTab}
      >
        <div className="mx-auto w-full max-w-184 pt-1">{children}</div>
      </DemoTabs>
    </>
  );
}

export default function LitDemo({ locale, effectsTexts }: DemoRootProps) {
  const texts = LIT_TEXTS[locale];
  const { create, close, newTask } = TODAY_TEXTS[locale];
  const [tab, setTab] = useState<LitTab>("today");
  const [query, setQuery] = useState("");
  const [state, setState] = useState<LitState>(() => ({
    tasks: createTasks(texts.tasks, texts.subtasks),
    pace: START_PACE,
  }));
  const placeRef = useRef<HTMLDivElement>(null);
  const options = { locale, state, onState: setState };
  const act = useLitAct(options);
  const writing = useTaskWriting(locale, state);
  const { panel, changePanel, dropRestOfDoubleClick } =
    useOpenPanel<OpenPanel>();
  const answerOnRow = useRowReaction(placeRef);

  function closePanel() {
    changePanel(null);
  }

  function openTask(task?: LitTask) {
    writing.start(task);
    changePanel("task");
  }

  function saveTask() {
    const saved = writing.save();
    if (!saved) return;
    setState(saved.state);
    closePanel();
    // The row that answers has to be on the screen.
    setTab("today");
    if (writing.isNew || findTasks([saved.task], query).length === 0)
      setQuery("");
    answerOnRow(saved.task.id, saved.reaction);
  }

  // The same on every screen.
  const createMenu = (
    <CreateMenu
      label={create}
      closeText={close}
      items={[{ id: "task", name: newTask, icon: CHECK_ICON }]}
      onChoose={() => {
        openTask();
      }}
    />
  );

  return (
    <div
      ref={placeRef}
      onMouseDownCapture={dropRestOfDoubleClick}
      onClickCapture={dropRestOfDoubleClick}
      className="flex flex-col"
    >
      <LitFrame
        locale={locale}
        state={state}
        tab={tab}
        onTab={setTab}
        onProfile={() => {
          changePanel("profile");
        }}
      >
        {tab === "today" ? (
          <TodayScreen
            locale={locale}
            state={state}
            onAct={act}
            query={query}
            onQuery={setQuery}
            onEdit={openTask}
            create={createMenu}
          />
        ) : (
          <OtherScreen title={texts.tabs[tab]} create={createMenu}>
            <AchievementsTab locale={locale} state={state} />
          </OtherScreen>
        )}
      </LitFrame>
      {panel === "profile" && (
        <ProfilePanel
          {...options}
          effectsTexts={effectsTexts}
          onClose={closePanel}
        />
      )}
      {panel === "task" && (
        <TaskPanel
          locale={locale}
          entry={writing.entry}
          onEntry={writing.write}
          onSave={saveTask}
          onClose={closePanel}
          isNew={writing.isNew}
        />
      )}
    </div>
  );
}
