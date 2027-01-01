import { LANGUAGE_TAGS, pagePath, THAI_LANDING } from "@/lib/locales";
import {
  HEADER_LINK,
  HeaderFrame,
} from "../../[lang]/_components/header-frame";
import { LanguageSelector } from "../../[lang]/_components/language-selector";
import { getDictionary } from "../../[lang]/dictionaries";
import { THAI_TEXTS } from "../thai-texts";

export async function ThaiHeader() {
  // The roadmap has no Thai, so the link to it is in English too.
  const { header } = await getDictionary("en");

  return (
    <HeaderFrame
      homePath={THAI_LANDING.path}
      navigationLabel={THAI_TEXTS.headerNavigation}
      roadmap={
        <a
          href={pagePath("en", "roadmap")}
          lang={LANGUAGE_TAGS.en}
          hrefLang={LANGUAGE_TAGS.en}
          className={HEADER_LINK}
        >
          {header.roadmap}
        </a>
      }
      languages={
        <LanguageSelector
          current="th"
          page="home"
          label={THAI_TEXTS.headerLanguage}
        />
      }
    />
  );
}
