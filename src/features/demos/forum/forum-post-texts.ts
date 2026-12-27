import type { Locale } from "@/lib/locales";
import type { Post } from "./forum-posts";

type PostTexts = Readonly<{ title: string; body: string; age: string }>;

// By the id of the sample post.
const POST_TEXTS: Readonly<
  Record<Locale, Readonly<Record<string, PostTexts>>>
> = {
  en: {
    nina: {
      title: "Flashcards or summaries for vocabulary?",
      body: "I switch every week and remember neither.",
      age: "20 min",
    },
    marina: {
      title: "How do you plan the week without being hard on yourself?",
      body: "I planned it all on Sunday and gave up by Wednesday.",
      age: "2 h",
    },
    rafa: {
      title: "I drew my first pixel art of the Oki",
      body: "It took two evenings. Tips are welcome!",
      age: "5 h",
    },
    leo: {
      title: "How do you go back to a course after a break?",
      body: "Two weeks off and now every lesson feels heavy.",
      age: "yesterday",
    },
    ju: {
      title: "Finished a long sci-fi series. What next?",
      body: "I liked the politics more than the battles.",
      age: "yesterday",
    },
  },
  pt: {
    nina: {
      title: "Flashcards ou resumos para vocabulário?",
      body: "Troco toda semana e não lembro de nenhum.",
      age: "20 min",
    },
    marina: {
      title: "Como vocês planejam a semana sem se cobrar demais?",
      body: "Planejei tudo no domingo e na quarta já tinha desistido.",
      age: "2 h",
    },
    rafa: {
      title: "Fiz meu primeiro pixel art do Oki",
      body: "Levei duas noites. Aceito dicas!",
      age: "5 h",
    },
    leo: {
      title: "Como vocês voltam para um curso depois de uma pausa?",
      body: "Duas semanas parado e agora toda aula parece pesada.",
      age: "ontem",
    },
    ju: {
      title: "Terminei uma série longa de ficção científica. E agora?",
      body: "Gostei mais da política do que das batalhas.",
      age: "ontem",
    },
  },
};

export function readPostTexts(locale: Locale, { id }: Post) {
  const texts = POST_TEXTS[locale][id];
  if (!texts) throw new Error(`No words for the post ${id}`);
  return texts;
}
