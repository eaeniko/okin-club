import { readReminders, readTodayTasks, type LitTask } from "./lit-state";

export const PHRASES = ["errands", "internet", "first"] as const;
export type Phrase = (typeof PHRASES)[number];
// The other phrase only asks, and adds nothing.
export type OfferPhrase = Exclude<Phrase, "first">;

// One of REMINDER_TIMES. The errands have none.
export const INTERNET_REMINDER = "19:00";

// A phrase the person pressed, with what its answer needs.
export type Turn = Readonly<{
  phrase: Phrase;
  // As it was at that moment: an answer already given does not change.
  firstTask: LitTask | undefined;
  hasTasksToday: boolean;
  // The tasks it offered are on the list.
  isAdded: boolean;
}>;
export type Talk = readonly Turn[];

// Plain rules, no AI: the open one of today with the earliest reminder or, without one, the first of the list.
export function findFirstTask(tasks: readonly LitTask[]) {
  return (
    readReminders(tasks)[0] ??
    readTodayTasks(tasks).find(({ isDone }) => !isDone)
  );
}

// Once each: a phrase pressed leaves the choices.
export function askPhrase(
  talk: Talk,
  phrase: Phrase,
  tasks: readonly LitTask[],
): Talk {
  return [
    ...talk,
    {
      phrase,
      firstTask: findFirstTask(tasks),
      hasTasksToday: readTodayTasks(tasks).length > 0,
      isAdded: false,
    },
  ];
}

export function acceptOffer(talk: Talk, phrase: OfferPhrase): Talk {
  return talk.map((turn) =>
    turn.phrase === phrase ? { ...turn, isAdded: true } : turn,
  );
}
