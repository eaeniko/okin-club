import type { Locale } from "@/lib/locales";

const STRIPES = [2, 6, 10, 14];

// Drawn and not an emoji: Windows shows an emoji flag as two letters. Always beside the name of the language.
export function Flag({
  locale,
  className,
}: Readonly<{ locale: Locale; className: string }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 16"
      className={`rounded-xs ${className}`}
    >
      {locale === "pt" ? (
        <>
          <rect width="24" height="16" fill="#0b9444" />
          <path d="M12 2L22 8L12 14L2 8Z" fill="#ffd400" />
          <circle cx="12" cy="8" r="3.4" fill="#213a8f" />
        </>
      ) : (
        <>
          <rect width="24" height="16" fill="#f4f1ff" />
          {STRIPES.map((top) => (
            <rect key={top} y={top - 2} width="24" height="2" fill="#d22f45" />
          ))}
          <rect width="11" height="8" fill="#28407f" />
        </>
      )}
    </svg>
  );
}
