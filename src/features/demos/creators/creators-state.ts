// From the first to the last.
export const STAGES = ["idea", "recording", "editing", "published"] as const;
export type Stage = (typeof STAGES)[number];

// In the order they are read: the stages they start in, like the columns of the board.
export const VIDEO_IDS = ["oneHour", "relax", "desk"] as const;
export type VideoId = (typeof VIDEO_IDS)[number];

export type VideosState = Readonly<Record<VideoId, Stage>>;

export const INITIAL_VIDEOS: VideosState = {
  oneHour: "idea",
  relax: "recording",
  desk: "editing",
};

export const PUBLISHING_XP = 50;
export const CREATOR_LEVEL_XP = 200;
// What the sample creator had before the videos on the screen.
const EARLIER_XP = 550;

export function advance(state: VideosState, videoId: VideoId): VideosState {
  const next = STAGES[STAGES.indexOf(state[videoId]) + 1];
  return next ? { ...state, [videoId]: next } : state;
}

export function readCreatorScore(state: VideosState) {
  const published = VIDEO_IDS.filter((id) => state[id] === "published").length;
  const totalXp = EARLIER_XP + published * PUBLISHING_XP;
  return {
    level: Math.floor(totalXp / CREATOR_LEVEL_XP) + 1,
    xp: totalXp % CREATOR_LEVEL_XP,
  };
}

// The column is the stage; the row comes after the videos of the same stage that are before it.
export function placeOnBoard(state: VideosState, videoId: VideoId) {
  const stage = state[videoId];
  const sameStage = VIDEO_IDS.filter((id) => state[id] === stage);
  return {
    column: STAGES.indexOf(stage) + 1,
    row: sameStage.indexOf(videoId) + 1,
  };
}
