import type { Locale } from "@/lib/locales";
import type { DayState, WeekDay } from "./lit-mode";

type HeroTexts = {
  // What the Oki says, by the tasks left today.
  left: (count: number) => string;
  oneLeft: string;
  allDone: string;
  resting: string;
  weekTitle: string;
  // The short name for the eyes, the full one for a screen reader.
  days: Record<WeekDay, Readonly<{ short: string; full: string }>>;
  today: string;
  states: Record<DayState, string>;
  pastRest: string;
  useRest: string;
  restUsed: (days: number) => string;
  // Told to a screen reader, after the rest is used.
  restResult: (days: number, restsKept: number) => string;
  // Where the rest button was.
  doneDay: string;
  relaxedDay: string;
  energyTitle: string;
  energy: string;
};

export const HERO_TEXTS: Record<Locale, HeroTexts> = {
  en: {
    left: (count) =>
      `${String(count)} left. Which one is easiest? Start there.`,
    oneLeft: "Just one left. No rush.",
    allDone: "All done!",
    resting: "Today is a rest day. I'm resting too.",
    weekTitle: "Your week",
    days: {
      monday: { short: "Mon", full: "Monday" },
      tuesday: { short: "Tue", full: "Tuesday" },
      wednesday: { short: "Wed", full: "Wednesday" },
      thursday: { short: "Thu", full: "Thursday" },
      friday: { short: "Fri", full: "Friday" },
      saturday: { short: "Sat", full: "Saturday" },
      sunday: { short: "Sun", full: "Sunday" },
    },
    today: "today",
    states: {
      done: "done",
      rest: "rest day",
      open: "open",
      free: "free",
      ahead: "still to come",
    },
    pastRest: "On Wednesday you used a rest day and the streak went on.",
    useRest: "Today didn't work out: use a rest day",
    restUsed: (days) => `Rest day used: ${String(days)} days in a row`,
    restResult: (days, restsKept) =>
      `Rest day used. Streak: ${String(days)} days. Rest days kept: ${String(restsKept)}.`,
    doneDay: "Today counts for your streak, and your rest day is still kept.",
    relaxedDay: "In Relaxed, a bad day changes nothing: no rest day needed.",
    energyTitle: "Energy",
    energy: "Tasks fill your energy. The minigame that spends it is planned.",
  },
  pt: {
    left: (count) =>
      `Faltam ${String(count)}. Qual é a mais fácil? Comece por ela.`,
    oneLeft: "Só falta uma. Sem pressa.",
    allDone: "Tudo feito!",
    resting: "Hoje é folga. Eu também vou descansar.",
    weekTitle: "Sua semana",
    days: {
      monday: { short: "seg", full: "Segunda" },
      tuesday: { short: "ter", full: "Terça" },
      wednesday: { short: "qua", full: "Quarta" },
      thursday: { short: "qui", full: "Quinta" },
      friday: { short: "sex", full: "Sexta" },
      saturday: { short: "sáb", full: "Sábado" },
      sunday: { short: "dom", full: "Domingo" },
    },
    today: "hoje",
    states: {
      done: "feito",
      rest: "folga",
      open: "em aberto",
      free: "livre",
      ahead: "ainda vai chegar",
    },
    pastRest: "Na quarta você usou uma folga e a sequência seguiu.",
    useRest: "Hoje não deu: usar folga",
    restUsed: (days) => `Folga usada: ${String(days)} dias seguidos`,
    restResult: (days, restsKept) =>
      `Folga usada hoje. Sequência: ${String(days)} dias. Folgas guardadas: ${String(restsKept)}.`,
    doneDay: "Hoje conta para a sua sequência, e a folga continua guardada.",
    relaxedDay:
      "No Tranquilo, um dia ruim não muda nada: não precisa de folga.",
    energyTitle: "Energia",
    energy: "Tarefas enchem sua energia. O minigame que a usa está planejado.",
  },
};
