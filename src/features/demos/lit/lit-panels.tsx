import type { EffectsTexts } from "../demo-registry";
import { BellPanel } from "./bell-panel";
import { FolderPanel } from "./folder-panel";
import { NotePanel } from "./note-panel";
import { ProfilePanel } from "./profile-panel";
import { TaskPanel } from "./task-panel";
import type { LitActOptions } from "./use-lit-act";
import type { useNoteSaving } from "./use-note-saving";
import type { useTaskSaving } from "./use-task-saving";

export type LitPanel =
  "bell" | "profile" | "profileFromAchievements" | "task" | "note" | "folder";

type LitPanelsProps = LitActOptions &
  Readonly<{
    // The open one: never two at the same time.
    panel: LitPanel | null;
    onClose: () => void;
    onAchievements: () => void;
    tasks: ReturnType<typeof useTaskSaving>;
    notes: ReturnType<typeof useNoteSaving>;
    effectsTexts: EffectsTexts;
  }>;

export function LitPanels({
  panel,
  onClose,
  onAchievements,
  tasks,
  notes,
  effectsTexts,
  ...options
}: LitPanelsProps) {
  const { locale } = options;
  const { task } = tasks;
  const { note, folder } = notes;
  switch (panel) {
    case "bell":
      return (
        <BellPanel
          locale={locale}
          tasks={options.state.tasks}
          onClose={onClose}
        />
      );
    case "profile":
    case "profileFromAchievements":
      return (
        <ProfilePanel
          {...options}
          effectsTexts={effectsTexts}
          onClose={onClose}
          onAchievements={onAchievements}
          isFromAchievements={panel === "profileFromAchievements"}
        />
      );
    case "task":
      return (
        <TaskPanel
          locale={locale}
          entry={task.entry}
          onEntry={task.write}
          onSave={tasks.saveTask}
          onClose={onClose}
          isNew={task.isNew}
        />
      );
    case "note":
      return (
        <NotePanel
          locale={locale}
          entry={note.entry}
          onWords={note.writeText}
          onFolder={note.chooseFolder}
          folders={notes.notes.notebook.folders}
          onSave={notes.saveNote}
          onClose={onClose}
          isNew={note.isNew}
        />
      );
    case "folder":
      return (
        <FolderPanel
          locale={locale}
          name={folder.name}
          onName={folder.setName}
          onSave={notes.saveFolder}
          onClose={onClose}
        />
      );
    case null:
      return null;
  }
}
