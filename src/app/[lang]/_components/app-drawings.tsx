import type { ComponentProps, ReactNode } from "react";
import type { AppId } from "@/lib/app-ids";

// Two things of each app, in the same language as the costumes of the Okis: flat, round, one color and its details.
// Drawn in a square of 100.
const DRAWINGS: Record<AppId, readonly [ReactNode, ReactNode]> = {
  skills: [
    <g key="book">
      <path
        d="M50 27C38 17 24 14 12 16Q7 17 7 22V74Q7 79 12 79C26 77 38 79 50 88C62 79 74 77 88 79Q93 79 93 74V22Q93 17 88 16C76 14 62 17 50 27Z"
        className="fill-product"
      />
      <path
        d="M50 28V86M19 33Q30 32 40 37M19 47Q30 46 40 51M81 33Q70 32 60 37M81 47Q70 46 60 51"
        className="fill-none stroke-on-product"
        strokeWidth="4.5"
      />
    </g>,
    <g key="pencil" transform="rotate(38 50 50)">
      <path
        d="M37 24H63V72L53 90Q50 94 47 90L37 72Z"
        className="fill-foreground"
      />
      <path d="M37 24H63V68H37Z" className="fill-product" />
      <rect
        x="37"
        y="6"
        width="26"
        height="22"
        rx="9"
        className="fill-brand-cheek"
      />
      <rect
        x="37"
        y="20"
        width="26"
        height="8"
        className="fill-muted-foreground"
      />
      <circle cx="50" cy="88" r="4.5" className="fill-on-product" />
      <path d="M50 34V62" className="stroke-on-product" strokeWidth="4.5" />
    </g>,
  ],
  lit: [
    <g key="potion">
      <path
        d="M39 12H61V36C76 41 86 53 86 67A24 24 0 0 1 62 91H38A24 24 0 0 1 14 67C14 53 24 41 39 36Z"
        className="fill-foreground"
      />
      <path
        d="M22 62Q36 54 50 62T78 62V67A16 16 0 0 1 62 83H38A16 16 0 0 1 22 67Z"
        className="fill-product"
      />
      <rect
        x="33"
        y="5"
        width="34"
        height="13"
        rx="6.5"
        className="fill-product"
      />
      <circle cx="41" cy="72" r="4.5" className="fill-foreground" />
      <circle cx="58" cy="70" r="3" className="fill-foreground" />
    </g>,
    <g key="shield">
      <path
        d="M50 8Q66 19 84 20Q89 20 89 26C90 57 77 80 54 92Q50 94 46 92C23 80 10 57 11 26Q11 20 16 20Q34 19 50 8Z"
        className="fill-product"
      />
      <path
        d="M32 50L46 64L70 37"
        className="fill-none stroke-on-product"
        strokeWidth="9"
      />
    </g>,
  ],
  tracker: [
    <g key="popcorn">
      <g className="fill-foreground">
        <circle cx="29" cy="32" r="14" />
        <circle cx="50" cy="22" r="16" />
        <circle cx="71" cy="32" r="14" />
        <circle cx="40" cy="38" r="12" />
        <circle cx="61" cy="38" r="12" />
      </g>
      <path
        d="M17 42H83Q87 42 86 46L78 88Q77 93 72 93H28Q23 93 22 88L14 46Q13 42 17 42Z"
        className="fill-product"
      />
      <path
        d="M35 42L39 93M65 42L61 93"
        className="stroke-foreground"
        strokeWidth="8"
      />
    </g>,
    <g key="reel">
      <circle cx="50" cy="50" r="43" className="fill-product" />
      <path
        d="M41 33Q41 28 46 30L69 46Q74 50 69 54L46 70Q41 72 41 67Z"
        className="fill-on-product stroke-on-product"
        strokeWidth="4"
      />
    </g>,
  ],
  forum: [
    <g key="bubble">
      <path
        d="M24 14H76A17 17 0 0 1 93 31V55A17 17 0 0 1 76 72H52L32 89Q27 92 27 86V72H24A17 17 0 0 1 7 55V31A17 17 0 0 1 24 14Z"
        className="fill-product"
      />
      <g className="fill-foreground">
        <circle cx="29" cy="43" r="6.5" />
        <circle cx="50" cy="43" r="6.5" />
        <circle cx="71" cy="43" r="6.5" />
      </g>
    </g>,
    <g key="thanks">
      <path
        d="M24 12H76A17 17 0 0 1 93 29V55A17 17 0 0 1 76 72H73V86Q73 92 68 89L48 72H24A17 17 0 0 1 7 55V29A17 17 0 0 1 24 12Z"
        className="fill-foreground"
      />
      <path
        d="M50 61C35 51 29 44 29 36A11 11 0 0 1 50 31A11 11 0 0 1 71 36C71 44 65 51 50 61Z"
        className="fill-product"
      />
    </g>,
  ],
  creators: [
    <g key="microphone">
      <path
        d="M24 46V50A26 26 0 0 0 76 50V46M50 76V91M33 91H67"
        className="fill-none stroke-foreground"
        strokeWidth="7"
      />
      <rect
        x="33"
        y="6"
        width="34"
        height="60"
        rx="17"
        className="fill-product"
      />
      <path
        d="M43 25H57M43 38H57"
        className="stroke-on-product"
        strokeWidth="5"
      />
    </g>,
    <g key="camera">
      <rect
        x="6"
        y="28"
        width="62"
        height="48"
        rx="14"
        className="fill-product"
      />
      <path
        d="M72 46L88 35Q94 32 94 39V65Q94 72 88 69L72 58Z"
        className="fill-foreground"
      />
      <circle cx="33" cy="52" r="13" className="fill-on-product" />
      <circle cx="37" cy="48" r="4" className="fill-foreground" />
      <circle cx="56" cy="40" r="4" className="fill-brand-lens-red" />
    </g>,
  ],
};

export const DRAWING_ORDERS = [0, 1] as const;
type AppDrawingProps = ComponentProps<"svg"> &
  Readonly<{ app: AppId; order: (typeof DRAWING_ORDERS)[number] }>;

export function AppDrawing({ app, order, ...props }: AppDrawingProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {DRAWINGS[app][order]}
    </svg>
  );
}
