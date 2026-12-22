import type { CourseId } from "./skills-state";

const COVERS: Record<CourseId, { symbol: string; color: string }> = {
  react: { symbol: "</>", color: "bg-product/25" },
  english: { symbol: "Aa", color: "bg-product/35" },
  databases: { symbol: "DB", color: "bg-product/15" },
  drawing: { symbol: "~~", color: "bg-product/30" },
  photography: { symbol: "[+]", color: "bg-product/15" },
  typing: { symbol: "Tt", color: "bg-product/35" },
};

type CourseCoverProps = Readonly<{ course: CourseId; className: string }>;

export function CourseCover({ course, className }: CourseCoverProps) {
  const { symbol, color } = COVERS[course];

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center font-brand text-lg font-extrabold text-product-text ${color} ${className}`}
    >
      {symbol}
    </div>
  );
}
