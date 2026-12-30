"use client";

import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import type { ReactionKind } from "@/lib/effects/reaction-kinds";
import type { DemoProps } from "../demo-registry";
import {
  countVotes,
  INITIAL_REPLIES,
  REPLY_IDS,
  toggleHelpful,
  vote,
  type ReplyId,
  type VoteDirection,
} from "./forum-state";
import { FORUM_TEXTS, REPLY_AUTHORS, TOPIC_AUTHOR } from "./forum-texts";
import { ReplyCard } from "./reply-card";

// What the stage needs around the demo, in the same download (demo-registry.ts).
export { ReactionLayer } from "@/components/ui/reaction-layer";
export { DemoLanding } from "../demo-landing";

// A vote against is something small, not something taken back.
const VOTE_KINDS: Record<VoteDirection, ReactionKind> = {
  up: "complete",
  down: "save",
};

function writeChange(change: number) {
  return `${change < 0 ? "−" : "+"}${String(Math.abs(change))}`;
}

export default function ForumDemo({ locale }: DemoProps) {
  const texts = FORUM_TEXTS[locale];
  const react = useReaction();
  const [state, setState] = useState(INITIAL_REPLIES);

  function castVote(
    replyId: ReplyId,
    direction: VoteDirection,
    votes: Element,
  ) {
    const next = vote(state, replyId, direction);
    setState(next);
    const { ownVote } = next[replyId];
    const count = countVotes(next[replyId]);
    const result =
      ownVote === null ? texts.voteTakenBack : texts.voted[ownVote];
    react(votes, {
      kind: ownVote === null ? "undo" : VOTE_KINDS[ownVote],
      gain: writeChange(count - countVotes(state[replyId])),
      message: `${result} ${texts.votes(REPLY_AUTHORS[replyId], count)}`,
    });
  }

  function markHelpful(replyId: ReplyId, button: HTMLButtonElement) {
    const next = toggleHelpful(state, replyId);
    setState(next);
    const { isHelpful } = next[replyId];
    const author = REPLY_AUTHORS[replyId];
    react(button, {
      kind: isHelpful ? "save" : "undo",
      gain: isHelpful ? texts.thanksGain : texts.unmarkedGain,
      message: isHelpful ? texts.thanks(author) : texts.unmarked(author),
    });
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="product-light flex flex-col gap-2 rounded-3xl border border-border bg-card p-4 scene:p-6">
        <p className="flex flex-wrap justify-between gap-x-4 text-sm text-muted-foreground">
          <span>{TOPIC_AUTHOR}</span>
          <span>{texts.replyCount}</span>
        </p>
        <h3 className="text-2xl leading-snug font-semibold text-balance max-[19rem]:text-lg">
          {texts.topic}
        </h3>
      </div>
      <ul className="flex flex-col gap-3">
        {REPLY_IDS.map((replyId) => (
          <ReplyCard
            key={replyId}
            locale={locale}
            replyId={replyId}
            reply={state[replyId]}
            onVote={(direction, votes) => {
              castVote(replyId, direction, votes);
            }}
            onToggleHelpful={(button) => {
              markHelpful(replyId, button);
            }}
          />
        ))}
      </ul>
    </div>
  );
}
