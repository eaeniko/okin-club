// The hexagon and the open eyes of the brand kit, shared by the Oki and the apps. Both are drawn in
// the kit's 120×120 square; each drawing crops it with its own viewBox.
export const HEXAGON_PATH =
  "M52 18.6A16 16 0 0 1 68 18.6L91.8 32.4A16 16 0 0 1 99.8 46.2L99.8 73.8A16 16 0 0 1 91.8 87.6L68 101.4A16 16 0 0 1 52 101.4L28.2 87.6A16 16 0 0 1 20.2 73.8L20.2 46.2A16 16 0 0 1 28.2 32.4Z";

export function OpenEyes({ className }: Readonly<{ className: string }>) {
  return (
    <g className={className}>
      <rect x="44.25" y="52.5" width="9.5" height="21" rx="4.75" />
      <rect x="66.25" y="52.5" width="9.5" height="21" rx="4.75" />
    </g>
  );
}
