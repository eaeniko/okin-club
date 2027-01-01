import type { VoteDirection } from "./forum-posts";

const PATHS: Record<VoteDirection, string> = {
  up: "M5 12.5L10 7.5L15 12.5",
  down: "M5 7.5L10 12.5L15 7.5",
};

type VoteArrowProps = Readonly<{
  direction: VoteDirection;
  isOn: boolean;
  className: string;
}>;

export function VoteArrow({ direction, isOn, className }: VoteArrowProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`fill-none transition-colors ${className} ${
        isOn
          ? "bg-product-button stroke-on-product"
          : "bg-secondary stroke-foreground group-hover/vote:bg-border group-aria-disabled/vote:bg-secondary group-aria-disabled/vote:stroke-brand-outline"
      }`}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[direction]} />
    </svg>
  );
}
