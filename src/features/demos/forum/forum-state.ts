export const REPLY_IDS = ["ana", "rafa", "bia"] as const;
export type ReplyId = (typeof REPLY_IDS)[number];

export type VoteDirection = "up" | "down";
export type Reply = Readonly<{
  votesOfOthers: number;
  ownVote: VoteDirection | null;
  isHelpful: boolean;
}>;
export type ForumState = Readonly<Record<ReplyId, Reply>>;

export const INITIAL_REPLIES: ForumState = {
  ana: { votesOfOthers: 14, ownVote: null, isHelpful: false },
  rafa: { votesOfOthers: 8, ownVote: "up", isHelpful: true },
  bia: { votesOfOthers: 6, ownVote: null, isHelpful: false },
};

const VOTE_VALUES: Record<VoteDirection, number> = { up: 1, down: -1 };

// The person's vote is kept apart from the others', so it can never count twice.
export function countVotes({ votesOfOthers, ownVote }: Reply) {
  return votesOfOthers + (ownVote === null ? 0 : VOTE_VALUES[ownVote]);
}

export function vote(
  state: ForumState,
  replyId: ReplyId,
  direction: VoteDirection,
): ForumState {
  const reply = state[replyId];
  const ownVote = reply.ownVote === direction ? null : direction;
  return { ...state, [replyId]: { ...reply, ownVote } };
}

export function toggleHelpful(state: ForumState, replyId: ReplyId): ForumState {
  const reply = state[replyId];
  return { ...state, [replyId]: { ...reply, isHelpful: !reply.isHelpful } };
}
