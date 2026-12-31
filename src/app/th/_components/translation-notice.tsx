import { THAI_PAGE_DISCORD_URL } from "../links";
import { THAI_TEXTS } from "../thai-texts";

// It does not close, on purpose: whoever reads a strange word further down still knows why, and where to tell.
export function TranslationNotice() {
  const { label, text, link } = THAI_TEXTS.notice;

  return (
    <aside aria-label={label} className="bg-secondary text-sm">
      <p className="page-width py-2.5 text-pretty">
        {text}{" "}
        <a
          href={THAI_PAGE_DISCORD_URL}
          className="font-semibold underline underline-offset-4"
        >
          {link}
        </a>
      </p>
    </aside>
  );
}
