import type { AppId } from "@/lib/app-ids";
import type { Dictionary } from "../[lang]/dictionaries";
import texts from "./texts.json";

// The texts of the landing that the Thai page shows too, in the order of en.json.
export const SHARED_KEYS = [
  "pageTitle",
  "pageDescription",
  "coverAlt",
  "mainSentence",
  "opening",
  "together",
  "demosNeedScript",
  "backToTop",
  "effects",
  "apps",
  "appStrip",
  "principles",
  "followAlong",
  "footer",
] as const satisfies (keyof Dictionary)[];

type ThaiTexts = Pick<Dictionary, (typeof SHARED_KEYS)[number]> &
  Readonly<{
    headerNavigation: string;
    headerLanguage: string;
    notice: Readonly<{ label: string; text: string; link: string }>;
    demoNote: string;
    products: Record<AppId, Readonly<{ sentence: string; audience: string }>>;
  }>;

// The type is written here so that a missing text breaks the build, not the page.
export const THAI_TEXTS: ThaiTexts = texts;
