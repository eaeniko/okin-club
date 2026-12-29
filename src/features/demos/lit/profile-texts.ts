import type { Locale } from "@/lib/locales";
import type { DayState, WeekDay } from "./lit-mode";

type ProfileTexts = {
  toNextLevel: (tasksLeft: number, level: number) => string;
  // Each one under its number.
  streak: string;
  energy: string;
  restsKept: (count: number) => string;
  week: string;
  // The short name for the eyes, the full one for a screen reader and for a list.
  days: Record<WeekDay, Readonly<{ short: string; full: string }>>;
  today: string;
  states: Record<DayState, string>;
  useRest: string;
  restUsed: (days: number) => string;
  // Told to a screen reader, after the rest is used.
  restResult: (days: number, restsKept: number) => string;
  // In the place of the button, where there is no rest to use.
  doneDay: string;
  freeDay: string;
  relaxedDay: string;
  freeDays: string;
  noFreeDays: string;
  freeDaysLead: (most: number) => string;
  freeDaysInRelaxed: string;
  // Told to a screen reader.
  becameFree: (day: string) => string;
  notFree: (day: string) => string;
};

export const PROFILE_TEXTS: Record<Locale, ProfileTexts> = {
  en: {
    toNextLevel: (tasksLeft, level) =>
      `${String(tasksLeft)} more ${tasksLeft === 1 ? "task" : "tasks"} and you reach ${String(level)}`,
    streak: "days in a row",
    energy: "energy",
    restsKept: (count) => (count === 1 ? "rest day kept" : "rest days kept"),
    week: "Your week",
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
    useRest: "Today didn't work out: use a rest day",
    restUsed: (days) => `Rest day used: ${String(days)} days in a row`,
    restResult: (days, restsKept) =>
      `Rest day used. Streak: ${String(days)} days. Rest days kept: ${String(restsKept)}.`,
    doneDay: "Today counts for your streak, and your rest day is still kept.",
    freeDay: "Today is a free day: your streak is safe.",
    relaxedDay: "In Relaxed, a bad day changes nothing: no rest day needed.",
    freeDays: "Free days",
    noFreeDays: "None",
    freeDaysLead: (most) =>
      `Up to ${String(most)} days of the week. With nothing done on them, your streak stays the same. To choose another, take one off first.`,
    freeDaysInRelaxed:
      "In Relaxed, a bad day already changes nothing: your free days count again in Challenge.",
    becameFree: (day) => `${day} is a free day now.`,
    notFree: (day) => `${day} is not a free day any more.`,
  },
  pt: {
    toNextLevel: (tasksLeft, level) =>
      `Mais ${String(tasksLeft)} ${tasksLeft === 1 ? "tarefa" : "tarefas"} e você chega ao ${String(level)}`,
    streak: "dias seguidos",
    energy: "energia",
    restsKept: (count) => (count === 1 ? "folga guardada" : "folgas guardadas"),
    week: "Sua semana",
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
    useRest: "Hoje não deu: usar folga",
    restUsed: (days) => `Folga usada: ${String(days)} dias seguidos`,
    restResult: (days, restsKept) =>
      `Folga usada hoje. Sequência: ${String(days)} dias. Folgas guardadas: ${String(restsKept)}.`,
    doneDay: "Hoje conta para a sua sequência, e a folga continua guardada.",
    freeDay: "Hoje é um dia livre: sua sequência está segura.",
    relaxedDay:
      "No Tranquilo, um dia ruim não muda nada: não precisa de folga.",
    freeDays: "Dias livres",
    noFreeDays: "Nenhum",
    freeDaysLead: (most) =>
      `Até ${String(most)} dias da semana. Sem nada feito neles, sua sequência continua igual. Para escolher outro, tire um antes.`,
    freeDaysInRelaxed:
      "No Tranquilo, um dia ruim já não muda nada: seus dias livres voltam a valer no Desafio.",
    becameFree: (day) => `${day} agora é dia livre.`,
    notFree: (day) => `${day} não é mais dia livre.`,
  },
};
