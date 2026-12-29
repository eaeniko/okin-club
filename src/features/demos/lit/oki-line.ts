import type { Locale } from "@/lib/locales";
import { readToday } from "./lit-progress";
import { readTodayTasks } from "./lit-state";
import type { LitStateProps } from "./lit-tab-props";

type OkiTexts = {
  // By the tasks left today.
  left: (count: number) => string;
  oneLeft: string;
  allDone: string;
  // Nothing to do today, or a free day with nothing done: no praise, and nothing asked.
  light: string;
  resting: string;
};

const OKI_TEXTS: Record<Locale, OkiTexts> = {
  en: {
    left: (count) =>
      `${String(count)} left. Which one is easiest? Start there.`,
    oneLeft: "Just one left. No rush.",
    allDone: "All done!",
    light: "A light day. Do only what you want to.",
    resting: "Today is a rest day. I'm resting too.",
  },
  pt: {
    left: (count) =>
      `Faltam ${String(count)}. Qual é a mais fácil? Comece por ela.`,
    oneLeft: "Só falta uma. Sem pressa.",
    allDone: "Tudo feito!",
    light: "Dia leve. Faça só o que quiser.",
    resting: "Hoje é folga. Eu também vou descansar.",
  },
};

// What the Oki says beside the tasks, in the menu of the computer.
export function readOkiLine({ locale, state }: LitStateProps) {
  const texts = OKI_TEXTS[locale];
  const today = readToday(state);
  if (today === "rest") return texts.resting;
  const tasks = readTodayTasks(state.tasks);
  if (today === "free" || tasks.length === 0) return texts.light;
  const left = tasks.filter(({ isDone }) => !isDone).length;
  if (left === 0) return texts.allDone;
  return left === 1 ? texts.oneLeft : texts.left(left);
}
