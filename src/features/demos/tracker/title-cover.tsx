import type { TitleKind } from "./tracker-state";

const COVERS: Record<TitleKind, { color: string; icon: string }> = {
  book: {
    color: "bg-product/80 stroke-on-product",
    icon: "M10 5.5C8 4 5.5 4 3.5 4.5V15C5.5 14.5 8 14.5 10 16C12 14.5 14.5 14.5 16.5 15V4.5C14.5 4 12 4 10 5.5V16",
  },
  film: {
    color: "bg-product/25 stroke-product-text",
    icon: "M3.5 5H16.5V15H3.5ZM8.5 7.8V12.2L12 10Z",
  },
  game: {
    color: "bg-product/55 stroke-foreground",
    icon: "M6 6H14Q17.5 6 17 11Q16.5 15 14.5 14L12.5 12H7.5L5.5 14Q3.5 15 3 11Q2.5 6 6 6ZM7 8V10.4M5.8 9.2H8.2M13 9.2H13.1",
  },
  series: {
    color: "bg-product/40 stroke-foreground",
    icon: "M3.5 7H16.5V15.5H3.5ZM7 3.5L10 7L13 3.5",
  },
};

type TitleCoverProps = Readonly<{ kind: TitleKind; className: string }>;

// A colored block with the kind of the work: no real art.
export function TitleCover({ kind, className }: TitleCoverProps) {
  const { color, icon } = COVERS[kind];

  return (
    <span
      aria-hidden="true"
      className={`flex items-center justify-center ${color} ${className}`}
    >
      <svg
        viewBox="0 0 20 20"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-1/2 max-w-8 fill-none"
      >
        <path d={icon} />
      </svg>
    </span>
  );
}
