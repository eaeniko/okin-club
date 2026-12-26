import { describe, expect, it } from "vitest";
import {
  addReply,
  addTopic,
  countMission,
  countPoints,
  countVotes,
  INITIAL_FORUM,
  isMissionReached,
  isOwn,
  toggleHelpful,
  vote,
  type ForumState,
} from "./forum-state";
import type { Post } from "./forum-posts";

const TOPIC = {
  community: "study",
  tag: "question",
  title: "My topic",
  body: "",
} as const;

function findPost(state: ForumState, postId: string): Post {
  const post = state.posts.find(({ id }) => id === postId);
  if (!post) throw new Error(`No post ${postId}`);
  return post;
}

function votesOf(state: ForumState, postId: string) {
  return countVotes(findPost(state, postId));
}

function spendEveryPoint() {
  return INITIAL_FORUM.posts.reduce(
    (state, { id }) => vote(state, id, "down"),
    INITIAL_FORUM,
  );
}

function markReplies(state: ForumState, amount: number) {
  return state.posts
    .flatMap(({ id, replies }) => replies.map((reply) => [id, reply.id]))
    .slice(0, amount)
    .reduce(
      (marked, [postId = "", replyId = ""]) =>
        toggleHelpful(marked, postId, replyId),
      state,
    );
}

describe("votes and points", () => {
  it("AC-5: a vote counts once, and the same one again takes it back", () => {
    const up = vote(INITIAL_FORUM, "marina", "up");

    expect(votesOf(INITIAL_FORUM, "marina")).toBe(41);
    expect(votesOf(up, "marina")).toBe(42);
    expect(vote(up, "marina", "up")).toEqual(INITIAL_FORUM);
  });

  it("AC-5: the opposite vote takes the place of the first one", () => {
    const up = vote(INITIAL_FORUM, "marina", "up");

    expect(votesOf(vote(up, "marina", "down"), "marina")).toBe(40);
  });

  it("AC-5b: a vote up is free and a vote down costs one of 5 points", () => {
    expect(countPoints(INITIAL_FORUM)).toBe(5);
    expect(countPoints(vote(INITIAL_FORUM, "marina", "up"))).toBe(5);
    expect(countPoints(vote(INITIAL_FORUM, "marina", "down"))).toBe(4);
  });

  it("AC-5b: the point comes back when the vote is taken back or turned up", () => {
    const down = vote(INITIAL_FORUM, "marina", "down");

    expect(countPoints(vote(down, "marina", "down"))).toBe(5);
    expect(countPoints(vote(down, "marina", "up"))).toBe(5);
  });

  it("AC-5b: with no point left, a vote down is refused, from an up vote too", () => {
    const spent = spendEveryPoint();
    const extra = { ...findPost(INITIAL_FORUM, "marina"), id: "extra" };
    const state: ForumState = {
      posts: [extra, { ...extra, id: "liked", ownVote: "up" }, ...spent.posts],
    };

    expect(countPoints(state)).toBe(0);
    expect(vote(state, "extra", "down")).toBe(state);
    expect(vote(state, "liked", "down")).toBe(state);
    expect(votesOf(vote(state, "extra", "up"), "extra")).toBe(42);
  });

  it("AC-5b: with no point left, a vote down can still be taken back", () => {
    expect(countPoints(vote(spendEveryPoint(), "marina", "down"))).toBe(1);
  });

  it("AC-8: nobody votes on their own post", () => {
    const state = addTopic(INITIAL_FORUM, TOPIC);
    const ownId = state.posts[0]?.id ?? "";

    expect(vote(state, ownId, "up")).toBe(state);
    expect(vote(state, ownId, "down")).toBe(state);
  });
});

describe("this helped and the mission", () => {
  it("AC-8: a mark adds 1 to the mission and the same mark takes it back", () => {
    const marked = toggleHelpful(INITIAL_FORUM, "marina", "marina-rafa");

    expect(countMission(INITIAL_FORUM)).toBe(46);
    expect(countMission(marked)).toBe(47);
    expect(toggleHelpful(marked, "marina", "marina-rafa")).toEqual(
      INITIAL_FORUM,
    );
  });

  it("AC-8: nobody marks their own reply", () => {
    const state = addReply(INITIAL_FORUM, "nina", "Mine");
    const replyId = findPost(state, "nina").replies[0]?.id ?? "";

    expect(toggleHelpful(state, "nina", replyId)).toBe(state);
  });

  it("AC-9: only the step to 50 reaches the mission, every time it is crossed", () => {
    const [at49, at50, at51] = [3, 4, 5].map((amount) =>
      markReplies(INITIAL_FORUM, amount),
    ) as [ForumState, ForumState, ForumState];

    expect(countMission(at51)).toBe(51);
    expect(isMissionReached(INITIAL_FORUM, at49)).toBe(false);
    expect(isMissionReached(at49, at50)).toBe(true);
    expect(isMissionReached(at50, at51)).toBe(false);
    expect(isMissionReached(at50, at49)).toBe(false);
  });
});

describe("what the person writes", () => {
  it("AC-10: a new topic comes first, by the person, with no vote and no reply", () => {
    const [topic, ...others] = addTopic(INITIAL_FORUM, {
      ...TOPIC,
      title: "  My topic ",
      body: "one\n\n\n\ntwo",
    }).posts;

    expect(topic).toMatchObject({
      community: "study",
      tag: "question",
      written: { title: "My topic", body: "one\n\ntwo" },
      votesOfOthers: 0,
      replies: [],
    });
    expect(topic && isOwn(topic)).toBe(true);
    expect(others).toEqual(INITIAL_FORUM.posts);
  });

  it("AC-11: a new reply goes last, and only in its post", () => {
    const state = addReply(INITIAL_FORUM, "leo", " Same here. ");
    const { replies } = findPost(state, "leo");

    expect(replies).toHaveLength(4);
    expect(replies.at(-1)).toMatchObject({ written: "Same here." });
    expect(findPost(state, "ju")).toBe(findPost(INITIAL_FORUM, "ju"));
  });

  it("AC-12: an empty title or reply adds nothing", () => {
    expect(addTopic(INITIAL_FORUM, { ...TOPIC, title: " \n " })).toBe(
      INITIAL_FORUM,
    );
    expect(addReply(INITIAL_FORUM, "leo", "  ")).toBe(INITIAL_FORUM);
  });

  it("AC-12: the title, the body and the reply are cut at 80, 500 and 300", () => {
    const long = "a".repeat(600);
    const state = addReply(
      addTopic(INITIAL_FORUM, { ...TOPIC, title: long, body: long }),
      "leo",
      long,
    );

    expect(state.posts[0]?.written?.title).toHaveLength(80);
    expect(state.posts[0]?.written?.body).toHaveLength(500);
    expect(findPost(state, "leo").replies.at(-1)?.written).toHaveLength(300);
  });

  it("every post and every reply of a post has an id of its own", () => {
    const state = [1, 2].reduce(
      (forum) => addReply(addTopic(forum, TOPIC), "leo", "Hi"),
      INITIAL_FORUM,
    );
    const postIds = state.posts.map(({ id }) => id);
    const replyIds = findPost(state, "leo").replies.map(({ id }) => id);

    expect(new Set(postIds).size).toBe(7);
    expect(new Set(replyIds).size).toBe(5);
  });
});
