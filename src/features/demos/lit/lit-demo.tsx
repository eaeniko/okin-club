"use client";

import { useRef, useState, type ReactNode } from "react";
import type { DemoRootProps } from "../demo-registry";
import { DemoTabs } from "../demo-tabs";
import { ACHIEVEMENTS_TEXTS } from "./achievements-texts";
import type { Talk } from "./assistant-replies";
import { LitBrand, LitHeader } from "./lit-header";
import { ASSISTANT_ICON, NOTES_ICON, TODAY_ICON } from "./lit-icons";
import { START_PACE } from "./lit-mode";
import { LitPanels, type LitPanel } from "./lit-panels";
import type { LitState } from "./lit-progress";
import { LitScreen } from "./lit-screens";
import { createTasks } from "./lit-state";
import type { LitStateProps } from "./lit-tab-props";
import { LIT_TABS, LIT_TEXTS, type LitTab } from "./lit-texts";
import { OkiCompanion } from "./oki-companion";
import { useNoteSaving } from "./use-note-saving";
import { useOpenPanel } from "./use-open-panel";
import { useOpenScreen, type LitScreenName } from "./use-open-screen";
import { useRowReaction } from "./use-row-reaction";
import { useTaskSaving } from "./use-task-saving";

// What the stage needs around the demo, in the same download (demo-registry.ts).
export { ReactionLayer } from "@/components/ui/reaction-layer";
export { DemoLanding } from "../demo-landing";

const TAB_ICONS = {
  today: TODAY_ICON,
  notes: NOTES_ICON,
  assistant: ASSISTANT_ICON,
};

type LitFrameProps = LitStateProps &
  Readonly<{
    tab: LitTab;
    screen: LitScreenName;
    onTab: (tab: LitTab) => void;
    onPanel: (panel: LitPanel) => void;
    children: ReactNode;
  }>;

// The header and the navigation, the same around every screen.
function LitFrame({
  locale,
  state,
  tab,
  screen,
  onTab,
  onPanel,
  children,
}: LitFrameProps) {
  const { tabsLabel, tabs } = LIT_TEXTS[locale];
  return (
    <>
      <LitHeader
        locale={locale}
        state={state}
        onBell={() => {
          onPanel("bell");
        }}
        onProfile={() => {
          onPanel("profile");
        }}
      />
      <DemoTabs
        look="app"
        label={tabsLabel}
        tabs={LIT_TABS}
        names={tabs}
        icons={TAB_ICONS}
        head={<LitBrand />}
        foot={<OkiCompanion locale={locale} state={state} />}
        chosen={tab}
        onChoose={onTab}
        panelLabel={
          screen === "achievements"
            ? ACHIEVEMENTS_TEXTS[locale].title
            : undefined
        }
      >
        <div className="mx-auto w-full max-w-184 pt-1">{children}</div>
      </DemoTabs>
    </>
  );
}

export default function LitDemo({ locale, effectsTexts }: DemoRootProps) {
  const [state, setState] = useState<LitState>(() => ({
    tasks: createTasks(LIT_TEXTS[locale].tasks, LIT_TEXTS[locale].subtasks),
    pace: START_PACE,
  }));
  const [talk, setTalk] = useState<Talk>([]);
  const placeRef = useRef<HTMLDivElement>(null);
  const { tab, screen, showScreen, pressTab } = useOpenScreen(placeRef);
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
      showScreen("notes");
    },
    onMoved: endClick,
    answerOnRow,
  });
  const tasks = useTaskSaving({
    ...options,
    onSaved: () => {
      closePanel();
      showScreen("today");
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
        screen={screen}
        onTab={pressTab}
        onPanel={changePanel}
      >
        <LitScreen
          {...options}
          screen={screen}
          tasks={tasks}
          notes={notes}
          talk={talk}
          onTalk={(next) => {
            // Another phrase comes to the place of the one pressed.
            endClick();
            setTalk(next);
          }}
          onPanel={changePanel}
          onProfile={() => {
            showScreen(tab);
            changePanel("profileFromAchievements");
          }}
        />
      </LitFrame>
      <LitPanels
        {...options}
        panel={panel}
        onClose={closePanel}
        onAchievements={() => {
          closePanel();
          showScreen("achievements");
        }}
        tasks={tasks}
        notes={notes}
        effectsTexts={effectsTexts}
      />
    </div>
  );
}
