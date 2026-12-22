import { EffectsControl } from "@/components/ui/effects-control";
import type { Locale } from "@/lib/locales";
import type { Dictionary } from "../dictionaries";
import { LanguageLinks } from "./language-links";
import { Logo } from "./logo";

type SiteHeaderProps = Readonly<{
  locale: Locale;
  effectsTexts: Dictionary["effects"];
}>;

// On a narrow screen the header sticks above the top by the height of its first line, so only the
// effects control stays in view. Below 19rem (a phone zoomed in) that line breaks in two.
export function SiteHeader({ locale, effectsTexts }: SiteHeaderProps) {
  return (
    <header className="sticky -top-15 z-10 border-b border-border bg-background max-[19rem]:-top-24 scene:top-0">
      <div className="page-width flex flex-wrap items-center gap-x-6 pb-1.5 scene:py-2">
        <div className="flex h-15 w-full flex-wrap content-center items-center justify-between gap-x-4 max-[19rem]:h-24 scene:h-auto scene:w-auto scene:flex-1">
          <Logo />
          <LanguageLinks current={locale} />
        </div>
        <EffectsControl texts={effectsTexts} />
      </div>
    </header>
  );
}
