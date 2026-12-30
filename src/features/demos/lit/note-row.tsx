import type { DemoProps } from "../demo-registry";
import {
  ARCHIVE_ICON,
  BRING_BACK_ICON,
  CHECK_ICON,
  FOLDER_ICON,
} from "./lit-icons";
import { cutToTask, type LitNote } from "./lit-notes";
import { MarkedText } from "./marked-text";
import { NOTES_TEXTS } from "./notes-texts";

const ACTION =
  "relative flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-medium transition-colors hover:bg-secondary";

type NoteRowProps = DemoProps &
  Readonly<{
    note: LitNote;
    folderName: string;
    query: string;
    // In a search the archived ones are among the others, so each one says that it is.
    isSearching: boolean;
    onEdit: () => void;
    onMakeTask: () => void;
    onToggleArchived: (row: Element) => void;
  }>;

export function NoteRow({
  locale,
  note,
  folderName,
  query,
  isSearching,
  onEdit,
  onMakeTask,
  onToggleArchived,
}: NoteRowProps) {
  const texts = NOTES_TEXTS[locale];
  const { text, isArchived } = note;
  // Which of the equal buttons this one is, for a screen reader.
  const subject = <span className="sr-only">{cutToTask(text)}</span>;

  return (
    <li className="border-b border-border pt-1.5 pb-1">
      {/* The answer is drawn around the words, so it never covers one of them. */}
      <div
        data-note={note.id}
        className="press relative w-fit max-w-full rounded-xl"
      >
        {/* It leans with what is around it, and not by itself. */}
        <button
          type="button"
          onClick={onEdit}
          className="relative z-1 min-h-11 min-w-11 transform-none! cursor-pointer rounded-xl py-2 text-left"
        >
          <span className="sr-only">{texts.edit}</span>{" "}
          <span
            className={`block text-lg/6 wrap-anywhere whitespace-pre-wrap ${isArchived ? "text-muted-foreground" : ""}`}
          >
            <MarkedText text={text} query={query} />
          </span>
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm text-muted-foreground">
        <p className="flex min-w-0 flex-wrap items-center gap-x-4">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="size-4 flex-none">{FOLDER_ICON}</span>
            <span className="min-w-0 wrap-anywhere">{folderName}</span>
          </span>
          {isArchived && isSearching && (
            <span className="flex items-center gap-1.5">
              <span className="size-4 flex-none">{ARCHIVE_ICON}</span>
              {texts.archived}
            </span>
          )}
        </p>
        <div className="ml-auto flex items-center">
          {!isArchived && (
            <button
              type="button"
              onClick={onMakeTask}
              className={`${ACTION} text-product-text`}
            >
              <span className="size-4 flex-none">{CHECK_ICON}</span>
              <span>
                {texts.makeTask} {subject}
              </span>
            </button>
          )}
          {/* One button for both, so the focus stays on it when the note changes place. */}
          <button
            key="archive"
            type="button"
            onClick={({ currentTarget }) => {
              const row = currentTarget.closest("li");
              if (row) onToggleArchived(row);
            }}
            className={ACTION}
          >
            <span className="size-4 flex-none">
              {isArchived ? BRING_BACK_ICON : ARCHIVE_ICON}
            </span>
            <span>
              <span className={isArchived ? "" : "sr-only"}>
                {isArchived ? texts.bringBack : texts.archive}
              </span>{" "}
              {subject}
            </span>
          </button>
        </div>
      </div>
    </li>
  );
}
