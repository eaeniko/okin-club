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
const LANGUAGE_NAMES: Record<Locale, string> = {
  en: "English",
  pt: "Português",
};

// The pages of the site, by the address each one has after the language.
const PAGE_PATHS = { home: "", roadmap: "/roadmap" } as const;
export type SitePage = keyof typeof PAGE_PATHS;
export const SITE_PAGES = ["home", "roadmap"] as const satisfies SitePage[];

export function pagePath(locale: Locale, page: SitePage): string {
  const path = `${LOCALE_PATHS[locale]}${PAGE_PATHS[page]}`;
  // English lives at the root, so its other pages would start with two slashes.
  return path.replace("//", "/");
}

// The root has no final slash, as Next.js writes it in the canonical link.
export function pageUrl(locale: Locale, page: SitePage): string {
  const path = pagePath(locale, page);
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

// A page of its own and not a language of the site (spec 016).
export const THAI_LANDING = {
  path: "/th",
  url: `${SITE_URL}/th`,
  languageTag: "th",
  name: "ไทย",
} as const;

// What the header offers: the languages of the site, and Thai, which has only its landing.
export type SiteLanguage = Locale | "th";

type LanguageChoice = Readonly<{
  language: SiteLanguage;
  name: string;
  tag: string;
  path: string;
  isOnlyHome: boolean;
}>;

export function languageChoices(page: SitePage): readonly LanguageChoice[] {
  return [
    ...LOCALES.map((locale) => ({
      language: locale,
      name: LANGUAGE_NAMES[locale],
      tag: LANGUAGE_TAGS[locale],
      path: pagePath(locale, page),
      isOnlyHome: false,
    })),
    {
      language: "th",
      name: THAI_LANDING.name,
      tag: THAI_LANDING.languageTag,
      path: THAI_LANDING.path,
      isOnlyHome: page !== "home",
    },
  ];
}

// What search engines read as hreflang: each language tag and the address of its page.
export function languageAlternates(page: SitePage): Record<string, string> {
  return {
    [LANGUAGE_TAGS.en]: pageUrl("en", page),
    [LANGUAGE_TAGS.pt]: pageUrl("pt", page),
    ...(page === "home" && { [THAI_LANDING.languageTag]: THAI_LANDING.url }),
    "x-default": pageUrl("en", page),
  };
}
