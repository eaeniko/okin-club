import { useState } from "react";
import { DemoPanel } from "../demo-panel";
import type { DemoProps } from "../demo-registry";
import { CHEVRON_ICON, FOLDER_ICON } from "./lit-icons";
import { NOTE_MAX, type Folder } from "./lit-notes";
import { NOTES_TEXTS } from "./notes-texts";
import { OptionChoices } from "./option-choices";
import { TASK_TEXTS } from "./task-texts";
import { TODAY_TEXTS } from "./today-texts";
import type { NoteEntry } from "./use-note-writing";
import { WordsForm } from "./words-form";

type NotePanelProps = DemoProps &
  Readonly<{
    // Kept by the demo, so closing the panel does not lose it.
    entry: NoteEntry;
    onWords: (words: string) => void;
    onFolder: (folderId: string | null) => void;
    folders: readonly Folder[];
    // Only with something written. The caller takes the panel away.
    onSave: () => void;
    onClose: () => void;
    isNew: boolean;
  }>;

// Creates a note, or edits one. The folders open in the place of the form, never over it.
export function NotePanel({
  locale,
  entry,
  onWords,
  onFolder,
  folders,
  onSave,
  onClose,
  isNew,
}: NotePanelProps) {
  const texts = NOTES_TEXTS[locale];
  const [isChoosing, setIsChoosing] = useState(false);
  const [hasChosen, setHasChosen] = useState(false);
  const folderName =
    folders.find(({ id }) => id === entry.folderId)?.name ?? texts.noFolder;
  const formTitle = isNew ? texts.newNote : texts.editNote;

  function returnToForm() {
    setIsChoosing(false);
    setHasChosen(true);
  }

  return (
    <DemoPanel
      app="lit"
      locale={locale}
      title={isChoosing ? texts.folder : formTitle}
      closeText={TODAY_TEXTS[locale].close}
      onClose={onClose}
      onBack={isChoosing ? returnToForm : undefined}
    >
      {isChoosing ? (
        <OptionChoices<string | null>
          label={texts.folder}
          choices={[
            { value: null, name: texts.noFolder },
            ...folders.map(({ id, name }) => ({
              value: id,
              name,
              icon: FOLDER_ICON,
            })),
          ]}
          chosen={[entry.folderId]}
          onChoose={(folderId) => {
            onFolder(folderId);
            returnToForm();
          }}
        />
      ) : (
        <WordsForm
          label={texts.words}
          words={entry.text}
          onWords={onWords}
          limit={NOTE_MAX}
          limitText={TASK_TEXTS[locale].mostCharacters(NOTE_MAX)}
          isLong
          noWords={texts.noWords}
          submit={texts.keep}
          notice={TASK_TEXTS[locale].nothingSaved}
          hasFocus={isNew && !hasChosen}
          onSave={onSave}
        >
          <button
            type="button"
            data-panel-focus={hasChosen ? "" : undefined}
            onClick={() => {
              setIsChoosing(true);
            }}
            className="flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 rounded-xl bg-secondary px-2.5 text-left font-medium transition-colors hover:bg-foreground hover:text-background"
          >
            <span className="size-5 flex-none">{FOLDER_ICON}</span>
            <span className="min-w-0 wrap-anywhere">
              <span className="sr-only">{`${texts.folder}:`}</span> {folderName}
            </span>
            <span className="size-4 flex-none">{CHEVRON_ICON}</span>
          </button>
        </WordsForm>
      )}
    </DemoPanel>
  );
}
