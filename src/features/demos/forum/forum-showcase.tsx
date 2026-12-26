import type { Locale } from "@/lib/locales";
import { countVotes, INITIAL_REPLIES, REPLY_IDS } from "./reply-votes";
import { FORUM_TEXTS, REPLY_AUTHORS, TOPIC_AUTHOR } from "./forum-texts";
import { VoteArrow } from "./vote-arrow";

const ARROW = "size-7 rounded-lg p-1";

export function ForumShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const { topic, replies, helpful, markAsHelpful } = FORUM_TEXTS[locale];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 pb-1">
        <span className="text-xs text-muted-foreground">{TOPIC_AUTHOR}</span>
        <span className="text-lg leading-snug font-semibold">{topic}</span>
      </div>
      {REPLY_IDS.map((replyId) => {
        const reply = INITIAL_REPLIES[replyId];
        const { ownVote, isHelpful } = reply;
        return (
          <div
            key={replyId}
            className="flex flex-col gap-1.5 rounded-2xl border border-border bg-card p-3"
          >
            <span className="text-xs text-muted-foreground">
              {REPLY_AUTHORS[replyId]}
            </span>
            <span className="text-pretty">{replies[replyId]}</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
              <span className="flex items-center gap-2 font-semibold">
                <VoteArrow
                  direction="up"
                  isOn={ownVote === "up"}
                  className={ARROW}
                />
                {countVotes(reply)}
                <VoteArrow
                  direction="down"
                  isOn={ownVote === "down"}
                  className={ARROW}
                />
              </span>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  isHelpful
                    ? "border-product text-product-text"
                    : "border-border text-muted-foreground"
                }`}
              >
                {isHelpful ? helpful : markAsHelpful}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
