import { LOCALES, type Locale } from "@/lib/locales";
import type englishTexts from "./dictionaries/en.json";

export type Dictionary = typeof englishTexts;

const DICTIONARY_LOADERS: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en.json").then((file) => file.default),
  pt: () => import("./dictionaries/pt.json").then((file) => file.default),
};

export function hasLocale(value: string): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return DICTIONARY_LOADERS[locale]();
}
