import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProducts } from "@/features/products/server/products";
import { RoadmapBoard } from "@/features/roadmap/components/roadmap-board";
import { getRoadmap } from "@/features/roadmap/server/roadmap";
import { pagePath } from "@/lib/locales";
import { BackToTop } from "../_components/back-to-top";
import { FloatingEffects } from "../_components/floating-effects";
import { SiteFooter } from "../_components/site-footer";
import { SiteHeader } from "../_components/site-header";
import { getDictionary, hasLocale } from "../dictionaries";
import { SUPPORT_LINKS } from "../links";
import { pageMetadata } from "../page-metadata";

type RoadmapPageProps = Readonly<{ params: Promise<{ lang: string }> }>;

export async function generateMetadata({
  params,
}: RoadmapPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { roadmap, coverAlt } = await getDictionary(lang);

  return pageMetadata(lang, "roadmap", {
    title: roadmap.pageTitle,
    description: roadmap.pageDescription,
    coverAlt,
  });
}

export default async function RoadmapPage({ params }: RoadmapPageProps) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const texts = await getDictionary(lang);
  const productNames = Object.fromEntries(
    getProducts(lang).map(({ id, name }) => [id, name]),
  );

  return (
    <>
      <SiteHeader locale={lang} page="roadmap" texts={texts.header} />
      <main className="page-width flex flex-col gap-10 pt-8 pb-14 scene:pt-12">
        <div className="flex flex-col gap-4">
          <h1 className="font-brand text-display font-extrabold max-[19rem]:text-xl">
            {texts.roadmap.title}
          </h1>
          <p className="max-w-165 text-lg text-pretty text-muted-foreground">
            {texts.roadmap.lead}
          </p>
        </div>
        <RoadmapBoard
          groups={getRoadmap(lang)}
          productNames={productNames}
          homePath={pagePath(lang, "home")}
          texts={texts.roadmap}
        />
      </main>
      <SiteFooter texts={texts.footer} supportLinks={SUPPORT_LINKS} />
      <FloatingEffects texts={texts.effects} />
      <BackToTop label={texts.backToTop} />
    </>
  );
}
