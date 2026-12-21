// motion.css reads the checkbox, so the control works with JavaScript off. With reduced motion there
// is nothing to pause.
export function PauseMotion({ label }: Readonly<{ label: string }>) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm text-muted-foreground hover:text-foreground motion-reduce:hidden">
      <input
        type="checkbox"
        className="pause-motion size-4 cursor-pointer accent-foreground"
      />
      {label}
    </label>
  );
}
