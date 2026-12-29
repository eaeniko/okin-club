import { HEXAGON_PATH } from "@/components/ui/character-shapes";
import { RollingNumber } from "../rolling-number";

type LevelProps = Readonly<{
  level: number;
  // Of 100, which is also a whole outline.
  xp: number;
}>;

// The level of the person, inside a hexagon whose outline fills with the XP. Its place has a size and is "relative".
export function LevelDrawing({ level, xp }: LevelProps) {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="10 10 100 100"
        strokeLinecap="round"
        className="absolute inset-0 size-full fill-none stroke-8 group-hover:fill-secondary"
      >
        <path d={HEXAGON_PATH} className="stroke-border" />
        {/* With no XP a round end would still show as a dot. */}
        {xp > 0 && (
          <path
            d={HEXAGON_PATH}
            pathLength="100"
            strokeDasharray={`${String(xp)} 100`}
            className="fill-none stroke-product transition-[stroke-dasharray] duration-500"
          />
        )}
      </svg>
      <span className="relative">
        <RollingNumber value={level} />
      </span>
    </>
  );
}

type LevelBadgeProps = LevelProps &
  Readonly<{
    // Says the level, the XP and what a press does: the drawing is only for the eyes.
    name: string;
    onPress: () => void;
  }>;

export function LevelBadge({ name, onPress, ...level }: LevelBadgeProps) {
  return (
    <button
      type="button"
      aria-label={name}
      onClick={onPress}
      className="group relative grid size-11 flex-none cursor-pointer place-items-center rounded-xl font-semibold"
    >
      <LevelDrawing {...level} />
    </button>
  );
}
