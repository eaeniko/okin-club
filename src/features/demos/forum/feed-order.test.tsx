import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ForumDemo from "./forum-demo";
import type * as ForumPosts from "./forum-posts";

const NEWEST = "Flashcards or summaries for vocabulary?";
const OLDEST = "Finished a long sci-fi series. What next?";

vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => vi.fn(),
}));
// The sample posts are too far apart for one vote to change their order: here all of them are tied.
vi.mock("./forum-posts", async (importOriginal) => {
  const { SAMPLE_POSTS } = await importOriginal<typeof ForumPosts>();
  return {
    SAMPLE_POSTS: SAMPLE_POSTS.map((post) => ({
      ...post,
      votesOfOthers: 41,
    })),
  };
});

function readFirstTitle() {
  return screen.getAllByRole("heading", { level: 3 })[0]?.textContent;
}

describe("the order of the feed", () => {
  it.each(["Most voted", "All"])(
    "D-03: a vote moves no post, and pressing %s again does",
    (choice) => {
      render(<ForumDemo locale="en" />);
      expect(readFirstTitle()).toBe(NEWEST);

      fireEvent.click(
        screen.getByRole("button", { name: `Vote up (${OLDEST})` }),
      );
      expect(readFirstTitle()).toBe(NEWEST);

      fireEvent.click(screen.getByRole("button", { name: choice }));
      expect(readFirstTitle()).toBe(OLDEST);
    },
  );
});
