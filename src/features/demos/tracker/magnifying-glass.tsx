export function MagnifyingGlass({
  className,
}: Readonly<{ className: string }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`size-5 fill-none stroke-product-text ${className}`}
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="M13 13L17.5 17.5" />
    </svg>
  );
}
