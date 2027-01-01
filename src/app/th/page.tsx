import type { Metadata } from "next";
import { DemoStage } from "@/features/demos/demo-stage";
import { getProducts, type Product } from "@/features/products/server/products";
import { languageAlternates, LOCALES, THAI_LANDING } from "@/lib/locales";
import { AppSection } from "../[lang]/_components/app-section";
import { BackToTop } from "../[lang]/_components/back-to-top";
import { DrawingSheet } from "../[lang]/_components/drawing-sheet";
import { FloatingEffects } from "../[lang]/_components/floating-effects";
import { FollowAlong } from "../[lang]/_components/follow-along";
import { OkisTogether } from "../[lang]/_components/okis-together";
import { Opening } from "../[lang]/_components/opening";
import { Principles } from "../[lang]/_components/principles";
import { SiteFooter } from "../[lang]/_components/site-footer";
import { getDictionary } from "../[lang]/dictionaries";
import { SUPPORT_LINKS } from "../[lang]/links";
import { buildPageMetadata, OPEN_GRAPH_LOCALES } from "../[lang]/page-metadata";
import { ThaiHeader } from "./_components/thai-header";
import { TranslationNotice } from "./_components/translation-notice";
import { keepWords } from "./keep-words";
import { THAI_PAGE_DISCORD_URL } from "./links";
import { THAI_TEXTS } from "./thai-texts";

export const metadata: Metadata = buildPageMetadata(
  {
    url: THAI_LANDING.url,
    languages: languageAlternates("home"),
    cover: "/link-cover-th.png",
    openGraphLocale: "th_TH",
    alternateLocale: LOCALES.map((locale) => OPEN_GRAPH_LOCALES[locale]),
  },
  {
    title: THAI_TEXTS.pageTitle,
    description: THAI_TEXTS.pageDescription,
    coverAlt: THAI_TEXTS.coverAlt,
  },
);

// Only the words are Thai: the state of an app comes from products.json, as on the other pages.
function getThaiProducts(): Product[] {
  return getProducts("en").map((product) => ({
    ...product,
    ...THAI_TEXTS.products[product.id],
  }));
}

export default async function ThaiLandingPage() {
  // A demo has no Thai yet: what opens over the page is in English, all of it.
  const { demo, effects } = await getDictionary("en");
  const products = getThaiProducts();
  const productNames = Object.fromEntries(
    products.map(({ id, name }) => [id, name]),
  );

  return (
    <>
      <ThaiHeader />
      <DrawingSheet />
      <div className="@container">
        <main className="page-width flex flex-col gap-20 pt-8 pb-14 scene:gap-28 scene:pt-12 scene:pb-18">
          {/* Together, so that a notice of more lines makes the opening lower and not the page longer (thai.css). */}
          <div className="first-screen full-bleed">
            <TranslationNotice />
            <Opening
              products={products}
              texts={THAI_TEXTS}
              demoNote={THAI_TEXTS.demoNote}
              renderText={keepWords}
            />
          </div>
          <div className="flex flex-col gap-6 scene:gap-10">
            {products.map((product) => (
              <AppSection
                key={product.id}
                product={product}
                locale="en"
                texts={THAI_TEXTS.apps}
                demoNote={THAI_TEXTS.demoNote}
                renderText={keepWords}
              />
            ))}
          </div>
          <OkisTogether texts={THAI_TEXTS} renderText={keepWords} />
          <Principles texts={THAI_TEXTS.principles} renderText={keepWords} />
          <FollowAlong
            texts={THAI_TEXTS.followAlong}
            discordUrl={THAI_PAGE_DISCORD_URL}
          />
        </main>
      </div>
      <SiteFooter
        texts={THAI_TEXTS.footer}
        supportLinks={SUPPORT_LINKS}
        discordUrl={THAI_PAGE_DISCORD_URL}
      />
      <FloatingEffects texts={THAI_TEXTS.effects} />
      <BackToTop label={THAI_TEXTS.backToTop} />
      <DemoStage
        locale="en"
        appNames={productNames}
        texts={demo}
        effectsTexts={effects}
      />
    </>
  );
}
