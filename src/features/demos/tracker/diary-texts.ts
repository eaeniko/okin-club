import type { Locale } from "@/lib/locales";
import type { PastEntryId } from "./diary-state";
import type { TitleKind } from "./tracker-state";

export type TrackerScreen =
  "search" | "diary" | "episodes" | "profile" | "year";

type DiaryTexts = {
  screensLabel: string;
  screens: Record<TrackerScreen, string>;
  reading: string;
  pages: (page: number, total: number) => string;
  readChapter: string;
  bookOver: string;
  chapterGain: string;
  yourStars: string;
  stars: (count: number) => string;
  before: string;
  past: Record<PastEntryId, { when: string; note: string }>;
  season: (season: number) => string;
  episodes: (done: number, total: number) => string;
  watchEpisode: string;
  episodeGain: string;
  seasonOver: string;
  watching: string;
  wanted: string;
  finished: string;
  topTitle: string;
  topHint: string;
  yearTitle: string;
  totals: Record<TitleKind, string>;
  monthsTitle: string;
};

export const DIARY_TEXTS: Record<Locale, DiaryTexts> = {
  en: {
    screensLabel: "Screens of Tracker",
    screens: {
      search: "Search",
      diary: "Diary",
      episodes: "Episodes",
      profile: "Profile",
      year: "Your year",
    },
    reading: "Reading now",
    pages: (page, total) => `Page ${String(page)} of ${String(total)}`,
    readChapter: "+25 pages",
    bookOver: "Book finished!",
    chapterGain: "+25",
    yourStars: "Your stars",
    stars: (count) => (count === 1 ? "1 star" : `${String(count)} stars`),
    before: "Before that",
    past: {
      "stardew-game": { when: "Yesterday", note: "First harvest of the year." },
      "prince-film": { when: "Sunday", note: "Watched with the family." },
      "hobbit-book": { when: "Last week", note: "Read it again, still great." },
    },
    season: (season) => `Season ${String(season)}`,
    episodes: (done, total) => `${String(done)} of ${String(total)} episodes`,
    watchEpisode: "+1 episode",
    episodeGain: "+1",
    seasonOver: "Season finished!",
    watching: "Watching",
    wanted: "Want to watch",
    finished: "Finished",
    topTitle: "Top 4 of your life",
    topHint: "Book, film, game and series, all in the same list.",
    yearTitle: "Your year so far",
    totals: { book: "books", film: "films", game: "games", series: "episodes" },
    monthsTitle: "Finished each month",
  },
  pt: {
    screensLabel: "Telas do Tracker",
    screens: {
      search: "Busca",
      diary: "Diário",
      episodes: "Episódios",
      profile: "Perfil",
      year: "Seu ano",
    },
    reading: "Lendo agora",
    pages: (page, total) => `Página ${String(page)} de ${String(total)}`,
    readChapter: "+25 páginas",
    bookOver: "Livro terminado!",
    chapterGain: "+25",
    yourStars: "Suas estrelas",
    stars: (count) => (count === 1 ? "1 estrela" : `${String(count)} estrelas`),
    before: "Antes disso",
    past: {
      "stardew-game": { when: "Ontem", note: "Primeira colheita do ano." },
      "prince-film": { when: "Domingo", note: "Visto com a família." },
      "hobbit-book": {
        when: "Semana passada",
        note: "Reli, e continua ótimo.",
      },
    },
    season: (season) => `Temporada ${String(season)}`,
    episodes: (done, total) => `${String(done)} de ${String(total)} episódios`,
    watchEpisode: "+1 episódio",
    episodeGain: "+1",
    seasonOver: "Temporada terminada!",
    watching: "Vendo",
    wanted: "Quero ver",
    finished: "Terminei",
    topTitle: "Top 4 da vida",
    topHint: "Livro, filme, jogo e série, tudo na mesma lista.",
    yearTitle: "Seu ano até aqui",
    totals: {
      book: "livros",
      film: "filmes",
      game: "jogos",
      series: "episódios",
    },
    monthsTitle: "Terminados em cada mês",
  },
};
