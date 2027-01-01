import type { ReactNode } from "react";
import type { DemoProps } from "../demo-registry";
import { AttributeChoices } from "./attribute-choices";
import { guessAttribute } from "./guess-attribute";
import {
  ATTRIBUTE_ICONS,
  PLUS_ICON,
  REMINDER_ICON,
  REPEAT_ICON,
  SUBTASKS_ICON,
  WHEN_ICON,
} from "./lit-icons";
import type { TaskEntry } from "./lit-state";
import { LIT_TEXTS } from "./lit-texts";
import { OptionChoices } from "./option-choices";
import { OptionRow } from "./option-row";
import { SubtaskFields } from "./subtask-fields";
import {
  cleanName,
  cleanSubtasks,
  REMINDER_TIMES,
  type TaskDetails,
} from "./task-details";
import { TASK_TEXTS } from "./task-texts";

export type TaskOption = keyof TaskDetails | "attribute";

const WHENS = ["today", "tomorrow"] as const;
const REPEATS = ["never", "daily", "weekly", "monthly"] as const;

type OptionValue = Readonly<{
  option: TaskOption;
  icon: ReactNode;
  value: string;
  endIcon?: ReactNode;
}>;

function readRows({
  locale,
  entry,
}: DemoProps & Readonly<{ entry: TaskEntry }>): readonly OptionValue[] {
  const texts = TASK_TEXTS[locale];
  const { attributes, add } = LIT_TEXTS[locale];
  const guess = guessAttribute(entry.text);
  const isWritten = cleanName(entry.text) !== "";
  const automatic = isWritten
    ? texts.automaticNow(attributes[guess])
    : texts.automatic;
  const subtaskCount = cleanSubtasks(entry.subtasks).length;
  return [
    { option: "when", icon: WHEN_ICON, value: texts.when[entry.when] },
    {
      option: "reminder",
      icon: REMINDER_ICON,
      value: entry.reminder ?? texts.noReminder,
    },
    {
      option: "repeat",
      icon: REPEAT_ICON,
      value: texts.repeats[entry.repeat],
    },
    {
      option: "subtasks",
      icon: SUBTASKS_ICON,
      ...(subtaskCount === 0
        ? { value: add, endIcon: PLUS_ICON }
        : { value: String(subtaskCount) }),
    },
    {
      option: "attribute",
      icon: ATTRIBUTE_ICONS[entry.attribute ?? guess],
      value: entry.attribute ? attributes[entry.attribute] : automatic,
    },
  ];
}

type OptionRowsProps = DemoProps &
  Readonly<{
    entry: TaskEntry;
    // The one the person comes back from: the focus goes to it.
    lastOption: TaskOption | null;
    onOpen: (option: TaskOption) => void;
  }>;

export function OptionRows({
  locale,
  entry,
  lastOption,
  onOpen,
}: OptionRowsProps) {
  const { options } = TASK_TEXTS[locale];
  return (
    <div className="flex flex-col">
      {readRows({ locale, entry }).map(({ option, icon, value, endIcon }) => (
        <OptionRow
          key={option}
          icon={icon}
          name={options[option]}
          value={value}
          endIcon={endIcon}
          isLast={option === lastOption}
          onOpen={() => {
            onOpen(option);
          }}
        />
      ))}
    </div>
  );
}

type OptionPageProps = DemoProps &
  Readonly<{
    option: TaskOption;
    entry: TaskEntry;
    onEntry: (entry: TaskEntry) => void;
    // One choice is enough, and the page of the options comes back with it.
    onChoose: (entry: TaskEntry) => void;
  }>;

export function OptionPage({
  locale,
  option,
  entry,
  onEntry,
  onChoose,
}: OptionPageProps) {
  const texts = TASK_TEXTS[locale];
  const label = texts.options[option];
  switch (option) {
    case "when":
      return (
        <OptionChoices
          label={label}
          choices={WHENS.map((value) => ({ value, name: texts.when[value] }))}
          chosen={[entry.when]}
          onChoose={(when) => {
            onChoose({ ...entry, when });
          }}
        />
      );
    case "reminder":
      return (
        <OptionChoices
          label={label}
          choices={[
            { value: null, name: texts.noReminder },
            ...REMINDER_TIMES.map((time) => ({ value: time, name: time })),
          ]}
          chosen={[entry.reminder]}
          onChoose={(reminder) => {
            onChoose({ ...entry, reminder });
          }}
        />
      );
    case "repeat":
      return (
        <OptionChoices
          label={label}
          choices={REPEATS.map((value) => ({
            value,
            name: texts.repeats[value],
          }))}
          chosen={[entry.repeat]}
          onChoose={(repeat) => {
            onChoose({ ...entry, repeat });
          }}
        />
      );
    case "subtasks":
      return (
        <SubtaskFields
          locale={locale}
          subtasks={entry.subtasks}
          onSubtasks={(subtasks) => {
            onEntry({ ...entry, subtasks });
          }}
        />
      );
    case "attribute":
      return (
        <AttributeChoices
          locale={locale}
          chosen={entry.attribute}
          onChoose={(attribute) => {
            onChoose({ ...entry, attribute });
          }}
        />
      );
  }
}
