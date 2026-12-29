import { useRef, type ReactNode } from "react";
import type { DemoProps } from "../demo-registry";
import { foldText } from "../fold-text";
import { SearchField } from "../search-field";
import { FolderRow } from "./folder-row";
import { CHEVRON_ICON } from "./lit-icons";
import type { LitNote } from "./lit-notes";
import { findNotes } from "./lit-search";
import { LIT_TEXTS } from "./lit-texts";
import { NoteRow } from "./note-row";
import { NOTES_TEXTS } from "./notes-texts";
import { NothingFound } from "./nothing-found";
import { ScreenTitle } from "./screen-title";
import { TODAY_TEXTS } from "./today-texts";
import type { NotesState } from "./use-notes";

const ROW = "[data-note]";

// The row that is going away has the focus: it goes to the next one, to the one before, or to the title.
function leaveRow(row: Element, screen: Element | null) {
  const rows = [...(row.parentElement?.children ?? [])].filter((item) =>
    item.querySelector(ROW),
  );
  const index = rows.indexOf(row);
  const words = (rows[index + 1] ?? rows[index - 1])?.querySelector(
    `${ROW} button`,
  );
  const next = words ?? screen?.querySelector("[data-screen-title]");
  if (next instanceof HTMLElement) next.focus();
}

type NoNotesProps = DemoProps &
  Readonly<{ isInFolder: boolean; onNewNote: () => void }>;

function NoNotes({ locale, isInFolder, onNewNote }: NoNotesProps) {
  const texts = NOTES_TEXTS[locale];
  if (isInFolder)
    return <h4 className="font-semibold">{texts.noneInFolder}</h4>;
  return (
    <div className="flex flex-col items-start gap-3">
      <h4 className="font-semibold">{texts.none}</h4>
      <p className="text-pretty text-muted-foreground">{texts.purpose}</p>
      <button
        type="button"
        onClick={onNewNote}
        className="relative min-h-11 cursor-pointer rounded-xl bg-secondary px-4 font-medium transition-colors hover:bg-foreground hover:text-background"
      >
        {texts.newNote}
      </button>
    </div>
  );
}

type NoteActions = Readonly<{
  onEdit: (note: LitNote) => void;
  onMakeTask: (note: LitNote) => void;
  // Gone: its row is no longer on the screen.
  onToggleArchived: (note: LitNote, isGone: boolean) => void;
}>;

type NoteListProps = DemoProps &
  NoteActions &
  Readonly<{
    notes: NotesState;
    // Already of the open folder, and found by the search.
    found: readonly LitNote[];
    isSearching: boolean;
    onGone: (row: Element) => void;
  }>;

function NoteList({
  locale,
  notes,
  found,
  isSearching,
  onGone,
  onEdit,
  onMakeTask,
  onToggleArchived,
}: NoteListProps) {
  const texts = NOTES_TEXTS[locale];
  const { notebook, isArchivedOpen, setIsArchivedOpen } = notes;
  const archived = found.filter(({ isArchived }) => isArchived);
  const readRow = (note: LitNote) => (
    <NoteRow
      key={note.id}
      locale={locale}
      note={note}
      folderName={
        notebook.folders.find(({ id }) => id === note.folderId)?.name ??
        texts.noFolder
      }
      query={notes.query}
      isSearching={isSearching}
      onEdit={() => {
        onEdit(note);
      }}
      onMakeTask={() => {
        onMakeTask(note);
      }}
      onToggleArchived={(row) => {
        const isGone = !note.isArchived && !isSearching && !isArchivedOpen;
        if (isGone) onGone(row);
        onToggleArchived(note, isGone);
      }}
    />
  );

  return (
    // One list for the archived ones too: a note that changes group is moved, never made again, so the focus and the drawing
    // of its reaction go with it.
    <ul aria-label={texts.listTitle} className="flex flex-col">
      {/* Two arrays: a note keeps its row, and the focus on it, when the search is cleared. */}
      {isSearching
        ? [
            <li key="found">
              <h4 className="text-sm font-semibold text-muted-foreground">
                {texts.count(found.length)}
              </h4>
            </li>,
            ...found.map(readRow),
          ]
        : [
            ...found.filter(({ isArchived }) => !isArchived).map(readRow),
            archived.length > 0 && (
              <li key="archived" className="pt-3">
                <h4>
                  <button
                    type="button"
                    data-archived
                    aria-expanded={isArchivedOpen}
                    onClick={() => {
                      setIsArchivedOpen(!isArchivedOpen);
                    }}
                    className="relative -ml-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary"
                  >
                    {`${texts.archived} (${String(archived.length)})`}
                    <span
                      className={`size-3.5 flex-none ${isArchivedOpen ? "-rotate-90" : "rotate-90"}`}
                    >
                      {CHEVRON_ICON}
                    </span>
                  </button>
                </h4>
              </li>
            ),
            ...(isArchivedOpen ? archived.map(readRow) : []),
          ]}
    </ul>
  );
}

type NotesScreenProps = DemoProps &
  NoteActions &
  Readonly<{
    // Kept by the demo, so another screen does not lose it.
    notes: NotesState;
    onNewNote: () => void;
    onNewFolder: () => void;
    create: ReactNode;
  }>;

export function NotesScreen({
  locale,
  notes,
  onNewNote,
  onNewFolder,
  create,
  ...actions
}: NotesScreenProps) {
  const texts = NOTES_TEXTS[locale];
  const { notebook, folderId, query, setQuery } = notes;
  const screenRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const isSearching = foldText(query) !== "";
  const found = findNotes(notebook.notes, query, folderId);
  const count = findNotes(notebook.notes, "", folderId).filter(
    ({ isArchived }) => !isArchived,
  ).length;
  const isNothingFound = isSearching && found.length === 0;
  const foundText = isNothingFound
    ? TODAY_TEXTS[locale].search.nothing
    : texts.count(found.length);

  return (
    <div ref={screenRef} className="flex flex-col gap-3">
      <ScreenTitle
        title={LIT_TEXTS[locale].tabs.notes}
        note={count > 0 ? texts.count(count) : undefined}
        create={create}
      />
      <SearchField
        label={texts.search}
        clearText={TODAY_TEXTS[locale].search.clear}
        query={query}
        onQuery={setQuery}
        found={isSearching ? foundText : ""}
        fieldRef={fieldRef}
      />
      <FolderRow
        locale={locale}
        folders={notebook.folders}
        openId={folderId}
        onOpen={notes.setFolderId}
        onCreate={onNewFolder}
      />
      {/* Only this moves when the screen changes: the create button would float in the wrong place. */}
      <div className="enter flex flex-col gap-3 pt-1">
        {count === 0 && !isSearching && (
          <NoNotes
            locale={locale}
            isInFolder={folderId !== null}
            onNewNote={onNewNote}
          />
        )}
        {isNothingFound ? (
          <NothingFound
            locale={locale}
            onClear={() => {
              setQuery("");
              fieldRef.current?.focus();
            }}
          />
        ) : (
          found.length > 0 && (
            <NoteList
              {...actions}
              locale={locale}
              notes={notes}
              found={found}
              isSearching={isSearching}
              onGone={(row) => {
                leaveRow(row, screenRef.current);
              }}
            />
          )
        )}
      </div>
    </div>
  );
}
