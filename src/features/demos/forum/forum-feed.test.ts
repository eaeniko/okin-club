import { describe, expect, it } from "vitest";
import { listPosts } from "./forum-feed";
import { SAMPLE_POSTS } from "./forum-posts";
import { addReply, addTopic, INITIAL_FORUM } from "./forum-state";

function listIds(...options: Parameters<typeof listPosts>) {
  return listPosts(...options).map(({ id }) => id);
}

describe("listPosts", () => {
  it("AC-3: newest first", () => {
    expect(listIds(SAMPLE_POSTS, "all", "newest")).toEqual([
      "nina",
      "marina",
      "rafa",
      "leo",
      "ju",
    ]);
  });

  it("AC-3: most voted first", () => {
    expect(listIds(SAMPLE_POSTS, "all", "top")).toEqual([
      "rafa",
      "marina",
      "leo",
      "ju",
      "nina",
    ]);
  });

  it("AC-3: a tie in most voted goes to the newest", () => {
    const tied = SAMPLE_POSTS.map((post) => ({ ...post, votesOfOthers: 7 }));

    expect(listIds(tied, "all", "top")).toEqual(listIds(tied, "all", "newest"));
  });

  it("AC-2: a community shows only its own posts", () => {
    expect(listIds(SAMPLE_POSTS, "study", "top")).toEqual(["leo", "nina"]);
  });

  it("AC-3, AC-11: a post waits for a reply until it gets one", () => {
    expect(listIds(SAMPLE_POSTS, "all", "waiting")).toEqual(["nina"]);
    const { posts } = addReply(INITIAL_FORUM, "nina", "Flashcards");

    expect(listIds(posts, "all", "waiting")).toEqual([]);
  });

  it("AC-10: a new topic is the first in newest and in waiting", () => {
    const { posts } = addTopic(INITIAL_FORUM, {
      community: "reading",
      tag: "tip",
      title: "Mine",
      body: "",
    });
    const ownId = posts[0]?.id;

    expect(listIds(posts, "all", "newest")[0]).toBe(ownId);
    expect(listIds(posts, "reading", "newest")[0]).toBe(ownId);
    expect(listIds(posts, "all", "waiting")).toEqual([ownId, "nina"]);
  });
});
