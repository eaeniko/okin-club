import { THAI_PAGE_DISCORD_URL } from "../links";
import { THAI_TEXTS } from "../thai-texts";

// It does not close, on purpose: whoever reads a strange word further down still knows why, and where to tell.
export function TranslationNotice() {
  const { label, text, link } = THAI_TEXTS.notice;

  // The padding of the link is only for the finger: a link inside a sentence does not make its line taller.
  // It is kept on one line only below 356px, where it broke in two. From 356 to 365px a whole link changes line when the fonts
  // come late, and the page jumps 0.29 (the limit is 0.1).
  return (
    <aside aria-label={label} className="bg-secondary text-sm">
      <p className="page-width py-2.5 text-pretty">
        {text}{" "}
        <a
          href={THAI_PAGE_DISCORD_URL}
          className="py-2 font-semibold underline underline-offset-4 max-[22.25rem]:whitespace-nowrap"
        >
          {link}
        </a>
      </p>
    </aside>
  );
}
