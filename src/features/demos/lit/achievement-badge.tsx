import type { ReactNode } from "react";
import { HEXAGON_PATH } from "@/components/ui/character-shapes";
import {
  ATTRIBUTE_ICONS,
  EnergyBolt,
  NOTES_ICON,
  RestMoon,
  StreakFlame,
} from "./lit-icons";
import { RARITIES, readRarity, type Achievement } from "./lit-progress";

const LINES = "size-full fill-none stroke-current stroke-2";
const ICONS: Record<Achievement, ReactNode> = {
  firstRest: <RestMoon className={LINES} />,
  sevenDays: <StreakFlame className={LINES} />,
  ownTask: NOTES_ICON,
  selfKnowledge: ATTRIBUTE_ICONS.focus,
  nextLevel: <EnergyBolt className={LINES} />,
};
// The lines around the hexagon, from the closest one.
const RINGS = [
  "translate(-13.2 -13.2) scale(1.22)",
  "translate(-25.8 -25.8) scale(1.43)",
];

type AchievementBadgeProps = Readonly<{
  achievement: Achievement;
  isEarned: boolean;
}>;

// One more line around it for each rarity over the first. One not earned is only an outline.
export function AchievementBadge({
  achievement,
  isEarned,
}: AchievementBadgeProps) {
  const rings = RINGS.slice(0, RARITIES.indexOf(readRarity(achievement)));
  return (
    <span
      aria-hidden="true"
      className={`relative grid size-25 flex-none place-items-center ${isEarned ? "text-on-product" : "text-brand-outline"}`}
    >
      <svg
        data-badge
        viewBox="-6 -6 132 132"
        strokeWidth="3"
        className={`absolute inset-0 size-full fill-none ${isEarned ? "stroke-product" : "stroke-brand-outline"}`}
      >
        <path
          d={HEXAGON_PATH}
          strokeDasharray={isEarned ? undefined : "7 7"}
          className={isEarned ? "fill-product" : ""}
        />
        {rings.map((ring) => (
          <path key={ring} d={HEXAGON_PATH} transform={ring} />
        ))}
      </svg>
      <span className="relative size-8 [stroke-linejoin:round]">
        {ICONS[achievement]}
      </span>
    </span>
  );
}
