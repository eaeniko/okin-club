export const SITE_URL = "https://okin.club";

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

// The root has no final slash, as Next.js writes it in the canonical link.
export const LOCALE_URLS: Record<Locale, string> = {
  en: SITE_URL,
  pt: `${SITE_URL}${LOCALE_PATHS.pt}`,
};

// What search engines read as hreflang: each language tag and the address of its page.
export const LANGUAGE_ALTERNATES = {
  [LANGUAGE_TAGS.en]: LOCALE_URLS.en,
  [LANGUAGE_TAGS.pt]: LOCALE_URLS.pt,
  "x-default": LOCALE_URLS.en,
};
