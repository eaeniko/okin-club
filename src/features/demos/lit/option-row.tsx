import type { ReactNode } from "react";
import { CHEVRON_ICON } from "./lit-icons";

type OptionRowProps = Readonly<{
  icon: ReactNode;
  name: string;
  value: string;
  endIcon?: ReactNode;
  // The one the person comes back from: the focus goes to it.
  isLast: boolean;
  onOpen: () => void;
}>;

// An option of a panel and what was chosen in it. A press opens its choices. The parent is a column of these.
export function OptionRow({
  icon,
  name,
  value,
  endIcon = CHEVRON_ICON,
  isLast,
  onOpen,
}: OptionRowProps) {
  return (
    <button
      type="button"
      data-panel-focus={isLast ? "" : undefined}
      onClick={onOpen}
      // The buttons at the end of a panel stay over the options while they scroll: the focus stops clear of them.
      className="relative flex min-h-13 scroll-mb-40 cursor-pointer flex-wrap items-center gap-x-3 rounded-xl px-2 py-2 text-left -outline-offset-3 transition-colors before:absolute before:inset-x-2 before:top-0 before:border-t before:border-border first:before:hidden hover:bg-foreground/10"
    >
      <span className="size-5 flex-none text-muted-foreground">{icon}</span>
      <span className="font-medium">{name}</span>{" "}
      <span className="ml-auto flex min-w-0 items-center gap-2 text-right text-muted-foreground">
        {value}
        <span className="size-4 flex-none">{endIcon}</span>
      </span>
    </button>
  );
}
