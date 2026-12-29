import { DemoPanel } from "../demo-panel";
import type { DemoProps } from "../demo-registry";
import { BELL_TEXTS } from "./bell-texts";
import { REMINDER_ICON } from "./lit-icons";
import { readReminders, type LitTask } from "./lit-state";
import { TODAY_TEXTS } from "./today-texts";

type BellPanelProps = DemoProps &
  Readonly<{ tasks: readonly LitTask[]; onClose: () => void }>;

// The times are words, and no clock is read: a reminder stays here until its task is done.
export function BellPanel({ locale, tasks, onClose }: BellPanelProps) {
  const texts = BELL_TEXTS[locale];
  const reminders = readReminders(tasks);
  return (
    <DemoPanel
      app="lit"
      locale={locale}
      title={texts.title}
      closeText={TODAY_TEXTS[locale].close}
      onClose={onClose}
      isOnlyText
    >
      {reminders.length === 0 ? (
        <p className="py-3 font-medium">{texts.none}</p>
      ) : (
        <ul aria-label={texts.title} className="divide-y divide-border">
          {reminders.map(({ id, text, reminder }) => (
            <li
              key={id}
              className="flex items-start gap-3 py-3 @max-[19rem]/app:flex-col @max-[19rem]/app:gap-1"
            >
              <span className="flex flex-none items-center gap-1.5 text-muted-foreground tabular-nums">
                <span className="size-5">{REMINDER_ICON}</span>
                {reminder}
              </span>
              <span className="min-w-0 font-medium wrap-anywhere">{text}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-sm text-pretty text-muted-foreground">
        {texts.noNotice}
      </p>
    </DemoPanel>
  );
}
