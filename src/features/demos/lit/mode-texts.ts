import type { Locale } from "@/lib/locales";
import type { Mode } from "./lit-mode";

type ModeTexts = {
  title: string;
  lead: string;
  badDayQuestion: string;
  // The landing says the same of the two modes, in the section "At your own pace".
  modes: Record<Mode, Readonly<{ asks: string; badDay: string }>>;
  current: string;
  switchNow: string;
  fromNextSeason: string;
  marked: string;
  nextSeason: string;
  // Told to a screen reader, with the names of the modes.
  switched: (mode: string) => string;
  markedResult: (next: string, now: string) => string;
  unmarkedResult: (next: string, now: string) => string;
};

export const MODE_TEXTS: Record<Locale, ModeTexts> = {
  en: {
    title: "How much does the game ask of you?",
    lead: "You choose the risk. Going down is one tap; going up waits for the next season.",
    badDayQuestion: "What if today goes wrong?",
    modes: {
      relaxed: {
        asks: "Nothing is ever lost. Good for starting out, or for a hard time.",
        badDay: "Nothing changes. Tomorrow you go on from where you stopped.",
      },
      challenge: {
        asks: "You keep rest days for bad days. Miss a day without one and you lose life. If life runs out, you lose XP and a level.",
        badDay: "A rest day you kept covers it. Without one, you lose 20 life.",
      },
    },
    current: "Your mode now",
    switchNow: "Switch now",
    fromNextSeason: "Switch next season",
    marked: "Marked for next season: undo",
    nextSeason: "Next season",
    switched: (mode) => `Your mode now: ${mode}.`,
    markedResult: (next, now) =>
      `${next} is marked for the next season. Until then: ${now}.`,
    unmarkedResult: (next, now) =>
      `${next} is not marked any more. You stay in ${now}.`,
  },
  pt: {
    title: "Quanto o jogo exige de você?",
    lead: "Você escolhe o risco. Para baixar, é só tocar; para subir, espere a próxima temporada.",
    badDayQuestion: "E se hoje der tudo errado?",
    modes: {
      relaxed: {
        asks: "Nada se perde, nunca. Bom para começar ou para uma fase difícil.",
        badDay: "Nada muda. Amanhã você continua de onde parou.",
      },
      challenge: {
        asks: "Você guarda folgas para os dias ruins. Um dia perdido sem folga tira vida. Se a vida acaba, você perde XP e um nível.",
        badDay:
          "Uma folga guardada cobre o dia. Sem folga, você perde 20 de vida.",
      },
    },
    current: "Seu modo agora",
    switchNow: "Mudar agora",
    fromNextSeason: "Mudar na próxima temporada",
    marked: "Marcado para a próxima: desfazer",
    nextSeason: "Próxima temporada",
    switched: (mode) => `Seu modo agora: ${mode}.`,
    markedResult: (next, now) =>
      `${next} marcado para a próxima temporada. Até lá: ${now}.`,
    unmarkedResult: (next, now) =>
      `${next} não está mais marcado. Você continua no ${now}.`,
  },
};
