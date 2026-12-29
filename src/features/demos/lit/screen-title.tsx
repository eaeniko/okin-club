import type { ReactNode } from "react";

type ScreenTitleProps = Readonly<{
  title: string;
  note?: string;
  // The create button: under 64rem it floats over the bar and takes no room here.
  create: ReactNode;
}>;

export function ScreenTitle({ title, note, create }: ScreenTitleProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 @5xl/app:min-h-12">
      <h3
        data-screen-title
        tabIndex={-1}
        className="font-brand text-[min(1.5rem,9cqi)] leading-tight font-extrabold outline-none @5xl/app:text-3xl"
      >
        {title}
      </h3>
      <p className="ml-auto text-muted-foreground @5xl/app:ml-0">{note}</p>
      <div className="contents @5xl/app:ml-auto @5xl/app:block">{create}</div>
    </div>
  );
}
