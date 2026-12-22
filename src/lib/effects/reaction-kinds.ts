import type { Locale } from "@/lib/locales";

export const REACTION_KINDS = [
  "complete",
  "unlock",
  "save",
  "next",
  "undo",
] as const;
export type ReactionKind = (typeof REACTION_KINDS)[number];

export type Reaction = Readonly<{
  kind: ReactionKind;
  gain?: string;
  // What the screen reader hears.
  message: string;
}>;

// At most 1.5 s, drawn or still (AC-18).
export const REACTION_LIVES_MS: Record<ReactionKind, number> = {
  complete: 1200,
  unlock: 1500,
  save: 1050,
  next: 1050,
  undo: 1000,
};

export const SOUND_WORDS: Record<Locale, Record<ReactionKind, string>> = {
  en: {
    complete: "POW!",
    unlock: "TA-DA!",
    save: "DING!",
    next: "WHOOSH!",
    undo: "POOF!",
  },
  pt: {
    complete: "PÁ!",
    unlock: "TCHAN!",
    save: "PLIM!",
    next: "VUSH!",
    undo: "PUF!",
  },
};
