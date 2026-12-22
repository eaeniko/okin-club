// The body and the eyes of the brand kit, drawn in the kit's 120×120 square: each drawing crops it
// with its own viewBox.
export const HEXAGON_PATH =
  "M52 18.6A16 16 0 0 1 68 18.6L91.8 32.4A16 16 0 0 1 99.8 46.2L99.8 73.8A16 16 0 0 1 91.8 87.6L68 101.4A16 16 0 0 1 52 101.4L28.2 87.6A16 16 0 0 1 20.2 73.8L20.2 46.2A16 16 0 0 1 28.2 32.4Z";

export function OpenEyes() {
  return (
    <g className="fill-brand-ink">
      <rect x="44.25" y="52.5" width="9.5" height="21" rx="4.75" />
      <rect x="66.25" y="52.5" width="9.5" height="21" rx="4.75" />
    </g>
  );
}

// Behind the Tracker's glasses there is less room.
export function ShortEyes() {
  return (
    <g className="fill-brand-ink">
      <rect x="41" y="56" width="8" height="13" rx="4" />
      <rect x="71" y="56" width="8" height="13" rx="4" />
    </g>
  );
}

export function FocusedEyes() {
  return (
    <g className="fill-none stroke-brand-ink" strokeWidth="5.5">
      <path d="M44 55L54 63L44 71" />
      <path d="M76 55L66 63L76 71" />
    </g>
  );
}

export function HappyEyes() {
  return (
    <g className="fill-none stroke-brand-ink" strokeWidth="6">
      <path d="M43 68Q49 56 55 68" />
      <path d="M65 68Q71 56 77 68" />
    </g>
  );
}
