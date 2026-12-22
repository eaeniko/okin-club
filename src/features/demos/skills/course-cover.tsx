import type { StaticImageData } from "next/image";
import { CoverPicture } from "../cover-picture";
import databases from "./covers/databases.webp";
import drawing from "./covers/drawing.webp";
import english from "./covers/english.webp";
import photography from "./covers/photography.webp";
import react from "./covers/react.webp";
import typing from "./covers/typing.webp";
import type { CourseId } from "./skills-state";

const PICTURES: Record<CourseId, StaticImageData> = {
  react,
  english,
  databases,
  drawing,
  photography,
  typing,
};

type CourseCoverProps = Readonly<{ course: CourseId; className: string }>;

export function CourseCover({ course, className }: CourseCoverProps) {
  return (
    <div className={`relative overflow-hidden bg-product/25 ${className}`}>
      <CoverPicture picture={PICTURES[course]} />
    </div>
  );
}
