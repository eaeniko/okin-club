import { useId } from "react";
import type { DemoProps } from "../demo-registry";
import { FOLDER_ICON, PLUS_ICON } from "./lit-icons";
import { FOLDERS_MAX, type Folder } from "./lit-notes";
import { NOTES_TEXTS } from "./notes-texts";

const CHIP =
  "relative flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-xl border px-3 text-left font-medium transition-colors";

type FolderRowProps = DemoProps &
  Readonly<{
    folders: readonly Folder[];
    // With null, every note shows.
    openId: string | null;
    onOpen: (folderId: string | null) => void;
    onCreate: () => void;
  }>;

// Chooses whose notes the list shows. With many folders it takes more lines: it never goes sideways.
export function FolderRow({
  locale,
  folders,
  openId,
  onOpen,
  onCreate,
}: FolderRowProps) {
  const texts = NOTES_TEXTS[locale];
  const reasonId = useId();
  const isFull = folders.length >= FOLDERS_MAX;
  const choices = [{ id: null, name: texts.allNotes }, ...folders];

  return (
    <div
      role="group"
      aria-label={texts.folders}
      className="flex flex-wrap items-center gap-2"
    >
      {choices.map(({ id, name }) => (
        <button
          key={id ?? ""}
          type="button"
          // Where the answer to a new folder is drawn.
          data-folder={id}
          aria-pressed={id === openId}
          onClick={() => {
            onOpen(id);
          }}
          className={`${CHIP} border-transparent bg-card hover:border-foreground aria-pressed:border-product aria-pressed:bg-product/20 aria-pressed:forced-selected`}
        >
          {id !== null && (
            <span className="size-4 flex-none">{FOLDER_ICON}</span>
          )}
          <span className="min-w-0 wrap-anywhere">{name}</span>
        </button>
      ))}
      <button
        type="button"
        aria-label={texts.newFolder}
        aria-disabled={isFull}
        aria-describedby={isFull ? reasonId : undefined}
        onClick={() => {
          if (!isFull) onCreate();
        }}
        className={`${CHIP} border-transparent bg-card px-3.5 hover:border-foreground aria-disabled:cursor-default aria-disabled:border-transparent aria-disabled:text-muted-foreground`}
      >
        <span className="size-4 flex-none">{PLUS_ICON}</span>
      </button>
      {isFull && (
        <p id={reasonId} className="text-sm text-muted-foreground">
          {texts.mostFolders(FOLDERS_MAX)}
        </p>
      )}
    </div>
  );
}
