import type { Locale } from "@/lib/locales";
import type { ReplyId, VoteDirection } from "./forum-state";

export const TOPIC_AUTHOR = "@leo";
export const REPLY_AUTHORS: Record<ReplyId, string> = {
  ana: "@ana",
  rafa: "@rafa",
  bia: "@bia",
};

type ForumTexts = {
  topic: string;
  replyCount: string;
  replies: Record<ReplyId, string>;
  voteButtons: Record<VoteDirection, (author: string) => string>;
  voted: Record<VoteDirection, string>;
  voteTakenBack: string;
  votes: (author: string, count: number) => string;
  helpful: string;
  markAsHelpful: string;
  // After the label of the button, for a screen reader.
  markSubject: (author: string) => string;
  unmarkSubject: (author: string) => string;
  thanksGain: string;
  thanks: (author: string) => string;
  unmarkedGain: string;
  unmarked: (author: string) => string;
};

export const FORUM_TEXTS: Record<Locale, ForumTexts> = {
  en: {
    topic: "How do you go back to a course after a break?",
    replyCount: "3 replies",
    replies: {
      ana: "I start with the shortest lesson. The rest follows.",
      rafa: "I watch the last lesson again before a new one.",
      bia: "Ten minutes a day, with no goal for the first week.",
    },
    voteButtons: {
      up: (author) => `Vote up the reply of ${author}`,
      down: (author) => `Vote down the reply of ${author}`,
    },
    voted: { up: "You voted up.", down: "You voted down." },
    voteTakenBack: "Vote taken back.",
    votes: (author, count) =>
      `The reply of ${author} has ${String(count)} votes.`,
    helpful: "Helpful",
    markAsHelpful: "Mark as helpful",
    markSubject: (author) => `the reply of ${author}`,
    unmarkSubject: (author) => `unmark the reply of ${author}`,
    thanksGain: "Thank you!",
    thanks: (author) => `You said thank you to ${author}.`,
    unmarkedGain: "Taken back",
    unmarked: (author) =>
      `The reply of ${author} is no longer marked as helpful.`,
  },
  pt: {
    topic: "Como vocês voltam para um curso depois de uma pausa?",
    replyCount: "3 respostas",
    replies: {
      ana: "Começo pela aula mais curta. O resto vem junto.",
      rafa: "Vejo a última aula de novo antes de uma nova.",
      bia: "Dez minutos por dia, sem meta na primeira semana.",
    },
    voteButtons: {
      up: (author) => `Votar a favor da resposta de ${author}`,
      down: (author) => `Votar contra a resposta de ${author}`,
    },
    voted: { up: "Você votou a favor.", down: "Você votou contra." },
    voteTakenBack: "Voto desfeito.",
    votes: (author, count) =>
      `A resposta de ${author} tem ${String(count)} votos.`,
    helpful: "Útil",
    markAsHelpful: "Marcar como útil",
    markSubject: (author) => `a resposta de ${author}`,
    unmarkSubject: (author) => `desmarcar a resposta de ${author}`,
    thanksGain: "Valeu!",
    thanks: (author) => `Você agradeceu a ${author}.`,
    unmarkedGain: "Desfeito",
    unmarked: (author) =>
      `A resposta de ${author} não está mais marcada como útil.`,
  },
};
