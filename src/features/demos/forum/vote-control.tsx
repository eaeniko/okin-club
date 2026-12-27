import { useRef } from "react";
import type { DemoProps } from "../demo-registry";
import { RollingNumber } from "../rolling-number";
import type { VoteDirection } from "./forum-posts";
import { FORUM_TEXTS } from "./forum-texts";
import { VoteArrow } from "./vote-arrow";

type VoteControlProps = DemoProps &
  Readonly<{
    title: string;
    score: number;
    ownVote: VoteDirection | null;
    isDownBlocked: boolean;
    // The text of the points, which with none left is the reason.
    pointsId: string;
    onVote: (direction: VoteDirection, votes: Element) => void;
    onBlocked: () => void;
  }>;

export function VoteControl({
  locale,
  title,
  score,
  ownVote,
  isDownBlocked,
  pointsId,
  onVote,
  onBlocked,
}: VoteControlProps) {
  const texts = FORUM_TEXTS[locale];
  const votesRef = useRef<HTMLDivElement>(null);

  function renderButton(direction: VoteDirection, isBlocked = false) {
    const isOn = ownVote === direction;
    return (
      <button
        type="button"
        aria-label={texts.voteButtons[direction](title)}
        aria-pressed={isOn}
        aria-disabled={isBlocked || undefined}
        aria-describedby={isBlocked ? pointsId : undefined}
        onClick={() => {
          if (isBlocked) onBlocked();
          else if (votesRef.current) onVote(direction, votesRef.current);
        }}
        className="group/vote relative size-11 cursor-pointer rounded-xl aria-disabled:cursor-not-allowed"
      >
        <VoteArrow
          direction={direction}
          isOn={isOn}
          className="size-full rounded-xl p-2"
        />
      </button>
    );
  }

  return (
    // The reaction is drawn around the three, so it never covers the score.
    <div
      ref={votesRef}
      className="flex flex-none flex-col items-center gap-1 self-start rounded-xl max-[19rem]:flex-row"
    >
      {renderButton("up")}
      <span className="min-w-11 text-center text-lg font-semibold">
        <RollingNumber value={score} />
        <span className="sr-only"> {texts.votes}</span>
      </span>
      {renderButton("down", isDownBlocked)}
    </div>
  );
}
