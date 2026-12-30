import type { Locale } from "@/lib/locales";

type BellTexts = {
  title: string;
  // The name of the button: the dot alone says nothing to who does not see it.
  bell: (reminders: number) => string;
  none: string;
  // This demo never asks to send one.
  noNotice: string;
};

export const BELL_TEXTS: Record<Locale, BellTexts> = {
  en: {
    title: "Reminders",
    bell: (reminders) =>
      `Reminders, ${reminders === 0 ? "none" : String(reminders)} for today`,
    none: "No reminders for today",
    noNotice: "The demo sends no notifications: reminders show only here.",
  },
  pt: {
    title: "Lembretes",
    bell: (reminders) =>
      `Lembretes, ${reminders === 0 ? "nenhum" : String(reminders)} para hoje`,
    none: "Nenhum lembrete para hoje",
    noNotice: "A demonstração não envia avisos: os lembretes só aparecem aqui.",
  },
};
