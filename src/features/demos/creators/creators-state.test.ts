import { describe, expect, it } from "vitest";
import {
  advance,
  INITIAL_VIDEOS,
  placeOnBoard,
  readCreatorScore,
  VIDEO_IDS,
  type VideosState,
} from "./creators-state";

function publish(state: VideosState) {
  let current = state;
  for (let step = 0; step < 3; step += 1) current = advance(current, "relax");
  return current;
}

describe("creators state", () => {
  it("AC-10: it starts with a video in each of the first three stages", () => {
    expect(new Set(Object.values(INITIAL_VIDEOS))).toEqual(
      new Set(["idea", "recording", "editing"]),
    );
    expect(readCreatorScore(INITIAL_VIDEOS)).toEqual({ level: 3, xp: 150 });
  });

  it("AC-21: the videos are read in the order of the stages they start in", () => {
    expect(VIDEO_IDS.map((id) => INITIAL_VIDEOS[id])).toEqual([
      "idea",
      "recording",
      "editing",
    ]);
  });

  it("AC-10: advancing moves one video one stage, without XP", () => {
    const after = advance(INITIAL_VIDEOS, "oneHour");

    expect(after).toEqual({ ...INITIAL_VIDEOS, oneHour: "recording" });
    expect(readCreatorScore(after)).toEqual(readCreatorScore(INITIAL_VIDEOS));
  });

  it("AC-10: publishing gives 50 XP, and 200 XP make a level", () => {
    const one = advance(INITIAL_VIDEOS, "desk");

    expect(one.desk).toBe("published");
    expect(readCreatorScore(one)).toEqual({ level: 4, xp: 0 });
    expect(readCreatorScore(publish(one))).toEqual({ level: 4, xp: 50 });
  });

  it("AC-10: a published video does not move, and gives no more XP", () => {
    const published = publish(INITIAL_VIDEOS);

    expect(advance(published, "relax")).toBe(published);
  });

  it("AC-10: on the board, videos in the same stage go one under the other", () => {
    const together = advance(INITIAL_VIDEOS, "oneHour");

    expect(placeOnBoard(together, "oneHour")).toEqual({ column: 2, row: 1 });
    expect(placeOnBoard(together, "relax")).toEqual({ column: 2, row: 2 });
    expect(placeOnBoard(together, "desk")).toEqual({ column: 3, row: 1 });
  });
});
