type ActionButtonProps = Readonly<{
  label: string;
  // Told only to a screen reader, after the label: which of the equal buttons this one is.
  subject: string;
  // There is nothing more to do: the button stays, so the focus is not lost.
  isOver?: boolean;
  onAct: (button: HTMLButtonElement) => void;
}>;

export function ActionButton({
  label,
  subject,
  isOver = false,
  onAct,
}: ActionButtonProps) {
  return (
    <button
      type="button"
      aria-disabled={isOver}
      onClick={({ currentTarget }) => {
        if (!isOver) onAct(currentTarget);
      }}
      className={`relative min-h-11 rounded-full px-5 font-semibold transition-colors ${
        isOver
          ? "cursor-default bg-secondary text-muted-foreground"
          : "cursor-pointer bg-product text-on-product hover:bg-foreground"
      }`}
    >
      {label} <span className="sr-only">{subject}</span>
    </button>
  );
}
