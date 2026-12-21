import { HEXAGON_PATH, OpenEyes } from "./character-shapes";

export function Oki({ className }: Readonly<{ className: string }>) {
  return (
    <svg aria-hidden="true" viewBox="14 12 92 96" className={className}>
      <path d={HEXAGON_PATH} className="fill-foreground" />
      <g className="oki-glance">
        <OpenEyes className="oki-blink fill-brand-ink" />
      </g>
      <g className="fill-brand-cheek" opacity="0.3">
        <ellipse cx="35" cy="79" rx="5.5" ry="3.2" />
        <ellipse cx="85" cy="79" rx="5.5" ry="3.2" />
      </g>
    </svg>
  );
}
