// A link and not a button: it works without our script. It waits below the first screen and, once there, sticks to the
// corner. So nothing has to hide it, in any mode and in any browser. The body is the box around it (layout.tsx).
export function BackToTop({ label }: Readonly<{ label: string }>) {
  return (
    <div className="pointer-events-none absolute top-[min(150svh,100%)] right-3 bottom-0 z-10 overflow-y-clip pt-3 [overflow-anchor:none] scene:right-6">
      <a
        href="#top"
        aria-label={label}
        className="back-to-top corner-button press pointer-events-auto sticky top-[calc(100dvh-3.5rem)] flex size-11 items-center justify-center rounded-full border border-brand-outline bg-secondary hover:border-foreground scene:top-[calc(100dvh-4.25rem)]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 fill-none stroke-foreground"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 13.5V3M3.5 7.5L8 3L12.5 7.5" />
        </svg>
      </a>
    </div>
  );
}
