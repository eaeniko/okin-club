import { describe, expect, it } from "vitest";
import {
  countVotes,
  INITIAL_REPLIES,
  toggleHelpful,
  vote,
  type ForumState,
} from "./reply-votes";

function countAna(state: ForumState) {
  return countVotes(state.ana);
}

describe("forum state", () => {
  it("AC-10: a vote up counts one more, and the same vote again takes it back", () => {
    const up = vote(INITIAL_REPLIES, "ana", "up");

    expect(countAna(INITIAL_REPLIES)).toBe(14);
    expect(countAna(up)).toBe(15);
    expect(vote(up, "ana", "up")).toEqual(INITIAL_REPLIES);
  });

  it("AC-10: a vote down counts one less, and the same vote again takes it back", () => {
    const down = vote(INITIAL_REPLIES, "ana", "down");

    expect(countAna(down)).toBe(13);
    expect(vote(down, "ana", "down")).toEqual(INITIAL_REPLIES);
  });

  it("AC-10: the opposite vote takes the place of the first one", () => {
    const up = vote(INITIAL_REPLIES, "ana", "up");
    const swapped = vote(up, "ana", "down");

    expect(countAna(swapped)).toBe(13);
    expect(countAna(vote(swapped, "ana", "up"))).toBe(15);
  });

  it("AC-10: marking as helpful twice gives the reply back, and no other reply changes", () => {
    const helpful = toggleHelpful(INITIAL_REPLIES, "bia");

    expect(helpful).toEqual({
      ...INITIAL_REPLIES,
      bia: { ...INITIAL_REPLIES.bia, isHelpful: true },
    });
    expect(toggleHelpful(helpful, "bia")).toEqual(INITIAL_REPLIES);
  });
});
