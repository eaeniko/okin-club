import type { StaticImageData } from "next/image";
import arcaneSeries from "./covers/arcane-series.webp";
import chihiroFilm from "./covers/chihiro-film.webp";
import duneBook from "./covers/dune-book.webp";
import duneFilm from "./covers/dune-film.webp";
import hobbitBook from "./covers/hobbit-book.webp";
import knightGame from "./covers/knight-game.webp";
import princeBook from "./covers/prince-book.webp";
import princeFilm from "./covers/prince-film.webp";
import sherlockSeries from "./covers/sherlock-series.webp";
import stardewGame from "./covers/stardew-game.webp";
import witcherBook from "./covers/witcher-book.webp";
import witcherGame from "./covers/witcher-game.webp";
import witcherSeries from "./covers/witcher-series.webp";
import zeldaBook from "./covers/zelda-book.webp";
import zeldaGame from "./covers/zelda-game.webp";

// Free photos of the theme of each work, not its official cover (ASSETS.md).
export const TITLE_PICTURES: Readonly<Record<string, StaticImageData>> = {
  "dune-book": duneBook,
  "dune-film": duneFilm,
  "witcher-book": witcherBook,
  "witcher-game": witcherGame,
  "witcher-series": witcherSeries,
  "zelda-game": zeldaGame,
  "zelda-book": zeldaBook,
  "hobbit-book": hobbitBook,
  "prince-book": princeBook,
  "prince-film": princeFilm,
  "chihiro-film": chihiroFilm,
  "stardew-game": stardewGame,
  "knight-game": knightGame,
  "arcane-series": arcaneSeries,
  "sherlock-series": sherlockSeries,
};
