"use client";

import { useRef, useState, type ReactNode } from "react";
import type { DemoRootProps } from "../demo-registry";
import { DemoTabs } from "../demo-tabs";
import { LitBrand, LitHeader } from "./lit-header";
import { ACHIEVEMENTS_ICON, NOTES_ICON, TODAY_ICON } from "./lit-icons";
import { START_PACE } from "./lit-mode";
import { LitPanels, type LitPanel } from "./lit-panels";
import type { LitState } from "./lit-progress";
import { LitScreen } from "./lit-screens";
import { createTasks } from "./lit-state";
import type { LitStateProps } from "./lit-tab-props";
import { LIT_TABS, LIT_TEXTS, type LitTab } from "./lit-texts";
import { useNoteSaving } from "./use-note-saving";
import { useOpenPanel } from "./use-open-panel";
import { useRowReaction } from "./use-row-reaction";
import { useTaskSaving } from "./use-task-saving";

const TAB_ICONS = {
  today: TODAY_ICON,
  notes: NOTES_ICON,
  achievements: ACHIEVEMENTS_ICON,
};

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
  const [tab, setTab] = useState<LitTab>("today");
  const [state, setState] = useState<LitState>(() => ({
    tasks: createTasks(LIT_TEXTS[locale].tasks, LIT_TEXTS[locale].subtasks),
    pace: START_PACE,
  }));
  const placeRef = useRef<HTMLDivElement>(null);
  const options = { locale, state, onState: setState };
  const { panel, changePanel, endClick, dropRestOfDoubleClick } =
    useOpenPanel<LitPanel>();
  const answerOnRow = useRowReaction(placeRef);

  function closePanel() {
    changePanel(null);
  }

  const notes = useNoteSaving({
    locale,
    onSaved: () => {
      closePanel();
      setTab("notes");
    },
    onMoved: endClick,
    answerOnRow,
  });
  const tasks = useTaskSaving({
    ...options,
    onSaved: () => {
      closePanel();
      setTab("today");
    },
    onNoteUsed: notes.notes.toggleArchived,
    answerOnRow,
  });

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
        <LitScreen
          {...options}
          tab={tab}
          tasks={tasks}
          notes={notes}
          onPanel={changePanel}
        />
      </LitFrame>
      <LitPanels
        {...options}
        panel={panel}
        onClose={closePanel}
        tasks={tasks}
        notes={notes}
        effectsTexts={effectsTexts}
      />
    </div>
  );
}
