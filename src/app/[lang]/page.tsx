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
import { FloatingEffects } from "./_components/floating-effects";
import { Ideas } from "./_components/ideas";
import { Opening } from "./_components/opening";
import { OwnPace } from "./_components/own-pace";
import { Principles } from "./_components/principles";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";
import { Waitlist } from "./_components/waitlist";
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
      <main className="page-width flex flex-col gap-14 pt-8 pb-14 scene:gap-18 scene:pt-12 scene:pb-18">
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
        <OwnPace texts={texts.ownPace} />
        <Ideas texts={texts.ideas} />
        <Principles texts={texts.principles} />
        <RoadmapPreview
          items={getRoadmapItems(lang, "doing")}
          productNames={productNames}
          texts={texts.roadmap}
          href={pagePath(lang, "roadmap")}
        />
        <div className="flex flex-col gap-3 scene:flex-row">
          <NewsList
            title={texts.newsTitle}
            locale={lang}
            items={getLatestNews(lang)}
          />
          <Waitlist texts={texts.waitlist} />
        </div>
      </main>
      <SiteFooter texts={texts.footer} supportLinks={SUPPORT_LINKS} />
      <FloatingEffects texts={texts.effects} />
      <DemoStage
        locale={lang}
        appNames={productNames}
        texts={texts.demo}
        effectsTexts={texts.effects}
      />
    </>
  );
}
