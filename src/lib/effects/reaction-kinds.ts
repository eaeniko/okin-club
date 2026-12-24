import type { Locale } from "@/lib/locales";

export type ReactionKind =
  | "complete"
  | "unlock"
  | "save"
  | "next"
  | "undo"
  // The demo hitting the ground when it opens.
  | "land";

export type Reaction = Readonly<{
  kind: ReactionKind;
  gain?: string;
  // What the screen reader hears.
  message: string;
}>;

// The times the owner approved (spec 011, AC-5): the hit is short, and what is left in the air takes longer.
export const REACTION_LIVES_MS: Record<ReactionKind, number> = {
  complete: 1000,
  unlock: 1450,
  save: 650,
  next: 900,
  undo: 900,
  land: 900,
};

// Something small has no word (spec 011, AC-1).
export const SOUND_WORDS: Record<
  Locale,
  Record<ReactionKind, string | null>
> = {
  en: {
    complete: "POW!",
    unlock: "TA-DA!",
    save: null,
    next: "WHOOSH!",
    undo: "POOF!",
    land: "BAM!",
  },
  pt: {
    complete: "PÁ!",
    unlock: "TCHAN!",
    save: null,
    next: "VUSH!",
    undo: "PUF!",
    land: "TUM!",
  },
};
