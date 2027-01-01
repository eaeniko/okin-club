import { THAI_LANDING } from "@/lib/locales";
import {
  HEADER_LINK,
  HeaderFrame,
} from "../../[lang]/_components/header-frame";
import { LanguageLinks } from "../../[lang]/_components/language-links";
import { THAI_TEXTS } from "../thai-texts";

export function ThaiHeader() {
  return (
    <HeaderFrame
      homePath={THAI_LANDING.path}
      navigationLabel={THAI_TEXTS.headerNavigation}
    >
      <LanguageLinks current={null} page="home" className={HEADER_LINK} />
    </HeaderFrame>
  );
}
