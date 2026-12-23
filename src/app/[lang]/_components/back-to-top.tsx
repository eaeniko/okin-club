// A link and not a button: it works without our script. scroll-motion.css hides it on the first screen.
export function BackToTop({ label }: Readonly<{ label: string }>) {
  return (
    <a
      href="#top"
      aria-label={label}
      className="back-to-top press fixed right-3 bottom-3 z-10 flex size-11 items-center justify-center rounded-full border border-brand-outline bg-secondary hover:border-foreground scene:right-6 scene:bottom-6"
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
  );
}
