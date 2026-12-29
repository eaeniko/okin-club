import type { ReactNode } from "react";

type PanelEndProps = Readonly<{
  // The main button, the only pill of the panel.
  submit: string;
  notice: string;
  // At the left of the button.
  children?: ReactNode;
}>;

// The end of the form of a panel. Always in view, also over the keyboard of a phone: a panel too tall for the screen scrolls
// behind it. Inside the line around the glass, which is 1 px.
export function PanelEnd({ submit, notice, children }: PanelEndProps) {
  return (
    <div className="sticky -bottom-4.75 -mx-4.75 mt-2 -mb-4.75 bg-card px-4.75 pt-2 pb-4 @5xl/app:rounded-b-3xl">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        {children}
        <button
          type="submit"
          className="ml-auto min-h-12 cursor-pointer rounded-full border border-transparent bg-product-button px-6 font-semibold text-on-product transition-colors hover:bg-foreground hover:text-background"
        >
          {submit}
        </button>
      </div>
      <p className="pt-2 text-right text-sm text-muted-foreground">{notice}</p>
    </div>
  );
}
