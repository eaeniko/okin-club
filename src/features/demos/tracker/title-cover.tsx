import type { ReactNode } from "react";
import { CoverPicture } from "../cover-picture";
import { TITLE_PICTURES } from "./title-pictures";
import type { Title } from "./tracker-state";

type TitleCoverProps = Readonly<{
  title: Title;
  className: string;
  // Written over the picture, as on a real cover.
  children?: ReactNode;
}>;

export function TitleCover({ title, className, children }: TitleCoverProps) {
  const picture = TITLE_PICTURES[title.id];

  return (
    <span
      className={`relative flex flex-col justify-end overflow-hidden bg-product/25 ${className}`}
    >
      {picture && <CoverPicture picture={picture} />}
      {children && (
        <span className="relative bg-black/75 px-2 pt-1.5 pb-2 before:absolute before:inset-x-0 before:bottom-full before:h-6 before:bg-linear-to-t before:from-black/75 before:to-transparent leading-tight font-semibold wrap-anywhere text-white">
          {children}
        </span>
      )}
    </span>
  );
}
