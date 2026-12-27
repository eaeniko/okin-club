import { useId } from "react";
import { ChoiceButtons } from "../choice-buttons";
import type { DemoProps } from "../demo-registry";
import { CoinPurse } from "./coin-purse";
import type { FeedCommunity, FeedOrder } from "./forum-feed";
import type { VoteDirection } from "./forum-posts";
import { ForumSquare } from "./forum-square";
import { countPoints, type ForumState } from "./forum-state";
import { FORUM_TEXTS } from "./forum-texts";
import { PostCard } from "./post-card";

const COMMUNITIES: readonly FeedCommunity[] = [
  "all",
  "general",
  "study",
  "routine",
  "reading",
];
const ORDERS: readonly FeedOrder[] = ["newest", "top", "waiting"];

export type FeedView = Readonly<{
  community: FeedCommunity;
  order: FeedOrder;
  postIds: readonly string[];
}>;

type FeedScreenProps = DemoProps &
  Readonly<{
    forum: ForumState;
    view: FeedView;
    onChoose: (community: FeedCommunity, order: FeedOrder) => void;
    onVote: (postId: string, direction: VoteDirection, votes: Element) => void;
  }>;

export function FeedScreen({
  locale,
  forum,
  view,
  onChoose,
  onVote,
}: FeedScreenProps) {
  const texts = FORUM_TEXTS[locale];
  const pointsId = useId();
  const points = countPoints(forum);
  const { community, order, postIds } = view;
  const posts = postIds.flatMap((postId) =>
    forum.posts.filter(({ id }) => id === postId),
  );

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <ForumSquare notice={texts.exampleNotice} />
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <CoinPurse points={points} />
          <p id={pointsId} className="min-w-0">
            {points > 0 ? texts.points(points) : texts.noPoints}
          </p>
        </div>
        <ChoiceButtons
          label={texts.communityLabel}
          choices={COMMUNITIES}
          names={texts.communities}
          chosen={community}
          onChoose={(choice) => {
            onChoose(choice, order);
          }}
        />
        <ChoiceButtons
          label={texts.orderLabel}
          choices={ORDERS}
          names={texts.orders}
          chosen={order}
          onChoose={(choice) => {
            onChoose(community, choice);
          }}
        />
        {posts.length === 0 ? (
          <p className="text-lg text-muted-foreground">{texts.empty}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                locale={locale}
                post={post}
                hasPoints={points > 0}
                pointsId={pointsId}
                onVote={(direction, votes) => {
                  onVote(post.id, direction, votes);
                }}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
