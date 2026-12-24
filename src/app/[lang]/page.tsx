import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoStage } from "@/features/demos/demo-stage";
import { NewsList } from "@/features/news/components/news-list";
import { getLatestNews } from "@/features/news/server/news";
import { getProducts } from "@/features/products/server/products";
import { RoadmapPreview } from "@/features/roadmap/components/roadmap-preview";
import { getRoadmapItems } from "@/features/roadmap/server/roadmap";
import { pagePath } from "@/lib/locales";
import { AppSection } from "./_components/app-section";
import { AppStrip } from "./_components/app-strip";
import { BackToTop } from "./_components/back-to-top";
import { DrawingSheet } from "./_components/drawing-sheet";
import { FloatingEffects } from "./_components/floating-effects";
import { FollowAlong } from "./_components/follow-along";
import { Ideas } from "./_components/ideas";
import { Opening } from "./_components/opening";
import { OkisTogether } from "./_components/okis-together";
import { OwnPace } from "./_components/own-pace";
import { Principles } from "./_components/principles";
import { Rain } from "./_components/rain";
import { RainRow } from "./_components/rain-row";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";
import { getDictionary, hasLocale } from "./dictionaries";
import { SUPPORT_LINKS } from "./links";
import { pageMetadata } from "./page-metadata";

type LandingPageProps = Readonly<{ params: Promise<{ lang: string }> }>;

export async function generateMetadata({
  params,
}: LandingPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { pageTitle, pageDescription, coverAlt } = await getDictionary(lang);

  return pageMetadata(lang, "home", {
    title: pageTitle,
    description: pageDescription,
    coverAlt,
  });
}

export default async function LandingPage({ params }: LandingPageProps) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const texts = await getDictionary(lang);
  const products = getProducts(lang);
  const productNames = Object.fromEntries(
    products.map(({ id, name }) => [id, name]),
  );

  return (
    <>
      <SiteHeader locale={lang} page="home" texts={texts.header} />
      <DrawingSheet />
      <div className="@container">
        <main className="page-width flex flex-col gap-20 pt-8 pb-14 scene:gap-28 scene:pt-12 scene:pb-18">
          <Opening products={products} texts={texts} />
          <div className="flex flex-col gap-6 scene:gap-10">
            {products.map((product) => (
              <AppSection
                key={product.id}
                product={product}
                locale={lang}
                texts={texts.apps}
              />
            ))}
          </div>
          <OkisTogether texts={texts} />
          <Principles texts={texts.principles} />
          <OwnPace texts={texts.ownPace} />
          <Ideas texts={texts.ideas} />
          <AppStrip words={texts.appStrip} />
          <RoadmapPreview
            items={getRoadmapItems(lang, "doing")}
            productNames={productNames}
            texts={texts.roadmap}
            href={pagePath(lang, "roadmap")}
          />
          <NewsList
            title={texts.newsTitle}
            locale={lang}
            items={getLatestNews(lang)}
          />
          <FollowAlong texts={texts.followAlong} />
          <Rain againText={texts.rainAgain}>
            <RainRow />
          </Rain>
        </main>
      </div>
      <SiteFooter texts={texts.footer} supportLinks={SUPPORT_LINKS} />
      <FloatingEffects texts={texts.effects} />
      <BackToTop label={texts.backToTop} />
      <DemoStage
        locale={lang}
        appNames={productNames}
        texts={texts.demo}
        effectsTexts={texts.effects}
      />
    </>
  );
}
