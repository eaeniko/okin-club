import { cleanText } from "../written-text";
import {
  SAMPLE_POSTS,
  type CommunityId,
  type Post,
  type Reply,
  type TagId,
  type VoteDirection,
} from "./forum-posts";

// The points and the mission are not here: they are counted from the votes and
// the marks, so they can never disagree with them.
export type ForumState = Readonly<{ posts: readonly Post[] }>;

export const INITIAL_FORUM: ForumState = { posts: SAMPLE_POSTS };
export const MISSION_GOAL = 50;

const TITLE_MAX = 80;
const BODY_MAX = 500;
const REPLY_MAX = 300;

// Fewer than the sample posts: or nobody would ever see what happens with none left.
const FIRST_POINTS = 3;
const HELPED_BEFORE = 46;
const OWN_AUTHOR = "you";
const VOTE_VALUES: Record<VoteDirection, number> = { up: 1, down: -1 };

export function isOwn({ author }: Post | Reply) {
  return author === OWN_AUTHOR;
}

export function countVotes({ votesOfOthers, ownVote }: Post) {
  return votesOfOthers + (ownVote === null ? 0 : VOTE_VALUES[ownVote]);
}

export function countPoints({ posts }: ForumState) {
  const spent = posts.filter(({ ownVote }) => ownVote === "down");
  return FIRST_POINTS - spent.length;
}

export function countMission({ posts }: ForumState) {
  const marked = posts
    .flatMap(({ replies }) => replies)
    .filter(({ isHelpful }) => isHelpful);
  return HELPED_BEFORE + marked.length;
}

export function isMissionReached(before: ForumState, after: ForumState) {
  return (
    countMission(before) < MISSION_GOAL && countMission(after) >= MISSION_GOAL
  );
}

function replacePost(state: ForumState, changed: Post): ForumState {
  return {
    posts: state.posts.map((post) => (post.id === changed.id ? changed : post)),
  };
}

export function vote(
  state: ForumState,
  postId: string,
  direction: VoteDirection,
): ForumState {
  const post = state.posts.find(({ id }) => id === postId);
  if (!post || isOwn(post)) return state;
  const ownVote = post.ownVote === direction ? null : direction;
  if (ownVote === "down" && countPoints(state) === 0) return state;
  return replacePost(state, { ...post, ownVote });
}

export function toggleHelpful(
  state: ForumState,
  postId: string,
  replyId: string,
): ForumState {
  const post = state.posts.find(({ id }) => id === postId);
  const marked = post?.replies.find(({ id }) => id === replyId);
  if (!post || !marked || isOwn(marked)) return state;
  const replies = post.replies.map((reply) =>
    reply === marked ? { ...reply, isHelpful: !reply.isHelpful } : reply,
  );
  return replacePost(state, { ...post, replies });
}

type NewTopic = Readonly<{
  community: CommunityId;
  tag: TagId;
  title: string;
  body: string;
}>;

export function addTopic(
  state: ForumState,
  { community, tag, title, body }: NewTopic,
): ForumState {
  const written = {
    title: cleanText(title, TITLE_MAX),
    body: cleanText(body, BODY_MAX),
  };
  if (written.title === "") return state;
  const topic: Post = {
    id: `own-topic-${String(state.posts.length)}`,
    community,
    tag,
    author: OWN_AUTHOR,
    written,
    votesOfOthers: 0,
    ownVote: null,
    replies: [],
  };
  return { posts: [topic, ...state.posts] };
}

export function addReply(
  state: ForumState,
  postId: string,
  typed: string,
): ForumState {
  const post = state.posts.find(({ id }) => id === postId);
  const written = cleanText(typed, REPLY_MAX);
  if (!post || written === "") return state;
  const reply: Reply = {
    id: `${postId}-own-${String(post.replies.length)}`,
    author: OWN_AUTHOR,
    written,
    isHelpful: false,
  };
  return replacePost(state, { ...post, replies: [...post.replies, reply] });
}
