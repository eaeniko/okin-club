import type { ReactNode } from "react";

// One drawing per principle, in the order of the dictionary: pause, hidden numbers, ranking, rest, the AI that helps.
const DRAWINGS: ReactNode[] = [
  <path key="pause" d="M17 13V35M31 13V35" />,
  <path
    key="hidden"
    d="M6 24Q24 6 42 24Q24 42 6 24ZM24 18A6 6 0 1 0 24 30A6 6 0 1 0 24 18M9 40L39 8"
  />,
  <path
    key="ranking"
    d="M5 40H43M6 40V28H18V40M18 40V16H30V40M30 40V32H42V40"
  />,
  <path
    key="rest"
    d="M37 29A16 16 0 1 1 20 9A13 13 0 0 0 37 29ZM34 9V17M30 13H38"
  />,
  <path
    key="ai"
    d="M20 9L24 21L36 25L24 29L20 41L16 29L4 25L16 21ZM38 6V16M33 11H43"
  />,
];

export function PrincipleIcon({ order }: Readonly<{ order: number }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="scroll-icon w-10 flex-none fill-none stroke-ring scene:w-14"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {DRAWINGS[order]}
    </svg>
  );
}
