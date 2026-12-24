"use client";

import { HEXAGON_PATH } from "./character-shapes";
import { OKI_COSTUMES, type CostumeName } from "./oki-costumes";

type OkiProps = Readonly<{ costume: CostumeName; className: string }>;

// Every Oki has the same white body; data-app gives the costume its color and the Oki its own pace.
// Client code, though it holds no state: its eyes and its jumps answer to the person, and the page has some thirty of them.
// From the server each one would go twice in the HTML, and its data takes a hash in the policy (docs/system/site.md).
export function Oki({ costume, className }: OkiProps) {
  const { behind, face, eyes, front } = OKI_COSTUMES[costume];

  return (
    <svg
      aria-hidden="true"
      data-app={costume}
      viewBox="4 -5 112 110"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`overflow-visible ${className}`}
    >
      <g className="oki-breathe">
        {behind}
        <path d={HEXAGON_PATH} className="fill-foreground" />
        <g className="fill-brand-cheek" opacity="0.3">
          <ellipse cx="35" cy="80" rx="5.5" ry="3.2" />
          <ellipse cx="85" cy="80" rx="5.5" ry="3.2" />
        </g>
        {face}
        <g className="oki-eyes">
          <g className="oki-blink">{eyes}</g>
        </g>
        {front}
      </g>
    </svg>
  );
}
