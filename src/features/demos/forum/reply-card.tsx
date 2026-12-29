import { useRef } from "react";
import type { DemoProps } from "../demo-registry";
import {
  countVotes,
  type Reply,
  type ReplyId,
  type VoteDirection,
} from "./forum-state";
import { FORUM_TEXTS, REPLY_AUTHORS } from "./forum-texts";
import { VoteArrow } from "./vote-arrow";

type VoteButtonProps = Readonly<{
  direction: VoteDirection;
  isOn: boolean;
  label: string;
  onVote: () => void;
}>;

function VoteButton({ direction, isOn, label, onVote }: VoteButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isOn}
      onClick={onVote}
      className="group/vote size-11 cursor-pointer rounded-xl"
    >
      <VoteArrow
        direction={direction}
        isOn={isOn}
        className="size-full rounded-xl p-2"
      />
    </button>
  );
}

type ReplyCardProps = DemoProps &
  Readonly<{
    replyId: ReplyId;
    reply: Reply;
    onVote: (direction: VoteDirection, votes: Element) => void;
    onToggleHelpful: (button: HTMLButtonElement) => void;
  }>;

export function ReplyCard({
  locale,
  replyId,
  reply,
  onVote,
  onToggleHelpful,
}: ReplyCardProps) {
  const texts = FORUM_TEXTS[locale];
  const author = REPLY_AUTHORS[replyId];
  const { ownVote, isHelpful } = reply;
  const votesRef = useRef<HTMLDivElement>(null);

  function castVote(direction: VoteDirection) {
    if (votesRef.current) onVote(direction, votesRef.current);
  }

  return (
    <li
      className={`flex flex-col gap-2 rounded-2xl border bg-card p-4 transition-colors scene:p-5 ${isHelpful ? "border-product" : "border-border"}`}
    >
      <span className="text-sm text-muted-foreground">{author}</span>
      <p className="text-lg leading-snug text-pretty">
        {texts.replies[replyId]}
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-2">
        {/* The reaction is drawn around the three, so it never covers the count. */}
        <div ref={votesRef} className="flex items-center gap-1 rounded-xl">
          <VoteButton
            direction="up"
            isOn={ownVote === "up"}
            label={texts.voteButtons.up(author)}
            onVote={() => {
              castVote("up");
            }}
          />
          <span className="min-w-12 max-[19rem]:min-w-9 scene:min-w-16 text-center text-lg font-semibold">
            {countVotes(reply)}
          </span>
          <VoteButton
            direction="down"
            isOn={ownVote === "down"}
            label={texts.voteButtons.down(author)}
            onVote={() => {
              castVote("down");
            }}
          />
        </div>
        <button
          type="button"
          onClick={({ currentTarget }) => {
            onToggleHelpful(currentTarget);
          }}
          className={`relative min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold transition-colors ${
            isHelpful
              ? "border-product-button bg-product-button text-on-product"
              : "border-brand-outline hover:border-foreground"
          }`}
        >
          {isHelpful ? texts.helpful : texts.markAsHelpful}{" "}
          <span className="sr-only">
            {isHelpful
              ? texts.unmarkSubject(author)
              : texts.markSubject(author)}
          </span>
        </button>
        {isHelpful && (
          <span className="text-sm text-product-text">
            {texts.thanks(author)}
          </span>
        )}
      </div>
    </li>
  );
}
