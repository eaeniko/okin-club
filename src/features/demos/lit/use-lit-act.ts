import { useReaction } from "@/components/ui/reaction-layer";
import type { Reaction } from "@/lib/effects/reaction-kinds";
import type { Locale } from "@/lib/locales";
import { ACHIEVEMENTS_TEXTS } from "./achievements-texts";
import { findNewAchievements, type LitState } from "./lit-progress";
import type { Act } from "./lit-tab-props";

// In one place for every action: what it earned is the big news, after what it did.
export function nameAchievements(
  locale: Locale,
  reaction: Reaction,
  before: LitState,
  after: LitState,
): Reaction {
  const { names, result } = ACHIEVEMENTS_TEXTS[locale];
  const earned = findNewAchievements(before, after);
  // The last of the list is the biggest: a new level.
  const biggest = earned.at(-1);
  if (biggest === undefined) return reaction;
  const results = earned.map((name) => result(names[name]));
  return {
    kind: "unlock",
    gain: names[biggest],
    message: [reaction.message, ...results].join(" "),
  };
}

export type LitActOptions = Readonly<{
  locale: Locale;
  state: LitState;
  onState: (next: LitState) => void;
}>;

// The reaction belongs to the closest layer: a panel calls this from inside itself, or its result would be drawn under it
// and not said.
export function useLitAct({ locale, state, onState }: LitActOptions): Act {
  const react = useReaction();
  return (target, next, reaction) => {
    onState(next);
    react(target, nameAchievements(locale, reaction, state, next));
  };
}
