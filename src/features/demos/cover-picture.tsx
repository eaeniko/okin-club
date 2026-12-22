// The lint of a fresh copy, as in CI, runs before Next.js generates next-env.d.ts, which declares the pictures.
/// <reference types="next/image-types/global" />
import type { StaticImageData } from "next/image";

type CoverPictureProps = Readonly<{
  picture: StaticImageData;
  className?: string;
}>;

// Decoration: the name of the item is always written beside or over it. The box around it has the app's color,
// which is what stays when the picture does not load.
export function CoverPicture({ picture, className = "" }: CoverPictureProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/image writes a style attribute, which the site's policy blocks; the files already have the right size.
    <img
      src={picture.src}
      width={picture.width}
      height={picture.height}
      alt=""
      loading="lazy"
      decoding="async"
      className={`absolute inset-0 size-full object-cover ${className}`}
    />
  );
}
