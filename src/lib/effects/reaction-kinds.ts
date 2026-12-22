import type { Locale } from "@/lib/locales";

export const REACTION_KINDS = [
  "complete",
  "unlock",
  "save",
  "next",
  "undo",
  // The demo hitting the ground when it opens.
  "land",
] as const;
export type ReactionKind = (typeof REACTION_KINDS)[number];

export type Reaction = Readonly<{
  kind: ReactionKind;
  gain?: string;
  // What the screen reader hears.
  message: string;
}>;

// At most 0.9 s, drawn or still, and 1.2 s for an unlock (spec 003, AC-2).
export const REACTION_LIVES_MS: Record<ReactionKind, number> = {
  complete: 900,
  unlock: 1200,
  save: 800,
  next: 800,
  undo: 750,
  land: 700,
};

export const SOUND_WORDS: Record<Locale, Record<ReactionKind, string>> = {
  en: {
    complete: "POW!",
    unlock: "TA-DA!",
    save: "DING!",
    next: "WHOOSH!",
    undo: "POOF!",
    land: "BAM!",
  },
  pt: {
    complete: "PÁ!",
    unlock: "TCHAN!",
    save: "PLIM!",
    next: "VUSH!",
    undo: "PUF!",
    land: "TUM!",
  },
};
