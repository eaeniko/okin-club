// What the person is reading and watching, besides the shelf.
export const BOOK_ID = "dune-book";
export const BOOK_PAGES = 412;
const PAGES_PER_CHAPTER = 25;

// One season of each series: how many episodes it has.
export const SEASONS = [
  { id: "arcane-series", season: 2, episodes: 9 },
  { id: "witcher-series", season: 1, episodes: 8 },
  { id: "sherlock-series", season: 1, episodes: 3 },
] as const;
export type SeriesId = (typeof SEASONS)[number]["id"];

export type Diary = Readonly<{
  page: number;
  stars: number;
  episodes: Readonly<Record<SeriesId, number>>;
}>;

export const INITIAL_DIARY: Diary = {
  page: 312,
  stars: 4,
  episodes: { "arcane-series": 8, "witcher-series": 5, "sherlock-series": 0 },
};

export const TOP_TITLES = [
  "chihiro-film",
  "knight-game",
  "dune-book",
  "arcane-series",
] as const;

export const PAST_ENTRIES = [
  { id: "stardew-game", stars: 5 },
  { id: "prince-film", stars: 4 },
  { id: "hobbit-book", stars: 5 },
] as const;
export type PastEntryId = (typeof PAST_ENTRIES)[number]["id"];

export function countEpisodes(series: SeriesId) {
  return SEASONS.find(({ id }) => id === series)?.episodes ?? 0;
}

export function isBookOver({ page }: Diary) {
  return page >= BOOK_PAGES;
}

export function addPages(diary: Diary): Diary {
  return {
    ...diary,
    page: Math.min(BOOK_PAGES, diary.page + PAGES_PER_CHAPTER),
  };
}

export function isSeasonOver({ episodes }: Diary, series: SeriesId) {
  return episodes[series] >= countEpisodes(series);
}

export function isWatching(diary: Diary, series: SeriesId) {
  return diary.episodes[series] > 0 && !isSeasonOver(diary, series);
}

export function addEpisode(diary: Diary, series: SeriesId): Diary {
  if (isSeasonOver(diary, series)) return diary;
  const { episodes } = diary;
  return {
    ...diary,
    episodes: { ...episodes, [series]: episodes[series] + 1 },
  };
}

const YEAR_BEFORE = { book: 14, film: 31, game: 9, series: 212 };

// "series" counts episodes.
export function yearTotals(diary: Diary) {
  const watched = SEASONS.reduce(
    (sum, { id }) => sum + diary.episodes[id] - INITIAL_DIARY.episodes[id],
    0,
  );
  return {
    ...YEAR_BEFORE,
    book: YEAR_BEFORE.book + (isBookOver(diary) ? 1 : 0),
    series: YEAR_BEFORE.series + watched,
  };
}
