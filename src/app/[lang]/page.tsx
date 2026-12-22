import { notFound } from "next/navigation";
import { DemoStage } from "@/features/demos/demo-stage";
import { NewsList } from "@/features/news/components/news-list";
import { getLatestNews } from "@/features/news/server/news";
import { getProducts } from "@/features/products/server/products";
import { RoadmapList } from "@/features/roadmap/components/roadmap-list";
import { getRoadmap } from "@/features/roadmap/server/roadmap";
import { AppSection } from "./_components/app-section";
import { Ideas } from "./_components/ideas";
import { Opening } from "./_components/opening";
import { Principles } from "./_components/principles";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";
import { Waitlist } from "./_components/waitlist";
import { getDictionary, hasLocale } from "./dictionaries";
import { SUPPORT_LINKS } from "./links";

export default async function LandingPage({
  params,
}: Readonly<{ params: Promise<{ lang: string }> }>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const texts = await getDictionary(lang);
  const products = getProducts(lang);
  const productNames = Object.fromEntries(
    products.map(({ id, name }) => [id, name]),
  );

  return (
    <>
      <SiteHeader locale={lang} effectsTexts={texts.effects} />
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
        <Ideas texts={texts.ideas} />
        <Principles texts={texts.principles} />
        <RoadmapList
          groups={getRoadmap(lang)}
          productNames={productNames}
          texts={texts.roadmap}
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
      <DemoStage
        locale={lang}
        appNames={productNames}
        texts={texts.demo}
        effectsTexts={texts.effects}
      />
    </>
  );
}
