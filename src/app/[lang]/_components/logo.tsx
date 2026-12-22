export function Logo() {
  return (
    <div
      role="img"
      aria-label="Okin Club"
      className="flex items-baseline font-brand text-[1.625rem] max-[19rem]:text-2xl leading-none font-extrabold whitespace-nowrap"
    >
      <svg
        viewBox="0 0 116 100"
        className="mr-[0.05em] h-[0.78em] w-[0.905em] flex-none"
      >
        <rect width="116" height="100" rx="42" className="fill-foreground" />
        <g className="fill-brand-ink">
          <rect x="40" y="33" width="11" height="34" rx="5.5" />
          <rect x="65" y="33" width="11" height="34" rx="5.5" />
        </g>
      </svg>
      <span>KIN</span>
      <span className="ml-[0.2em] font-light">CLUB</span>
    </div>
  );
}
