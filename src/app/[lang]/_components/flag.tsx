import type { ReactNode } from "react";
import type { SiteLanguage } from "@/lib/locales";

const STRIPES = [2, 6, 10, 14];

const DRAWINGS: Record<SiteLanguage, ReactNode> = {
  en: (
    <>
      <rect width="24" height="16" fill="#f4f1ff" />
      {STRIPES.map((top) => (
        <rect key={top} y={top - 2} width="24" height="2" fill="#d22f45" />
      ))}
      <rect width="11" height="8" fill="#28407f" />
    </>
  ),
  pt: (
    <>
      <rect width="24" height="16" fill="#0b9444" />
      <path d="M12 2L22 8L12 14L2 8Z" fill="#ffd400" />
      <circle cx="12" cy="8" r="3.4" fill="#213a8f" />
    </>
  ),
  // Five stripes, the one in the middle twice as tall: each color lies over the one before.
  th: (
    <>
      <rect width="24" height="16" fill="#d22f45" />
      <rect y="2.667" width="24" height="10.666" fill="#f4f1ff" />
      <rect y="5.333" width="24" height="5.334" fill="#28407f" />
    </>
  ),
};

// Drawn and not an emoji: Windows shows an emoji flag as two letters. Always beside the name of the language.
export function Flag({
  locale,
  className,
}: Readonly<{ locale: SiteLanguage; className: string }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 16"
      className={`rounded-xs ${className}`}
    >
      {DRAWINGS[locale]}
    </svg>
  );
}
