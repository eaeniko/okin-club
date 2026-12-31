import type { ReactNode } from "react";
import { Logo } from "./logo";

type HeaderFrameProps = Readonly<{
  homePath: string;
  navigationLabel: string;
  children: ReactNode;
}>;

export const HEADER_LINK =
  "inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-medium underline-offset-4 hover:underline scene:text-base";

// One line that stays at the top. Below 19rem (a phone zoomed in) it breaks in two and scrolls away.
export function HeaderFrame({
  homePath,
  navigationLabel,
  children,
}: HeaderFrameProps) {
  return (
    <>
      {/* Where "back to the top" takes the focus too, and not only the page. */}
      <span id="top" tabIndex={-1} className="absolute top-0 outline-none" />
      <header className="sticky top-0 z-10 border-b border-border bg-background max-[19rem]:static">
        <div className="page-width flex items-center justify-between gap-x-3 py-2 max-[19rem]:flex-wrap">
          <a
            href={homePath}
            className="inline-flex min-h-11 items-center rounded-lg"
          >
            <Logo />
          </a>
          <nav
            aria-label={navigationLabel}
            className="flex items-center gap-x-1 min-[24rem]:gap-x-3 scene:gap-x-6"
          >
            {children}
          </nav>
        </div>
      </header>
    </>
  );
}
