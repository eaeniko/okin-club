import type { CommunityId, Post } from "./forum-posts";
import { countVotes } from "./forum-state";

export type FeedOrder = "top" | "newest" | "waiting";
export type FeedCommunity = CommunityId | "all";

// What the demo opens on, and so what its picture on the landing shows.
export const FIRST_CHOICE = {
  community: "all",
  order: "top",
} as const satisfies { community: FeedCommunity; order: FeedOrder };

// The posts arrive newest first and the sort keeps that order between equals, so
// a tie goes to the newest.
export function listPosts(
  posts: readonly Post[],
  community: FeedCommunity,
  order: FeedOrder,
) {
  const shown = posts.filter(
    (post) =>
      (community === "all" || post.community === community) &&
      (order !== "waiting" || post.replies.length === 0),
  );
  if (order !== "top") return shown;
  return shown.toSorted((one, other) => countVotes(other) - countVotes(one));
}
