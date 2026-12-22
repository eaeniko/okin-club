import type { ReactNode } from "react";
import type { AppId } from "@/lib/app-ids";
import {
  FocusedEyes,
  HappyEyes,
  OpenEyes,
  ShortEyes,
} from "./character-shapes";

export type CostumeName = AppId | "base";

// From the back to the front: what goes behind the body, on the face, the eyes, over everything.
type Costume = {
  behind?: ReactNode;
  face?: ReactNode;
  eyes: ReactNode;
  front?: ReactNode;
};

function GraduationCap() {
  return (
    <>
      <path d="M40 30V41Q60 49 80 41V30L60 38Z" className="fill-secondary" />
      <path
        d="M22 27L60 12L98 27L60 42Z"
        className="fill-border stroke-brand-outline"
        strokeWidth="2.5"
      />
      <path
        d="M60 27L92 31V47"
        className="fill-none stroke-product"
        strokeWidth="3.5"
      />
      <path d="M88 46H96L94.5 57H89.5Z" className="fill-product" />
    </>
  );
}

function LightningBolt() {
  return (
    <path
      d="M101 3L87 22H96.5L91.5 37L108 16H98.5Z"
      className="fill-product stroke-product"
      strokeWidth="2"
    />
  );
}

function CinemaGlasses() {
  return (
    <>
      <path
        d="M21 58L33 55M99 58L87 55"
        className="fill-none stroke-product"
        strokeWidth="4.5"
      />
      <rect
        x="29"
        y="48"
        width="62"
        height="29"
        rx="9"
        className="fill-product"
      />
      <rect
        x="33"
        y="52"
        width="24"
        height="21"
        rx="6"
        className="fill-brand-lens-red"
      />
      <rect
        x="63"
        y="52"
        width="24"
        height="21"
        rx="6"
        className="fill-brand-lens-cyan"
      />
    </>
  );
}

function SpeechBubble() {
  return (
    <>
      <path
        d="M84 0H108A8 8 0 0 1 116 8V20A8 8 0 0 1 108 28H98L89 36V28H84A8 8 0 0 1 76 20V8A8 8 0 0 1 84 0Z"
        className="fill-product"
      />
      <g className="fill-foreground">
        <circle cx="87.5" cy="14" r="2.8" />
        <circle cx="96" cy="14" r="2.8" />
        <circle cx="104.5" cy="14" r="2.8" />
      </g>
    </>
  );
}

function HeadphoneBand() {
  return (
    <path
      d="M17 62C17 -6 103 -6 103 62"
      className="fill-none stroke-product"
      strokeWidth="5"
    />
  );
}

function HeadphoneCupsAndMicrophone() {
  return (
    <>
      <g className="fill-product">
        <rect x="9" y="52" width="14" height="26" rx="7" />
        <rect x="97" y="52" width="14" height="26" rx="7" />
        <circle cx="34" cy="92" r="3.6" />
      </g>
      <path
        d="M16 78Q17 92 32 92"
        className="fill-none stroke-product"
        strokeWidth="3.5"
      />
    </>
  );
}

export const OKI_COSTUMES: Record<CostumeName, Costume> = {
  base: { eyes: <OpenEyes /> },
  skills: { eyes: <OpenEyes />, front: <GraduationCap /> },
  lit: { eyes: <FocusedEyes />, front: <LightningBolt /> },
  tracker: { face: <CinemaGlasses />, eyes: <ShortEyes /> },
  forum: { eyes: <OpenEyes />, front: <SpeechBubble /> },
  creators: {
    behind: <HeadphoneBand />,
    eyes: <HappyEyes />,
    front: <HeadphoneCupsAndMicrophone />,
  },
};
