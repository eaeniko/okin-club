export const LOCALES = ["en", "pt"] as const;
export type Locale = (typeof LOCALES)[number];

// The address and the language tag differ on purpose: /pt is short, pt-BR says which Portuguese.
export const LANGUAGE_TAGS: Record<Locale, string> = {
  en: "en",
  pt: "pt-BR",
};

export const LOCALE_PATHS: Record<Locale, string> = {
  en: "/",
  pt: "/pt",
};

// Each language by its own name, whatever the language of the page.
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: "English",
  pt: "Português",
};
