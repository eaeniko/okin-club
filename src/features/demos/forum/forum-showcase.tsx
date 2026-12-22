import type { Locale } from "@/lib/locales";
import { FORUM_TEXTS } from "./forum-texts";

const TOPIC_AUTHOR = "@leo";
// In the order of the replies in forum-texts.ts.
const REPLY_DETAILS = [
  { author: "@ana", votes: 14, isUpvoted: true, isHelpful: true },
  { author: "@rafa", votes: 9, isUpvoted: false, isHelpful: false },
  { author: "@bia", votes: 6, isUpvoted: false, isHelpful: false },
];

function VoteArrow({
  direction,
  isOn,
}: Readonly<{ direction: "up" | "down"; isOn: boolean }>) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`size-7 rounded-lg fill-none p-1 ${isOn ? "bg-product stroke-on-product" : "bg-secondary stroke-foreground"}`}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d={
          direction === "up"
            ? "M5 12.5L10 7.5L15 12.5"
            : "M5 7.5L10 12.5L15 7.5"
        }
      />
    </svg>
  );
}

export function ForumShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const { topic, replies, helpful, markAsHelpful } = FORUM_TEXTS[locale];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 pb-1">
        <span className="text-xs text-muted-foreground">{TOPIC_AUTHOR}</span>
        <span className="text-lg leading-snug font-semibold">{topic}</span>
      </div>
      {REPLY_DETAILS.map(({ author, votes, isUpvoted, isHelpful }, index) => (
        <div
          key={author}
          className="flex gap-3 rounded-2xl @max-[15rem]:flex-col border border-border bg-card p-3"
        >
          <div className="flex flex-none flex-col items-center gap-1 font-semibold @max-[15rem]:flex-row @max-[15rem]:gap-2">
            <VoteArrow direction="up" isOn={isUpvoted} />
            {votes}
            <VoteArrow direction="down" isOn={false} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
            <span className="text-xs text-muted-foreground">{author}</span>
            <span className="text-pretty">{replies[index]}</span>
            <span
              className={`mt-auto rounded-full border px-3 py-1 text-xs font-semibold ${
                isHelpful
                  ? "border-product text-product-text"
                  : "border-border text-muted-foreground"
              }`}
            >
              {isHelpful ? helpful : markAsHelpful}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
