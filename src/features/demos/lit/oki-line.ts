import type { Locale } from "@/lib/locales";
import type { LitStateProps } from "./lit-tab-props";

type OkiTexts = {
  // By the tasks left today.
  left: (count: number) => string;
  oneLeft: string;
  allDone: string;
  resting: string;
};

const OKI_TEXTS: Record<Locale, OkiTexts> = {
  en: {
    left: (count) =>
      `${String(count)} left. Which one is easiest? Start there.`,
    oneLeft: "Just one left. No rush.",
    allDone: "All done!",
    resting: "Today is a rest day. I'm resting too.",
  },
  pt: {
    left: (count) =>
      `Faltam ${String(count)}. Qual é a mais fácil? Comece por ela.`,
    oneLeft: "Só falta uma. Sem pressa.",
    allDone: "Tudo feito!",
    resting: "Hoje é folga. Eu também vou descansar.",
  },
};

// What the Oki says beside the tasks. Its place is the menu of the computer (spec 015, AC-23): until then nothing shows it.
export function readOkiLine({ locale, state }: LitStateProps) {
  const texts = OKI_TEXTS[locale];
  if (state.pace.isRestToday) return texts.resting;
  const left = state.tasks.filter(({ isDone }) => !isDone).length;
  if (left === 0) return texts.allDone;
  return left === 1 ? texts.oneLeft : texts.left(left);
}
