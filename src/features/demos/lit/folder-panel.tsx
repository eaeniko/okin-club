import { DemoPanel } from "../demo-panel";
import type { DemoProps } from "../demo-registry";
import { FOLDER_NAME_MAX } from "./lit-notes";
import { NOTES_TEXTS } from "./notes-texts";
import { TASK_TEXTS } from "./task-texts";
import { TODAY_TEXTS } from "./today-texts";
import { WordsForm } from "./words-form";

type FolderPanelProps = DemoProps &
  Readonly<{
    name: string;
    onName: (name: string) => void;
    onSave: () => void;
    onClose: () => void;
  }>;

export function FolderPanel({
  locale,
  name,
  onName,
  onSave,
  onClose,
}: FolderPanelProps) {
  const texts = NOTES_TEXTS[locale];
  return (
    <DemoPanel
      app="lit"
      locale={locale}
      title={texts.newFolder}
      closeText={TODAY_TEXTS[locale].close}
      onClose={onClose}
    >
      <WordsForm
        label={texts.folderName}
        words={name}
        onWords={onName}
        limit={FOLDER_NAME_MAX}
        limitText={TASK_TEXTS[locale].mostCharacters(FOLDER_NAME_MAX)}
        noWords={texts.noFolderName}
        submit={texts.createFolder}
        notice={TASK_TEXTS[locale].nothingSaved}
        hasFocus
        onSave={onSave}
      />
    </DemoPanel>
  );
}
