// The width is an SVG attribute: the site's policy blocks style attributes in the HTML of the server.
export function ProgressBar({ percent }: Readonly<{ percent: number }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 1"
      preserveAspectRatio="none"
      className="block h-2 w-full rounded-full bg-secondary"
    >
      <rect
        width={percent}
        height="1"
        className="fill-product transition-[width] duration-200"
      />
    </svg>
  );
}
