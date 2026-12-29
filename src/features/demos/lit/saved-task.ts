import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import { readEnergy } from "./lit-progress";
import { readScore, type LitTask } from "./lit-state";
import { GIVEN_BACK, LIT_TEXTS } from "./lit-texts";
import { TASK_TEXTS } from "./task-texts";

export function describeNewTask(
  locale: Locale,
  { text, attribute, when }: LitTask,
): Reaction {
  const texts = LIT_TEXTS[locale];
  const name = texts.attributes[attribute];
  return {
    kind: "save",
    gain: name,
    message:
      when === "today"
        ? texts.added(text, name)
        : TASK_TEXTS[locale].addedForTomorrow(text),
  };
}

type EditedTask = Readonly<{
  before: LitTask;
  after: LitTask;
  tasks: readonly LitTask[];
}>;

// The largest thing the edit did: XP given back, another attribute, or only new words.
export function describeEditedTask(
  locale: Locale,
  { before, after, tasks }: EditedTask,
): Reaction {
  const texts = LIT_TEXTS[locale];
  if (before.isDone && !after.isDone) {
    const reopened = texts.reopened(
      after.text,
      texts.attributes[before.attribute],
    );
    const energy = texts.energyNow(readEnergy(tasks));
    return {
      kind: "undo",
      gain: GIVEN_BACK,
      message: `${reopened} ${texts.score(readScore(tasks))} ${energy}`,
    };
  }
  if (before.attribute !== after.attribute) {
    const attribute = texts.attributes[after.attribute];
    return {
      kind: "next",
      gain: attribute,
      message: texts.moved(after.text, attribute),
    };
  }
  return { kind: "save", message: TASK_TEXTS[locale].saved(after.text) };
}
