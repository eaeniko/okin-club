"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { ReactionLayer } from "@/components/ui/reaction-layer";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";
import { useKeyboardLift } from "./use-keyboard-lift";

const BACK_TEXTS: Record<Locale, string> = { en: "Back", pt: "Voltar" };

const ICONS = { back: "M10 2.5L4.5 8l5.5 5.5", close: "M3 3l10 10M13 3L3 13" };

type DemoPanelProps = Readonly<{
  app: AppId;
  locale: Locale;
  // Another title is another page of the same panel: the focus goes to its start.
  title: string;
  closeText: string;
  // The caller takes the panel away.
  onClose: () => void;
  onBack?: () => void;
  // Nothing in it can be pressed: the content is in the Tab order, or the keyboard could not scroll it.
  isOnlyText?: boolean;
  // The element with data-panel-focus takes the focus; without one, the title does.
  children: ReactNode;
}>;

type IconButtonProps = Readonly<{
  name: string;
  icon: keyof typeof ICONS;
  onPress: () => void;
}>;

function IconButton({ name, icon, onPress }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={name}
      onClick={onPress}
      className="grid size-11 flex-none cursor-pointer place-items-center rounded-xl -outline-offset-4 transition-colors hover:bg-secondary"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-5 fill-none stroke-current stroke-[1.5]"
      >
        <path d={ICONS[icon]} />
      </svg>
    </button>
  );
}

const CONTROLS = "button, a, input, textarea, select, summary";

// Safari does not focus a button that is clicked, so the last one is kept to give the focus back.
let pressedControl: HTMLElement | null = null;

if (typeof document !== "undefined")
  document.addEventListener(
    "click",
    ({ target }) => {
      pressedControl =
        target instanceof Element
          ? target.closest<HTMLElement>(CONTROLS)
          : null;
    },
    { capture: true },
  );

function findOpener() {
  const focused = document.activeElement;
  return focused instanceof HTMLElement && focused.matches(CONTROLS)
    ? focused
    : pressedControl;
}

function returnFocus(opener: HTMLElement | null, screen: ParentNode) {
  opener?.focus();
  // Gone, or no longer shown.
  if (!opener || document.activeElement !== opener)
    screen.querySelector<HTMLElement>("[data-screen-title]")?.focus();
}

// The dialog is as large as the app (demo-frame.css), and the browser gives it the presses on what is behind it.
function closeOnPressOutside(dialog: HTMLDialogElement) {
  let isFromOutside = false;
  // A text selected from the inside out also ends in a click on the dialog.
  dialog.addEventListener("pointerdown", ({ target }) => {
    isFromOutside = target === dialog;
  });
  dialog.addEventListener("click", ({ target }) => {
    if (target === dialog && isFromOutside) dialog.close();
  });
}

// A panel over an app: from the bottom on a phone, a window in the middle on a computer. The rest of the page waits.
export function DemoPanel({
  app,
  locale,
  title,
  closeText,
  onClose,
  onBack,
  isOnlyText = false,
  children,
}: DemoPanelProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useKeyboardLift(dialogRef);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = findOpener();
    const screen = dialog.closest(".demo-app") ?? document;
    dialog.showModal();
    closeOnPressOutside(dialog);
    return () => {
      returnFocus(opener, screen);
    };
  }, []);

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
    const marked =
      dialogRef.current?.querySelector<HTMLElement>("[data-panel-focus]");
    (marked ?? titleRef.current)?.focus();
  }, [title]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Esc, Back on Android and the X all end here. React also hands over the close of a dialog inside this one.
      onClose={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="demo-panel"
    >
      {/* Around the surface: what moves or blurs would change the place of the drawing. */}
      <ReactionLayer app={app} locale={locale}>
        <div className="panel-surface glass relative flex max-h-full w-full flex-col rounded-t-3xl @5xl/app:max-w-lg @5xl/app:rounded-3xl">
          <span
            aria-hidden="true"
            className="mx-auto mt-2.5 h-1 w-9 flex-none rounded-full bg-brand-outline @5xl/app:hidden"
          />
          <div className="flex flex-none items-center gap-1 px-2 pt-1 pb-1 @max-[19rem]/app:gap-0 @max-[19rem]/app:px-1 @5xl/app:pt-3">
            {onBack && (
              <IconButton
                name={BACK_TEXTS[locale]}
                icon="back"
                onPress={onBack}
              />
            )}
            <h3
              ref={titleRef}
              id={titleId}
              tabIndex={-1}
              className={`min-w-0 flex-1 text-xl font-semibold wrap-anywhere outline-none @max-[19rem]/app:text-base ${onBack ? "" : "pl-3"}`}
            >
              {title}
            </h3>
            <IconButton
              name={closeText}
              icon="close"
              onPress={() => dialogRef.current?.close()}
            />
          </div>
          <div
            ref={contentRef}
            // What takes the focus has a name.
            role={isOnlyText ? "group" : undefined}
            aria-labelledby={isOnlyText ? titleId : undefined}
            tabIndex={isOnlyText ? 0 : undefined}
            // Never sideways: Safari counts a button that leans for a moment as wider content.
            className="min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain px-5 pt-2 pb-5 -outline-offset-3"
          >
            {children}
          </div>
        </div>
      </ReactionLayer>
    </dialog>
  );
}
