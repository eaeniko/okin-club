"use client";

import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import type { Reaction, ReactionKind } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import type { DemoProps } from "../demo-registry";
import { FeedScreen, type FeedView } from "./feed-screen";
import {
  FIRST_CHOICE,
  listPosts,
  type FeedCommunity,
  type FeedOrder,
} from "./forum-feed";
import { readPostTexts } from "./forum-post-texts";
import type { Post, VoteDirection } from "./forum-posts";
import {
  countPoints,
  countVotes,
  INITIAL_FORUM,
  vote,
  type ForumState,
} from "./forum-state";
import { FORUM_TEXTS } from "./forum-texts";

// What the stage needs around the demo, in the same download (demo-registry.ts).
export { ReactionLayer } from "@/components/ui/reaction-layer";
export { DemoLanding } from "../demo-landing";

// A vote down is something small, not something taken back.
const VOTE_KINDS: Record<VoteDirection, ReactionKind> = {
  up: "complete",
  down: "save",
};

// The posts are chosen here and not at each drawing: a vote never moves the list under the finger.
function createView(
  { posts }: ForumState,
  community: FeedCommunity,
  order: FeedOrder,
): FeedView {
  const postIds = listPosts(posts, community, order).map(({ id }) => id);
  return { community, order, postIds };
}

function writeChange(change: number) {
  return `${change < 0 ? "−" : "+"}${String(Math.abs(change))}`;
}

function describeVote(
  locale: Locale,
  before: Post,
  after: Post,
  pointChange: number,
): Reaction {
  const texts = FORUM_TEXTS[locale];
  const { ownVote } = after;
  const score = countVotes(after);
  const result =
    ownVote === null
      ? texts.voteRemoved
      : texts.voted[ownVote](readPostTexts(locale, after).title);
  const parts = [`${result}: ${String(score)} ${texts.votes}`];
  if (pointChange < 0) parts.push(texts.pointSpent);
  if (pointChange > 0) parts.push(texts.pointBack);
  return {
    kind: ownVote === null ? "undo" : VOTE_KINDS[ownVote],
    gain: writeChange(score - countVotes(before)),
    message: `${parts.join(", ")}.`,
  };
}

export default function ForumDemo({ locale }: DemoProps) {
  const react = useReaction();
  const [forum, setForum] = useState(INITIAL_FORUM);
  const [view, setView] = useState(() =>
    createView(INITIAL_FORUM, FIRST_CHOICE.community, FIRST_CHOICE.order),
  );

  function castVote(postId: string, direction: VoteDirection, votes: Element) {
    const next = vote(forum, postId, direction);
    const before = forum.posts.find(({ id }) => id === postId);
    const after = next.posts.find(({ id }) => id === postId);
    if (next === forum || !before || !after) return;
    setForum(next);
    const pointChange = countPoints(next) - countPoints(forum);
    react(votes, describeVote(locale, before, after, pointChange));
  }

  return (
    <FeedScreen
      locale={locale}
      forum={forum}
      view={view}
      onChoose={(community, order) => {
        setView(createView(forum, community, order));
      }}
      onVote={castVote}
    />
  );
}
