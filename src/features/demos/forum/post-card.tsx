import { useState } from "react";
import type { DemoProps } from "../demo-registry";
import { readPostTexts } from "./forum-post-texts";
import type { Post, VoteDirection } from "./forum-posts";
import { countVotes } from "./forum-state";
import { FORUM_TEXTS } from "./forum-texts";
import { VoteControl } from "./vote-control";

type PostCardProps = DemoProps &
  Readonly<{
    post: Post;
    hasPoints: boolean;
    pointsId: string;
    onVote: (direction: VoteDirection, votes: Element) => void;
  }>;

export function PostCard({
  locale,
  post,
  hasPoints,
  pointsId,
  onVote,
}: PostCardProps) {
  const texts = FORUM_TEXTS[locale];
  const { title, body, age } = readPostTexts(locale, post);
  const { community, author, tag, ownVote, replies } = post;
  const isDownBlocked = !hasPoints && ownVote !== "down";
  const [hasAskedWhy, setHasAskedWhy] = useState(false);

  return (
    <li className="flex gap-3 rounded-2xl border border-border bg-card p-3 max-[19rem]:flex-col scene:gap-5 scene:p-5">
      <VoteControl
        locale={locale}
        title={title}
        score={countVotes(post)}
        ownVote={ownVote}
        isDownBlocked={isDownBlocked}
        pointsId={pointsId}
        onVote={onVote}
        onBlocked={() => {
          setHasAskedWhy(true);
        }}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
          <span className="font-semibold text-product-text">
            {texts.communities[community]}
          </span>
          <span>{author}</span>
          <span>{age}</span>
        </p>
        <h3 className="text-xl leading-snug font-semibold text-pretty wrap-anywhere max-[19rem]:text-lg">
          {title}
        </h3>
        <p className="text-pretty wrap-anywhere text-muted-foreground">
          {body}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="rounded-full border border-brand-outline px-3 py-0.5 font-medium">
            {texts.tags[tag]}
          </span>
          <span className="text-muted-foreground">
            {texts.replies(replies.length)}
          </span>
        </p>
        {/* Here too: the text of the points may be far up the screen. */}
        {isDownBlocked && hasAskedWhy && (
          <p className="text-sm text-product-text">{texts.noPoints}</p>
        )}
      </div>
    </li>
  );
}
