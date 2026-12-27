import type { Locale } from "@/lib/locales";
import type { FeedCommunity, FeedOrder } from "./forum-feed";
import type { TagId, VoteDirection } from "./forum-posts";

type ForumTexts = Readonly<{
  exampleNotice: string;
  communityLabel: string;
  communities: Readonly<Record<FeedCommunity, string>>;
  orderLabel: string;
  orders: Readonly<Record<FeedOrder, string>>;
  empty: string;
  tags: Readonly<Record<TagId, string>>;
  replies: (count: number) => string;
  points: (count: number) => string;
  noPoints: string;
  // After the score, for a screen reader, and in what is said after a vote.
  votes: string;
  voteButtons: Readonly<Record<VoteDirection, (title: string) => string>>;
  voted: Readonly<Record<VoteDirection, (title: string) => string>>;
  voteRemoved: string;
  pointSpent: string;
  pointBack: string;
}>;

export const FORUM_TEXTS: Readonly<Record<Locale, ForumTexts>> = {
  en: {
    exampleNotice:
      "Example posts by made-up people. The Forum is not open yet.",
    communityLabel: "Community",
    communities: {
      all: "All",
      general: "General",
      study: "Study",
      routine: "Routine",
      reading: "Reading and watching",
    },
    orderLabel: "Order",
    orders: {
      newest: "Newest",
      top: "Most voted",
      waiting: "Waiting for a reply",
    },
    empty: "Nothing here yet.",
    tags: {
      question: "Question",
      showing: "Showing",
      tip: "Tip",
      chat: "Chat",
    },
    replies: (count) => (count === 1 ? "1 reply" : `${String(count)} replies`),
    points: (count) =>
      `Your points: ${String(count)} · Voting down costs 1 point.`,
    noPoints: "You have no points left to vote down.",
    votes: "votes",
    voteButtons: {
      up: (title) => `Vote up (${title})`,
      down: (title) => `Vote down (${title})`,
    },
    voted: {
      up: (title) => `You voted up "${title}"`,
      down: (title) => `You voted down "${title}"`,
    },
    voteRemoved: "Vote removed",
    pointSpent: "1 point spent",
    pointBack: "1 point back",
  },
  pt: {
    exampleNotice:
      "Posts de exemplo, de pessoas inventadas. O Forum ainda não abriu.",
    communityLabel: "Comunidade",
    communities: {
      all: "Tudo",
      general: "Geral",
      study: "Estudos",
      routine: "Rotina",
      reading: "Leituras e séries",
    },
    orderLabel: "Ordem",
    orders: {
      newest: "Mais novos",
      top: "Mais votados",
      waiting: "Esperando resposta",
    },
    empty: "Nada aqui ainda.",
    tags: {
      question: "Pergunta",
      showing: "Mostrei",
      tip: "Indicação",
      chat: "Conversa",
    },
    replies: (count) =>
      count === 1 ? "1 resposta" : `${String(count)} respostas`,
    points: (count) =>
      `Seus pontos: ${String(count)} · Votar contra custa 1 ponto.`,
    noPoints: "Você não tem mais pontos para votar contra.",
    votes: "votos",
    voteButtons: {
      up: (title) => `Votar a favor (${title})`,
      down: (title) => `Votar contra (${title})`,
    },
    voted: {
      up: (title) => `Você votou a favor de "${title}"`,
      down: (title) => `Você votou contra "${title}"`,
    },
    voteRemoved: "Voto retirado",
    pointSpent: "1 ponto gasto",
    pointBack: "1 ponto de volta",
  },
};
