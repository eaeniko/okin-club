import { CreateMenu } from "../create-menu";
import type { DemoProps } from "../demo-registry";
import { AchievementsScreen } from "./achievements-screen";
import type { TalkProps } from "./assistant-answer";
import { AssistantScreen } from "./assistant-screen";
import { CHECK_ICON, NOTES_ICON } from "./lit-icons";
import type { LitNote } from "./lit-notes";
import type { LitPanel } from "./lit-panels";
import type { LitTask } from "./lit-state";
import { NotesScreen } from "./notes-screen";
import { NOTES_TEXTS } from "./notes-texts";
import { TodayScreen } from "./today-screen";
import { TODAY_TEXTS } from "./today-texts";
import { useLitAct, type LitActOptions } from "./use-lit-act";
import type { useNoteSaving } from "./use-note-saving";
import type { LitScreenName } from "./use-open-screen";
import type { useTaskSaving } from "./use-task-saving";

type LitCreateProps = DemoProps &
  Readonly<{ onNewTask: () => void; onNewNote: () => void }>;

// The same on every screen.
function LitCreate({ locale, onNewTask, onNewNote }: LitCreateProps) {
  const { create, close, newTask } = TODAY_TEXTS[locale];
  return (
    <CreateMenu
      label={create}
      closeText={close}
      items={[
        { id: "task", name: newTask, icon: CHECK_ICON },
        { id: "note", name: NOTES_TEXTS[locale].newNote, icon: NOTES_ICON },
      ]}
      onChoose={(id) => {
        if (id === "note") onNewNote();
        else onNewTask();
      }}
    />
  );
}

type LitScreenProps = LitActOptions &
  Pick<TalkProps, "talk" | "onTalk"> &
  Readonly<{
    screen: LitScreenName;
    tasks: ReturnType<typeof useTaskSaving>;
    notes: ReturnType<typeof useNoteSaving>;
    onPanel: (panel: LitPanel) => void;
    // From the achievements to the profile they were opened from.
    onProfile: () => void;
  }>;

// The chosen screen. What it shows is kept by the demo, so a change of screen loses nothing.
export function LitScreen({
  screen,
  tasks,
  notes,
  talk,
  onTalk,
  onPanel,
  onProfile,
  ...options
}: LitScreenProps) {
  const { locale, state } = options;
  const act = useLitAct(options);

  function openTask(task?: LitTask) {
    tasks.task.start(task);
    onPanel("task");
  }

  function openNote(note?: LitNote) {
    notes.note.start(note);
    onPanel("note");
  }

  const create = (
    <LitCreate
      locale={locale}
      onNewTask={() => {
        openTask();
      }}
      onNewNote={() => {
        openNote();
      }}
    />
  );

  switch (screen) {
    case "today":
      return (
        <TodayScreen
          locale={locale}
          state={state}
          onAct={act}
          query={tasks.query}
          onQuery={tasks.setQuery}
          onEdit={openTask}
          create={create}
        />
      );
    case "notes":
      return (
        <NotesScreen
          locale={locale}
          notes={notes.notes}
          onNewNote={() => {
            openNote();
          }}
          onNewFolder={() => {
            onPanel("folder");
          }}
          onEdit={openNote}
          onMakeTask={(note) => {
            tasks.task.startFromNote(note);
            onPanel("task");
          }}
          onToggleArchived={notes.toggleArchived}
          create={create}
        />
      );
    case "achievements":
      return (
        <AchievementsScreen
          locale={locale}
          state={state}
          onBack={onProfile}
          create={create}
        />
      );
    case "assistant":
      return (
        <AssistantScreen
          locale={locale}
          state={state}
          onAct={(...action) => {
            act(...action);
            // It only adds tasks: a search left in Today could hide them.
            tasks.setQuery("");
          }}
          talk={talk}
          onTalk={onTalk}
          create={create}
        />
      );
  }
}
