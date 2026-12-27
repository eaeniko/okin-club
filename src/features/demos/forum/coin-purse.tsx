import { HEXAGON_PATH } from "@/components/ui/character-shapes";

// The center of each coin inside the purse.
const COIN_PLACES = [
  [48, 82],
  [80, 82],
  [112, 82],
  [64, 112],
  [96, 112],
] as const;

type CoinPurseProps = Readonly<{ points: number }>;

export function CoinPurse({ points }: CoinPurseProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 18 160 128"
      className="w-14 flex-none stroke-brand-outline"
    >
      <path
        d="M28 50C2 74 4 142 80 142C156 142 158 74 132 50Z"
        className="fill-secondary"
        strokeWidth="6"
      />
      <rect
        x="24"
        y="38"
        width="112"
        height="16"
        rx="8"
        className="fill-brand-outline"
      />
      <g className="fill-ring stroke-none">
        <circle cx="71" cy="31" r="9" />
        <circle cx="89" cy="31" r="9" />
      </g>
      {COIN_PLACES.map(([left, top], index) => {
        const isKept = index < points;
        return (
          <path
            key={left}
            data-coin={isKept ? "kept" : "spent"}
            d={HEXAGON_PATH}
            transform={`translate(${String(left)} ${String(top)}) scale(.33) translate(-60 -60)`}
            strokeWidth="8"
            className={isKept ? "fill-ring stroke-ring" : "fill-drawing-ink"}
          />
        );
      })}
    </svg>
  );
}
